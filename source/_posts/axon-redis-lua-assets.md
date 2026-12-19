---
title: "用 Redis 管模拟盘资产：Go、Lua 与余额持久化"
description: "从 Axon 模拟盘的一次下单冻结出发，拆解 Redis Lua 的原子更新、Redis Functions 的发布，以及 AOF 与资产流水的恢复边界。"
cover: /assets/redis-lua-assets/cover.webp
date: 2026-12-19 01:55:31
updated: 2026-12-19 01:55:31
categories:
  - 数据库
tags:
  - Redis
  - Lua
  - Go
permalink: archives/4adc736f.html
---

![Axon 模拟盘资产方案封面](/assets/redis-lua-assets/cover.webp)

写模拟盘资产服务时，我又用回了 Redis。以前多半拿它做缓存，这次下单时要直接读 Redis 里的可用余额，判断订单能不能冻结。第一个问题很具体：账户只有 100 USDT，两笔订单同时来，各要冻结 70 USDT，怎么保证只过一笔？

这个项目把**在线余额的判断依据放在 Redis，把对账和恢复的依据放在资产流水**。我说的「Redis 是资产真值」，指的是在线扣款和冻结以它为准。围绕这个设计，有三件事要各自解决：Lua 负责一次余额变更，Redis Functions 负责脚本部署，AOF 和流水负责故障后的恢复。

<!-- more -->

## 下单时，Lua 一次改完两项余额

![两笔订单各冻结 70 USDT，先执行的一笔成功，后执行的一笔因余额不足被拒绝](/assets/redis-lua-assets/freeze.webp)

如果 Go 先读余额、自己判断、再发命令写回，两笔请求就可能都读到 100。现在项目里的冻结方法会在同一个 Redis Lua 脚本里读取可用和冻结余额，检查金额，再用一次 `HSET` 写回两个字段。现有实现对十进制金额做字符串运算。图里假设订单 A 先执行，它把可用从 100 改成 30，把冻结从 0 改成 70。随后订单 B 读到 30，直接返回余额不足。

| 状态 | 可用余额 | 冻结余额 |
| --- | ---: | ---: |
| 下单前 | 100 | 0 |
| A 冻结成功 | 30 | 70 |
| B 冻结失败 | 30 | 70 |

Redis 在脚本执行期间会阻塞其他客户端命令，所以脚本要短。脚本出错时，已经执行的写入不会自动撤销。这里先做校验，最后集中写入。[Redis 脚本执行模型](https://redis.io/docs/latest/develop/programmability/eval-intro/)

## Redis 7 的 Functions 改善了脚本的部署

![Go 内嵌 Lua，经受控发布加载到 Redis，业务请求用 FCALL 调用](/assets/redis-lua-assets/functions.webp)

项目现在用 Go 的 `redis.NewScript`。通常先走 `EVALSHA`，遇到 `NOSCRIPT` 时再发脚本内容执行。Redis 7.0 引入的 **Redis Functions** 可以把 Lua 注册成有名字的函数库。加载后的函数库会随 Redis 的持久化和复制机制一同处理，业务进程通过 `FCALL` 按名称调用。项目使用的 go-redis v9.7.0 已提供 `FCall`。这里记录的是下一步迁移方案，现有的资产冻结仍走原来的脚本调用。[Redis Functions](https://redis.io/docs/latest/develop/programmability/functions-intro/)

方案里，Go 用 `go:embed` 把 Lua 源码带进发布产物。发布入口先加载 `axon_asset` 库，再检查版本。服务启动时可以用声明为 `no-writes` 的 `asset_version` 做就绪检查，资产写请求走 `FCALL`。行情、延迟队列和钱包各自有独立的库。函数名在同一 Redis 实例上要避免重复，参数不兼容的变更可以先加 `_v2`，等调用方切完再下掉旧函数。[FUNCTION LIST](https://redis.io/docs/latest/commands/function-list/) · [FCALL_RO](https://redis.io/docs/latest/commands/fcall_ro/)

## 一个可以跑的冻结例子

下面用整数最小单位表示金额，1 USDT 记成 100。例子把字段限制在九位整数内，便于直接用 Lua 数字运算。实际资产字段的精度沿用项目现有的十进制字符串规则。

把下面内容保存成 `asset-demo.lua`。

```lua
#!lua name=axon_asset_demo
local function units(value)
    if type(value) ~= "string" or #value > 9 or not value:match("^%d+$") then
        return nil
    end
    return tonumber(value)
end

redis.register_function("demo_asset_freeze", function(keys, args)
    local amount = units(args[1])
    if not amount or amount == 0 then
        return redis.error_reply("ERR INVALID_AMOUNT")
    end

    local balance = redis.call("HMGET", keys[1], "available", "frozen")
    local available, frozen = units(balance[1]), units(balance[2])
    if not available or not frozen or frozen + amount > 999999999 then
        return redis.error_reply("ERR INVALID_BALANCE")
    end
    if available < amount then
        return redis.error_reply("ERR INSUFFICIENT_BALANCE")
    end

    redis.call("HSET", keys[1], "available", available - amount, "frozen", frozen + amount)
    return {available - amount, frozen + amount}
end)
```

在测试 Redis 中初始化余额，再执行两次相同金额的冻结。

```bash
redis-cli -x FUNCTION LOAD REPLACE < asset-demo.lua
redis-cli HSET demo:asset:1 available 10000 frozen 0
redis-cli FCALL demo_asset_freeze 1 demo:asset:1 7000
# 返回 3000、7000
redis-cli FCALL demo_asset_freeze 1 demo:asset:1 7000
# ERR INSUFFICIENT_BALANCE
```

在 Go 里，`FCall` 的第四个位置是业务参数。Redis CLI 中函数名后的 `1` 表示有一个 Redis key，go-redis 会根据传入的 key 切片生成这个数字。

```go
result, err := rdb.FCall(ctx, "demo_asset_freeze", []string{"demo:asset:1"}, 7000).Result()
```

实际接入时，余额不足可以直接返回业务失败。请求超时则需要查询这笔业务是否已经执行，服务端可能已经完成冻结，只是响应没有送达。重试前要靠业务单号确认执行状态。明确收到函数不存在的错误时，可以走重新加载和有限重试，发布入口之间要串行协调。

## 余额有八位小数，Lua 怎么算准？

假设可用余额是 `1000000000.00000002`，冻结余额是 `0`，这次要冻结 `0.00000001`。在 Redis Lua 里，`tonumber("1000000000.00000002")` 已经把末尾的小数舍掉了，再减去 `tonumber("0.00000001")`，得到的仍是 `1000000000`。直接写回就会比正确余额少 `0.00000001`。即使两项余额由同一次 `HSET` 写入，浮点运算也可能先把金额算错。[Lua 5.1 数字类型](https://download.redis.io/redis-stable/deps/lua/doc/manual.html#2.1)

即使改成最小单位，`1000000000.00000002` 按八位小数放大后也是 `100000000000000002`，超过 Lua 双精度能连续精确表示的整数范围（最大安全整数为 `2^53 − 1`）。上面的演示把余额限制在九位，正是为了让参与计算的整数都在安全范围内。

Axon 当前的 `HashTransferDecimal` 从 Go 收到的是金额字符串。Lua 对齐整数位和小数位，按同样的位数比较余额，再逐位进位或借位。拿这笔冻结来说：

| 步骤 | 可用余额 | 冻结余额 |
| --- | ---: | ---: |
| 读取 Hash | `1000000000.00000002` | `0` |
| 按八位小数对齐，逐位减 `1`、加 `1` | `100000000000000001` | `000000000000000001` |
| 放回小数点，去掉多余的零，再写入 Hash | `1000000000.00000001` | `0.00000001` |

脚本把两项余额都作为字符串写入，并原样返回给 Go。这也避开了 RESP2 的另一个精度问题。Lua 返回数值时，Redis 会把它转成整数回复，小数部分会被截掉。状态码可以返回整数，金额继续走字符串。这里的实现覆盖余额比较、加法和减法。乘除与舍入需要按资产规则单独定义。[Redis Lua 与 RESP 类型转换](https://redis.io/docs/latest/develop/interact/programmability/lua-api/#data-type-conversion)

### 整数 20 位、小数 18 位，扣掉最后一位

如果账本要容纳 **整数部分最多 20 位、小数部分最多 18 位** 的余额，去掉小数点后，最小单位整数最多有 **38 位**。这超过 Lua 双精度的安全整数范围，也超过 Redis `HINCRBY` 使用的有符号 64 位整数范围。按 18 位小数折算，`HINCRBY` 能保存的最大正金额只有 `9.223372036854775807`。[Redis HINCRBY](https://redis.io/docs/latest/commands/hincrby/)

用 Axon 当前的冻结脚本，从 `12345678901234567891.000000000000000000` 中冻结 `0.000000000000000001`。这次借位要从整数部分一直传到第 18 位小数。

| 余额字段 | 冻结前 | 冻结后 |
| --- | --- | --- |
| 可用 | `12345678901234567891.000000000000000000` | `12345678901234567890.999999999999999999` |
| 冻结 | `0` | `0.000000000000000001` |

Go 收到请求时，先检查金额的整数位是否超过 20 位，小数位是否超过该币种允许的精度。两笔金额各自合法，相加后也可能进位到 21 位，所以余额上限要在 Redis 同一次原子更新里、写入前检查。当前 Lua 脚本可以逐位运算，尚未强制 20/18 位上限。

API、Go 与 Redis 之间传递十进制字符串。Lua 会去掉小数末尾多余的 `0`，页面如需固定展示 18 位，可以在显示时补齐。如果 MySQL 流水也采用相同的金额范围，`DECIMAL(38,18)` 可以存下整数 20 位和小数 18 位。[MySQL 定点数类型](https://dev.mysql.com/doc/refman/8.4/en/fixed-point-types.html)

## Lua 更新余额，AOF 把写入留到重启后

![正常重启从 AOF 恢复，余额缺失或对不上时，暂停写入并按流水重建](/assets/redis-lua-assets/recovery.webp)

方案拟使用 `appendonly yes`、`appendfsync everysec` 和 `maxmemory-policy noeviction`。AOF 记录用于恢复数据的写入，每秒刷盘是性能与耐久性的折中，在典型故障情况下仍可能丢失约一秒的写入。达到内存上限后，`noeviction` 会使需要额外内存的写命令被拒绝，服务也要能处理该错误。恢复还依赖独立备份，以及一份可用来核对订单和余额的流水。[Redis 持久化](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/) · [Redis 内存淘汰策略](https://redis.io/docs/latest/develop/reference/eviction/)

如果重启后发现某个账户余额缺失，或者可用和冻结金额与流水对不上，先暂停受影响账户的资产写入，再结合有效流水和订单状态重建 Hash。Lua 的原子性只覆盖 Redis 内的操作。Redis 中的冻结成功、MySQL 中的流水写入失败，仍然需要靠业务单号、幂等和对账处理。若需要增加写入确认，`WAIT` 可以等待副本确认，Redis 7.2 起的 `WAITAOF` 可以等待同一连接上此前写入的 AOF 刷盘确认。两者都需要检查返回的确认数量。[WAIT](https://redis.io/docs/latest/commands/wait/) · [WAITAOF](https://redis.io/docs/latest/commands/waitaof/)

## 从单实例迁移到 Cluster 时留意什么？

这套方案先按单实例设计。迁到 Cluster 时，函数库要加载到每个主分片，单次多 key 的资产脚本还要满足同一槽位的限制。单用户 Hash 内的「可用转冻结」只用一个 key，比较容易迁移。用户余额 Hash 和全局排行 ZSET 通常落在不同槽位，排行可以独立异步更新，余额冻结继续走原本的一次更新。[Redis Cluster 规范](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/)
