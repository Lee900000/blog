---
title: 推荐一个自己常用的开发者文件预览工具：DevPeek
description: 在浏览器里预览 Markdown、接口 Mock、配置和表格，也能查看与编辑 Excalidraw 图。
date: 2026-12-02 12:00:00
updated: 2026-12-02 12:00:00
cover: /assets/pages/d116f67bcd562187eed6.png
categories:
  - - 产品
tags:
  - 开发工具
  - Chrome 扩展
  - Markdown
permalink: archives/4253a98c.html
---

开发时经常要临时查看 Markdown 文档、JSON、SQL 或配置文件。有时候只想看一眼内容，却要在编辑器和浏览器之间切换。

于是做了 **DevPeek 开发者预览器**：把文件拖进浏览器，就能按文件类型展示。我自己平时会用，也推荐给了朋友。最近借助 Claude 的帮助，把 Chrome 扩展提交到了应用商店。

目前我已经在开发者后台提交了几款扩展，大多是为了解决自己开发时遇到的小问题。DevPeek 是其中一个，**目前仍在审核中，暂时不能保证能从商店下载安装**。现在可以先使用网页版：

**[打开 DevPeek 网页版](https://lee900000.github.io/devpeek/)**  
**[查看 Chrome 应用商店页面](https://chromewebstore.google.com/detail/gjekibeoncommagadpmaopalpmefoogj?utm_source=item-share-cb)**（当前审核中）

Chrome 应用商店中的 DevPeek 页面和功能介绍：

![DevPeek Chrome 应用商店预览](/assets/devpeek-intro/chrome-store.png)

开发者后台中的扩展与审核状态：

![Chrome 应用商店开发者后台](/assets/devpeek-intro/developer-console.png)

## 拖进去，就可以看

打开网页版，将电脑上的文件拖到页面里，DevPeek 会根据文件类型选择展示方式。也可以点击页面上的「打开」选择文件。

| 文件 | 展示方式 | 使用场景 |
| --- | --- | --- |
| Markdown | 渲染正文、目录和代码 | 查看项目文档、笔记 |
| JSON、接口 Mock | JSON 格式化；符合格式的 Mock 展示为接口卡片 | 查看接口请求和不同响应场景 |
| SQL 与配置 | 代码展示和语法高亮 | 查看 SQL、YAML、TOML、ENV 等文件 |
| Excel、CSV | 表格展示 | 快速查看导出的数据 |
| XMind | 思维导图展示 | 浏览整理好的思路 |
| Excalidraw | 画布预览，可进入编辑模式 | 查看、修改流程图和架构图 |
| PDF、HTML、图片 | 在页面内展示 | 查看文档和图片 |

Markdown 还支持目录、代码高亮、Mermaid 图表和编辑预览。打开多个文件后，可以通过标签切换；临时分享展示时，也可以尝试演示模式。

## 接口 Mock：不用对着 JSON 找数据

开发时，一个接口可能准备了成功、失败等多种 Mock 响应。DevPeek 可以把符合格式的 Mock JSON 展示成接口卡片，直接查看**请求方法、接口路径、请求示例和各个响应场景**，还会标出当前使用的场景。

可以直接拖入单个接口文件；也可以打开包含 Mock 数据的文件夹，通过 Mock 列表按方法、路径或分组查找接口。这个展示是只读的，需要修改数据时仍然编辑原始 JSON。

> 识别取决于文件内容：单个接口 JSON 需要包含 `method`、以 `/` 开头的 `path` 和 `scenarios`；不符合格式的 JSON 按普通 JSON 展示。

## Excalidraw：不仅能看，还能编辑

把 `.excalidraw` 文件拖进页面，就能在画布里查看流程图或架构图，也可以缩放、平移和查找文字。需要修改时，点击左下角「编辑」进入 Excalidraw 编辑器。

通过「打开」或文件夹选中的文件，在获得浏览器授权后可以保存回原文件；拖拽打开的文件可以使用「另存为」。

## 网页版和扩展有什么区别？

| | 网页版 | Chrome 扩展 |
| --- | --- | --- |
| 如何使用 | 打开 DevPeek 页面，拖入或选择文件 | 安装后，直接在浏览器打开支持自动接管的文件 |
| 自动展示 | 需要先把文件交给页面 | 本地 Markdown、JSON、SQL、YAML、XMind、Excalidraw、表格等支持的类型可自动进入 DevPeek |
| 适合谁 | 临时使用，不想安装扩展 | 经常查看本地开发文件，想少一步拖拽 |

扩展使用自动打开本地文件功能时，需要在 Chrome 的扩展详情中开启「允许访问文件网址」。PDF、HTML 和图片等浏览器本身就能展示的文件不会自动接管；仍然可以拖入 DevPeek，或在对应页面点击扩展图标查看。

网页版的文件夹管理、直接保存等功能需要浏览器支持相应的文件系统接口，Chrome 和 Edge 的使用体验更完整。拖拽打开的文件没有保存句柄，编辑后可以使用「另存为」。

## 想试试的话

1. 打开 [DevPeek 网页版](https://lee900000.github.io/devpeek/)。
2. 找一个 Markdown、JSON 或 CSV 文件，拖进页面。
3. 如果经常需要查看本地文件，可以关注 [Chrome 应用商店页面](https://chromewebstore.google.com/detail/gjekibeoncommagadpmaopalpmefoogj?utm_source=item-share-cb)，待审核通过后再安装。

DevPeek 是从自己的日常需求里慢慢做出来的小工具。如果你也经常在浏览器里查看这些文件，希望它能帮你省去一些切换和打开文件的步骤。
