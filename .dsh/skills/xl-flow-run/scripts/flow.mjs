#!/usr/bin/env node
// xl-flow-run：影视阶段的固定 CLI（一个阶段一条命令 → 一行 JSON 短回执；等任务轮询封装在这里）。
// 用法: node .dsh/skills/xl-flow-run/scripts/flow.mjs run --workorder <id|path> --stage <gate|videos|review|stitch|verify|sync|status> [flags]
// 阶段别名：run→videos、happywan→videos。--dry-run：只报计划，绝不动盘 / 不花钱。
// 所有回执都是 {ok, stage, next, artifacts[], needModelDecision[], costUsd, ...} 一行 JSON。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as otv from './lib/otv.mjs';
import { selectWorkorders, forwardArgs } from './lib/select.mjs';
import { evaluateWorkorderQc, stripInternal, writeQcArtifacts, qcSummary, qcJsonPath, readJsonSafe } from './lib/qc.mjs';
import { planSubtitles, applySubtitles } from './lib/subtitles.mjs';
import { runFinalize } from './lib/finalize.mjs';
import { runReport } from './lib/report.mjs';
import { runReject } from './lib/reject.mjs';
import { runMigrateV5 } from './lib/migrate.mjs';
import { acquireClaim, acquireMany, verifyInheritedClaim } from './lib/claims.mjs';
import { buildAcceptance, writeAcceptance, readAcceptance, acceptanceBrief, writeBatchAcceptance, acceptancePath } from './lib/acceptance.mjs';
import { applyVerdicts } from './lib/verdicts.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const SKILLS = path.join(ROOT, '.dsh', 'skills');
const OTV_ROOT = process.env.OTV_PROJECTS_ROOT || 'E:/Project/opentv-projects';
const ROUTE_STEP = path.join(SKILLS, 'xl-skill-compose/scripts/route-step.mjs');
const VALIDATE = path.join(SKILLS, 'xl-verify-evolve/scripts/validate-workorder.mjs');
const VERIFY = path.join(SKILLS, 'xl-verify-evolve/scripts/verify-workorder.mjs');
const AUDIO_QC = path.join(SKILLS, 'xl-stitch/scripts/audio-qc.mjs');
const CHECK_PROMPTS = path.join(SKILLS, 'xl-storyboard-prompts/scripts/check-prompts.mjs');
const BUDGET_SCRIPT = path.join(SKILLS, 'xl-context-budget/scripts/budget.mjs');

const argv = process.argv.slice(2);
const rawCmd = argv[0] || '';
const has = (n) => argv.includes('--' + n);
const opt = (n, def) => { const i = argv.indexOf('--' + n); if (i < 0) return def; const v = argv[i + 1]; return v && !v.startsWith('--') ? v : true; };
const round6 = (x) => Math.round(Number(x) * 1e6) / 1e6;
const now = () => new Date().toISOString();
const rel = (p) => { const r = path.relative(ROOT, path.resolve(p)); return r.startsWith('..') || path.isAbsolute(r) ? path.resolve(p).replace(/\\/g, '/') : r.replace(/\\/g, '/'); };
const pad2 = (v) => String(v).padStart(2, '0');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const writeJson = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n', 'utf8'); };
const SELF = fileURLToPath(import.meta.url);

function findWo(arg) {
  if (!arg || arg === true) return null;
  const cands = [path.resolve(arg), path.join(ROOT, arg), path.join(ROOT, 'data', 'workorders', arg.endsWith('.json') ? arg : arg + '.json')];
  for (const p of cands) { try { if (fs.statSync(p).isFile()) return p; } catch {} }
  return null;
}
// ---- 批量选择器：单件 = 批量=1 的特例。内部逐单跑同一个 flow.mjs（子进程），再回聚合回执。 ----
const batchSelectorUsed = ['workorders', 'chapter', 'from', 'count', 'pending', 'segments'].some((n) => argv.includes('--' + n));
let woPath = batchSelectorUsed ? null : findWo(opt('workorder'));
if (batchSelectorUsed) {
  let sel;
  try { sel = selectWorkorders(argv, { root: ROOT }); }
  catch (e) { console.log(JSON.stringify({ ok: false, error: String(e.message || e) })); process.exit(2); }
  if (sel.files.length === 1) woPath = sel.files[0];
  else {
    const requestedStage = String(rawCmd === 'run' ? opt('stage', '') : rawCmd);
    if (requestedStage === 'reject' || requestedStage === 'reject-retry') {
      console.log(JSON.stringify({ ok: false, error: 'reject 是按 unit 的定向操作：批量选择命中多单时请用 --workorder <要拒收的那一单>（不要整批拒收）；其他单继续按 nextByOrder 推进' }));
      process.exit(2);
    }
    // ---- 单一写者：批量先全拿 claim（status / dry-run 不拿），子进程继承同一个 token ----
    const readOnlyBatch = requestedStage === 'status';
    let batchClaims = null;
    if (!readOnlyBatch && !has('dry-run')) {
      const owner = opt('session', null) || process.env.DSH_SESSION_ID || null;
      batchClaims = acquireMany({ root: ROOT, ids: sel.headers.map((h) => h.id), stage: requestedStage || rawCmd, owner });
      if (!batchClaims.ok) {
        console.log(JSON.stringify({ ok: false, mode: 'batch', stage: requestedStage || rawCmd, locked: true, lockedBy: batchClaims.lockedBy, issues: batchClaims.issues }));
        process.exit(3);
      }
      process.on('exit', () => { try { batchClaims.releaseAll(); } catch {} }); // 任何提前退出也释放
    }
    const fwd = forwardArgs(argv.slice(1));
    const children = [];
    for (const f of sel.files) {
      const argsForChild = ['--workorder', f, ...fwd];
      const r = spawnSync(process.execPath, [SELF, rawCmd, ...argsForChild], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, XL_BATCH_CHILD: '1', ...(batchClaims ? { XL_CLAIM_TOKEN: batchClaims.token } : {}) } });
      const lines = String(r.stdout || '').trim().split(/\r?\n/).filter(Boolean);
      let receipt = null;
      try { receipt = JSON.parse(lines[lines.length - 1] || ''); } catch {}
      if (!receipt) receipt = { ok: false, stage: rawCmd, issues: ['子进程无 JSON 回执: ' + String(r.stderr || r.stdout || '').slice(-300)] };
      children.push({ workorder: sel.headers[children.length].id, woStage: sel.headers[children.length].stage, receipt, exit: r.status });
    }
    const results = children.map((c) => c.receipt);
    const pass = results.filter((r) => r.ok === true).length;
    const fail = results.length - pass;
    const uniq = (arr) => [...new Set(arr)];
    const agg = {
      ok: fail === 0, mode: 'batch', stage: results[0]?.stage || (rawCmd === 'run' ? opt('stage', '') : rawCmd),
      total: results.length, pass, fail,
      costUsd: round6(results.reduce((a, r) => a + (Number(r.costUsd) || 0), 0)),
      nextByOrder: children.map((c) => ({ workorder: c.workorder, woStage: c.receipt.woStage || c.woStage, stage: c.receipt.stage || c.receipt.woStage || c.woStage, next: c.receipt.next ?? null, ok: c.receipt.ok === true, skipped: !!c.receipt.skipped, decision: c.receipt.budget?.decision || c.receipt.decision || null, status: c.receipt.decision || c.receipt.note || undefined })),
      needModelDecision: children.flatMap((c) => (c.receipt.needModelDecision || []).map((x) => `[${c.workorder}] ${x}`)),
      artifacts: uniq(children.flatMap((c) => c.receipt.artifacts || [])),
      issues: children.flatMap((c) => (c.receipt.issues || []).map((x) => `[${c.workorder}] ${x}`)),
      warnings: children.flatMap((c) => (c.receipt.warnings || []).map((x) => `[${c.workorder}] ${x}`)),
    };
    if (rawCmd === 'status' || (rawCmd === 'run' && opt('stage') === 'status')) {
      agg.rows = children.map((c) => ({ workorder: c.workorder, stage: c.receipt.woStage || c.woStage, next: c.receipt.next ?? null, units: c.receipt.units, clips: c.receipt.clips, framesAccepted: c.receipt.framesAccepted, costUsd: c.receipt.costUsd, budgetUsd: c.receipt.budgetUsd, hardCapUsd: c.receipt.hardCapUsd, blockedReason: c.receipt.blockedReason, qc: c.receipt.qcSummary, qcTable: c.receipt.qcTable, acceptance: c.receipt.acceptance, done: c.receipt.done }));
    } else if (children.some((c) => ['gate', 'review', 'subtitles', 'audio-qc', 'report', 'finalize', 'migrate-v5', 'finish'].includes(c.receipt.stage))) {
      agg.rows = children.map((c) => ({ workorder: c.workorder, ok: c.receipt.ok, stage: c.receipt.stage, woStage: c.receipt.woStage, next: c.receipt.next ?? null, ready: c.receipt.ready, applied: c.receipt.applied, verified: c.receipt.verified, done: c.receipt.done, decision: c.receipt.decision, pending: c.receipt.pending, warningCount: c.receipt.warningCount, blockers: c.receipt.blockers, issues: c.receipt.issues, note: c.receipt.note, wouldChange: c.receipt.wouldChange, counts: c.receipt.counts, changedUnits: c.receipt.changedUnits, acceptance: c.receipt.acceptance, units: c.receipt.units?.map?.((u) => typeof u === 'string' ? u : ({ unit: u.unit, verdict: u.verdict })) }));
    }
    const isFinishBatch = rawCmd === 'finish' || (rawCmd === 'run' && opt('stage') === 'finish');
    if (isFinishBatch) {
      agg.done = children.every((c) => c.receipt.done === true);
      agg.pending = results.reduce((s, r) => s + (Number(r.pending) || 0), 0);
      agg.pendingItems = children.flatMap((c) => c.receipt.pendingItems || []);
      agg.blockers = children.flatMap((c) => (c.receipt.blockers || []).map((b) => ({ workorder: c.workorder, ...b })));
      agg.warningCount = results.reduce((s, r) => s + (Number(r.warningCount) || 0), 0);
      agg.warnings = [];
      if (agg.done) agg.next = null;
      try {
        const recs = children.map((c) => readAcceptance(ROOT, c.workorder)).filter(Boolean);
        const bAcc = writeBatchAcceptance(ROOT, sel.batchLabel || 'batch', recs);
        agg.acceptance = { decision: bAcc.decision, counts: bAcc.counts, warningCount: bAcc.counts.warn, pending: bAcc.pending.length, blockerCount: bAcc.blockers.length, path: bAcc.path };
      } catch (e) { agg.acceptanceError = String(e.message || e).slice(0, 200); }
    }
    const budgets = results.map((r) => r.budget).filter((b) => b && b.ok);
    if (budgets.length) {
      const stop = budgets.some((b) => b.stop);
      agg.budget = { ok: true, steps: budgets[0].steps, outputTokens: budgets[0].outputTokens, measuredOutputTokens: budgets[0].measuredOutputTokens, estimatedOutputTokens: budgets[0].estimatedOutputTokens, maxContext: Math.max(...budgets.map((b) => b.maxContext || 0)), compactionFailed: Math.max(...budgets.map((b) => b.compactionFailed || 0)), noProgressStreak: Math.max(...budgets.map((b) => b.noProgressStreak || 0)), decision: stop ? 'stop' : 'continue', stop, warnings: [...new Set(budgets.flatMap((b) => b.warnings || []))].slice(0, 4) };
      if (stop) agg.stop = true;
    }
    if (batchClaims) batchClaims.releaseAll(); // 批量父进程持有的 claims 在退出前释放
    console.log(JSON.stringify(agg));
    process.exit(fail ? 1 : 0);
  }
}
if (argv.includes('--help') || argv.includes('-h') || rawCmd === 'help') {
  console.log(JSON.stringify({ ok: true, usage: 'flow.mjs finish --workorder <id|path>|--workorders a,b|--chapter N --segments 07-11 [--verdicts \'{"wo/u1":"pass"}\']；或 flow.mjs run --workorder <id> --stage <status|gate|videos|subtitles|audio-qc|review|reject|stitch|report|verify|finalize|migrate-v5|sync|finish> [--dry-run] [--apply-pass] [--concurrency N] [--timeout-min N]' }));
  process.exit(0);
}
if (!woPath) { console.log(JSON.stringify({ ok: false, error: '缺 / 找不到 --workorder <id|path>（或批量选择器 --workorders / --chapter --from --count）' })); process.exit(2); }
let wo = readJson(woPath);
const id = wo.id || path.basename(woPath).replace(/\.json$/i, '');
const SS = pad2(wo.segment);
const XLDIR = path.join(ROOT, 'data', 'xl', `ch${wo.chapter}`, `seg${SS}`);
let relWo = rel(woPath);

// ---- 单一写者 claim：status / help / --dry-run 不拿锁；批量的子进程继承 XL_CLAIM_TOKEN ----
const readOnlyStage = rawCmd === 'status' || rawCmd === 'help' || rawCmd === '--help' || (rawCmd === 'run' && String(opt('stage', '') || '') === 'status');
let heldClaim = null;
if (!readOnlyStage && !has('dry-run')) {
  const envToken = process.env.XL_CLAIM_TOKEN || null;
  if (envToken) {
    const chk = verifyInheritedClaim({ root: ROOT, id, token: envToken });
    if (!chk.ok) { console.log(JSON.stringify({ ok: false, workorder: id, stage: rawCmd, locked: true, lockedBy: chk.lockedBy || null, issues: chk.issues })); process.exit(3); }
  } else {
    const owner = opt('session', null) || process.env.DSH_SESSION_ID || null;
    heldClaim = acquireClaim({ root: ROOT, id, stage: String(rawCmd === 'run' ? (opt('stage') || '') : rawCmd), owner });
    if (!heldClaim.ok) { console.log(JSON.stringify({ ok: false, workorder: id, stage: rawCmd, locked: true, lockedBy: heldClaim.lockedBy || null, issues: heldClaim.issues })); process.exit(3); }
    process.env.XL_CLAIM_TOKEN = heldClaim.token; // finish 的子步继承本进程的 claim，不重复拿锁
    process.on('exit', () => { try { heldClaim.release(); } catch {} });
  }
}

// ---- 乐观锁：写前核对 updatedAt / stage（另一会话改过 → stateChangedByOther，停手不覆盖） ----
let expected = { updatedAt: wo.updatedAt ?? null, stage: wo.stage ?? null };
const syncExpected = () => { expected = { updatedAt: wo.updatedAt ?? null, stage: wo.stage ?? null }; };
const saveWo = () => {
  // 测试钩子：只在回归里延迟写前窗口，便于另一个进程模拟「并发改过 updatedAt」
  if (process.env.XL_TEST_SLOW_SAVE_MS) { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Number(process.env.XL_TEST_SLOW_SAVE_MS)); } catch {} }
  let disk = null; try { disk = readJson(woPath); } catch {}
  if (disk && ((disk.updatedAt ?? null) !== expected.updatedAt || (disk.stage ?? null) !== expected.stage)) {
    const e = new Error(`stateChangedByOther: 磁盘 updatedAt=${disk.updatedAt} stage=${disk.stage} ≠ 本进程预期 updatedAt=${expected.updatedAt} stage=${expected.stage}（另一会话改过）；停手报告，不覆盖`);
    e.code = 'stateChangedByOther'; throw e;
  }
  wo.updatedAt = now();
  fs.writeFileSync(woPath, JSON.stringify(wo, null, 2) + '\n', 'utf8');
  expected = { updatedAt: wo.updatedAt, stage: wo.stage ?? null };
};
const reloadWo = () => { wo = readJson(woPath); syncExpected(); };
// 旧单无 route 时按 stage 默认下一步（validator 要求：route 存在且为 [] 时 next 必须 []）。
const STAGE_NEXT = { init: 'xl-storyboard-beats', beats: 'xl-storyboard-prompts', prompts: 'xl-unit-plan', units: 'xl-firstframe', voice: 'xl-firstframe', ambience: 'xl-firstframe', bridges: 'xl-firstframe', frames: 'xl-video-gate', gate: 'xl-happywan', clips: 'xl-clip-review', review: 'xl-stitch', stitched: null, logged: null, verified: null, blocked: null };
function nextSkillOf() {
  if (Array.isArray(wo.route) && wo.route.length) return wo.route[0];
  if (!Array.isArray(wo.route) && Array.isArray(wo.next) && wo.next.length) return wo.next[0];
  return STAGE_NEXT[wo.stage] || null;
}

// ---- 验收引擎（acceptance.json）：qc.json 实测 + 模型判决缓存 + 布局/成片机械项 → 一张判决表 ----
function pendingMessages(rec) {
  return (rec?.pending || []).map((p) => `clip_review ${p.wo}/${p.unit} → ${p.sheet || '(sheet 缺: ' + (p.error || '') + ')'}（${p.frames || 4} 帧=从左到右 1–${p.frames || 4}；硬失败码: ${(p.hardFails || []).join(', ')}）`);
}
function refreshAcceptance() {
  const cur = readJson(woPath);
  const qc = readJsonSafe(qcJsonPath(ROOT, id), null);
  if (!qc) return null;
  const rec = buildAcceptance({ root: ROOT, wo: cur, qc });
  writeAcceptance(ROOT, rec);
  return rec;
}
function acceptanceFailExtra(rec, base = {}) {
  return { decision: rec?.decision || 'fail', done: false, next: null, acceptance: acceptanceBrief(rec), blockers: rec?.blockers || [],
    pending: rec?.pending?.length || 0, pendingItems: rec?.pending || [], needModelDecision: rec ? pendingMessages(rec) : [],
    issues: [...(rec?.blockers || []).map((b) => `${b.unit || b.workorder} ${b.code}: ${b.detail}`).slice(0, 8), ...(base.issues || [])] };
}

function budgetTelemetry(stage) {
  if (stage === 'status') return null;
  if (process.env.XL_FINISH_CHILD === '1') return null; // finish 内部子步不重复审计，父进程最后算一次
  const session = opt('session', null) || process.env.DSH_SESSION_ID || null;
  if (!session) return { skipped: 'no DSH_SESSION_ID / --session' };
  const r = spawnSync(process.execPath, [BUDGET_SCRIPT, 'audit', '--session', String(session)], { cwd: ROOT, encoding: 'utf8', windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
  try {
    const j = JSON.parse(String(r.stdout || '').trim().split(/\r?\n/).filter(Boolean).pop());
    if (!j.ok) return { error: j.error || 'audit failed' };
    const tele = { ok: true, session: session, steps: j.steps, outputTokens: j.outputTokens, measuredOutputTokens: j.measuredOutputTokens, estimatedOutputTokens: j.estimatedOutputTokens, maxContext: j.maxContext, compactionFailed: j.compactionFailed, noProgressStreak: j.noProgressStreak, decision: j.decision, warnings: (j.warnings || []).slice(0, 4) };
    if (tele.noProgressStreak >= 3) { tele.decision = 'stop'; tele.stop = true; tele.warnings.push(`noProgressStreak ${tele.noProgressStreak} ≥ 3 → stop`); }
    if (j.decision === 'stop') tele.stop = true;
    return tele;
  } catch { return { error: 'budget audit 无 JSON: ' + String(r.stderr || r.stdout || '').slice(-200) }; }
}
function finish(ok, stage, extra = {}) {
  const payload = {
    ok: !!ok, workorder: id, stage, woStage: wo.stage,
    next: nextSkillOf(), artifacts: [], needModelDecision: [], costUsd: wo.costUsd ?? 0,
    ...extra,
  };
  const bt = budgetTelemetry(stage);
  if (bt) {
    payload.budget = bt;
    if (bt.stop) {
      payload.stop = true; payload.budgetDecision = 'stop';
      payload.needModelDecision = [...(payload.needModelDecision || []), 'budget: stop（compactionFailed>0 或 noProgressStreak≥3；先停手看 telemetry）'];
    }
  }
  console.log(JSON.stringify(payload));
  process.exitCode = ok ? 0 : 1;
}

function child(cmdPath, args, opts = {}) {
  const r = spawnSync(process.execPath, [cmdPath, ...args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, ...opts });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '' };
}

// 推进 route：route 非空走 route-step；空则直接写 next。
function advance(done, nextArr) {
  saveWo();
  if (Array.isArray(wo.route) && wo.route.length) {
    if (wo.route[0] !== done) return `route 队首是 ${wo.route[0]}，不是 ${done}（先 xl-skill-compose 校准）`;
    const r = child(ROUTE_STEP, [woPath, '--done', done, '--next', nextArr.join(',')]);
    if (r.status !== 0) return `route-step 失败: ${(r.stderr || r.stdout).trim().slice(-240)}`;
    reloadWo();
  }
  // route 为空 / 无 route 的旧单：按技能默认 next 走（stage 映射），不写 next 以免破坏 validate 不变量。
  return null;
}

// ---------- ffprobe / ffmpeg ----------
function ffprobeJson(file) {
  return JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels,pix_fmt', '-of', 'json', file], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }));
}
function probeVideo(file) {
  const j = ffprobeJson(file);
  const v = (j.streams || []).find((s) => s.codec_type === 'video') || {};
  const a = (j.streams || []).find((s) => s.codec_type === 'audio') || null;
  return {
    duration: Number(j.format?.duration), width: v.width, height: v.height, codec: v.codec_name, fps: v.r_frame_rate,
    audio: a ? `${a.codec_name}/${a.channels}ch/${a.sample_rate}` : 'NONE', audioCodec: a?.codec_name || null,
    audioChannels: a?.channels ?? null, audioSampleRate: a?.sample_rate || null,
  };
}
function meanVolume(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'volumedetect', '-f', 'null', process.platform === 'win32' ? 'NUL' : '/dev/null'], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  const m = /mean_volume:\s*(-?[\d.]+)\s*dB/.exec(r.stderr || '');
  return m ? Number(m[1]) : null;
}
function ffmpeg(args, opts = {}) {
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, ...opts });
  if (r.status !== 0) throw new Error('ffmpeg 失败: ' + String(r.stderr || '').slice(-800));
  return r;
}
function dimsForAspect(aspect) {
  if (aspect === '9:16') return { w: 480, h: 854 };
  if (aspect === '1:1') return { w: 480, h: 480 };
  return { w: 854, h: 480 };
}

// ---------- gate ----------
function gateIssues(targets) {
  const p = wo.params || {};
  const issues = [], warnings = [];
  const ok = (c, m) => { if (!c) issues.push(m); };
  ok(p.videoModel === 'opendesign:happywan-lite', 'videoModel 不是 opendesign:happywan-lite');
  ok(p.resolution === '480p', 'resolution 不是 480p');
  ok(Number(p.durationSec) === 5, 'durationSec 不是 5');
  ok(['16:9', '9:16', '1:1'].includes(p.aspectRatio), 'aspectRatio 无效: ' + p.aspectRatio);
  ok(wo.units.length === 3, 'units != 3');
  ok(wo.units.map((u) => `${u.startSec}-${u.endSec}`).join(',') === '0-5,5-10,10-15', '时间码不是 0-5,5-10,10-15');
  ok(!wo.blockedReason, 'blockedReason 非空: ' + String(wo.blockedReason || '').slice(0, 120));
  ok(!(Array.isArray(wo.route) && wo.route.length) || wo.route[0] === 'xl-video-gate', `route 队首是 ${wo.route?.[0]}，不是 xl-video-gate`);
  const projected = round6(wo.costUsd + targets.length * 0.0095);
  ok(projected <= wo.hardCapUsd + 1e-9, `预算：${wo.costUsd} + ${targets.length}×0.0095 = ${projected} > hardCapUsd ${wo.hardCapUsd}`);
  const conv = p.subtitleConvention || '';
  const dims = dimsForAspect(p.aspectRatio);
  for (const u of targets) {
    ok(u.status === 'frame_ready', `${u.id} status=${u.status}（gate 只放行 frame_ready）`);
    ok(String(u.prompt || '').length > 80, `${u.id} prompt 太短`);
    ok((u.attemptCount || 0) < 3, `${u.id} attemptCount ${u.attemptCount} ≥3`);
    const f = (wo.frames || []).filter((x) => x.unit === u.id && x.status === 'accepted').pop();
    ok(!!f, `${u.id} 无 accepted frame`);
    if (f) {
      const fp = path.join(ROOT, f.path || u.framePath || '');
      ok(fs.existsSync(fp), `${u.id} 首帧文件不存在: ${f.path || u.framePath}`);
      if (fs.existsSync(fp)) {
        try {
          const fr = ffprobeJson(fp); const v = (fr.streams || []).find((s) => s.codec_type === 'video') || {};
          ok(Math.abs(v.width / v.height - dims.w / dims.h) < 0.03, `${u.id} 首帧画幅 ${v.width}x${v.height} 不符 ${p.aspectRatio}`);
          ok(v.width >= dims.w && v.height >= dims.h, `${u.id} 首帧太小 ${v.width}x${v.height}`);
        } catch (e) { issues.push(`${u.id} 首帧 ffprobe 失败: ${String(e.message).slice(0, 120)}`); }
      }
    }
    ok((u.refs || []).length > 0, `${u.id} 无 refs`);
    const ds = u.dialogues || [];
    for (const d of ds) {
      const kind = d.kind || 'spoken';
      if (kind === 'inner') {
        ok(String(u.prompt).includes(d.text), `${u.id} inner 原文不在 prompt: ${String(d.text).slice(0, 20)}`);
        ok(/画外/.test(u.prompt) && /内心独白/.test(u.prompt), `${u.id} prompt 缺画外/内心独白`);
        ok(/嘴唇/.test(u.prompt) && /(不对口型|闭合|紧合)/.test(u.prompt), `${u.id} prompt 缺闭唇措辞`);
        ok(/(回音|混响|回声)/.test(u.prompt), `${u.id} prompt 缺内心独白回音措辞`);
        ok(/(更轻|更内收|气声)/.test(u.prompt), `${u.id} prompt 缺更轻/更内收声线措辞`);
        ok(String(u.subtitle).includes(`（${d.text}）`), `${u.id} inner 字幕缺全角括号`);
      } else if (kind === 'spoken') {
        ok(String(u.prompt).includes(d.text), `${u.id} spoken 原文不在 prompt: ${String(d.text).slice(0, 20)}`);
        ok(String(u.subtitle).includes(d.text), `${u.id} spoken 字幕缺原文`);
      } else if (kind === 'narration') {
        ok(d.speaker === '旁白', `${u.id} narration speaker 应为 旁白`);
        ok(String(u.subtitle).includes(`【${d.text}】`), `${u.id} narration 字幕缺【】`);
        if (conv === 'v5') {
          ok(!d.delivery, `${u.id} v5 narration 不能有 delivery`);
          ok(!String(u.prompt).includes(d.text), `${u.id} v5 narration 原文不应在 prompt`);
          ok(!/旁白|叙述者/.test(u.prompt), `${u.id} v5 prompt 不应出现 旁白/叙述者`);
        }
      } else if (kind === 'message') {
        if (conv === 'v4' || conv === 'v5') {
          ok(!String(u.prompt).includes(d.text), `${u.id} v4/v5 消息原文不应在 prompt`);
          ok(String(u.subtitle).includes(d.text), `${u.id} 消息字幕缺原文`);
          ok(!d.delivery, `${u.id} v4/v5 消息不能有 delivery`);
        }
      } else issues.push(`${u.id} 未知 dialogue kind: ${kind}`);
    }
    if (conv === 'v5') {
      ok(/背景音乐、配乐、BGM/.test(u.negativePrompt || ''), `${u.id} negativePrompt 缺「背景音乐、配乐、BGM」`);
      ok(!/(回音|混响|回声)/.test(u.negativePrompt || ''), `${u.id} negativePrompt 不应压回音/混响/回声`);
      ok(!/旁白/.test(u.negativePrompt || ''), `${u.id} negativePrompt 不应压旁白`);
    }
    if (p.audioPolicy === 'native-audio' || p.audioPolicy === 'native-dialogue' || p.audioPolicy === 'native-soundscape') {
      if (u.generateAudio !== true) issues.push(`${u.id} native-* 需要 generateAudio=true`);
    }
  }
  return { issues, warnings, projected };
}

function stageGate(opts = {}) {
  const past = ['gate', 'clips', 'review', 'stitched', 'logged', 'verified'];
  if (past.includes(wo.stage) && !(wo.units || []).some((u) => u.status === 'frame_ready')) {
    return finish(true, 'gate', { note: `已在 ${wo.stage}，无需重复过闸`, idempotent: true });
  }
  if (wo.stage !== 'frames') return finish(false, 'gate', { issues: [`当前 stage=${wo.stage}，gate 只在 frames 之后做`] });
  const pending = wo.units.filter((u) => u.status === 'frame_ready');
  if (!pending.length) return finish(false, 'gate', { issues: ['没有 frame_ready 的 unit；先 xl-firstframe'] });
  const { issues, warnings, projected } = gateIssues(pending);
  if (issues.length) return finish(false, 'gate', { issues, warnings, pending: pending.map((u) => u.id), needModelDecision: ['按 issues 修好后重跑 flow gate'] });
  if (!opts.applyPass) {
    return finish(true, 'gate', {
      ready: true, pending: pending.map((u) => u.id), checks: ['static: price/aspect/timecode/frame/budget/prompt-v5'], projectedCostUsd: projected, warnings,
      needModelDecision: ['xl-video-gate 视觉项：抽看 accepted 首帧（脸/服装/站位/光色/无字/水印）→ 通过后加 --apply-pass 落盘'],
    });
  }
  for (const u of pending) u.status = 'gate_pass';
  wo.stage = 'gate';
  wo.checks = wo.checks || [];
  wo.checks.push({ id: `flow-gate-${id}-${Date.now().toString(36)}`, gate: 'xl-video-gate', at: now(), status: 'pass', detail: `xl-flow-run gate：${pending.length} unit 机械检查全过（价格/画幅/时长/首帧 accepted/refs/提示词-v5/negative/预算 ${wo.costUsd}+${pending.length}×0.0095=${projected} ≤ hardCap ${wo.hardCapUsd}）；模型已确认视觉项 → gate_pass。` });
  const err = advance('xl-video-gate', ['xl-happywan']);
  if (err) { reloadWo(); return finish(false, 'gate', { issues: [err] }); }
  return finish(true, 'gate', { applied: true, artifacts: [relWo, ...pending.map((u) => u.framePath).filter(Boolean)], projectedCostUsd: projected, warnings });
}

// ---------- videos (happywan) ----------
async function stageVideos(opts = {}) {
  const dryRun = !!opts.dryRun;
  let targets = wo.units.filter((u) => u.status === 'gate_pass');
  if (!targets.length) {
    if (['clips', 'review', 'stitched', 'logged', 'verified'].includes(wo.stage)) return finish(true, 'videos', { note: `已在 ${wo.stage}，无 gate_pass → 视为已完成`, idempotent: true });
    return finish(false, 'videos', { issues: ['没有 gate_pass 的 unit；先跑 xl-video-gate（flow gate --apply-pass）'] });
  }
  let reg;
  try { reg = readJson(path.join(ROOT, 'data', 'xl', `ch${wo.chapter}`, 'canvas.json')); } catch { return finish(false, 'videos', { issues: [`缺 data/xl/ch${wo.chapter}/canvas.json`] }); }
  const pid = reg.openTvProjectId, cid = reg.openTvCanvasId;
  let canvas;
  try { canvas = await otv.getCanvas(pid, cid); } catch (e) { return finish(false, 'videos', { issues: ['OpenTV 读画布失败: ' + String(e.message).slice(0, 200)] }); }
  const nodeIds = targets.map((u) => `s${SS}-video-${u.id}`);
  const missing = nodeIds.filter((n) => !canvas.nodes.some((x) => x.id === n));
  if (missing.length) return finish(false, 'videos', { issues: ['画布缺节点: ' + missing.join(', ')] });
  const plan = targets.map((u) => ({ unit: u.id, nodeId: `s${SS}-video-${u.id}`, model: wo.params?.videoModel, resolution: wo.params?.resolution, durationSec: wo.params?.durationSec, priceUsd: 0.0095 }));
  if (dryRun) return finish(true, 'videos', { dryRun: true, plan, plannedCostUsd: round6(targets.length * 0.0095), needModelDecision: ['去掉 --dry-run 才会提交（每条 $0.0095，会花钱）'] });

  const conc = Math.max(1, Number(opt('concurrency', process.env.JOB_CONC || 5)) || 5);
  const timeoutMs = Math.max(1, Number(opt('timeout-min', 30)) || 30) * 60000;
  const flowDir = path.join(ROOT, 'temp', 'xl-flow', id);
  fs.mkdirSync(path.join(flowDir, 'videos'), { recursive: true });

  async function runOne(u) {
    const nodeId = `s${SS}-video-${u.id}`;
    const startedAt = now(); const t0 = Date.now(); let jobId = null; let lastCostUsd = 0.0095;
    try {
      const res = await otv.api('POST', `/api/projects/${pid}/canvases/${cid}/nodes/${nodeId}/run`, {});
      jobId = res.jobId || res.job?.id || res.id || null;
      if (!jobId) {
        for (let i = 0; i < 24 && !jobId; i++) { await otv.sleep(500); const c = await otv.getCanvas(pid, cid); jobId = c.nodes.find((x) => x.id === nodeId)?.data?.lastJobId; }
      }
      if (!jobId) throw new Error('run 返回无 jobId: ' + JSON.stringify(res).slice(0, 200));
      const final = await otv.waitJob(pid, jobId, { timeoutMs, label: `${id}/${u.id}` });
      const status = final.job.status;
      if (!['completed', 'succeeded'].includes(status)) throw new Error(`job ${status}: ${final.job.error || final.job.message || ''}`);
      let c = await otv.getCanvas(pid, cid); let d = c.nodes.find((x) => x.id === nodeId)?.data || {};
      let asset = d.outputAssets?.[0];
      for (let i = 0; i < 10 && !asset?.relativePath; i++) { await otv.sleep(500); c = await otv.getCanvas(pid, cid); d = c.nodes.find((x) => x.id === nodeId)?.data || {}; asset = d.outputAssets?.[0]; }
      if (!asset?.relativePath) throw new Error('completed 但无 output asset');
      const src = path.join(OTV_ROOT, pid, asset.relativePath);
      if (!fs.existsSync(src)) throw new Error('输出文件不在磁盘: ' + src);
      const clipRel = u.clipPath || `assets/renders/ch${wo.chapter}/seg${SS}/raw/${u.id}.mp4`;
      const cand = path.join(flowDir, 'videos', `${u.id}.mp4`);
      fs.copyFileSync(src, cand);
      const dst = path.join(ROOT, clipRel); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(cand, dst);
      const pr = probeVideo(dst);
      lastCostUsd = Number(d.lastCostUsd ?? 0.0095);
      return { ok: true, unit: u.id, nodeId, jobId, jobStatus: status, startedAt, finishedAt: now(), durationMs: Date.now() - t0, asset, candidatePath: rel(cand), clipPath: clipRel, probe: pr, costUsd: lastCostUsd };
    } catch (e) {
      let cost = 0;
      try { if (jobId) { const jj = await otv.api('GET', `/api/jobs/${jobId}?projectId=${encodeURIComponent(pid)}`); cost = Number(jj.job?.totalCostUsd ?? 0); } } catch {}
      return { ok: false, unit: u.id, nodeId, jobId, jobStatus: 'error', error: String(e.message || e), startedAt, finishedAt: now(), durationMs: Date.now() - t0, costUsd: cost };
    }
  }

  const results = new Array(targets.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(conc, targets.length) }, async () => {
    for (;;) { const i = next++; if (i >= targets.length) return; results[i] = await runOne(targets[i]); }
  }));
  writeJson(path.join(flowDir, 'videos-result.json'), results);

  const failed = []; const successArts = [];
  for (const r of results) {
    const u = wo.units.find((x) => x.id === r.unit);
    if (r.ok) {
      const attemptNo = (u.attemptCount || 0) + 1;
      wo.clips = wo.clips || []; wo.attempts = wo.attempts || [];
      wo.clips.push({ unit: u.id, path: r.clipPath, width: r.probe.width, height: r.probe.height, durationSec: r.probe.duration, costUsd: r.costUsd, jobId: r.jobId, status: 'generated', createdAt: r.startedAt, openTvProjectId: pid, openTvCanvasId: cid, openTvNodeId: r.nodeId, openTvRelativePath: r.asset?.relativePath, mimeType: 'video/mp4', videoCodec: r.probe.codec, fps: r.probe.fps, audioTracks: r.probe.audio });
      wo.attempts.push({ id: `att-clip-${u.id}-${attemptNo}`, kind: 'clip', unit: u.id, attempt: attemptNo, model: wo.params?.videoModel || 'opendesign:happywan-lite', jobId: r.jobId, status: 'success', costUsd: r.costUsd, startedAt: r.startedAt, finishedAt: r.finishedAt, durationMs: r.durationMs });
      u.clipPath = r.clipPath; u.status = 'generated'; u.attemptCount = attemptNo; u.videoCostUsd = round6((u.videoCostUsd || 0) + r.costUsd);
      wo.costUsd = round6(wo.costUsd + r.costUsd);
      successArts.push(r.clipPath);
    } else {
      const attemptNo = (u.attemptCount || 0) + 1;
      wo.attempts = wo.attempts || [];
      wo.attempts.push({ id: `att-clip-${u.id}-${attemptNo}`, kind: 'clip', unit: u.id, attempt: attemptNo, model: wo.params?.videoModel || 'opendesign:happywan-lite', ...(r.jobId ? { jobId: r.jobId } : {}), status: 'failed', costUsd: r.costUsd || 0, startedAt: r.startedAt, finishedAt: r.finishedAt, durationMs: r.durationMs, reason: `job ${r.jobStatus}: ${String(r.error).slice(0, 240)}` });
      u.attemptCount = attemptNo; u.status = 'frame_ready';
      if (r.costUsd) wo.costUsd = round6(wo.costUsd + r.costUsd);
      wo.checks = wo.checks || [];
      wo.checks.push({ id: `clip-fail-${id}-${u.id}-${Date.now().toString(36)}`, gate: 'xl-happywan', at: now(), status: 'warn', detail: `${u.id} attempt ${attemptNo} 失败：${r.jobStatus} / ${String(r.error).slice(0, 200)}；cost $${r.costUsd || 0}；attemptCount=${attemptNo} → ${attemptNo < 3 ? '回 xl-video-gate 复闸后同档重试' : '已达 3 次上限，停手报告'}。` });
      failed.push(u.id);
    }
    saveWo();
  }

  let routeErr = null;
  if (!failed.length) {
    wo.stage = 'clips';
    routeErr = advance('xl-happywan', ['xl-clip-review']);
  } else {
    wo.stage = 'frames';
    if (Array.isArray(wo.route) && wo.route.length) {
      // 偏离：失败回 xl-video-gate（route-step 会把队列改成实际下一步，后续交 xl-skill-compose）
      saveWo();
      if (wo.route[0] === 'xl-happywan') {
        const r = child(ROUTE_STEP, [woPath, '--done', 'xl-happywan', '--next', 'xl-video-gate']);
        if (r.status !== 0) routeErr = (r.stderr || r.stdout).trim().slice(-240);
        reloadWo();
      } else routeErr = `route 队首是 ${wo.route[0]}，不是 xl-happywan`;
    } else { saveWo(); }
  }
  reloadWo();
  const hard = failed.filter((uid) => (wo.units.find((u) => u.id === uid)?.attemptCount || 0) >= 3);
  const need = failed.length ? [hard.length ? `已达 3 次上限: ${hard.join(',')} → 停手报告预算` : '失败已记录：回 xl-video-gate 复闸后同档重试（不换档）'] : [];
  return finish(failed.length === 0, 'videos', {
    artifacts: successArts, next: nextSkillOf(), failed, needModelDecision: need, routeError: routeErr || undefined,
    attempts: results.map((r) => ({ unit: r.unit, ok: r.ok, jobId: r.jobId || null, costUsd: r.costUsd || 0, ms: r.durationMs, error: r.ok ? undefined : String(r.error).slice(0, 200) })),
  });
}

// ---------- review (technical precheck; visual decision remains model's) ----------
function stageReview(opts = {}) {
  const later = ['review', 'stitched', 'logged', 'verified'];
  if (later.includes(wo.stage)) return finish(true, 'review', { note: `已在 ${wo.stage}，无需重复`, idempotent: true });
  if (wo.stage !== 'clips') return finish(false, 'review', { issues: [`当前 stage=${wo.stage}，review 只在 clips 之后做`] });
  const dims = dimsForAspect(wo.params?.aspectRatio);
  const issues = []; const per = [];
  for (const u of wo.units) {
    const clip = [...(wo.clips || [])].reverse().find((c) => c.unit === u.id && (c.status === 'generated' || c.status === 'pass'));
    if (!clip) { issues.push(`${u.id} 无 generated/pass clip`); continue; }
    const abs = path.join(ROOT, clip.path);
    if (!fs.existsSync(abs)) { issues.push(`${u.id} clip 文件不存在 ${clip.path}`); continue; }
    let pr; try { pr = probeVideo(abs); } catch (e) { issues.push(`${u.id} ffprobe 失败: ${String(e.message).slice(0, 120)}`); continue; }
    if (pr.duration < 4.99) issues.push(`${u.id} 时长 ${pr.duration}`);
    if (pr.width !== dims.w || pr.height !== dims.h) issues.push(`${u.id} 尺寸 ${pr.width}x${pr.height} 应为 ${dims.w}x${dims.h}`);
    if (pr.codec !== 'h264') issues.push(`${u.id} 视频编码 ${pr.codec}`);
    if (pr.audioCodec !== 'aac' || pr.audioChannels !== 2 || Number(pr.audioSampleRate) !== 48000) issues.push(`${u.id} 音频 ${pr.audio}`);
    const mv = meanVolume(abs);
    if (mv === null || mv < -50) issues.push(`${u.id} 疑似静音 meanVolume=${mv}`);
    per.push({ unit: u.id, clip: clip.path, durationSec: Math.round(pr.duration * 1000) / 1000, width: pr.width, height: pr.height, codec: pr.codec, fps: pr.fps, audio: pr.audio, meanVolumeDb: mv, status: clip.status });
  }
  if (issues.length) return finish(false, 'review', { issues, needModelDecision: ['按 issues 走 xl-clip-review 的回炉 / 重做流程'] });
  // ---- 验收引擎：qc.json 实测 + 模型判决缓存 → acceptance.json（不再凭一句「模型已确认」放行）----
  const qcNow = readJsonSafe(qcJsonPath(ROOT, id), null);
  if (!qcNow) return finish(false, 'review', { next: null, issues: ['缺 qc.json：先 flow audio-qc（或直接 flow finish，会串 subtitles→audio-qc→…）'] });
  const accRec = buildAcceptance({ root: ROOT, wo, qc: qcNow }); writeAcceptance(ROOT, accRec);
  if (accRec.decision === 'pending') {
    return finish(true, 'review', { decision: 'pending', precheck: 'pass', units: per, next: null, acceptance: acceptanceBrief(accRec),
      pending: accRec.pending.length, pendingItems: accRec.pending, needModelDecision: pendingMessages(accRec),
      note: '缺模型视觉判决（只判 4 类硬失败）；看 contact sheet 后 flow finish --verdicts 提交' });
  }
  if (accRec.decision === 'fail') {
    return finish(false, 'review', { ...acceptanceFailExtra(accRec), precheck: 'pass', units: per });
  }
  if (!opts.applyPass) {
    return finish(true, 'review', { precheck: 'pass', decision: 'pass', units: per, acceptance: acceptanceBrief(accRec), needModelDecision: ['验收表已 pass；加 --apply-pass 落盘或直接 flow finish 继续'] });
  }
  for (const u of wo.units) {
    const c = [...wo.clips].reverse().find((x) => x.unit === u.id && x.status === 'generated');
    if (c) { c.status = 'pass'; const m = per.find((p) => p.unit === u.id); if (m?.meanVolumeDb != null) c.meanVolumeDb = m.meanVolumeDb; }
    u.status = 'pass';
  }
  wo.checks = wo.checks || [];
  wo.checks.push({ id: `flow-review-${id}-${Date.now().toString(36)}`, gate: 'xl-clip-review', at: now(), status: 'pass', detail: `xl-flow-run review：${per.map((p) => `${p.unit} ${p.durationSec}s ${p.width}x${p.height} ${p.fps} ${p.codec}+${p.audio} mean ${p.meanVolumeDb}dB`).join('；')}；验收表 ${accRec.decision}（${accRec.rubric}；视觉判决按 clipSha 缓存/旧 clip-review pass 沿用）→ pass。` });
  wo.stage = 'review';
  const err = advance('xl-clip-review', ['xl-stitch']);
  if (err) { reloadWo(); return finish(false, 'review', { issues: [err] }); }
  let acc2 = null; try { acc2 = refreshAcceptance(); } catch {}
  return finish(true, 'review', { applied: true, units: per, artifacts: per.map((p) => p.clip), acceptance: acceptanceBrief(acc2 || accRec) });
}

// ---------- stitch ----------
function ts(sec) {
  const cs = Math.round(Math.max(0, sec) * 100);
  const h = Math.floor(cs / 360000), m = Math.floor((cs % 360000) / 6000), s = Math.floor((cs % 6000) / 100), c = cs % 100;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`;
}
const assEsc = (s) => String(s).replace(/\\/g, '\\\\').replace(/\{/g, '\\{').replace(/\}/g, '\\}');

async function attachFinalCanvas(finalAbs) {
  let reg; try { reg = readJson(path.join(ROOT, 'data', 'xl', `ch${wo.chapter}`, 'canvas.json')); } catch { return { skipped: 'no canvas.json' }; }
  const pid = reg.openTvProjectId, cid = reg.openTvCanvasId;
  if (!pid || !cid) return { skipped: 'canvas.json 无 projectId' };
  let c = await otv.getCanvas(pid, cid);
  if (c.nodes.some((n) => n.id === `s${SS}-final`)) return { pid, cid, nodeId: `s${SS}-final`, existed: true };
  const asset = await otv.uploadAsset(pid, finalAbs, { filename: `${id}_15s.mp4`, kind: 'video', category: 'final', role: 'final' });
  if (!asset?.id) throw new Error('upload final asset failed');
  for (let attempt = 0; attempt < 12; attempt++) {
    c = await otv.getCanvas(pid, cid);
    if (c.nodes.some((n) => n.id === `s${SS}-final`)) return { pid, cid, nodeId: `s${SS}-final`, existed: true };
    const node = { id: `s${SS}-final`, type: 'video', position: { x: 1908, y: 80 + (wo.segment - 1) * 1100 }, data: { label: `${wo.chapter}-${SS} ${wo.title} · 15s 成片`, nodeType: 'video', status: 'completed', outputAssets: [asset] } };
    try { await otv.api('PUT', `/api/projects/${pid}/canvases/${cid}`, { nodes: [...c.nodes, node], edges: c.edges, expectedRevision: c.revision }); return { pid, cid, nodeId: `s${SS}-final`, existed: false }; }
    catch { await otv.sleep(1200); }
  }
  throw new Error('attach final node 重试耗尽');
}

async function stageStitch(opts = {}) {
  if (['stitched', 'logged', 'verified'].includes(wo.stage)) return finish(true, 'stitch', { note: `已在 ${wo.stage}，无需重复`, idempotent: true });
  if (wo.stage !== 'review') return finish(false, 'stitch', { issues: [`当前 stage=${wo.stage}，stitch 只在 review 之后做`] });
  if (!wo.units.every((u) => u.status === 'pass')) return finish(false, 'stitch', { issues: ['还有 unit 不是 pass'] });
  const clipsForUnits = [];
  for (const u of wo.units) {
    const c = [...(wo.clips || [])].reverse().find((x) => x.unit === u.id && x.status === 'pass');
    if (!c) return finish(false, 'stitch', { issues: [`${u.id} 无 pass clip`] });
    if (!fs.existsSync(path.join(ROOT, c.path))) return finish(false, 'stitch', { issues: [`${u.id} pass clip 文件不存在 ${c.path}`] });
    clipsForUnits.push(c);
  }
  if (opts.dryRun) return finish(true, 'stitch', { dryRun: true, inputs: clipsForUnits.map((c) => c.path), outputs: [`assets/renders/ch${wo.chapter}/${id}_15s.mp4`, `assets/renders/ch${wo.chapter}/${id}_15s.ass`], needModelDecision: ['去掉 --dry-run 才真正拼片'] });

  const OUTDIR = path.join(ROOT, 'assets', 'renders', `ch${wo.chapter}`);
  const trimDir = path.join(XLDIR, 'trim'); fs.mkdirSync(trimDir, { recursive: true }); fs.mkdirSync(OUTDIR, { recursive: true });
  const { w, h } = dimsForAspect(wo.params?.aspectRatio);
  const durations = [];
  for (let i = 0; i < wo.units.length; i++) {
    const u = wo.units[i]; const inp = path.join(ROOT, clipsForUnits[i].path); const out = path.join(trimDir, `${u.id}.mp4`);
    ffmpeg(['-y', '-loglevel', 'error', '-i', inp, '-map', '0:v:0', '-map', '0:a:0', '-vf', `scale=${w}:${h},fps=24`, '-t', '5', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-ac', '2', out]);
    const pr = probeVideo(out);
    if (!pr.codec || pr.audioCodec !== 'aac') throw new Error(`trim 缺流 ${u.id}`);
    durations.push(pr.duration);
  }
  fs.writeFileSync(path.join(XLDIR, 'list.txt'), wo.units.map((u) => `file 'trim/${u.id}.mp4'`).join('\n') + '\n', 'utf8');
  ffmpeg(['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', 'concat.mp4'], { cwd: XLDIR });

  const subs = wo.units.flatMap((u) => u.subtitleTimings || []).sort((a, b) => a.start - b.start);
  let WRAP = {};
  for (const p of [path.join(ROOT, 'temp', 'xl-flow', id, 'wrap-plan.json'), path.join(ROOT, 'temp', 'xl-context', id, 'wrap-plan.json'), path.join(XLDIR, 'wrap-plan.json')]) { if (fs.existsSync(p)) { try { WRAP = readJson(p); break; } catch {} } }
  const assName = `${id}_15s.ass`;
  const disp = (text) => { const wv = WRAP[text]; return assEsc(wv || text).split('\\\\N').join('\\N'); };
  const ass = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: ' + w, 'PlayResY: ' + h, 'ScaledBorderAndShadow: yes', '', '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    'Style: Default,Microsoft YaHei,28,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,0,0,0,0,100,100,1,0,1,2,1,2,30,30,28,1',
    'Style: Elevated,Microsoft YaHei,28,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,0,0,0,0,100,100,1,0,1,2,1,2,30,30,92,1', '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
    ...subs.map((s) => `Dialogue: 0,${ts(s.start)},${ts(s.end)},${(s.placement === 'raised' || s.style === 'Elevated') ? 'Elevated' : 'Default'},,0,0,0,,{\\fad(120,120)}${disp(s.text)}`), ''].join('\n');
  fs.writeFileSync(path.join(OUTDIR, assName), ass, 'utf8');
  writeJson(path.join(XLDIR, 'subtitle-timings.json'), subs);
  writeJson(path.join(XLDIR, 'ass-display-wrap.json'), { wrapped: Object.fromEntries(subs.map((s) => [s.text, WRAP[s.text] || s.text])) });

  ffmpeg(['-y', '-loglevel', 'error', '-i', path.join(XLDIR, 'concat.mp4'), '-map', '0:v:0', '-map', '0:a:0', '-vf', `ass=${assName}`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '24', '-t', '15', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', `${id}_15s.mp4`], { cwd: OUTDIR });

  const finalAbs = path.join(OUTDIR, `${id}_15s.mp4`);
  const pr = probeVideo(finalAbs);
  const problems = [];
  if (!(Math.abs(pr.duration - 15) <= 0.05)) problems.push('duration ' + pr.duration);
  if (pr.width !== w || pr.height !== h) problems.push(`size ${pr.width}x${pr.height}`);
  if (pr.codec !== 'h264' || pr.fps !== '24/1') problems.push(`video ${pr.codec}/${pr.fps}`);
  if (pr.audioCodec !== 'aac' || pr.audioChannels !== 2 || Number(pr.audioSampleRate) !== 48000) problems.push('audio ' + pr.audio);
  if (problems.length) return finish(false, 'stitch', { issues: problems, artifacts: [rel(finalAbs)] });
  writeJson(path.join(XLDIR, 'stitch-probe.json'), ffprobeJson(finalAbs));

  for (let i = 0; i < subs.length; i++) {
    const mid = (subs[i].start + subs[i].end) / 2;
    const name = i === 0 ? `${id}_15s_preview.png` : `${id}_15s_preview_u${i + 1}.png`;
    ffmpeg(['-y', '-loglevel', 'error', '-ss', String(mid), '-i', finalAbs, '-frames:v', '1', path.join(OUTDIR, name)]);
  }

  // audio-qc 读磁盘上的 workorder.deliverables.finalPath → 先写新成片路径再 QC（旧单可能还指向上一次成片）
  wo.deliverables = { ...(wo.deliverables || {}), finalPath: rel(finalAbs), subtitlePath: rel(path.join(OUTDIR, assName)), previewPath: rel(path.join(OUTDIR, `${id}_15s_preview.png`)) };
  saveWo();
  let qc = { status: 0, stdout: '', stderr: '' };
  if (fs.existsSync(AUDIO_QC)) qc = child(AUDIO_QC, [woPath]);
  const qcWarn = /⚠/.test(qc.stdout || '');
  if (qc.status !== 0) return finish(false, 'stitch', { issues: ['audio-qc 未过: ' + String(qc.stderr || qc.stdout).slice(-400)], artifacts: [rel(finalAbs)] });

  wo.checks = wo.checks || [];
  wo.checks.push({ id: `flow-stitch-${id}-${Date.now().toString(36)}`, gate: 'xl-stitch', at: now(), status: 'pass', detail: `xl-flow-run stitch：${wo.units.length} 条 pass clip 各裁 5.000s → concat；${pr.width}×${pr.height} / ${pr.fps} / ${pr.codec} + ${pr.audio}；烧 ${subs.length} 条 ASS；原带 AAC 保留；${qc.stdout.split('\n').filter((x) => /⚠/.test(x)).length} 条 audio-qc warn。` });
  wo.checks.push({ id: `flow-stitch-audio-${id}-${Date.now().toString(36)}`, gate: 'xl-stitch-audio', at: now(), status: qcWarn ? 'warn' : 'pass', detail: 'audio-qc：' + qc.stdout.split('\n').filter((x) => /clip|final 15s|⚠|✘|结论/.test(x)).map((x) => x.trim()).slice(0, 8).join('；') });
  wo.stage = 'stitched';
  // production-log 已并入 finalize（verify 通过即自动收尾），stitch 后直接到 verify。
  let routeErr = advance('xl-stitch', ['xl-verify-evolve']);

  let canvasInfo = null; const warnings = [];
  try { canvasInfo = await attachFinalCanvas(finalAbs); } catch (e) { warnings.push('章节画布挂成片失败（不影响本地成片）: ' + String(e.message).slice(0, 200)); }
  reloadWo();
  if (canvasInfo?.pid) {
    wo.deliverables.openTvProjectId = canvasInfo.pid; wo.deliverables.openTvCanvasId = canvasInfo.cid; wo.deliverables.openTvNodeId = canvasInfo.nodeId;
    saveWo();
  }
  // 2026-12-27 验收机制：verify/finalize 由 flow finish 内部收口；verify-evolve / production-log 不再是交付链下一步
  let cleanedRoute = false;
  if (Array.isArray(wo.route) && wo.route.some((x) => ['xl-production-log', 'xl-verify-evolve'].includes(x))) {
    wo.route = wo.route.filter((x) => !['xl-production-log', 'xl-verify-evolve'].includes(x));
    wo.next = wo.route.length ? [wo.route[0]] : []; cleanedRoute = true;
  }
  if (Array.isArray(wo.next) && wo.next[0] === 'xl-verify-evolve') { wo.next = []; cleanedRoute = true; }
  if (cleanedRoute) saveWo();
  return finish(true, 'stitch', {
    artifacts: [rel(finalAbs), rel(path.join(OUTDIR, assName)), rel(path.join(OUTDIR, `${id}_15s_preview.png`))],
    media: { durationSec: Math.round(pr.duration * 1000) / 1000, width: pr.width, height: pr.height, fps: pr.fps, video: pr.codec, audio: pr.audio, subs: subs.length, audioQcWarn: qcWarn },
    canvas: canvasInfo || undefined, warnings, next: nextSkillOf(), routeError: routeErr || undefined,
  });
}

// ---------- verify → finalize（一次判断到点停：验收表 pass 才收尾；verify 过直接 finalize） ----------
function ensureAcceptanceGate() {
  let qc = readJsonSafe(qcJsonPath(ROOT, id), null);
  const finalRel = wo.deliverables?.finalPath;
  const finalAbs = finalRel ? path.join(ROOT, finalRel) : null;
  const finalExists = !!(finalAbs && fs.existsSync(finalAbs));
  if (!qc || (finalExists && !qc.final)) {
    try { qc = evaluateWorkorderQc({ root: ROOT, wo, compute: true }); writeQcArtifacts(ROOT, id, qc); }
    catch (e) { return { ok: false, rec: null, issues: ['验收重算 qc 失败: ' + String(e.message || e).slice(0, 200)] }; }
  }
  let rec = null; try { rec = refreshAcceptance(); } catch (e) { return { ok: false, rec: null, issues: ['写 acceptance.json 失败: ' + String(e.message || e).slice(0, 200)] }; }
  return { ok: !!rec && rec.decision === 'pass', rec, issues: [] };
}
function stageVerify(opts = {}) {
  if (wo.stage !== 'verified') {
    const gate = ensureAcceptanceGate();
    if (!gate.ok) { return finish(false, 'verify', { ...acceptanceFailExtra(gate.rec, { issues: gate.issues }), next: null }); }
  }
  const res = runFinalize({ root: ROOT, woPath, wo, dryRun: !!opts.dryRun });
  syncExpected();
  let acc = null; try { reloadWo(); acc = refreshAcceptance(); } catch {}
  finish(res.ok, 'verify', { ...res, acceptance: acceptanceBrief(acc), next: res.applied || res.alreadyVerified ? null : nextSkillOf() });
}

function stageFinalize(opts = {}) {
  if (wo.stage !== 'verified') {
    const gate = ensureAcceptanceGate();
    if (!gate.ok) { return finish(false, 'finalize', { ...acceptanceFailExtra(gate.rec, { issues: gate.issues }), next: null }); }
  }
  const res = runFinalize({ root: ROOT, woPath, wo, dryRun: !!opts.dryRun });
  syncExpected();
  let acc = null; try { reloadWo(); acc = refreshAcceptance(); } catch {}
  finish(res.ok, 'finalize', { ...res, acceptance: acceptanceBrief(acc), next: res.applied || res.alreadyVerified ? null : nextSkillOf() });
}

// ---------- 新增固定阶段：subtitles / audio-qc / report / reject / migrate-v5 ----------
function stageSubtitles(opts = {}) {
  if (['stitched', 'logged', 'verified'].includes(wo.stage)) return finish(true, 'subtitles', { skipped: true, idempotent: true, note: `已在 ${wo.stage}，不重改 subtitleTimings` });
  if (!['clips', 'review'].includes(wo.stage)) return finish(false, 'subtitles', { issues: [`当前 stage=${wo.stage}；subtitles 只在 clips / review（stitch 前）跑`] });
  const plan = planSubtitles({ root: ROOT, wo, compute: !opts.dryRun });
  const res = applySubtitles({ root: ROOT, woPath, wo, plan, dryRun: !!opts.dryRun });
  syncExpected(); // applySubtitles 直接改 wo 对象并写盘（updatedAt=at）
  return finish(res.ok, 'subtitles', { ...res, next: nextSkillOf() });
}

function stageAudioQc(opts = {}) {
  if (!Array.isArray(wo.units) || !wo.units.length) return finish(false, 'audio-qc', { issues: ['工作单无 units'] });
  const qc = evaluateWorkorderQc({ root: ROOT, wo, compute: !opts.dryRun });
  if (opts.dryRun) {
    return finish(true, 'audio-qc', { dryRun: true, qc: qcSummary(qc), issues: qc.issues, warnings: qc.warnings, next: nextSkillOf(), note: '--dry-run 只用已有缓存/本地已有证据，不跑新 STT、不写 qc.json' });
  }
  writeQcArtifacts(ROOT, id, qc);
  // 已 finalized 的旧单只读复核，不改 workorder；新单写 deterministic check（同一 rubric 只留一条）
  if (!['verified', 'logged'].includes(wo.stage)) {
    const checkId = `flow-audio-qc-${id}-${qc.rubricVersion}`;
    const detail = `xl-flow-run audio-qc v${qc.rubricVersion}：verdict=${qc.verdict}（pass ${qc.counts.pass} / warn ${qc.counts.warn} / fail ${qc.counts.fail}）；${qc.issues.slice(0, 3).join('；') || '无 fail'}`;
    wo.checks = wo.checks || [];
    const old = wo.checks.find((c) => c.id === checkId);
    const status = qc.verdict === 'fail' ? 'fail' : qc.verdict === 'warn' ? 'warn' : 'pass';
    if (old) { old.status = status; old.detail = detail; old.at = now(); } else wo.checks.push({ id: checkId, gate: 'xl-stitch-audio', at: now(), status, detail });
    saveWo();
  }
  // 同一引擎：audio-qc 完就刷新 acceptance.json（缺模型判决 → decision pending）
  let acc = null; try { const rec = refreshAcceptance(); acc = acceptanceBrief(rec); } catch (e) { acc = { error: String(e.message || e).slice(0, 200) }; }
  return finish(qc.ok, 'audio-qc', { qc: qcSummary(qc), issues: qc.issues, warnings: qc.warnings, artifacts: [rel(qcJsonPath(ROOT, id)), acceptancePath(ROOT, id) ? rel(acceptancePath(ROOT, id)) : null].filter(Boolean), acceptance: acc, next: nextSkillOf() });
}

function stageReport(opts = {}) {
  const rawNote = opt('note', undefined);
  const note = rawNote === undefined ? null : rawNote === true ? '' : String(rawNote);
  const res = runReport({ root: ROOT, wo, dryRun: !!opts.dryRun, note });
  return finish(res.ok, 'report', { ...res, next: nextSkillOf() });
}

function stageReject(opts = {}) {
  const unit = opt('unit', null);
  const reasonCode = opt('reason-code', null);
  let evidence = opt('evidence', '') === true ? '' : String(opt('evidence', '') || '');
  const ef = opt('evidence-file', null);
  if (ef && ef !== true) { try { evidence = fs.readFileSync(String(ef), 'utf8').slice(0, 1000); } catch (e) { return finish(false, 'reject', { issues: ['读不了 evidence-file: ' + String(e.message || e).slice(0, 120)] }); } }
  const res = runReject({ root: ROOT, woPath, wo, unit, reasonCode, evidence, dryRun: !!opts.dryRun });
  syncExpected(); // runReject 直接改 wo 对象并写盘
  return finish(res.ok, 'reject', { ...res, next: res.next || nextSkillOf() });
}

function stageMigrateV5(opts = {}) {
  const res = runMigrateV5({ root: ROOT, woPath, wo, dryRun: !!opts.dryRun });
  if (res.applied) reloadWo(); // migrate 写的是新对象 newWo，重新读盘同步预期
  return finish(res.ok, 'migrate-v5', { ...res, next: nextSkillOf(), woStage: wo.stage });
}

// ---------- sync prompts → chapter canvas ----------
async function stageSync(opts = {}) {
  let reg; try { reg = readJson(path.join(ROOT, 'data', 'xl', `ch${wo.chapter}`, 'canvas.json')); } catch { return finish(false, 'sync', { issues: [`缺 data/xl/ch${wo.chapter}/canvas.json`] }); }
  const pid = reg.openTvProjectId, cid = reg.openTvCanvasId;
  try {
    let c = await otv.getCanvas(pid, cid);
    const missing = [], desired = [];
    for (const u of wo.units) {
      const vid = `s${SS}-video-${u.id}`;
      const vn = c.nodes.find((n) => n.id === vid);
      if (!vn) missing.push(vid);
      else desired.push({ nodeId: vid, prompt: u.prompt, negativePrompt: u.negativePrompt });
      const fid = `s${SS}-frame-${u.id}`;
      const fn = c.nodes.find((n) => n.id === fid);
      if (fn && u.framePrompt) desired.push({ nodeId: fid, prompt: u.framePrompt, negativePrompt: u.frameNegativePrompt || fn.data?.negativePrompt });
    }
    if (missing.length) return finish(false, 'sync', { issues: ['画布缺节点: ' + missing.join(', ')] });
    if (opts.dryRun) return finish(true, 'sync', { dryRun: true, wouldSync: desired.length, nodes: desired.map((d) => d.nodeId) });
    let changedTotal = 0;
    for (let attempt = 1; attempt <= 12; attempt++) {
      c = await otv.getCanvas(pid, cid);
      let changed = 0;
      for (const w of desired) {
        const n = c.nodes.find((x) => x.id === w.nodeId); if (!n) continue;
        n.data = n.data || {};
        if (w.prompt !== undefined && n.data.prompt !== w.prompt) { n.data.prompt = w.prompt; changed++; }
        if (w.negativePrompt !== undefined && n.data.negativePrompt !== w.negativePrompt) { n.data.negativePrompt = w.negativePrompt; changed++; }
      }
      if (!changed) { changedTotal = 0; break; }
      try { await otv.api('PUT', `/api/projects/${pid}/canvases/${cid}`, { nodes: c.nodes, edges: c.edges, expectedRevision: c.revision }); changedTotal = changed; await otv.sleep(300); }
      catch (e) { await otv.sleep(1000); continue; }
    }
    // verify
    c = await otv.getCanvas(pid, cid);
    const mism = desired.filter((w) => { const d = c.nodes.find((x) => x.id === w.nodeId)?.data || {}; return (w.prompt !== undefined && d.prompt !== w.prompt) || (w.negativePrompt !== undefined && d.negativePrompt !== w.negativePrompt); }).map((w) => w.nodeId);
    if (mism.length) return finish(false, 'sync', { issues: ['同步后仍不一致: ' + mism.join(', ')] });
    return finish(true, 'sync', { syncedNodes: desired.length, changedFields: changedTotal, canvas: { projectId: pid, canvasId: cid, revision: c.revision } });
  } catch (e) { return finish(false, 'sync', { issues: ['sync 失败: ' + String(e.message).slice(0, 300)] }); }
}

// ---------- finish：验收收口（videos 之后一条命令；pending → 一次看图 + --verdicts → done 即终点） ----------
function finishSub(stageName, extra = []) {
  const args = [SELF, 'run', '--workorder', woPath, '--stage', stageName];
  if (opts.dryRun) args.push('--dry-run');
  const sess = opt('session', null);
  if (sess) args.push('--session', String(sess));
  args.push(...extra);
  const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, XL_FINISH_CHILD: '1' } });
  const lines = String(r.stdout || '').trim().split(/\r?\n/).filter(Boolean);
  let rec = null; try { rec = JSON.parse(lines[lines.length - 1] || ''); } catch {}
  if (!rec) rec = { ok: false, stage: stageName, issues: ['finish 子步无 JSON 回执: ' + String(r.stderr || r.stdout || '').slice(-300)] };
  return rec;
}

function pendingExtra(acc, ran, extra = {}) {
  return { decision: 'pending', done: false, next: null, pending: acc.pending.length, pendingItems: acc.pending,
    needModelDecision: pendingMessages(acc), acceptance: acceptanceBrief(acc), warningCount: acc.counts.warn, ran, ...extra };
}
function stopExtra(r, ran) { return { done: false, stop: true, budgetDecision: 'stop', next: null, issues: r.issues || ['子步 stop'], ran }; }

async function stageFinish() {
  const dry = !!opts.dryRun;
  const ran = [];
  // 1) 先落模型判决缓存（--verdicts），再继续
  if (opts.verdicts !== undefined && opts.verdicts !== true && String(opts.verdicts).trim() !== '') {
    if (dry) return finish(true, 'finish', { dryRun: true, done: false, decision: 'pending', next: null, note: '--dry-run 不写判决缓存', ran });
    const vr = applyVerdicts({ root: ROOT, wo: readJson(woPath), raw: opts.verdicts, session: opt('session', null) || process.env.DSH_SESSION_ID || null });
    if (!vr.ok) return finish(false, 'finish', { done: false, decision: 'pending', next: null, issues: vr.issues, ran });
    ran.push(`verdicts:${vr.applied}`);
    reloadWo();
  }
  if (wo.stage === 'verified') {
    let rec = readAcceptance(ROOT, id) || null;
    if (!rec && !dry) { try { rec = refreshAcceptance(); } catch {} }
    return finish(true, 'finish', { done: true, verified: true, alreadyDone: true, applied: false, next: null, acceptance: acceptanceBrief(rec),
      warningCount: rec?.counts?.warn || 0, artifacts: [wo.deliverables?.finalPath].filter(Boolean), costUsd: wo.costUsd ?? 0, ran });
  }
  if (!['clips', 'review', 'stitched', 'logged'].includes(wo.stage)) {
    return finish(false, 'finish', { done: false, next: null, decision: 'blocked', issues: [`当前 stage=${wo.stage}；finish 从 clips 开始（先 gate → videos）`], ran });
  }
  if (dry) {
    const plan = wo.stage === 'clips' ? ['subtitles', 'audio-qc', 'report', 'review', 'stitch', 'audio-qc(final)', 'verify']
      : wo.stage === 'review' ? ['stitch', 'audio-qc(final)', 'verify'] : ['audio-qc(final)', 'verify'];
    const rec = readAcceptance(ROOT, id);
    return finish(true, 'finish', { dryRun: true, done: false, next: null, woStage: wo.stage, wouldRun: plan, acceptance: acceptanceBrief(rec), note: 'dry-run 只报计划：不写盘、不生成图、不花钱' });
  }
  for (let guard = 0; guard < 8; guard++) {
    reloadWo();
    if (wo.stage === 'clips') {
      // subtitles（STT 词级校时 + 换行）
      let r = finishSub('subtitles'); ran.push('subtitles');
      if (r.stop) return finish(false, 'finish', stopExtra(r, ran));
      if (Array.isArray(r.needModelDecision) && r.needModelDecision.length) {
        return finish(true, 'finish', { decision: 'pending', done: false, next: null, pending: r.needModelDecision.length, needModelDecision: r.needModelDecision, ran,
          note: 'subtitles 有未匹配/低置信（不改原文），需要模型判断后重跑 flow finish' });
      }
      if (!r.ok) return finish(false, 'finish', { done: false, next: null, issues: r.issues || ['subtitles 失败'], ran });

      // audio-qc（qc.json 实测；写哈希缓存）
      r = finishSub('audio-qc'); ran.push('audio-qc');
      if (r.stop) return finish(false, 'finish', stopExtra(r, ran));
      if (!r.ok) return finish(false, 'finish', { done: false, next: null, decision: 'fail', issues: r.issues || ['audio-qc fail'], acceptance: r.acceptance || null, ran });

      // 验收表：缺模型判决 → pending（只列 contact sheet）；机器 fail → blockers
      let acc; try { acc = refreshAcceptance(); } catch (e) { return finish(false, 'finish', { done: false, next: null, issues: ['写 acceptance 失败: ' + String(e.message || e).slice(0, 200)], ran }); }
      if (acc && acc.decision === 'fail') return finish(false, 'finish', { ...acceptanceFailExtra(acc), ran });
      if (acc && acc.decision === 'pending') return finish(true, 'finish', pendingExtra(acc, ran, {
        howTo: '只 read_image 看 pendingItems[].sheet（1 unit 1 张 4 帧，从左到右 1–4）；再一次 flow finish 同选择器附 --verdicts \'{"<wo>/<unit>":"pass"|<硬失败码>@<1-4>}\'' }));

      // report 机械生成 review.md
      r = finishSub('report'); ran.push('report');
      if (r.stop) return finish(false, 'finish', stopExtra(r, ran));
      if (!r.ok) return finish(false, 'finish', { done: false, next: null, issues: r.issues || ['report 失败'], ran });

      // 验收表已 pass → 落盘 review pass（不再凭一句「模型已确认」放行）
      r = finishSub('review', ['--apply-pass']); ran.push('review');
      if (r.stop) return finish(false, 'finish', stopExtra(r, ran));
      if (!r.ok) return finish(false, 'finish', { done: false, next: null, issues: r.issues || ['review 失败'], acceptance: r.acceptance || null, ran });
      continue;
    }
    if (wo.stage === 'review') {
      let r = finishSub('stitch'); ran.push('stitch');
      if (r.stop) return finish(false, 'finish', stopExtra(r, ran));
      if (!r.ok) return finish(false, 'finish', { done: false, next: null, issues: r.issues || ['stitch 失败'], ran });
      continue;
    }
    if (['stitched', 'logged'].includes(wo.stage)) {
      // 成片出来后重跑 audio-qc → qc.json 带 final 证据（EBU / 15s / 音轨）
      let r = finishSub('audio-qc'); ran.push('audio-qc(final)');
      if (r.stop) return finish(false, 'finish', stopExtra(r, ran));
      if (!r.ok) return finish(false, 'finish', { done: false, next: null, decision: 'fail', issues: r.issues || ['audio-qc(final) fail'], acceptance: r.acceptance || null, ran });
      reloadWo();
      let acc; try { acc = refreshAcceptance(); } catch (e) { return finish(false, 'finish', { done: false, next: null, issues: ['写 acceptance 失败: ' + String(e.message || e).slice(0, 200)], ran }); }
      if (acc && acc.decision === 'fail') return finish(false, 'finish', { ...acceptanceFailExtra(acc), ran });
      if (acc && acc.decision === 'pending') return finish(true, 'finish', pendingExtra(acc, ran));

      r = finishSub('verify'); ran.push('verify');
      if (r.stop) return finish(false, 'finish', stopExtra(r, ran));
      if (!r.ok) return finish(false, 'finish', { done: false, next: null, issues: r.issues || ['verify 失败'], blockers: r.blockers || [], acceptance: r.acceptance || acceptanceBrief(acc), ran });
      reloadWo();
      let rec2 = null; try { rec2 = refreshAcceptance(); } catch {}
      const fin = rec2 || acc;
      return finish(true, 'finish', { done: true, verified: true, applied: true, next: null, acceptance: acceptanceBrief(fin), warningCount: fin?.counts?.warn || 0,
        artifacts: [wo.deliverables?.finalPath].filter(Boolean), costUsd: wo.costUsd ?? 0, ran });
    }
    return finish(false, 'finish', { done: false, next: null, issues: [`未处理的 stage ${wo.stage}`], ran });
  }
  return finish(false, 'finish', { done: false, next: null, issues: ['finish 循环超过 8 轮仍未到 verified → 停手报告'], ran });
}

// ---------- dispatch ----------
const stageAliases = { run: 'videos', happywan: 'videos', 'video': 'videos', 'stt-timing': 'subtitles', 'reject-retry': 'reject', 'migrate': 'migrate-v5', qc: 'audio-qc' };
let stage = rawCmd === 'run' ? String(opt('stage', '') || '') : rawCmd === 'status' ? 'status' : rawCmd;
stage = stageAliases[stage] || stage;
const opts = { dryRun: has('dry-run'), applyPass: has('apply-pass'), applyVerified: has('apply-verified'), verdicts: opt('verdicts', undefined) };

if (!stage || stage === 'help' || stage === '--help') {
  console.log(JSON.stringify({ ok: true, usage: 'flow.mjs finish --workorder <id|path>|--workorders a,b|--chapter N --segments 07-11 [--verdicts \'{"wo/u1":"pass"}\']；或 flow.mjs run --workorder <id> --stage <status|gate|videos|subtitles|audio-qc|review|reject|stitch|report|verify|finalize|migrate-v5|sync|finish> [--dry-run] [--apply-pass] [--concurrency N] [--timeout-min N]' }));
  process.exit(0);
}

try {
if (stage === 'status') {
  const pending = wo.units.filter((u) => ['planned', 'frame_ready', 'gate_pass', 'generated'].includes(u.status)).map((u) => `${u.id}:${u.status}`);
  const extra = {
    woStage: wo.stage, route: wo.route || [], units: wo.units.map((u) => ({ id: u.id, status: u.status, attemptCount: u.attemptCount || 0 })),
    pending, framesAccepted: (wo.frames || []).filter((f) => f.status === 'accepted').length,
    clips: { generated: (wo.clips || []).filter((c) => c.status === 'generated').length, pass: (wo.clips || []).filter((c) => c.status === 'pass').length },
    attempts: (wo.attempts || []).length, budgetUsd: wo.budgetUsd, hardCapUsd: wo.hardCapUsd, blockedReason: wo.blockedReason || null,
    deliverables: wo.deliverables || null, artifacts: [relWo],
  };
  if (has('qc')) {
    const qc = evaluateWorkorderQc({ root: ROOT, wo, compute: !opts.dryRun });
    if (!opts.dryRun) writeQcArtifacts(ROOT, id, qc);
    const table = [];
    table.push(`scope | verdict | 数字证据`);
    for (const u of qc.units) {
      const ev = u.evidence || {};
      const fails = (u.checks || []).filter((c) => c.verdict === 'fail').map((c) => c.id + ':' + c.detail).join('; ');
      table.push(`${u.unit} | ${u.verdict} | ${ev.durationSec ?? '?'}s ${ev.width ?? '?'}x${ev.height ?? '?'} ${ev.codec ?? '?'}+${ev.audio ?? '?'} ${ev.ebu ? `I=${ev.ebu.integratedLufs} TP=${ev.ebu.truePeakDbfs}` : ''} STT ${ev.stt?.validSegments ?? '?'}/${ev.stt?.totalSegments ?? '?'}${ev.vadSegments !== undefined ? ' VAD=' + ev.vadSegments : ''}${fails ? ' FAIL ' + fails : ''}`);
    }
    if (qc.final) {
      const ev = qc.final.evidence || {};
      const fails = (qc.final.checks || []).filter((c) => c.verdict === 'fail').map((c) => c.id + ':' + c.detail).join('; ');
      table.push(`final | ${qc.final.verdict} | ${ev.duration?.toFixed?.(3) ?? ev.duration ?? '?'}s ${ev.width ?? '?'}x${ev.height ?? '?'} ${ev.fps ?? '?'} ${ev.codec ?? '?'}+${ev.audioCodec ?? '?'} I=${ev.ebu?.integratedLufs ?? '?'} TP=${ev.ebu?.truePeakDbfs ?? '?'}${fails ? ' FAIL ' + fails : ''}`);
    }
    if (qc.subtitle) table.push(`subtitle | ${qc.subtitle.verdict} | ${qc.subtitle.checks.map((c) => c.id + ':' + c.verdict).join(' ')}`);
    if (qc.facts) table.push(`facts | — | cost=$${qc.facts.costUsd} hardCap=$${qc.facts.hardCapUsd} attempts=${qc.facts.attempts} passClips=${qc.facts.passClips} rejected=${qc.facts.rejectedClips}`);
    table.push(`verdict=${qc.verdict} pass=${qc.counts.pass} warn=${qc.counts.warn} fail=${qc.counts.fail} cache hit=${qc.cache.hits} computed=${qc.cache.computed}`);
    extra.qcSummary = qcSummary(qc);
    extra.qcTable = table;
    extra.qcVerdict = qc.verdict;
    try {
      const acc = readAcceptance(ROOT, id);
      if (acc) extra.acceptance = { ...acceptanceBrief(acc), stale: (acc.woUpdatedAt || null) !== (wo.updatedAt || null) };
    } catch {}
  }
  finish(true, 'status', extra);
} else if (stage === 'finish') {
  await stageFinish();
} else if (stage === 'gate') {
  stageGate(opts);
} else if (stage === 'videos') {
  await stageVideos(opts);
} else if (stage === 'review') {
  stageReview(opts);
} else if (stage === 'stitch') {
  await stageStitch(opts);
} else if (stage === 'verify') {
  stageVerify(opts);
} else if (stage === 'finalize') {
  stageFinalize(opts);
} else if (stage === 'subtitles') {
  stageSubtitles(opts);
} else if (stage === 'audio-qc') {
  stageAudioQc(opts);
} else if (stage === 'report') {
  stageReport(opts);
} else if (stage === 'reject') {
  stageReject(opts);
} else if (stage === 'migrate-v5') {
  stageMigrateV5(opts);
} else if (stage === 'sync') {
  await stageSync(opts);
} else {
  finish(false, stage, { issues: [`xl-flow-run 不支持阶段 ${stage}（可用: status finish gate videos subtitles audio-qc review reject stitch report verify finalize migrate-v5 sync）`] });
}
} catch (e) {
  if (e && e.code === 'stateChangedByOther') {
    console.log(JSON.stringify({ ok: false, workorder: id, stage, stateChangedByOther: true, done: false, next: null, issues: [String(e.message || e)] }));
    process.exitCode = 1;
  } else {
    throw e;
  }
}
