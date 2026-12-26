# web_book_new 项目地图

- 项目根：`E:\Project\web_book_new`
- 形态：小说创作（写作端）+ 在线阅读（阅读端）+ 本地 Python 服务器 + Vercel 部署。
- 数据：`data/chapters/ch_*.json` 每章一个文件；`data/novel.json` 元信息 + 清单；`data/novel.js` 由 server.py 生成。

## 目录

```text
web_book_new/
├── server.py                 # 本地服务器：静态 + JSON API + novel.js 自动生成（零依赖，端口 8000）
├── config.py                 # 后端配置：PORT / FIREWALL_RULE_NAME / DATA_FILE
├── publish.bat               # Vercel 一键发布（含版本号 + 契约校验）
├── vercel.json               # Vercel 路由 / 缓存（/read → reader.html）
├── _redirects                # 根路径重定向到阅读页
├── TOOL_CONTRACT.md          # API 契约（前后端唯一权威）
├── index.html                # 写作端（编辑器）
├── reader.html               # 阅读端
├── js/
│   ├── config.js             # 前端共享配置（存储 key / API 端点）
│   ├── markdown.js           # 共享 Markdown 渲染器（双端复用）
│   ├── app.js                # 编辑器逻辑：章节管理 / 保存 / 导出 / 刷新
│   └── reader.js             # 阅读器逻辑：主题 / 章节加载 / 目录导航 / 分享
├── css/style.css             # 全局样式（双端）
├── data/
│   ├── novel.json            # 书籍元信息 + 章节清单（不含正文）
│   ├── novel.js              # 数据加载器（server.py 生成，勿手改）
│   ├── outline.md            # 小说大纲
│   ├── chapters/ch_*.json    # 章节正文 {id,title,summary,content}
│   ├── writing/              # 写作过程稿（xl-write-*）
│   ├── workorders/           # 影视工作单（xl-* 影视线）
│   └── xl/                   # 影视产物（xl-* 影视线）
├── scripts/
│   ├── contract-check.mjs    # 前后端 API 契约校验
│   └── bump-version.mjs      # 静态资源版本号（?v=）更新
├── tools/
│   ├── insert-chapter.js     # 章节插入：自动重编号 + 更新 outline.md
│   ├── backup-chapter.js     # 章节版本备份到 temp/（上限 100）
│   └── …影视工具（build-shotlist.js / gen-segment-video.py / stitch-segment.py …）
└── .dsh/skills/              # 项目技能（xl-*）
```

## 文件职责速查

| 文件 | 职责 |
|---|---|
| `server.py` | 静态服务 + JSON API（`/api/novel`、`/api/chapter`、`/api/info`、`/read`）+ `novel.js` 生成 |
| `js/app.js` | 写作端：章节管理、保存/导出/刷新、字数统计（`Storage` / `App`） |
| `js/reader.js` | 阅读端：Markdown 渲染、主题切换、分享解码、目录导航、章节加载（`ReaderApp`） |
| `js/markdown.js` | 双端共享的 `window.MarkdownRenderer` |
| `css/style.css` | 双端样式（主题 / 响应式） |
| `data/novel.json` | 书籍元信息 + 章节清单 |
| `data/novel.js` | server.py 生成物，勿手改 |
| `data/outline.md` | 小说大纲 / 人物设定 |
| `tools/insert-chapter.js` | 章节插入：自动重编号 + outline |
| `tools/backup-chapter.js` | 章节备份（`temp/`，上限 100） |
| `publish.bat` | Vercel 一键发布 |
| `vercel.json` | 路由 / 缓存 |

## 写作过程稿约定（`data/writing/`）

`ch{N}_brief.md`（xl-write-brief）→ `ch{N}_draft.md`（xl-write-draft）→ `ch{N}_check.md`（xl-write-check）→ `ch{N}_revise.md`（xl-write-revise，如有）。
