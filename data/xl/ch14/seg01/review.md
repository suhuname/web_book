# ch14_seg01 《第五天》片段验收（xl-clip-review）

- 时间：2026-12-26T15:39:24.592Z（u3 按 v5 返工后复验）
- 结论：**3/3 PASS** → xl-stitch
- 范围：**u1、u2 沿用原 v3 clip**；**u3 是用户 2026-12-26 深夜点名按 v5 局部返工**（`units[2].subtitleConvention="v5"`，覆盖 `params.subtitleConvention="v3"`），u3 第 3 次尝试成功（job `c71c5da6-da1e-4a9e-b862-21e81361416c`，take 3）。
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -22.4dB；u2 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -21.3dB；u3 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -42.3dB
- 画面：每 unit 2fps 10 格接触表 `review/u{1,2,3}_sheet10.jpg`；u3 另出 `review/u3_v5_sheet10.jpg` / `u3_v5_phone2fps.jpg`。u3 新片脸 / 白 T / 米色家居裤 / 卧室晨光与首帧一致，无换装 / 无多余人物 / 无可读文字；低头看手机 → 嘴角慢慢弯起（全程闭唇不开口）。抽帧证据见下。
- 声音：保留 HappyWan 原带 AAC 48k stereo，非静音、无 BGM。u1 / u2 按旧 v3 验（u1 林晚内心独白；u2 旁白 + 顾深消息本音画外音，仍为旧规）。**u3 按 v5 验：消息与旁白只上字幕、不念**——旧 v1 STT 有 3 段语音；新 u3（attempt3）faster-whisper + VAD 0 段语音（裸转写 1 条低置信「对了」nsp 0.51 判噪声幻觉，VAD 后为空）；只余手机提示音 / 鼻尖轻呼气 / 晨间底噪。见 `stt-summary.txt`、`review/stt-u3.json`、`review/stt-u3-vad.log`。
- 字幕：由 xl-stitch 后期烧录。u1 inner 用（）；u2 仍旧 v3（旁白【】、顾深消息原句无前缀）；u3 v5：顾深消息只上字幕 `顾深：不急，慢慢来。`、旁白只上字幕 `【林晚还没来得及回复，第二条消息就追了过来。】`，都不念。
- 回炉 / 拒收：u3 v1（v3 旧规：消息 + 旁白画外念出）已 superseded 留档 `raw/u3.v1.mp4`；并发外部误操作 take2（节点 prompt 被截断，job `cec5b823…`，已扣 $0.0095）不采用，记 attempts[2]（failed）并留档 `temp/xl-ch14-seg01-v5-20261226/u3.take2-truncated-prompt.mp4`；u3 attempt3 v5 成功。全程未新增首帧。

## 逐单元

- **u1 PASS**（attempt 3）— 林晚在晨光里睁眼，望着天花板，轻轻握了握自己的手感受真实触感，又慢慢松开。｜台词：林晚·内心独白「颁奖典礼后的第五天，我还觉得像在做梦。」｜成片：`assets/renders/ch14/seg01/raw/u1.mp4`｜抽帧接触表：`data/xl/ch14/seg01/review/u1_sheet10.jpg`
- **u2 PASS**（attempt 2，旧 v3）— 林晚坐在床边刚拿起手机，低头安静看着屏幕；旧 v3 的旁白 + 顾深消息本音画外音（未改）。｜台词：旁白「清晨的闹钟还没响完，林晚的手机就亮了。」 / 顾深·消息「到楼下了，顺路，载你。」｜成片：`assets/renders/ch14/seg01/raw/u2.mp4`｜抽帧接触表：`data/xl/ch14/seg01/review/u2_sheet10.jpg`
- **u3 PASS（v5，attempt 3）**— 手机又亮起第二条消息，林晚还没来得及回复，拇指停在屏幕上方，低头看着屏幕，嘴角慢慢弯起；她全程没有开口。｜字幕（不念）：顾深消息「顾深：不急，慢慢来。」 / 旁白「【林晚还没来得及回复，第二条消息就追了过来。】」｜成片：`assets/renders/ch14/seg01/raw/u3.mp4`｜抽帧接触表：`data/xl/ch14/seg01/review/u3_sheet10.jpg` / `u3_v5_sheet10.jpg`

## 备注

- 每 unit 必须严格 5 秒、854×480、h264 + AAC 48k 双声道；文件不存在、时长违规或静音即不通过。
- u3 v5 的 prompt 已按新规去掉顾深消息原文、旁白原文及声线朗读句，只留画面 + 音效；`subtitle` / `subtitleTimings` 消息条带 `kind:"message"`、`sender:"顾深"`、`displayText:"顾深：不急，慢慢来。"`、`render:true`；旁白只上字幕【…】。
- `params.subtitleConvention` 仍为 v3（u1/u2 旧规），u3 的 unit 级 `subtitleConvention:"v5"` 由 xl-verify-evolve v13 的 override 支持；`params` 不整单升级（旧 unit 不回改）。
- STT 逐字抽检见 `data/xl/ch14/seg01/stt-summary.txt`。
