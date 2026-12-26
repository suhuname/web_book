#!/usr/bin/env node
// 静态回归：55 个 xl-* 技能是否齐全、description 是否够短、主文件是否够短、接口卡 / references 是否存在；
// 并核对 .dsh/agents/skill-index.md 的索引总数 / 分组计数 / description 与 STATUS.md 的版本行（单一真源对账）。
// 2026-12-26 token 优化：技能索引从 AGENTS.md 拆到 .dsh/agents/skill-index.md；AGENTS.md 必须 ≤5000 字符。
// 用法: node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncHermesLinks } from '../../xl-skill-authoring/scripts/sync-hermes-links.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const SK = path.join(ROOT, '.dsh', 'skills');

const groups = {
  film: [
    'xl-storyboard-beats', 'xl-storyboard-prompts', 'xl-unit-plan', 'xl-dialogue-voice', 'xl-ambient-sound',
    'xl-clip-bridge', 'xl-firstframe', 'xl-video-gate', 'xl-happywan', 'xl-clip-review', 'xl-stitch',
    'xl-production-log', 'xl-verify-evolve', 'xl-workorder-init', 'xl-role-lock', 'xl-narration-to-inner', 'xl-music-removal',
    'xl-subtitle-parens',
  ],
  write: [
    'xl-write-brief', 'xl-write-outline', 'xl-write-draft', 'xl-write-revise', 'xl-write-check',
    'xl-write-sync', 'xl-write-insert', 'xl-write-backup', 'xl-write-log',
  ],
  web: [
    'xl-web-map', 'xl-web-data', 'xl-web-server', 'xl-web-editor', 'xl-web-reader', 'xl-web-deploy', 'xl-web-debug',
  ],
  old: ['xl-old-map', 'xl-old-storage', 'xl-old-render', 'xl-old-ui', 'xl-old-debug'],
  canvas: [
    'xl-canvas-read', 'xl-canvas-create', 'xl-canvas-edit', 'xl-canvas-layout',
    'xl-canvas-wire', 'xl-canvas-run', 'xl-canvas-check', 'xl-canvas-remove',
  ],
  meta: ['xl-skill-authoring', 'xl-skill-compose'],
  context: ['xl-context-pack', 'xl-context-budget', 'xl-tool-scope', 'xl-flow-run', 'xl-reasoning-tier', 'xl-subagent-budget'],
};
const required = Object.values(groups).flat();
const errors = [];
const oks = [];
const ok = (s) => oks.push(s);
const fail = (s) => errors.push(s);
const descById = new Map();
const versionById = new Map();

// 1) 49 个技能 + 短 description + 短主文件 + 接口卡 + references
const descCounts = [];
for (const id of required) {
  const skillFile = path.join(SK, id, 'SKILL.md');
  if (!fs.existsSync(skillFile)) { fail(`缺 SKILL.md: ${id}`); continue; }
  const text = fs.readFileSync(skillFile, 'utf8').replace(/^\uFEFF/, '');
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) { fail(`${id}: 缺 frontmatter`); continue; }
  const name = (fm[1].match(/^name:\s*(.+)$/m) || [])[1]?.trim();
  const desc = (fm[1].match(/^description:\s*(.+)$/m) || [])[1]?.trim() || '';
  const ver = (fm[1].match(/^version:\s*(\d+)\s*$/m) || [])[1];
  if (name !== id) fail(`${id}: frontmatter name=${name}`);
  if (!ver) fail(`${id}: frontmatter 缺整数 version`);
  else versionById.set(id, Number(ver));
  descById.set(id, desc);
  const len = [...desc].length;
  descCounts.push(`${id}(${len})`);
  if (len < 10 || len > 30) fail(`${id}: description 长度 ${len} 不在 10–30 字符: ${desc}`);
  if (!/。$/.test(desc)) fail(`${id}: description 不是一句话（缺句号）: ${desc}`);
  const bytes = Buffer.byteLength(text, 'utf8');
  if (bytes > 4096) fail(`${id}: SKILL.md ${bytes} bytes > 4096（主文件要短；细节放 references/）`);
  if (!/##\s*接口卡/.test(text)) fail(`${id}: 缺「## 接口卡」`);
  if (/\.roo\/skills/.test(text)) fail(`${id}: 还有旧 .roo/skills 路径`);
  // references 指向的文件必须存在
  const refs = [...new Set([...text.matchAll(/`(references\/[^`]+)`/g)].map((m) => m[1]))];
  if (!refs.length) fail(`${id}: SKILL.md 没有指向 references/（详细规范应外置）`);
  for (const r of refs) {
    if (!fs.existsSync(path.join(SK, id, r))) fail(`${id}: 引用的 ${r} 不存在`);
  }
}
ok(`${required.length} 个 xl-* 技能齐全（影视 18 + 上下文 6 + 写作 9 + 主站 7 + 旧版 5 + 画布 8 + 技能维护 2）；description：${descCounts.join(' ')}`);

// 2) 不多不少：active 顶层技能目录必须正好是这 49 个
const activeDirs = fs.readdirSync(SK, { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith('_'))
  .map((e) => e.name)
  .sort();
const extra = activeDirs.filter((n) => !required.includes(n));
const missing = required.filter((n) => !activeDirs.includes(n));
if (extra.length) fail(`多出来的 active 技能目录: ${extra.join(', ')}`);
if (missing.length) fail(`缺少的 active 技能目录: ${missing.join(', ')}`);
if (!extra.length && !missing.length) ok(`active 技能目录正好 ${required.length} 个，没有旧技能残留`);

// 2b) 技能索引（2026-12-26 起在 .dsh/agents/skill-index.md）对账：总数 / 分组计数 / description / 技能名
const agentsPath = path.join(ROOT, '.dsh', 'agents', 'skill-index.md');
if (!fs.existsSync(agentsPath)) fail('缺 .dsh/agents/skill-index.md');
else {
  const agents = fs.readFileSync(agentsPath, 'utf8');
  const totalM = agents.match(/## 小技能索引（(\d+) 个/);
  if (!totalM) fail('skill-index.md 缺「## 小技能索引（N 个）」');
  else if (Number(totalM[1]) !== required.length) fail(`skill-index.md 索引总数 ${totalM[1]} ≠ ${required.length}`);
  else ok(`skill-index.md 索引总数 = ${required.length}`);
  const labelMap = { '影视化线': 'film', '上下文优化线': 'context', '技能维护线': 'meta', '写作线': 'write', '主站维护线': 'web', '旧版维护线': 'old', 'OpenTV 画布维护线': 'canvas' };
  let groupOk = true;
  for (const [label, key] of Object.entries(labelMap)) {
    const m = agents.match(new RegExp('^### ' + label + '（(\\d+) 个）', 'm'));
    if (!m) { fail(`skill-index.md 缺分组标题: ${label}（N 个）`); groupOk = false; }
    else if (Number(m[1]) !== groups[key].length) { fail(`skill-index.md ${label} 计数 ${m[1]} ≠ ${groups[key].length}`); groupOk = false; }
  }
  if (groupOk) ok('skill-index.md 分组计数与 groups 一致');
  for (const id of required) if (!agents.includes(id)) fail(`skill-index.md 索引缺技能: ${id}`);
  let descChecked = 0;
  for (const id of required) {
    if (groups.old.includes(id)) continue; // 旧版 5 个在索引里成组列出，没有 description 列
    if (!agents.includes('| ' + descById.get(id) + ' |')) fail(`skill-index.md description 与 ${id} 的 frontmatter 不一致: ${descById.get(id)}`);
    else descChecked++;
  }
  ok(`skill-index.md description 与 frontmatter 对齐（${descChecked} 个；旧版 5 个成组列出不核）`);

  // 2b2) 常驻入口瘦身：AGENTS.md ≤5000 字符；分家后的按需文件存在
  const rootAgents = path.join(ROOT, 'AGENTS.md');
  if (!fs.existsSync(rootAgents)) fail('缺 AGENTS.md（常驻入口）');
  else {
    const ra = fs.readFileSync(rootAgents, 'utf8');
    const chars = [...ra].length;
    if (chars > 5000) fail(`AGENTS.md ${chars} 字符 > 5000（拆分后的常驻上限）`);
    else ok(`AGENTS.md 常驻入口 ${chars} 字符 ≤5000`);
    for (const need of ['## 影视化价格铁律（2026-12-25 起）', '.dsh/agents/skill-index.md', '.dsh/agents/context-protocol.md']) {
      if (!ra.includes(need)) fail(`AGENTS.md 缺指针 / 铁律: ${need}`);
    }
    for (const f of ['skill-index.md', 'context-protocol.md', 'workorder-bus.md', 'directory.md', 'who-does-what.md', 'verify-evolve.md', 'progress.md']) {
      if (!fs.existsSync(path.join(ROOT, '.dsh', 'agents', f))) fail(`缺 .dsh/agents/${f}`);
    }
  }
}

// 2c) STATUS.md 版本表 ↔ frontmatter version
const statusPath = path.join(SK, '_evolution', 'STATUS.md');
if (!fs.existsSync(statusPath)) fail('缺 _evolution/STATUS.md');
else {
  const statusText = fs.readFileSync(statusPath, 'utf8');
  const verRows = new Map();
  for (const line of statusText.split(/\r?\n/)) {
    const m = line.match(/^\|\s*(xl-[a-z0-9-]+)\s*\|\s*(\d+)\s*\|/);
    if (m) verRows.set(m[1], Number(m[2]));
  }
  if (!verRows.size) fail('STATUS.md 缺技能版本表');
  for (const id of required) {
    if (!verRows.has(id)) fail(`STATUS.md 技能版本表缺 ${id}`);
    else if (verRows.get(id) !== versionById.get(id)) fail(`STATUS.md ${id} 版本 ${verRows.get(id)} ≠ frontmatter ${versionById.get(id)}`);
  }
  for (const id of verRows.keys()) if (!required.includes(id)) fail(`STATUS.md 有未登记的技能版本行: ${id}`);
  if (verRows.size && verRows.size === required.length) ok(`STATUS.md 版本表覆盖 ${required.length} 个技能且版本与 frontmatter 一致`);
}

// 3) shared / recipes / evolution
for (const rel of [
  '_shared/workorder.md', '_shared/workorder.schema.json',
  '_recipes/redo-single-5s-unit.md', '_recipes/resubtitle-only.md', '_recipes/new-vertical-task.md',
  '_evolution/STATUS.md', '_evolution/CHANGELOG.md',
]) {
  if (!fs.existsSync(path.join(SK, rel))) fail(`缺共享文件: .dsh/skills/${rel}`);
}
try {
  JSON.parse(fs.readFileSync(path.join(SK, '_shared', 'workorder.schema.json'), 'utf8'));
  ok('workorder.schema.json 是合法 JSON');
} catch (e) { fail('workorder.schema.json 非法 JSON: ' + e.message); }

// 4) 旧 5 本技能已从 active 移除，原文归档在 _archive/legacy-skills/
for (const oldId of ['web-book-apply', 'write-book-apply', 'write-book-content', 'write-book-storyboard', 'write-book-video-prod']) {
  if (fs.existsSync(path.join(SK, oldId))) fail(`旧技能还在 active: ${oldId}`);
  if (!fs.existsSync(path.join(SK, '_archive', 'legacy-skills', oldId, 'SKILL.md'))) fail(`旧技能归档缺失: ${oldId}`);
}
ok('旧 5 本技能已移出 active，原文与 memory 在 _archive/legacy-skills/');

// 5) SKILL.md 里不允许出现项目外绝对路径（写书旧项目路径除外——xl-old-* 需要指到 E:\Project\write_book）
let absHits = 0;
for (const id of required) {
  const t = fs.readFileSync(path.join(SK, id, 'SKILL.md'), 'utf8');
  if (/E:\\Project\\(?!web_book_new|write_book)/.test(t)) { absHits++; fail(`${id}: 出现项目外绝对路径`); }
}
if (!absHits) ok('SKILL.md 无多余绝对路径');

// 6) Hermes 项目技能层外链（.hermes/skills）：新技能自动补链，再核对每个 active 技能都能被 Hermes 看见
{
  const r = syncHermesLinks({ root: ROOT });
  if (r.skipped) ok('.hermes/skills 未接入（跳过 Hermes 外链同步）');
  else {
    if (r.created.length) ok(`Hermes 外链自动补上 ${r.created.length} 个: ${r.created.join(', ')}`);
    for (const e of r.errors) fail(`Hermes 外链冲突: ${e}`);
    const linksMissing = required.filter((id) => !fs.existsSync(path.join(ROOT, '.hermes', 'skills', id, 'SKILL.md')));
    if (linksMissing.length) fail(`.hermes/skills 缺外链: ${linksMissing.join(', ')}`);
    else ok(`.hermes/skills 外链覆盖 ${required.length} 个技能（不复制；含嵌套 SKILL.md 的目录只链当前版）`);
  }
}

console.log('== check-skills（静态回归） ==');
for (const s of oks) console.log('  ✔ ' + s);
for (const s of errors) console.log('  ✘ ' + s);
console.log(errors.length ? `\n结论：未通过（${errors.length} 项）` : '\n结论：通过');
process.exit(errors.length ? 1 : 0);
