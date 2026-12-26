---
name: xl-web-debug
description: 按症状定位 web_book_new 的故障起点。
version: 1
---

# xl-web-debug

> 只做「症状 → 文件 / 函数起点」的项目索引；方法论用全局 `systematic-debugging` / `diagnosing-bugs`，不在这里重抄。

## 接口卡
- **读**：`references/symptom-index.md`、`server.py`、`js/app.js`、`js/reader.js`、`js/markdown.js`、`css/style.css`
- **写**：无（排查结论飞回用户）
- **不做**：不直接修代码（定根因后按归属转 `xl-web-server` / `xl-web-editor` / `xl-web-reader` / `xl-web-data` / `xl-web-deploy`）

## 用法
1. 从 `references/symptom-index.md` 按症状找起点（文件 + 函数 / 行）。
2. 读完整函数后再下结论；一次只验一个假设。
3. 定位后交给对应的 `xl-web-*` 修；需要「怎么看现象」用全局调试技能。

## 不重叠
- `xl-web-debug` 是**本项目**的症状表；通用四阶段调试法在全局 `systematic-debugging` / `diagnosing-bugs`。
- 页面渲染 / 布局排障可叠加 `web-renderer-layout-debugging`。
