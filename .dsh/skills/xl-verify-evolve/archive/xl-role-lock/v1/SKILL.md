---
name: xl-role-lock
description: 给新角色或换装版本定妆并登记素材。
version: 1
---

# xl-role-lock

> 只做一件事：给缺定妆图的角色 / 服装版本补一张能锁脸的定妆图，并登记进 `assets/manifest.json`。只补素材，不出片。

## 接口卡
- **读**：`assets/manifest.json`（`characters[].locks[]` / `variants[]`）、`assets/role/`、`data/outline.md` 或 `data/xl/ch{N}/seg{SS}/beats.md` 的服装需求、已有面部 / 全身参考
- **写**：`assets/role/<角色>_全身_<版本>.png`；`assets/manifest.json` 的 `characters.<id>.locks[]` 追加条目 + `variants[]`（需要时）+ `updated`；`data/xl/roles/<角色>_<版本>.md` 验收记录
- **不做**：不生成首帧 / 视频；不改已有锁定图（新版本另存）；不删旧版本；不造人物设定（缺设定回 `xl-write-outline`）

## 步骤
1. **查缺口**：读 `assets/manifest.json`，按服装需求找该角色 `view:"full"` 且 `variant` 对得上的 lock。有且文件在 → 只读复用，不重做；缺 → 本技能补。
2. **定版本**：写清角色名、服装版本名（与 beats / prompts 的叫法一致）、发型、服装逐件、配饰、妆造；登记前确认 `variants[]` 有这个名字。
3. **出图**：参考图生图优先（同角色 `lock_face` / 已有全身）；3:4 全身正面、白底统一光、画面无文字；默认与 `xl-firstframe` 同档（`opendesign:nano-banana-3-lite`，1K，约 $0.001/张），换贵档先报预算等用户确认；每张 attempt 记费用。
4. **验图**：脸 = 面部锁、服装逐件对、发型对、全身不裁脚、无文字 / 多手 → 过；不过最多重做 2 次，仍不过 blocked 报告。
5. **登记**：文件落 `assets/role/`；`manifest.characters.<id>.locks[]` 追加 `{view:"full", variant:"<版本>", file:"assets/role/<角色>_全身_<版本>.png", source:"<日期 + 模型 + 一句>"}`；`variants[]` 补版本名；更新 `updated`。
6. **验收**：`node .dsh/skills/xl-role-lock/scripts/check-role.mjs <角色名|id|all>` 通过；把这次用了哪些参考、模型、花费写进 `data/xl/roles/<角色>_<版本>.md`，再交 `xl-firstframe`。

## 硬规则
- 先复用已有 lock；缺才生成；一条 `view:"full"` + `variant` 只对应一张当前有效图。
- 不覆盖旧文件：新版本另存新文件名，并只在 `locks[]` 追加。
- 定妆图是参考真源，不进成片；画面文字 / 水印 0 容忍。
- 花钱按最低价生图档；换模型 / 升档先报预算并经用户确认。
- 字段、命名、manifest 结构见 `references/role-lock-spec.md`。
