# 2026-12-25-004：ch7 片段 05《他是老板》——首次声线短语进 prompt

## 需求
- 用户 2026-12-25「继续生成第七章 片段5」。

## 结果（证据：data/workorders/ch7_seg05.json / data/xl/ch7/seg05/verify.md）
- 成片 `assets/renders/ch7/ch7_seg05_15s.mp4`（15.000s / 854×480 / 24fps / h264+aac；1,942,589 B）。2 条 ASS 字幕：5.15–8.70「你别瞎说。他是老板，我是下属，这怎么可能——」、9.20–9.95「怎么不可能？」。
- 花费 $0.0315 = 3 张首帧 ×$0.001 + 3 条视频 ×$0.0095；视频重试 0；余额 28.7845 → 28.753 差 $0.0315 一致。
- 3/3 PASS（u1 呛咳、u2 否认+反问、u3 语塞看雨痕+搅杯）；u2 warn：苏漫「往后一靠」幅度不大，抱臂/挑眉/反问口型到位。
- 主画布 proj-722ea1b9 挂 node-6b44e0a8「07-05 他是老板 · 15s 成片」x=946.4 y=1264（同列，每段 +296）。新 OpenTV 项目 proj-f69ec00a / canvas-1，8 节点 9 边。

## 可复用经验
- **05 起声线软约束落地**：按 `data/xl/voice-cast.md`，u2 林晚台词前逐字写「林晚，清透偏轻的年轻女声，音高偏高，标准普通话，语速偏慢，音量偏小。」，苏漫台词前写「苏漫，明亮干脆的年轻女声，音高中等，标准普通话，语速偏快，音量中等偏亮。」；audioPolicy 仍 subtitle-only、不加 generateAudio。听的人写「先闭嘴听着，不插话」。
- **u3 视线方向改了**：首帧实际窗位在苏漫身后（画面左上），所以把 unit prompt 的「眼神慢慢飘向画面右侧窗玻璃」改成「苏漫身后窗玻璃」再 gate（不改台词/节拍）。
- **字幕入点靠 25 格嘴部近景**：整幅 mouth25 看不清，用 ffmpeg fps=5,crop 近景分别导 `u2_lin_mouth25.jpg` / `u2_su_mouth25.jpg`，读出林晚 0–3.7s、苏漫 4.2–4.95s（全局 5.15–8.70 / 9.20–9.95）→ 写 ASS。
- **MCP opentv_import_asset 挂主画布失败**：改走 HTTP 上传 multipart（kind=video, category=final, role=final）→ 等 upload job → 从 assets-index.json 取 asset record → GET canvas → PUT 追加 node（expectedRevision）。成功。
- 本轮用 compose route + route-step 全程推进（每步弹队首），route 最终清空；工作单没有回退重做。
