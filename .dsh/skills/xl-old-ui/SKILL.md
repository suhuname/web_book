---
name: xl-old-ui
description: 改 write_book 旧版的界面快捷键与导出。
version: 2
---

# xl-old-ui

> 只管旧版write_book编辑器界面：章节树、弹窗、快捷键、导出/保存交互。

## 接口卡
- **读**：`E:\Project\write_book\index.html`、`css/style.css`、`js/app.js`的`App`（`_bindEvents`、`_renderChapterList`、`_addChapter`、`_switchChapter`、`_saveToJsonFile`、`_countWords`等）、`references/ui-notes.md`
- **写**：`E:\Project\write_book\index.html`、`css/style.css`、`js/app.js`
- **不做**：不改`Storage`内部（→ `xl-old-storage`）、不改MarkdownRenderer（→ `xl-old-render`）

## 步骤
1. 读`references/ui-notes.md`，按列表/选中行号表找对应方法。
2. 事件绑定在`_bindEvents`，状态在`App`属性里。
3. 最小改动；纯前端、无框架、无构建、无新依赖。
4. 改完列手测（改哪个交互→怎么点→期望）。

## 硬规则
- 不动`Storage`/渲染器内部；要动换对应技能。
- 快捷键改动查`_bindEvents`的keydown与输入焦点冲突。
- 导出/保存行为保留旧版降级路径（File System Access API不可用时下载）。

压缩前全文见 `references/full-original.md`（细节以此为准）。
