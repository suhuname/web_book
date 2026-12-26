---
name: xl-web-server
description: 改 server.py 的接口与本地服务。
version: 2
---

# xl-web-server

> 只管`server.py`/`config.py`的本地HTTP服务与API；不碰前端。

## 接口卡
- **读**：`server.py`、`config.py`、`TOOL_CONTRACT.md`、`js/config.js`、`references/server-notes.md`
- **写**：`server.py`、`config.py`；改API时同步`TOOL_CONTRACT.md`（必要时`scripts/contract-check.mjs`）
- **不做**：不改`data/chapters/`正文、不改前端UI、不引入第三方依赖

## 步骤
1. 读`references/server-notes.md`；确认路由和调用方（`js/config.js`/`js/app.js`/`js/reader.js`）。
2. 最小改动；零依赖（只用Python标准库）、`ThreadingHTTPServer`、端口从`config.py`取。
3. 改路由→同步`TOOL_CONTRACT.md`契约表→跑`node scripts/contract-check.mjs`。
4. 改后启动`python server.py`做最小验证（`/api/info`、受影响接口）；汇报changed files。

## 硬规则
- API与前端调用契约不能无文档地变；以`TOOL_CONTRACT.md`为准。
- `data/novel.js`在`_save_novel()`里生成：改数据流要同步考虑。
- 不破坏静态文件服务与`/read`→`reader.html`重定向。

压缩前全文见 `references/full-original.md`（细节以此为准）。
