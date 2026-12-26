# web_book_new API 速查

| 方法 | 路径 | 说明 | 处理函数 |
|---|---|---|---|
| GET | `/api/novel` | 获取完整小说数据（从章节文件重建） | `_load_novel()` |
| POST | `/api/novel` | 全量保存小说数据（写章节文件 + novel.js） | `_save_novel()` |
| POST | `/api/chapter` | 保存单个章节到 `data/chapters/<id>.json` | `do_POST` |
| GET | `/api/info` | 本机 IP / 端口 / 阅读与编辑地址 | `do_GET` |
| GET | `/read` | 302 重定向到 `reader.html` | `do_GET` |

- 前端另通过静态文件 `data/chapters/<id>.json` 直接 fetch 章节正文（`js/reader.js` 的 `_loadChapterContents`）。
- 契约唯一权威：`TOOL_CONTRACT.md`。改 API 必须同步改它并跑 `node scripts/contract-check.mjs`。
- `scripts/contract-check.mjs` 校验：(a) `js/config.js` 声明的每个端点 server.py 都有路由；(b) server.py 每个 `/api` 路由都在 `TOOL_CONTRACT.md` 有文档行。
- 默认端口：`config.py` 的 `PORT`（8000）。局域网分享需放行防火墙。
- 行号会变，以 `server.py` 里实际搜索到的函数为准。
