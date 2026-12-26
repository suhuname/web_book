# ch14_seg14 《楼下等你》片段验收（xl-clip-review，v5c）

- 时间：2026-12-26T19:06:33.678Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -31.5dB；u2 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -32.8dB；u3 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -37.5dB
- 画面：最终 raw 逐 unit 目视 2fps 10 格接触表（`review/u{1,2,3}_sheet10.jpg`），真实观察与保留项见本文件补充记录；角色/服装/构图与无烧录字幕、无台标水印亦已检查。本脚本只自动核规格、音轨、非静音与接触表存在，不替代人工目视。
- 声音：保留 HappyWan 原带 AAC 48k stereo；volumedetect mean 见规格。本地 faster-whisper small 无 initial_prompt 逐词抽听 + Silero VAD + PCM 能量复核，证据在 `temp/xl-ch14-v5c/stt/stt.json`、`temp/xl-ch14-v5c/logs/voice-qc.*`、`voice-spectral-qc.*`、`vad-check-v5c.json`。只有 spoken unit 要求人声；旁白与手机消息是后期字幕，不要求、也不应当被读出来。
- 字幕：由 xl-stitch 后期烧录；v5：旁白 subtitle / subtitleTimings[].text 用全角方头括号【…】、只上字幕不念；现场对白不加括号；本批无 inner。手机消息用 Style Message，显示「发送者：原文」且发送者名加粗。本段 u1 narration + 顾深 message、u2/u3 narration；旁白只上字幕、不念；u1 的 message 沿用 ch11 消息卡 Style Message，显示「顾深：我在楼下等你。」，发送者名加粗，只上字幕无消息语音；无 spoken、无 inner、无 Elevated。
- 本批异常：seg12/u1 首次生成 90s 后平台返回 content_policy_violation、未产出 clip；同档重试及最终收口见 workorder.attempts 与本目录 review 补充记录，旧失败不回改。
- 回炉 / 拒收历史见 workorder.attempts、checks 与本目录 review-round*.md（如有）。

## 逐单元

- **u1 PASS**（attempt 1）— 林晚把文件收进帆布包、拉好拉链，桌角的手机忽然轻轻一震亮起柔光；她停下手拿起来看，屏幕虚化无字，眼里浮起一点了然的期待。｜台词：旁白（只上字幕）「下班时分，林晚收拾好东西，手机屏幕又亮了。」 / 顾深·消息（只上字幕）「我在楼下等你。」｜clip：`assets/renders/ch14/seg14/raw/u1.mp4`｜接触表：`data/xl/ch14/seg14/review/u1_sheet10.jpg`
- **u2 PASS**（attempt 1）— 林晚拎着帆布包走出公司玻璃大门，脚步在台阶下慢慢放缓；老榕树浓密的阴影里，顾深穿着深蓝衬衫站着，侧过身朝她望来。｜台词：旁白（只上字幕）「林晚走到楼下，看见顾深正站在老榕树的阴影里。」｜clip：`assets/renders/ch14/seg14/raw/u2.mp4`｜接触表：`data/xl/ch14/seg14/review/u2_sheet10.jpg`
- **u3 PASS**（attempt 1）— 夕阳低低地斜照，老榕树下顾深的身影在石板地上被拉成一道很长的影子，一路延伸到林晚脚边；林晚拎着包低头看着那道影子，睫毛被金光染亮。｜台词：旁白（只上字幕）「夕阳把顾深的影子拉得很长。」｜clip：`assets/renders/ch14/seg14/raw/u3.mp4`｜接触表：`data/xl/ch14/seg14/review/u3_sheet10.jpg`

## 备注

- 每 unit 必须严格约 5 秒、854×480、h264 + AAC 48k 双声道；文件不存在、时长违规或静音即不通过本脚本。
- 抽帧接触表用于人/脸/衣着/构图/是否有文字；STT 逐字抽检另记；最终烧录字幕以 review 补充记录及字幕 timing 为准。

## v5c 人工复核补记（真实观察）

| 单元 | 最终 raw 目视（接触表 + 关键原尺寸帧） | 最终 raw 声音抽检 |
|---|---|---|
| u1 | 夕阳办公室，林晚米白衬衫白 T；先把文件/纸张收进米色托特包，手伸向桌面深色手机。细抽 24fps 帧：n=96≈4.00s 手指已触到平放手机，n=98≈4.08s 手机离桌抬起，n=100≈4.17s 已举在手中，随后持机看向屏幕。背景工位、电脑暖光一致；无叠影/水印，无可辨屏幕正文。保留项：手机是深色机背/屏幕未见清晰自发光，剧情上的「亮了」由旁白字幕承载。 | STT 0 段；VAD 0 段；PCM overall -28.5dB。全段无人物朗读、无消息提示音被转成语音；手机消息只字幕卡不念。 |
| u2 | 下班楼外，玻璃门/人行道/老榕树。林晚米白外套灰裤、拎米色托特包走近，顾深深蓝衬衫黑裤、袖口挽起站在树荫边；二人对视，镜头轻移，环境行人与车辆稳定。衣装与前后段连续，无穿模/叠影/烧字。 | STT 0 段；VAD 0 段；PCM overall -29.9dB。旁白不朗读。 |
| u3 | 夕阳铺满楼外广场，顾深在榕树旁较远、林晚在前景；地上可见人被拉长的斜影，暖金色和树影明显。镜头缓缓靠近林晚侧脸，末段焦点落到她并继续前行，顾深退到左缘/画外。保留项：后半构图重心从顾深长影转给林晚，属叙事重心偏移；长影在前中段真实可见，无畸变/烧字。 | STT 仅低置信「謝謝」avg -1.748/nsp .564，无效；VAD 0 段；PCM overall -34.6dB/峰值 -11.3dB。旁白不朗读。 |

- 消息校时是唯一非 spoken 的时段调整：u1 初排卡 3.64–4.65 在实测画面里林晚尚在收拾、手机还平放，明显早约0.4s；最终改为 4.00–4.98（0.98s），紧贴触机拿起并持续到仍看着手机。只上字幕、不编造提示音，不宣称屏幕像素发光；原发送者/原文/displayText/style 不变，见 apply-stt-timings-v5c.mjs 与 notes。其余旁白均保留初排。
- 本段成本 $0.0315 = 首帧 $0.003 + 3 条视频 $0.0285；无重试/拒收。
