#!/usr/bin/env node
// xl-ambient-sound 静态闸门：只读工作单与 ambience.md，不调模型、不花钱
// 用法: node .dsh/skills/xl-ambient-sound/scripts/check-ambient.mjs data/workorders/<id>.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const woArg = process.argv[2] || '';
if (!woArg) {
  console.error('用法: node check-ambient.mjs data/workorders/<id>.json');
  process.exit(2);
}
const woPath = path.isAbsolute(woArg) ? woArg : path.join(ROOT, woArg);
const errors = [];
const oks = [];
const ok = (s) => oks.push(s);
const fail = (s) => errors.push(s);
const readText = (p) => fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;
const abs = (p) => path.isAbsolute(p) ? p : path.join(ROOT, p);

if (!fs.existsSync(woPath)) {
  console.error('缺工作单: ' + woPath);
  process.exit(2);
}
let wo;
try { wo = JSON.parse(readText(woPath)); } catch (e) {
  console.error('工作单不是合法 JSON: ' + e.message);
  process.exit(2);
}

const units = Array.isArray(wo.units) ? wo.units : [];
const policy = wo.params?.audioPolicy;
const hasSoundscape = units.some((u) => u && u.soundscape && typeof u.soundscape === 'object');
const hasDialogue = units.some((u) => (u.dialogues || []).some((d) => d && nonEmpty(d.text)));

console.log('== check-ambient: ' + (wo.id || '(无 id)') + ' ==');
if (!hasSoundscape) {
  if (policy === 'native-soundscape' || policy === 'native-audio') {
    fail(`audioPolicy=${policy} 但 units[] 没有 soundscape`);
    for (const s of errors) console.log('  ✘ ' + s);
    process.exit(1);
  }
  console.log(`  本段未设计环境音（audioPolicy=${policy || '(未填)'}），不需要 xl-ambient-sound。`);
  console.log('\n结论：跳过（无环境音设计）');
  process.exit(0);
}

if (policy === 'native-soundscape' || policy === 'native-audio') ok('audioPolicy = ' + policy);
else fail(`有 soundscape 但 audioPolicy 不是 native-soundscape / native-audio（当前 ${policy}）`);
if (hasDialogue && policy !== 'native-audio') {
  fail('本段有对白：必须用 native-audio 同时过 xl-dialogue-voice，不能只写 native-soundscape');
}

let eventCount = 0;
for (const u of units) {
  const uid = u.id || '(无 id)';
  const s = u.soundscape;
  if (!s || typeof s !== 'object') { fail(`${uid} 缺 soundscape（同段每个 unit 都要有 bed）`); continue; }
  for (const k of ['bed', 'level', 'mix']) if (!nonEmpty(s[k])) fail(`${uid}.soundscape 缺 ${k}`);
  if (!Array.isArray(s.events)) { fail(`${uid}.soundscape.events 必须是数组`); continue; }
  if (u.generateAudio !== true) fail(`${uid} 有 soundscape 但 generateAudio 不是 true`);
  if (nonEmpty(u.prompt) && nonEmpty(s.bed) && !u.prompt.includes(s.bed)) {
    fail(`${uid}.prompt 没有原样包含 soundscape.bed`);
  }
  const neg = u.negativePrompt || '';
  if (!/(配乐|背景音乐)/.test(neg)) fail(`${uid}.negativePrompt 没压「配乐 / 背景音乐」`);
  if (!/旁白/.test(neg)) fail(`${uid}.negativePrompt 没压「旁白」`);
  const dur = Number(u.durationSec);
  for (const [j, ev] of s.events.entries()) {
    eventCount += 1;
    const tag = `${uid}.soundscape.events[${j}]`;
    if (!ev || typeof ev !== 'object') { fail(`${tag} 不是对象`); continue; }
    for (const k of ['source', 'action', 'distance', 'level', 'cue']) {
      if (!nonEmpty(ev[k])) fail(`${tag} 缺 ${k}`);
    }
    const a = Number(ev.atSec), sp = Number(ev.spanSec);
    if (!Number.isFinite(a) || !Number.isFinite(sp) || a < 0 || sp <= 0 || a + sp > dur + 1e-9) {
      fail(`${tag} 时机不合法: atSec=${ev.atSec} spanSec=${ev.spanSec}（应落 0–${dur}s）`);
    }
    if (nonEmpty(ev.cue)) {
      if (nonEmpty(ev.source) && !ev.cue.includes(ev.source)) fail(`${tag}.cue 没写声源原词「${ev.source}」`);
      if (nonEmpty(u.prompt) && !u.prompt.includes(ev.cue)) fail(`${tag}.cue 原文没有进 ${uid}.prompt`);
    }
  }
}
if (!errors.some((e) => e.includes('soundscape'))) ok(`soundscape 字段齐全（${units.length} unit / ${eventCount} 条拟音事件）`);

const ambRel = wo.source?.ambienceFile;
if (!nonEmpty(ambRel)) fail('缺 source.ambienceFile（应指向 data/xl/chN/segSS/ambience.md）');
else if (!fs.existsSync(abs(ambRel))) fail('ambience.md 不存在: ' + ambRel);
else {
  const md = readText(abs(ambRel));
  let missing = 0;
  for (const u of units) {
    if (nonEmpty(u.id) && !md.includes(u.id)) { fail(`ambience.md 没写 unit ${u.id}`); missing++; }
    if (nonEmpty(u.soundscape?.bed) && !md.includes(u.soundscape.bed)) { fail(`ambience.md 没写 ${u.id} 的 bed`); missing++; }
  }
  if (!missing) ok('ambience.md 存在，覆盖全部 unit 与 bed');
}

for (const s of oks) console.log('  ✔ ' + s);
for (const s of errors) console.log('  ✘ ' + s);
console.log(errors.length ? `\n结论：未通过（${errors.length} 项）` : '\n结论：通过（静态；仍需 OpenTV descriptor 探测 + 生成后验声）');
process.exit(errors.length ? 1 : 0);
