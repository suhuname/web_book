# CASE-20261225 · ch11_seg02《早啊，林晚》：内心独白声线新规首试 + content_policy 改词 + 字幕全局秒修正

- 主题：用户「用改的试着生成第十一章的第二个片段」。3×5s HappyWan Lite 480P，$0.0305（首帧 .002 + 视频 .0285）。3/3 PASS。
- 内容：接 seg01 楼下闭眼结尾。u1 楼下中景：周明拎两杯咖啡从身后走近喊「早啊，林晚！」→林晚睁眼回头「……早。」→周明「怎么不上去？电梯到了。」；u2 电梯内中景：周明安静看电梯门，林晚垂眼松手，画外第一人称内心独白「我暗暗松了口气——至少不用独自面对那扇门后面的一切。」；u3 电梯内近景：周明侧头语气随意「对了，顾总今天早上来得很早，六点多就到了。」「也不知道昨晚睡没睡好。」说完轻看林晚，林晚睫毛/视线垂下。周明深灰西装+白衬衫黑领带+圆框眼镜+工牌（新增 ref-zhouming，全章共用）。
- 新规：u2 为第一次真正用 2026-12-25 晚 voice-cast「内心独白声线」原句（更轻更内收/气声更多/更重回音混响）进入生成；u1/u3 现场对白写「干声、无回音」。
- 偏差 1（首帧）：u2 v1 OpenDesign media generation timed out（220s；无输出→$0）→记 att-frame-u2-1 failed；同档重试 attempt 2 成功（118s，$0.001）。
- 偏差 2（content_policy）：u2 视频按原句提交 2 次 content_policy_violation（约30s；均无产出$0；第2次为平台自动同 prompt 重试）。回 xl-unit-plan 改「更温和、更简洁的同义措辞」：去「气声更多」「牙齿不外露」等重复口型细节，改「更轻、更内收，气息更柔，语速更慢，音量更小」「安静放松」「嘴唇闭合、不对口型，全程不张嘴」；保留「回音明显更重/空灵的空间混响/尾音清楚的余响」、独白原文；同步 canvas node prompt；notes.rework + _backup_v1/u2-prompt-v1.txt + prompts.md 注记。复闸（attempt 3/3）后成功（226s，$0.0095）。u1 238s、u3 174s 各首试成功。
- 偏差 3（字幕，已修）：review 把 u2 subtitleTimings 写成 unit 内相对秒 0.56–4.90；stitch 按全局 sort 后与 u1 字幕重叠。改全局 5.56–9.90 重 stitch；wrong ASS/成片/preview 留档 _backup_wrong_subtitle_offset/，review.md 加修正注记；未交付错版。教训：subtitleTimings 是全局秒，写 review 时加 uStart。
- 验证：STT small 3/3 逐字命中（林晚→林婉同音；省略号/破折号被转写忽略）；u2 5fps 25 格面部放大闭唇无说话口型；u1 对白口型；u3 周明说、林晚闭嘴。负向压配乐，无 BGM；原带 AAC 保留。audio-qc：u1 −18.5 / u2 −18.7 / u3 −18.6 / final −18.7 LUFS，真峰值 −6.1/−6.2/−6.0/−6.1 dBFS → final 偏轻 warn。
- warn/待观察：回音/混响「比现场对白更重」属主观听感，自动 STT/波形无法量化（尾音短，无明显离散回声重复）；按新规记 clip-review warn，建议人耳复听 u2.mp4。4 次失败/重试均未扣费；costUsd .0305 = attempts 合计（9 条）；余额差 .043 因另一 session 同时做 seg01 v2 不可归因，matched=false。
- 产物：workorder data/workorders/ch11_seg02.json；data/xl/ch11/seg02/*；assets/renders/ch11/ch11_seg02_15s.mp4 + .ass + _preview*.png；章节画布 s02-final（assets/videos/ch11_seg02_15s-a8a3b8.mp4）。STATUS 102/102，memory 2026-12-25-012。
