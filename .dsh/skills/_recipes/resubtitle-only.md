# Recipe · 已经生成完，只换字幕

## 场景
画面和三条片段已验收通过，只想改字幕文案 / 时间 / 字号，不重新生成视频。

## 调用顺序
`xl-stitch → xl-production-log → xl-verify-evolve`

1. 读工作单里 `units[].subtitle`（或 `data/xl/ch{N}/seg{SS}/` 下的字幕源），只改字幕。
2. `xl-stitch` 用既有三个 `clips[]` 重新 concat，生成新的 `.ass` 并烧录到 `assets/renders/ch{N}/ch{N}_seg{SS}_15s.mp4`（旧版先同名留档）。
3. `xl-production-log` 记「仅字幕重做，无生成费用」；`xl-verify-evolve` 复核时长 / 分辨率 / 字幕帧。

## 输入输出
- 输入：工作单、已通过的 `clips[]`、新字幕文本
- 输出：新 `.ass` + 重烧录的 15 秒 MP4（不新增 `attempts[]`，`costUsd` 不变）

## 验收
- 成片仍为 15.000s、原分辨率；只改字幕，重新抽帧看字幕在安全区
- `costUsd` 不增加；`checks[]` 里有一次 `xl-verify-evolve` pass
- 不调用 `xl-firstframe` / `xl-happywan` / `xl-clip-review`
