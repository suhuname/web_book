# xl-workorder-init 规范

## 何时加载

新的一段（15 秒）还没有 `data/workorders/ch{N}_seg{SS}.json` 时，第一个加载它。
已有同 id 工作单：**不重跑、不覆盖**；那是继续 / 重做链的事（交 `xl-skill-compose` 读现状排 route）。

## 命令

```bash
node .dsh/skills/xl-workorder-init/scripts/new-workorder.mjs --chapter 6 --segment 13 --title "我不需要你的施舍"
# 可选：
#   --aspect 9:16|1:1       默认 16:9
#   --out temp/xxx.json     仅测试用，默认写 data/workorders/ch{N}_seg{SS}.json
```

- 章节号 / 段号必须是正整数；段号 ≤ 99，文件名补两位（seg03）。
- 输入章节文件默认 `data/chapters/ch_{N}.json`；不存在就直接失败，不凭猜写单。
- 退出码：0 = 已建；1 = 参数错 / 章节缺失 / 工作单已存在；2 = 脚本读文件失败。

## 新建出什么

```json
{
  "schemaVersion": 1,
  "id": "ch6_seg13",
  "chapter": 6,
  "segment": 13,
  "title": "片段名",
  "createdAt": "…",
  "updatedAt": "…",
  "stage": "init",
  "next": ["xl-storyboard-beats"],
  "source": { "chapterFile": "data/chapters/ch_6.json" },
  "params": {
    "videoModel": "opendesign:happywan-lite",
    "resolution": "480p",
    "durationSec": 5,
    "aspectRatio": "16:9",
    "audioPolicy": "subtitle-only",
    "maxRetriesPerUnit": 2,
    "frameModel": "opendesign:nano-banana-3-lite",
    "frameResolution": "1K",
    "subtitleBurn": true,
    "subtitleConvention": "v5"
  },
  "budgetUsd": 0, "hardCapUsd": 0, "costUsd": 0,
  "units": [], "frames": [], "clips": [], "attempts": [], "checks": []
}
```

- `budgetUsd / hardCapUsd` 初始为 0：**未授权花费**；`xl-unit-plan` 按 3 首帧 + 3 视频 + 重试口径填。
- `subtitleConvention:"v5"`（2026-12-26 起新单默认）：继承 v4（内心独白字幕全角括号 `（）`；旁白 `kind:"narration"`、speaker `旁白`、第三人称、字幕 `【…】`；手机消息 `kind:"message"` 只上字幕 `发送者：原文`、不念；内心独白只写角色此刻知道的，未发生 / 预知 / 角色不知道 → 写旁白）。**v5 改动：旁白也改为只上字幕、不念**——prompt 不写旁白原文 / 旁白声线 / 朗读句，旁白不进 delivery / voiceCast / 验声，由 `xl-stitch` 后期烧【】字幕。（`subtitleConvention` 只写新单；旧 v2/v3/v4/无字段单保持原样、按各自旧规验。）
- 不写 `route`：只有 `xl-skill-compose` 写 `route`。没有 `route` 时按各技能默认 `next` 走。
- 不写 `deliverables` / `costAudit`：分别由 `xl-stitch` / `xl-verify-evolve` 写。
- 写完回读 JSON 并跑一次 `node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs <workorder>` 确认过 schema。

## 边界

- 不改 `data/chapters/`、`data/xl/`、`assets/`；不调用任何模型。
- 不做「删除 / 重置工作单」；需要重来先问用户并备份旧单。
- 竖屏变体不另起一套路径规则：当前 15 秒主链默认一段一张工作单、一套输出路径；做变体前先和用户确认独立 id / 输出目录。
