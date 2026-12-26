---
name: xl-web-server
description: 改 server.py 的接口与本地服务。
version: 1
---

# xl-web-server

> 只管 `server.py` / `config.py` 的本地 HTTP 服务与 API；不碰前端页面。

## 接口卡
- **读**：`server.py`、`config.py`、`TOOL_CONTRACT.md`、`js/config.js`、`references/server-notes.md`
- **写**：`server.py`、`config.py`；改 API 时同步 `TOOL_CONTRACT.md`（必要时 `scripts/contract-check.mjs`）
- **不做**：不改 `data/chapters/` 正文、不改前端 UI、不引入第三方依赖

## 步骤
1. 读 `references/server-notes.md`；确认要改的路由和调用方（`js/config.js` / `js/app.js` / `js/reader.js`）。
2. 最小改动；保持零依赖（只用 Python 标准库）、`ThreadingHTTPServer`、端口从 `config.py` 取。
3. 改路由 → 同步 `TOOL_CONTRACT.md` 契约表 → 跑 `node scripts/contract-check.mjs`。
4. 改动后启动 `python server.py` 做最小验证（`/api/info`、受影响接口）；汇报 changed files。

## 硬规则
- API 与前端调用契约不能无文档地变；契约以 `TOOL_CONTRACT.md` 为准。
- `data/novel.js` 的生成在 `_save_novel()` 里：改数据流要同步考虑。
- 不破坏静态文件服务与 `/read` → `reader.html` 的重定向。
