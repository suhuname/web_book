---
name: xl-old-ui
description: 改 write_book 旧版的界面快捷键与导出。
version: 1
---

# xl-old-ui

> 只管旧版 write_book 的编辑器界面：章节树、弹窗、快捷键、导出 / 保存交互。

## 接口卡
- **读**：`E:\Project\write_book\index.html`、`css/style.css`、`js/app.js` 的 `App`（`_bindEvents`、`_renderChapterList`、`_addChapter`、`_switchChapter`、`_saveToJsonFile`、`_countWords` 等）、`references/ui-notes.md`
- **写**：`E:\Project\write_book\index.html`、`css/style.css`、`js/app.js`
- **不做**：不改 `Storage` 内部（→ `xl-old-storage`）、不改 MarkdownRenderer（→ `xl-old-render`）

## 步骤
1. 读 `references/ui-notes.md`，先看列表 / 选中行号表找到对应方法。
2. 确认事件绑定在 `_bindEvents`，状态在 `App` 的属性里。
3. 最小改动；纯前端、无框架、无构建、无新依赖。
4. 改完列出手测步骤（改的是哪个交互 → 怎么点 → 期望什么）。

## 硬规则
- 不动 `Storage` / 渲染器内部实现；要动换对应技能。
- 快捷键改动要检查 `_bindEvents` 的 keydown 与输入焦点冲突。
- 导出 / 保存行为要保留旧版降级路径（File System Access API 不可用时下载）。
