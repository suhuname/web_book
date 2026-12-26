# 旧版 write_book 症状 → 排查起点

> 行号为 2026-07 快照；以 `E:\Project\write_book\js\app.js` 当前源码为准。

| 问题场景 | 可能原因 | 排查起点 |
|---|---|---|
| 编辑内容丢失 | localStorage 被清空 / 合并逻辑异常 / storage 容量超限 | `Storage.load()` → `_mergeSavedWithJson()` |
| 章节切换后内容不对 | activeChapterId 未正确更新 / 渲染缓存 | `_switchChapter()` → `_loadActiveChapter()` |
| 保存到文件失败 | File System Access API 权限 / 浏览器兼容 | `_saveToJsonFile()` → 降级下载分支 |
| Markdown 预览异常 | 正则匹配错误 / 嵌套语法 / 特殊字符转义 | `MarkdownRenderer.render()` → `_inlineMarkdown()` |
| 字数统计不准确 | 中英文混排计数 / 标点处理 | `_countWords()` |
| 新增章节后 UI 未刷新 | DOM 更新遗漏 / 计数器未同步 | `_addChapter()` → `_renderChapterList()` |
| 弹窗无法关闭 | 事件绑定遗漏 / z-index / 多个弹窗叠加 | `_bindEvents()` 弹窗事件 → CSS `.modal-overlay` |
| 快捷键不生效 | 事件冒泡 / 冲突 / 焦点在输入框 | `_bindEvents()` → keydown 监听 |
| 页面加载后卡在「加载中」 | `novel.js` 未加载 / `window.__NOVEL_DATA__` 为空 | `_loadNovelData()` → 检查 `data/novel.js` |
| 响应式布局错乱 | 媒体查询边界值 / 窄屏溢出 | `css/style.css` 媒体查询 |

> 方法论用全局 `systematic-debugging` / `diagnosing-bugs`。主项目 web_book_new 用 `xl-web-debug`。
