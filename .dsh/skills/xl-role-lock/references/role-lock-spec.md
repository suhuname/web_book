# xl-role-lock 规范

## 什么时候加载

`xl-storyboard-beats` / `xl-firstframe` / `xl-video-gate` / `xl-clip-review` 都要拿 `assets/role/` 的定妆图和 `assets/manifest.json` 当“锁脸、锁服装”的真源，但新角色 / 新服装版本出现时没人出图。缺图、缺 lock 登记时才加载本技能；已有图直接用。

## manifest 结构（只读这一段就够）

```json
"characters": {
  "1": {
    "name": "林晚",
    "slug": "linwan",
    "dir": "assets/role",
    "variants": ["A 日常", "B 雨夜", "G 入职", "H 周末采风"],
    "locks": [
      { "view": "face", "variant": "基准", "file": "assets/characters/linwan/lock_face.jpg", "source": "…" },
      { "view": "full", "variant": "采风 H", "file": "assets/role/林晚_全身_采风.png", "source": "…" }
    ]
  }
}
```

- `view`: `face`（面部锁）或 `full`（全身定妆）。
- `variant`: beats / prompts 里用的服装版本名；`variants[]` 是给调度看的版本清单。
- `file`: 相对项目根的 `/` 路径；`source`: 来源（日期、模型、一句话）。
- 既有历史条目可能有重复 / 历史命名不一致：**只追加，不重写历史条目**。

## 文件命名

`assets/role/<角色名>_全身_<版本>.png`（例 `assets/role/林晚_全身_采风.png`）；同一版本要改图 → 另存 `..._v2.png` 并追加新 lock，旧文件留着。
尺寸：3:4 全身正面（现库为 1380×1840），白底、统一光、无文字。

## 出图与验收

- 默认档：`opendesign:nano-banana-3-lite` / 1K / 3:4，参考图生图（同角色 `lock_face` 或已有全身）；约 $0.001/张（以平台实际扣费为准）。换 `seedream-5.0-flash` 等贵档约 $0.018/张 → 先报预算等用户确认。
- 每张 attempt 记 `{model, costUsd, refs[], verdict, reason}` 到 `data/xl/roles/<角色>_<版本>.md`。
- 验收硬项：脸对得上 `face` 锁；服装件数 / 颜色 / 领口 / 发型对；全身不裁脚；无文字 / 水印 / 多手 / 多余人。
- 最多重做 2 次；仍不过 → `blocked` 报告，不追加重试。
- 默认**不**进画布 / 不做成片首帧；本技能只落参考图。

## 旧工具

`tools/gen-portrait.py` 读 `data/shots/portraits.json`，是旧 write_book 时代的路子，新 xl 链不引用它；别拿它当新流程入口。

## 自检脚本

`node .dsh/skills/xl-role-lock/scripts/check-role.mjs <角色名|id|all>`：

- 每个 `locks[]` 的 `file` 必须存在（fail）；
- `assets/role/` 下的 `view:"full"` 定妆图用 ffprobe 读宽高，比例必须是 3:4（±0.02）；`assets/characters/` 的旧库参考图（横向 2496×1664）只查存在，不按 3:4 判；
- 缺 `view` / `variant` / `file` / `source` 字段 fail；
- 同名 `view:"full"` + `variant` 有多条只 warn（历史条目），不改数据；
- 没有 lock / 没有 `assets/role/` 3:4 full 图的角色只 warn（现有许知秋、阿凯就是空的）。
- 通过 / 警告不影响退出码，只有 fail 退出 1。
