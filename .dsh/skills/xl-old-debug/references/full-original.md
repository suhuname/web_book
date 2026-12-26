---
name: xl-old-debug
description: 按症状排查 write_book 旧版的问题。
version: 1
---

# xl-old-debug

> 只做旧版 write_book 的「症状 → 文件 / 函数起点」索引；方法论用全局调试技能。

## 接口卡
- **读**：`references/symptom-index.md`、`E:\Project\write_book\js\app.js`、`index.html`、`css/style.css`
- **写**：无（排查结论回话）
- **不做**：不直接修（定根因后转 `xl-old-storage` / `xl-old-render` / `xl-old-ui`）

## 用法
1. 按 `references/symptom-index.md` 找起点（文件 + 函数）。
2. 读完整函数再下结论；一次验一个假设。
3. 通用四阶段调试法用全局 `systematic-debugging` / `diagnosing-bugs`。

## 不重叠
- 这是**旧版** write_book 的症状表；主项目 web_book_new 用 `xl-web-debug`。
