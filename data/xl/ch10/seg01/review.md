# ch10_seg01 片段验收 v1（xl-clip-review）

- 时间：2026-12-25T11:54:20.751Z
- 结论：**u1 REJECT / u2 PASS / u3 PASS** → u1 归因 prompt，回 `xl-unit-plan` 改 u1 提示词；u2/u3 保留不重做。
- 规格：3 条 raw 均 854×480、24fps、5.041667s、h264 + AAC 48k stereo；原带音轨保留，响度 u1 −18.3 / u2 −18.2 / u3 −18.9 LUFS，真峰值 −7.7 / −7.1 / −8.7 dBFS。

| 单元 | 结论 | 关键点 |
|---|---|---|
| u1 | **REJECT**（归因 prompt） | 内心独白有声音、文案命中、无 BGM；但约 3.5–4.4s 嘴唇随独白张合，违背「画外内心独白、嘴唇闭合不对口型」。 |
| u2 | PASS | 顾深经过、脚步放缓、侧头看她；林晚抬头对视、先垂下眼、他继续走远。服装/脸对；第二句独白 [1.02–4.66s] 有声音，嘴唇未见明显对口型。 |
| u3 | PASS | 顾深在办公室窗前看手机、蹙眉、握紧手机；服装/脸对；第三句独白 [0.58–4.70s] 有声音，顾深未开口。 |

## 抽听证据（本地 faster-whisper small）

- `temp/xl-batch/run/ch10_seg01/audio/stt.json`：
  - u1 [0.44–4.62s]：「风波平息后的日子，我的一切似乎恢复了正常。」
  - u2 [1.02–4.66s]：「但我心里清楚，有什么东西不一样了。」
  - u3 [0.58–4.70s]：「可那时的我还不知道，真相远比我想象的更复杂。」
- 0.1s RMS 包络：说话段约 −15 ~ −25 dBFS；句首/句尾底噪约 −37 ~ −40 dBFS，句尾回落；未见持续 BGM 层。
- 音色：三条均为同一女声、偏低轻；固定声线短语软约束已写入 prompt（未与参考声纹做相似度比对）。

## u1 REJECT 具体证据

- 画面：`review/u1_v1_sheet10.jpg`、`review/u1_v1_mouth25.jpg`、`review/u1_face25.jpg`。
- 8fps 嘴部特写：`review/u1_v1_mouth_zoom.jpg`（2.5s 起，每格 0.125s）——约 3.5–4.4s 双唇明显张开并随独白词句变化。
- 对照：u2 嘴部 8fps `review/u2_mouth_zoom.jpg` 未见明显对口型；u3 顾深嘴部 `review/u3_mouth_zoom.jpg` 未开口。

## 归因与返工

- 归因：**prompt**（不是 frame/model）。v1 首帧起点：闭唇、不露齿、构图/服装/脸正确 → 首帧可复用。
- v2 改法：u1 prompt 正面写死「双唇从始至终紧合、不张嘴、不做任何说话口型」，去掉「呼气」，把声音段改为「画外音（不是开口说话）」，negative 加「张嘴、开口说话、说话口型、对口型、嘴唇开合、露齿」。
- 预算：已花 $0.0315；u1 同档重试第 2 次 $0.0095，预计累计 $0.041 ≤ hardCapUsd $0.06；u2/u3 不重做、不重生成首帧。

---

# v2 复验（xl-clip-review）

- 时间：2026-12-25T11:58:55.422Z
- 结论：**3/3 PASS** → `xl-stitch`。u2/u3 沿用 v1 PASS；只复验 u1 v2。

| 单元 | 结论 | 关键点 |
|---|---|---|
| u1 v2 | PASS（warn） | 强化 prompt 后：8fps 嘴部特写 `review/u1_v2_mouth_zoom.jpg` 全程闭唇、未见张合口型；25fps `review/u1_v2_face25.jpg` 同步。STT：林晚声线「风波平息后的日子，我的一切似乎恢复了正常。」[0.60–4.56s]，logprob −0.160、nsp 0.009；响度 −18.6 LUFS / TPK −7.3 dBFS。warn：『目光明确落向咖啡杯』略弱，主要垂眼看向桌面；敲键盘→停手→抬眼的主情绪成立。 |
| u2 | PASS | 沿用 v1：顾深经过、脚步放缓、侧头看她；林晚抬头对视→垂下眼；他继续走远。STT [1.02–4.66s] 第二句命中；无 BGM 迹象。 |
| u3 | PASS | 沿用 v1：顾深看手机、蹙眉、握紧；STT [0.58–4.70s] 第三句命中；顾深未开口。 |

- v2 证据：`review/u1_v2_face25.jpg`、`review/u1_v2_mouth_zoom.jpg`、`review/u1_sheet10.jpg`（新）、`seg_sheet30.jpg`（新）。
- v1 REJECT 留档：`raw/u1.v1.mp4`、`review/u1_v1_mouth_zoom.jpg`、`review/u1_v1_face25.jpg`、`review/u1_v1_mouth25.jpg`；未删失败 attempt。
- 字幕入点（最终）：u1 0.60–4.56；u2 6.02–9.66；u3 10.58–14.70（STT 实测，绝对值）。
- 总花费：首帧 3×$0.001 + 视频 3×$0.0095（v1）+ u1 重试 1×$0.0095 = $0.041；≤ hardCap $0.06；u2/u3 未重做。
