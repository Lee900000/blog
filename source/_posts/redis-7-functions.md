---
title: "Redis 7 新特性调研：用 Redis Functions 管理 Lua 脚本"
description: "从一次扣库存出发，看看 Redis 7 如何把 Lua 脚本部署成可持久化的函数库，以及升级后有哪些实用变化。"
date: 2023-01-02 20:00:00
updated: 2023-01-02 20:00:00
categories:
  - 数据库
tags:
  - Redis
  - Lua
permalink: archives/540fa7a5.html
---

真的是掉队了，Redis 都升级到 7 了。我以前用 Lua，习惯把脚本放在应用里，先加载，再拿 SHA1 调用。Redis 7.0 里最让我想马上试试的是 **Redis Functions**。现在可以先把 Lua 函数库部署到 Redis，业务代码直接按名字调用。以前应用得自己照顾脚本缓存，现在连函数库都能跟数据一起备份和恢复，这个太爽了。

<!-- more -->

## Lua 早就能跑，Redis 7 改了哪一步？

Redis 2.6 已经支持用 `EVAL` 执行 Lua。后来我用得更多的是 `SCRIPT LOAD` 加 `EVALSHA`，避免每次都把脚本文本发过去。这个方式依赖服务端的脚本缓存，重启或切换到没加载脚本的节点后，客户端可能遇到 `NOSCRIPT`，需要重新加载再执行。Redis 团队在 2021 年 3 月 25 日提出 Functions，2022 年 4 月 27 日随 Redis 7.0 正式发布。 [Functions 设计提案](https://github.com/redis/redis/issues/8693) · [Redis 7.0.0 发布记录](https://github.com/redis/redis/releases/tag/7.0.0)

| 我关心的事 | `EVAL` / `EVALSHA` | Redis Functions |
| --- | --- | --- |
| 代码怎么交给 Redis | 调用时传源码，或用 `SCRIPT LOAD` 预加载 | 发布时用 `FUNCTION LOAD` 部署函数库 |
| 业务怎么调用 | 传 Lua 源码或脚本的 SHA1 | 用 `FCALL` 传注册的函数名 |
| 重启后怎么处理 | 脚本缓存丢失时重新加载 | 从包含函数库的 RDB 或 AOF 恢复 |
| 多个函数怎么组织 | 应用维护脚本文件和执行入口 | 一个库可注册多个函数，并共享库内的辅助方法 |

Lua 还是 5.1，原子执行也早就有了。Functions 这次解决的是脚本怎么发布、怎么调用、怎么跟着 Redis 恢复。 [Redis Functions 官方文档](https://redis.io/docs/latest/develop/programmability/functions-intro/)

## 试一下，库存 10 件，两笔请求各扣 7 件

把下面存成 `inventory.lua`。这个例子只处理 最多 9 位的非负整数库存和正整数扣减量，先判断，再写一次。

```lua
#!lua name=inventory
redis.register_function('deduct_stock', function(keys, args)
    local function parse_count(value)
        if value and #value <= 9 and (value == '0' or value:match('^[1-9]%d*$')) then
            return tonumber(value)
        end
    end

    if #keys ~= 1 or #args ~= 1 then
        return redis.error_reply('ERR EXPECTED_ONE_KEY_AND_ONE_QUANTITY')
    end

    local quantity = parse_count(args[1])
    if not quantity or quantity == 0 then
        return redis.error_reply('ERR INVALID_QUANTITY')
    end

    local stock = parse_count(redis.call('GET', keys[1]))
    if not stock then
        return redis.error_reply('ERR INVALID_STOCK')
    end
    if stock < quantity then
        return redis.error_reply('ERR INSUFFICIENT_STOCK')
    end

    return redis.call('DECRBY', keys[1], quantity)
end)
```

在 Redis 7.0 实例里执行。每行右侧是预期结果。

```bash
redis-cli -x FUNCTION LOAD < inventory.lua      # inventory
redis-cli SET demo:stock 10                     # OK
redis-cli FCALL deduct_stock 1 demo:stock 7     # (integer) 3
redis-cli FCALL deduct_stock 1 demo:stock 7     # (error) ERR INSUFFICIENT_STOCK
redis-cli GET demo:stock                        # "3"
```

`FCALL deduct_stock 1 demo:stock 7` 里的 `1` 表示后面有一个 Redis 键，`demo:stock` 进 `keys[1]`，扣减量 `7` 进 `args[1]`。同时来两笔时，先执行的那笔把库存扣到 3，后执行的那笔读到 3，返回库存不足。判断和扣减之间，其他 Redis 命令无法插队。 [FCALL 命令](https://redis.io/docs/latest/commands/fcall/)

这段代码把检查放在写入前，因为函数跑到一半出错时，Redis 不会回滚已经执行的写入。库存用小整数也省事。要换成高精度余额，得另做精确整数或十进制字符串运算，Lua 5.1 的数字无法精确表示任意长的金额。

## 部署和恢复要看哪几点？

- **更新函数库**。用 `redis-cli -x FUNCTION LOAD REPLACE < inventory.lua` 替换同名库，先确认新版兼容仍在运行的调用方。可以用 `FUNCTION LIST LIBRARYNAME inventory` 核对已装的库。 [FUNCTION LOAD](https://redis.io/docs/latest/commands/function-load/)
- **重启和主从切换**。函数库随数据持久化，也会从主节点复制到它的副本。重启后能恢复到哪里，取决于实际持久化和恢复配置。
- **Cluster 发布**。每个分片主节点都要有函数库，给一个分片装好不会同步到其他分片。一条调用需要操作多个键时，默认要求这些键在同一个哈希槽。
- **运行时间**。函数执行期间会阻塞其他命令，适合做短小的读、判断和写入。大批量扫描放进去，会拉长其他请求的等待时间。 [Redis Functions 官方文档](https://redis.io/docs/latest/develop/programmability/functions-intro/)

## Redis 7.0 还有什么值得看？

| 新能力 | 什么时候用得上 |
| --- | --- |
| 分片 Pub/Sub | Redis Cluster 上做高频通知时，可用 `SSUBSCRIBE` 和 `SPUBLISH` 把传播范围限制在频道所属分片。 |
| 多段 AOF | AOF 重写期间，新写入可以进入独立的增量文件。平时做备份时，要按清单一起保留对应的基础文件和增量文件。 |
| ACL selectors | 同一个用户可有多组命令与键权限。例如，允许读一类键，同时只在另一类键上允许写。 |

这些变化都在 Redis 7.0 的发布说明里。 [Redis 7.0 发布说明](https://github.com/redis/redis/blob/7.0.0/00-RELEASENOTES)

我最想先试的是库存扣减、额度检查这类短逻辑。把 Lua 文件跟应用一起做版本管理，发版时先把库装好，再让应用用 `FCALL` 调用。现有 `EVALSHA` 用得稳定的地方，可以等到那段脚本本身需要改动时再迁移。
