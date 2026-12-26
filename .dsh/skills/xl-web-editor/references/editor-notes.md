# 写作端（index.html + js/app.js）

## 关键模块
| 模块 | 位置 | 职责 |
|---|---|---|
| `Storage` | `js/app.js` 顶部 | localStorage 读写：load / save / export |
| `App` | `js/app.js` | 主控制器：章节管理 / 编辑 / 预览 / 快捷键 / 保存导出 |
| `ThemeManager` | `js/app.js` | 主题 |
| `MarkdownRenderer` | `js/markdown.js` → `window.MarkdownRenderer` | 双端共享渲染 |

## 关键方法（以实际源码为准）
`_start`（启动）→ `_loadNovelData`（从 `window.__NOVEL_DATA__` 加载，合并 localStorage）→ `_mergeSavedWithJson` → `_renderChapterList` / `_switchChapter` / `_loadActiveChapter` → `_addChapter` → `_saveToJsonFile`（File System Access API / 降级下载）→ `_countWords`（中英混排字数）→ `_bindEvents`（快捷键 / 弹窗）。

## 数据流
- 本地：localStorage（自动保存）。
- 保存到文件 / 服务器：`POST /api/novel`（全量）或 `POST /api/chapter`（单章）；降级为下载 JSON。
- 读取：`window.__NOVEL_DATA__` 由 `data/novel.js` 提供 / API 获取。
- 刷新：从 `/api/novel` 或 `data/chapters/*.json` 拉最新。

## 改动注意
- 纯前端、无框架、无构建；别引入依赖。
- localStorage 结构变动必须做旧数据迁移 / 兼容。
- 改 `js/markdown.js` 要看阅读端 `js/reader.js` 是否被连带影响。
- 改静态资源后跑 `node scripts/bump-version.mjs` 更新 `?v=`。
- 保存 / 导出改完，同步核对 `data/novel.json` 与 `data/chapters/` 一致（见 `xl-web-data`）。
