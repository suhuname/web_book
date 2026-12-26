# 旧版 write_book 界面笔记

## 入口（`E:\Project\write_book\index.html` + `js/app.js` 的 `App`）
- 布局：工具栏、左侧章节列表、编辑 / 预览面板、弹窗。
- `_start()`：绑定事件 → 加载数据 → 初始化。
- `_renderChapterList()`：左侧章节列表；`_addChapter()` 新增；`_switchChapter()` / `_loadActiveChapter()` 切换与载入。
- `_bindEvents()`：keydown 快捷键、弹窗事件（~543–561）、各按钮。
- `_saveToJsonFile()`：保存到 novel.json（File System Access API / 降级下载）。
- `_countWords()`：字数。

## 常见症状 → 起点
| 症状 | 起点 |
|---|---|
| 章节切换后内容不对 | `_switchChapter()` → `_loadActiveChapter()`（activeChapterId 是否更新） |
| 新增章节后 UI 未刷新 | `_addChapter()` → `_renderChapterList()`（DOM / 计数器） |
| 弹窗关不掉 | `_bindEvents()` 弹窗事件 → CSS `.modal-overlay` / z-index / 叠加 |
| 快捷键不生效 | `_bindEvents()` 的 keydown；事件冒泡 / 冲突 / 焦点在输入框 |
| 响应式布局错乱 | `css/style.css` 的媒体查询（快照 ~635–712）、窄屏溢出 |
| 保存失败 | `_saveToJsonFile()`（File System Access API / 兼容 / 降级） |

## 约束
- 纯前端、无框架、无构建、无新依赖。
- 不改 `Storage` 内部（→ `xl-old-storage`）与 MarkdownRenderer（→ `xl-old-render`）。
- 快捷键要避开输入框焦点。
