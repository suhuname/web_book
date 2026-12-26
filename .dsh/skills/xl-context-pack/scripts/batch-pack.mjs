#!/usr/bin/env node
// 批量上下文包：与单件同一套规则切片，只写一次共享规则 + 每单一行状态；不调用模型、不改工作单。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { selectWorkorders, flag, has, nextSkillOf } from '../../xl-flow-run/scripts/lib/select.mjs';

const MAX_CHARS = 6000;
const MAX_TOKENS = 3000;
const args = process.argv.slice(2);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const SKILLS = path.join(ROOT, '.dsh', 'skills');
const FALLBACK = { init: 'xl-storyboard-beats', beats: 'xl-storyboard-prompts', prompts: 'xl-unit-plan', units: 'xl-firstframe', voice: 'xl-firstframe', ambience: 'xl-firstframe', bridges: 'xl-firstframe', frames: 'xl-video-gate', gate: 'xl-happywan', clips: 'xl-clip-review', review: 'xl-stitch', stitched: 'xl-production-log', logged: 'xl-verify-evolve', verified: null, blocked: null };
const rel = (p) => path.relative(ROOT, path.resolve(p)).replace(/\\/g, '/');
const pad2 = (v) => String(v).padStart(2, '0');
const n = (v) => (typeof v === 'number' ? v : Number(v) || 0);
const usd = (v) => '$' + (Math.round(n(v) * 1e6) / 1e6).toString();
const exitJson = (o, code = 0) => { console.log(JSON.stringify(o)); process.exit(code); };

function estTokens(s) { let w = 0; for (const ch of s) w += ch.codePointAt(0) > 0x2e80 ? 1 : 0.3; return Math.round(w); }

let sel;
try { sel = selectWorkorders(args, { root: ROOT }); } catch (e) { exitJson({ ok: false, error: String(e.message || e) }, 2); }
const wos = sel.files.map((f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')));
const stageFlag = flag(args, 'stage');
const stages = [...new Set(wos.map((w) => w.stage || 'init').filter(Boolean))];
const stage = stageFlag && stageFlag !== true ? String(stageFlag) : (stages.length === 1 ? stages[0] : 'mixed');
const label = sel.batchLabel;
const ctxDir = path.join(ROOT, 'temp', 'xl-context', label);
const outFile = path.join(ctxDir, `${stage}.md`);
const notesFile = path.join(ctxDir, `${stage}.notes.txt`);

if (has(args, 'note')) {
  let note = String(flag(args, 'note', '') || '').replace(/\r\n/g, '\n');
  const lines = note.split('\n').map((s) => s.trim()).filter(Boolean);
  if (lines.length > 5 || [...lines.join('\n')].length > 400) exitJson({ ok: false, error: '--note 最多 5 行 / 400 字符' }, 1);
  if (!has(args, 'check')) { fs.mkdirSync(ctxDir, { recursive: true }); fs.writeFileSync(notesFile, lines.join('\n') + (lines.length ? '\n' : ''), 'utf8'); }
}
let noteText = '';
if (fs.existsSync(notesFile)) {
  const raw = fs.readFileSync(notesFile, 'utf8').replace(/\r\n/g, '\n').trim();
  const lines = raw.split('\n').map((s) => s.trim()).filter(Boolean);
  if (lines.length > 5 || [...raw].length > 400) exitJson({ ok: false, error: '批量 notes 超限（≤5 行 / 400 字符）' }, 1);
  noteText = raw;
}

const rules = JSON.parse(fs.readFileSync(path.join(SKILLS, 'xl-context-pack', 'references', 'rules-slices.json'), 'utf8'));
const convs = [...new Set(wos.map((w) => w.params?.subtitleConvention || 'default'))];
const stageKeys = stage === 'mixed' ? stages : [stage];
const must = [];
for (const r of [...rules.always, ...convs.flatMap((c) => rules.convention[c] || rules.convention.default || []), ...stageKeys.flatMap((s) => rules.stage[s] || [])]) if (!must.includes(r)) must.push(r);

const head = [];
head.push(`# 批量上下文包 · ${label} · stage=${stage}`);
const sig = crypto.createHash('sha1').update(JSON.stringify(wos.map((w) => [w.id, w.stage, w.next, w.route, w.costUsd, w.updatedAt, w.units?.map((u) => [u.id, u.status, u.attemptCount])]))).digest('hex').slice(0, 10);
head.push(`> 源指纹 ${label} · ${wos.length} 单 · stage=${stage} · sha=${sig} · 这是本阶段唯一任务输入`);
head.push('');
head.push('## 目标');
const defaultGoal = `批量 ${label}（${wos.length} 单）：stage ${stage} → ${[...new Set(wos.map((w) => nextSkillOf(w, FALLBACK) || '无'))].join(' / ')}`;
head.push(String(flag(args, 'goal', defaultGoal) || defaultGoal).replace(/\s+/g, ' ').trim());
head.push('');
head.push('## 阶段');
head.push(`- 批量入口：\`node .dsh/skills/xl-flow-run/scripts/flow.mjs run --workorders ${wos.map((w) => w.id).join(',')} --stage <阶段>\`（等价 --chapter/--from/--count；单件只需 --workorder <id>）`);
head.push('- 先 `flow status` 看逐单 next；混合状态按每单 next 分开做，不强行一个阶段推所有单。每个阶段前重跑 build-pack，只读本包。');
const nexts = [...new Set(wos.map((w) => nextSkillOf(w, FALLBACK) || '—'))];
head.push(`- 当前 next：${nexts.map((s) => s === '—' ? '—' : `.dsh/skills/${s}/SKILL.md`).join(' · ')}`);
head.push(`- 约定：${convs.map((c) => 'subtitleConvention=' + c).join(' / ')} · stage=${stage}`);
head.push('');
head.push('## 必守');
must.forEach((r, i) => head.push(`${i + 1}. ${r}`));
head.push('');
head.push('## 状态');
for (const w of wos) {
  const units = Array.isArray(w.units) ? w.units : [];
  const firstPending = units.find((u) => !['pass', 'gate_pass'].includes(u.status));
  const unitStr = units.map((u) => `${u.id}:${u.status}${u.attemptCount ? '#' + u.attemptCount : ''}`).join(' ');
  const nx = nextSkillOf(w, FALLBACK) || '—';
  head.push(`- ${w.id} | stage=${w.stage} → ${nx} | 首待办=${firstPending ? firstPending.id + ':' + firstPending.status : '无'} | ${unitStr} | ${usd(w.costUsd)}/${usd(w.hardCapUsd)}${w.blockedReason ? ' | blocked=' + String(w.blockedReason).slice(0, 100) : ''}`);
}
head.push(`- 合计 cost ${usd(wos.reduce((a, w) => a + n(w.costUsd), 0))}；本批 ${wos.reduce((a, w) => a + (w.attempts || []).length, 0)} attempts；verification 只以工作单当前字段/checks 为准。`);
head.push('');
head.push('## 指针');
head.push(`- 工作单：${wos.map((w) => 'data/workorders/' + w.id + '.json').join(' · ')}`);
head.push(`- 批量状态：\`node .dsh/skills/xl-flow-run/scripts/flow.mjs status --workorders ${wos.map((w) => w.id).join(',')}\``);
head.push('- 共享规则：AGENTS.md 铁律 + .dsh/agents/context-protocol.md + 当前阶段技能（必守已摘录，不整页回灌）');
head.push(`- 阶段产物：data/xl/ch${wos[0].chapter}/seg<SS>/（prompts/gate/review/verify 存在时按 flow 回执的 artifacts 路径读）`);
head.push('');
head.push('## 预算');
head.push('25 steps/单 · context 450k · output 4k/步 · subagent 0 · 单件预算条 temp/xl-context/<id>/budget.json');
head.push('不带入：旧推理、旧工具原始输出、其他章、写作线/主站线、旧版规则');
if (noteText) { head.push('', '## 判断（模型补，最多 5 行）', ...noteText.split('\n')); }

const content = head.join('\n') + '\n';
const chars = [...content].length;
const tokens = estTokens(content);
const meta = { ok: true, mode: 'batch', out: rel(outFile), chars, estTokens: tokens, stage, count: wos.length, ids: wos.map((w) => w.id), nextByOrder: wos.map((w) => ({ workorder: w.id, stage: w.stage, next: nextSkillOf(w, FALLBACK) || null })) };
if (chars > MAX_CHARS || tokens > MAX_TOKENS) exitJson({ ...meta, ok: false, error: `批量上下文包超限：chars ${chars}/${MAX_CHARS} · estTokens ${tokens}/${MAX_TOKENS}` }, 1);
if (has(args, 'check')) {
  if (!fs.existsSync(outFile)) exitJson({ ...meta, ok: false, stale: true, error: '包不存在：' + rel(outFile) }, 1);
  const stale = fs.readFileSync(outFile, 'utf8').replace(/\r\n/g, '\n') !== content;
  exitJson({ ...meta, ok: !stale, stale, ...(stale ? { error: '包过期（workorder/stage/notes 变了）→ 重新生成' } : {}) }, stale ? 1 : 0);
}
fs.mkdirSync(ctxDir, { recursive: true });
fs.writeFileSync(outFile, content, 'utf8');
exitJson({ ...meta, written: true });
