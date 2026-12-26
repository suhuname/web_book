#!/usr/bin/env node
// xl-context-pack：按 workorder + stage + 规则切片，机械生成 ≤2k token / ≤4,000 字符的最小上下文包。
// 用法: node .dsh/skills/xl-context-pack/scripts/build-pack.mjs --workorder data/workorders/<id>.json [--stage <stage>] [--goal "…"] [--note "≤5 行"] [--check]
// 只写 temp/xl-context/<id>/<stage>.md（+ .notes.txt）；不改 workorder、不调模型、不花钱。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const SKILLS = path.join(ROOT, '.dsh', 'skills');
const MAX_CHARS = 4000;
const MAX_TOKENS = 2000;
const MAX_NOTES_LINES = 5;
const MAX_NOTES_CHARS = 400;

const FALLBACK_NEXT = {
  init: 'xl-storyboard-beats', beats: 'xl-storyboard-prompts', prompts: 'xl-unit-plan', units: 'xl-firstframe',
  voice: 'xl-firstframe', ambience: 'xl-firstframe', bridges: 'xl-firstframe', frames: 'xl-video-gate',
  gate: 'xl-happywan', clips: 'xl-clip-review', review: 'xl-stitch', stitched: 'xl-production-log',
  logged: 'xl-verify-evolve', verified: null, blocked: null,
};

const args = process.argv.slice(2);
const flag = (name, def) => {
  const i = args.indexOf('--' + name);
  return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : def;
};
const has = (name) => args.includes('--' + name);

function estTokens(s) {
  let w = 0;
  for (const ch of s) w += ch.codePointAt(0) > 0x2e80 ? 1 : 0.3;
  return Math.round(w);
}
function out(obj, code = 0) { console.log(JSON.stringify(obj)); process.exit(code); }

// 批量选择器交给 batch-pack.mjs（共享规则只写一次 + 每单一行状态）。
if (['workorders', 'chapter', 'from', 'count', 'pending', 'segments'].some((n) => has(n))) {
  const r = spawnSync(process.execPath, [path.join(__dirname, 'batch-pack.mjs'), ...args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.stderr) process.stderr.write(r.stderr);
  process.exit(r.status ?? 1);
}

let woPathArg = flag('workorder');
if (!woPathArg || woPathArg === true) out({ ok: false, error: '缺 --workorder <id|path>' }, 2);
let woPath;
if (fs.existsSync(woPathArg) && fs.statSync(woPathArg).isFile()) woPath = path.resolve(woPathArg);
else if (fs.existsSync(path.join(ROOT, woPathArg)) && fs.statSync(path.join(ROOT, woPathArg)).isFile()) woPath = path.resolve(ROOT, woPathArg);
else if (!/[\\/]/.test(woPathArg)) woPath = path.join(ROOT, 'data', 'workorders', woPathArg.endsWith('.json') ? woPathArg : woPathArg + '.json');
else out({ ok: false, error: '找不到 workorder: ' + woPathArg }, 2);

if (!fs.existsSync(woPath)) out({ ok: false, error: '找不到 workorder: ' + woPath }, 2);
let wo;
try { wo = JSON.parse(fs.readFileSync(woPath, 'utf8').replace(/^\uFEFF/, '')); }
catch (e) { out({ ok: false, error: 'workorder 不是合法 JSON: ' + e.message }, 2); }

const id = wo.id || path.basename(woPath).replace(/\.json$/i, '');
const stage = String(flag('stage', wo.stage) || wo.stage || 'init');
const seq = [wo.route || [], wo.next || []].find((x) => Array.isArray(x) && x.length) || [];
let nextSkill = seq[0] || FALLBACK_NEXT[stage] || null;
let inferredNext = !seq.length && !!FALLBACK_NEXT[stage] && !!nextSkill;

const ctxDir = path.join(ROOT, 'temp', 'xl-context', id);
const outFile = path.join(ctxDir, `${stage}.md`);
const notesFile = path.join(ctxDir, `${stage}.notes.txt`);

// --note 写入 notes 文件；无 --note 时读已有 notes（模型之前补的判断）。
if (has('note')) {
  let note = flag('note', '');
  if (note === true) note = '';
  const lines = String(note).replace(/\r\n/g, '\n').split('\n').map((s) => s.trim()).filter(Boolean);
  if (lines.length > MAX_NOTES_LINES) out({ ok: false, error: `--note 最多 ${MAX_NOTES_LINES} 行（给了 ${lines.length} 行）` }, 1);
  const joined = lines.join('\n');
  if ([...joined].length > MAX_NOTES_CHARS) out({ ok: false, error: `--note 最多 ${MAX_NOTES_CHARS} 字符` }, 1);
  if (!has('check')) { fs.mkdirSync(ctxDir, { recursive: true }); fs.writeFileSync(notesFile, joined ? joined + '\n' : '', 'utf8'); }
}

let noteText = '';
if (fs.existsSync(notesFile)) {
  const raw = fs.readFileSync(notesFile, 'utf8').replace(/\r\n/g, '\n').trim();
  const lines = raw.split('\n').map((s) => s.trim()).filter(Boolean);
  if (lines.length > MAX_NOTES_LINES || [...raw].length > MAX_NOTES_CHARS) {
    out({ ok: false, error: `notes 超限（≤${MAX_NOTES_LINES} 行 / ≤${MAX_NOTES_CHARS} 字符）: ${notesFile}` }, 1);
  }
  noteText = raw;
}

const rules = JSON.parse(fs.readFileSync(path.join(SKILLS, 'xl-context-pack', 'references', 'rules-slices.json'), 'utf8'));
const conv = wo.params?.subtitleConvention || 'default';
const convRules = rules.convention[conv] || rules.convention.default || [];
const stageRules = rules.stage[stage] || [];
const must = [...rules.always, ...convRules, ...stageRules];

const n = (v) => (typeof v === 'number' ? v : Number(v) || 0);
const usd = (v) => '$' + (Math.round(n(v) * 1e6) / 1e6).toString();
const sha = crypto.createHash('sha1').update(JSON.stringify(wo)).digest('hex').slice(0, 10);
const pad2 = (v) => String(v).padStart(2, '0');
const segDir = `data/xl/ch${wo.chapter}/seg${pad2(wo.segment)}`;
const rel = (p) => { try { return path.relative(ROOT, path.resolve(p)).replace(/\\/g, '/'); } catch { return String(p).replace(/\\/g, '/'); } };

const budgetFile = path.join(ctxDir, 'budget.json');
let budget = { steps: 25, contextTokens: 450000, outputTokensPerStep: 4000, subagent: 0 };
let budgetDecision = '';
if (fs.existsSync(budgetFile)) {
  try {
    const b = JSON.parse(fs.readFileSync(budgetFile, 'utf8'));
    if (b.limits) budget = { ...budget, ...b.limits };
    if (b.lastDecision) budgetDecision = b.lastDecision;
  } catch { /* 坏的预算文件不影响打包，--check 会报 */ }
}
const kTok = (v) => (v % 1000 === 0 ? `${v / 1000}k` : String(v));

const units = Array.isArray(wo.units) ? wo.units : [];
const statusCount = {};
for (const u of units) statusCount[u.status || '?'] = (statusCount[u.status || '?'] || 0) + 1;
const unitLine = units.map((u) => `${u.id}:${u.status}${u.attemptCount ? ' att' + u.attemptCount : ''}`).join(' ');
const framesAcc = (wo.frames || []).filter((f) => f.status === 'accepted').length;
const clipsGen = (wo.clips || []).filter((c) => c.status === 'generated').length;
const clipsPass = (wo.clips || []).filter((c) => c.status === 'pass').length;
const attempts = wo.attempts || [];
const tried = attempts.map((a) => `${a.kind}/${a.unit}#${a.attempt}:${a.status}`).slice(-9).join(' ');

const lines = [];
lines.push(`# 上下文包 · ${id} · stage=${stage}`);
lines.push(`> 源指纹 ${id} · stage=${stage} · wo.updatedAt=${wo.updatedAt || '-'} · sha=${sha} · 这是本阶段唯一任务输入`);
lines.push('');
lines.push('## 目标');
lines.push(String(flag('goal', `${id}《${wo.title || ''}》：stage ${stage} → ${nextSkill || '（无下一步）'}`)).replace(/\s+/g, ' ').trim());
lines.push('');
lines.push('## 阶段');
lines.push(`- stage：${stage}（最近完成）`);
lines.push(`- next：${nextSkill || '—'}${nextSkill ? ` → 读 .dsh/skills/${nextSkill}/SKILL.md` : ''}${inferredNext ? '（route/next 为空，按 stage 推断）' : ''}`);
if (Array.isArray(wo.route) && wo.route.length) lines.push(`- route：${wo.route.slice(0, 8).join(' → ')}${wo.route.length > 8 ? ' …' : ''}`);
lines.push(`- 约定：subtitleConvention=${conv} · 画幅=${wo.params?.aspectRatio || '?'} · ${wo.params?.videoModel || '?'}@${wo.params?.resolution || '?'}×${wo.params?.durationSec ?? '?'}s · audioPolicy=${wo.params?.audioPolicy || '?'}`);
if (inferredNext) lines.push('- 注：route/next 为空，推断下一步只供导航；改 route 走 xl-skill-compose。');
lines.push('');
lines.push('## 必守');
must.forEach((r, i) => lines.push(`${i + 1}. ${r}`));
lines.push('');
lines.push('## 状态');
lines.push(`- units(${units.length})：${Object.entries(statusCount).map(([k, v]) => `${k}×${v}`).join(' ')} ｜ ${unitLine}`);
lines.push(`- frames：accepted ${framesAcc}/${units.length} · clips：generated ${clipsGen} / pass ${clipsPass} · attempts：${attempts.length} 条${tried ? '（末段 ' + tried + '）' : ''}`);
lines.push(`- cost：${usd(wo.costUsd)} / budget ${usd(wo.budgetUsd)} / hardCap ${usd(wo.hardCapUsd)}`);
if (wo.blockedReason) lines.push(`- blocked：${String(wo.blockedReason).slice(0, 300)}`);
lines.push('');
lines.push('## 指针');
lines.push(`- workorder：${rel(woPath)}`);
if (nextSkill) lines.push(`- 当前阶段技能：.dsh/skills/${nextSkill}/SKILL.md`);
for (const [label, f] of [['prompts', 'prompts.md'], ['gate', 'gate.md'], ['review', 'review.md'], ['verify', 'verify.md'], ['compose', 'compose.md']]) {
  const p = `${segDir}/${f}`;
  if (fs.existsSync(path.join(ROOT, p))) lines.push(`- ${label}：${p}`);
}
if (wo.source?.composeFile) lines.push(`- composeFile：${wo.source.composeFile}`);
lines.push('- 规则：AGENTS.md 铁律 + .dsh/agents/context-protocol.md + 当前阶段技能');
lines.push('');
lines.push('## 预算');
lines.push(`${budget.steps} steps · ${kTok(budget.contextTokens)} context · ${kTok(budget.outputTokensPerStep)} output/步 · subagent ${budget.subagent}${budgetDecision ? ' · 上次结算 ' + budgetDecision : ''}`);
lines.push('不带入：旧推理、旧工具原始输出、其他章、写作线/主站线、旧版规则');
if (noteText) {
  lines.push('');
  lines.push('## 判断（模型补，最多 5 行）');
  lines.push(...noteText.split('\n'));
}

const content = lines.join('\n') + '\n';
const chars = [...content].length;
const tokens = estTokens(content);
const meta = { out: rel(outFile), chars, estTokens: tokens, stage, nextSkill, workorder: id };

if (chars > MAX_CHARS || tokens > MAX_TOKENS) {
  out({ ok: false, ...meta, error: `上下文包超限：chars ${chars}/${MAX_CHARS} · estTokens ${tokens}/${MAX_TOKENS}` }, 1);
}

if (has('check')) {
  if (!fs.existsSync(outFile)) out({ ok: false, ...meta, stale: true, error: '包不存在：' + rel(outFile) }, 1);
  const existing = fs.readFileSync(outFile, 'utf8');
  const stale = existing.replace(/\r\n/g, '\n') !== content;
  out({ ok: !stale, ...meta, stale, ...(stale ? { error: '包过期（workorder/stage/notes 变了）→ 重新生成' } : {}) }, stale ? 1 : 0);
}

fs.mkdirSync(ctxDir, { recursive: true });
fs.writeFileSync(outFile, content, 'utf8');
out({ ok: true, ...meta, written: true });
