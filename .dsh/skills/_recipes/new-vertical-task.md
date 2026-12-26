# Recipe · 新增竖屏 15 秒任务

## 场景
要为同一章做 9:16 竖屏版，复用同一条 HappyWan Lite 低价链，而不是新建技能。

## 调用顺序
`xl-workorder-init → xl-storyboard-beats → xl-storyboard-prompts → xl-unit-plan → xl-firstframe → xl-video-gate → xl-happywan → xl-clip-review → xl-stitch → xl-production-log → xl-verify-evolve`

1. 新建**独立工作单**（`xl-workorder-init --aspect 9:16`），不覆盖原来的 16:9 工作单。⚠ 现行 schema 的 id 只接受 `chN_segSS` 主版、产物路径也按段名走：做同段竖屏变体前先跟用户定好变体 id 和独立输出目录，并同步扩 schema / 路径，别直接手改或复用主版 id。
2. `xl-storyboard-beats` / `xl-storyboard-prompts` 按竖屏重排构图（双人戏用过肩 / 正反打，别复用横屏大广角）。
3. `xl-unit-plan` 设 `params.aspectRatio="9:16"`，仍是 3×5 秒、HappyWan Lite 480P（支持 16:9 / 9:16 / 1:1）。
4. 首帧 / 字幕按 9:16 出；字幕左右安全边距加大；其余步骤不变。

## 输入输出
- 输入：原 `beats.md` 剧情、`params.aspectRatio=9:16`、首帧 9:16
- 输出：独立工作单 + 独立产物目录；原 16:9 文件不动

## 验收
- 新工作单 `aspectRatio=9:16`；首帧、3 条 clip、成片都是 9:16（480p 下通常 480×854）
- 成片 15.000s、3×5 秒；字幕在竖屏安全区；原 16:9 成片校验不受影响
- 成本仍为 3×$0.0095 + 首帧；要换模型/升档先报预算确认
