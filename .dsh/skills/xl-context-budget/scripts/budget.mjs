#!/usr/bin/env node
// xl-context-budget：预算条 / 停损点 / xl-token-audit（只读 DSH 会话 usage）。
// 用法:
//   budget.mjs start <workorder> [--stage s] [--steps 25] [--context 100000] [--output 4000] [--subagent 0] [--session id]
//   budget.mjs check <workorder> [--session id]
//   budget.mjs audit [--session a,b] [--workorder id]
//   budget.mjs show <workorder>
// 不改 workorder、不调模型、不花钱。全部输出一行 JSON。
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const DSH_HOME = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
const args = process.argv.slice(2);
const cmd = args[0];
const out = (o, code = 0) => { console.log(JSON.stringify(o)); process.exit(code); };
const flag = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : def; };
const num = (v, d) => { const x = Number(v); return Number.isFinite(x) && x > 0 ? x : d; };

// ---------- zstd / session log ----------
function readFrames(buf) {
  const outs = [];
  let p = 0;
  while (p + 4 <= buf.length) {
    const magic = buf.readUInt32LE(p);
    if (magic >= 0x184d2a50 && magic <= 0x184d2a5f) { const size = buf.readUInt32LE(p + 4); p += 8 + size; continue; }
    if (magic !== 0xfd2fb528) break;
    let q = p + 4;
    const fhd = buf[q++]; const fcsFlag = fhd >> 6; const single = (fhd >> 5) & 1; const checksum = (fhd >> 2) & 1; const didFlag = fhd & 3;
    if (!single) q += 1;
    q += [0, 1, 2, 4][didFlag];
    const fcsSize = fcsFlag === 0 ? (single ? 1 : 0) : [0, 2, 4, 8][fcsFlag];
    q += fcsSize;
    while (true) {
      if (q + 3 > buf.length) throw new Error('truncated block header');
      const bh = buf[q] | (buf[q + 1] << 8) | (buf[q + 2] << 16); q += 3;
      const last = bh & 1; const type = (bh >> 1) & 3; const size = bh >>> 3;
      q += type === 1 ? 1 : size;
      if (last) break;
    }
    if (checksum) q += 4;
    if (q > buf.length) throw new Error('frame overrun at ' + p);
    try { outs.push(zlib.zstdDecompressSync(buf.subarray(p, q))); } catch { /* skip corrupt frame */ }
    p = q;
  }
  return Buffer.concat(outs).toString('utf8');
}

function allSessionDirs() {
  const root = path.join(DSH_HOME, 'sessions');
  const res = [];
  let projects = [];
  try { projects = fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()); } catch { return res; }
  for (const proj of projects) {
    const pd = path.join(root, proj.name);
    let ds = [];
    try { ds = fs.readdirSync(pd, { withFileTypes: true }).filter((e) => e.isDirectory()); } catch { continue; }
    for (const d of ds) res.push({ dir: path.join(pd, d.name), name: d.name, project: proj.name });
  }
  return res;
}

function resolveSession(spec) {
  if (!spec) spec = process.env.DSH_SESSION_ID || '';
  if (!spec) return null;
  if (fs.existsSync(spec) && fs.statSync(spec).isFile()) return { file: spec, id: path.basename(path.dirname(spec)) };
  const dirs = allSessionDirs();
  let hit = null;
  const exact = dirs.find((d) => d.name === spec || d.name === 'session-' + spec);
  if (exact) hit = exact;
  else if (!/[\\/]/.test(spec)) hit = dirs.find((d) => d.name.includes(spec));
  if (!hit) return null;
  const files = fs.readdirSync(hit.dir);
  const zf = files.find((f) => f.endsWith('.zstd'));
  const jf = files.find((f) => f.endsWith('.jsonl') && !f.endsWith('.zstd'));
  const file = zf ? path.join(hit.dir, zf) : jf ? path.join(hit.dir, jf) : null;
  if (!file) return null;
  return { file, id: hit.name };
}

function parseLog(file) {
  const buf = fs.readFileSync(file);
  const text = file.endsWith('.zstd') ? readFrames(buf) : buf.toString('utf8');
  const objs = [];
  for (const l of text.split(/\r?\n/)) { if (!l.trim()) continue; try { objs.push(JSON.parse(l)); } catch {} }
  return objs;
}

function contextOf(u) { return (u?.inputTokens || 0) + (u?.cacheReadTokens || 0) + (u?.cacheWriteTokens || 0); }

function compactionCapFromConfig() {
  try {
    const y = fs.readFileSync(path.join(ROOT, '.dsh', 'xl-video-preset', 'cordis.patch.yml'), 'utf8');
    const i = y.indexOf('compaction-basic');
    if (i >= 0) { const m = /maxTokens:\s*(\d+)/.exec(y.slice(i)); if (m) return Number(m[1]); }
  } catch {}
  return 8000;
}

// 压缩摘要的 usage 不在 assistant/message 里；失败压缩没有 usage（但已经花了输出）。
// 这里单独按 compaction/start → end/summary 配对，成功用实测 usage，失败用上限估算并明确标注。
function compactionStats(objs) {
  const starts = objs.filter((o) => o.type === 'compaction/start');
  const ends = objs.filter((o) => o.type === 'compaction/end');
  const summaries = objs.filter((o) => o.type === 'compaction/summary');
  const endById = new Map(); for (const e of ends) if (e.data?.compactionId) endById.set(e.data.compactionId, e);
  const sumById = new Map(); for (const s of summaries) if (s.data?.compactionId) sumById.set(s.data.compactionId, s);
  const usage = { inputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0, totalTokens: 0 };
  for (const s of summaries) {
    const u = s.data?.usage || {};
    for (const k of Object.keys(usage)) usage[k] += u[k] || 0;
  }
  let succeeded = 0, failed = 0, unclosed = 0, durationMs = 0, failedDurationMs = 0;
  const failureInputs = [];
  for (const st of starts) {
    const cid = st.data?.compactionId; const e = endById.get(cid); const s = sumById.get(cid);
    if (e && e.data?.error) {
      failed++;
      if (Number.isFinite(st.time) && Number.isFinite(e.time)) { failedDurationMs += e.time - st.time; durationMs += e.time - st.time; }
      let prev = null;
      for (const a of objs) {
        if ((Number(a.seq) || 0) >= (Number(st.seq) || 0)) break;
        if (a.type === 'assistant/message') prev = a;
      }
      failureInputs.push(prev ? contextOf(prev.data?.usage) : 0);
    } else if (s) {
      succeeded++;
      if (Number.isFinite(st.time) && Number.isFinite(e?.time)) durationMs += e.time - st.time;
    } else if (e) {
      succeeded++; // 有 end 无 error / 无 summary：有结束记录，不按失败算；summary 可能被裁剪。
    } else unclosed++;
  }
  // 失败次数没有 usage；maxTokens 取本会话成功摘要的实际上限，没有则读当前预设，最后兜底旧值 8000。
  const caps = summaries.map((s) => Number(s.data?.maxTokens)).filter((x) => Number.isFinite(x) && x > 0);
  const maxTokens = caps.length ? Math.max(...caps) : compactionCapFromConfig();
  const inputEstimate = failureInputs.reduce((a, b) => a + b, 0);
  const outputEstimate = failed * maxTokens;
  const failedEstimate = { outputTokens: outputEstimate, inputTokens: inputEstimate, totalTokens: inputEstimate + outputEstimate, maxTokens, basis: `failed × maxTokens ${maxTokens}；input=每次 start 前最后一条 assistant context 之和` };
  return {
    compaction: { started: starts.length, succeeded, failed, unclosed, durationMs, failedDurationMs, usage, failedEstimate },
    compactions: { started: starts.length, succeeded, failed },
  };
}

function statsFromObjs(objs) {
  const meta = objs.find((o) => o.type === 'session') || {};
  const assistants = objs.filter((o) => o.type === 'assistant/message');
  let inputTokens = 0, cacheReadTokens = 0, cacheWriteTokens = 0, outputTokens = 0, totalTokens = 0;
  let maxContext = 0, lastContext = 0, firstContext = 0;
  let rChars = 0, tChars = 0, aChars = 0;
  for (let i = 0; i < assistants.length; i++) {
    const u = assistants[i].data?.usage || {};
    inputTokens += u.inputTokens || 0; cacheReadTokens += u.cacheReadTokens || 0; cacheWriteTokens += u.cacheWriteTokens || 0;
    outputTokens += u.outputTokens || 0;
    totalTokens += u.totalTokens ?? contextOf(u) + (u.outputTokens || 0);
    const c = contextOf(u);
    if (i === 0) firstContext = c;
    if (c > maxContext) maxContext = c;
    lastContext = c;
    for (const p of assistants[i].data?.message?.content || []) {
      if (p.type === 'reasoning') rChars += (p.text || '').length;
      else if (p.type === 'text') tChars += (p.text || '').length;
      else if (p.type === 'tool-call') aChars += String(p.arguments || '').length;
    }
  }
  const types = {};
  for (const o of objs) types[o.type] = (types[o.type] || 0) + 1;
  const header = objs.filter((o) => o.type === 'request/header').pop()?.data?.header;
  const cs = compactionStats(objs);
  const comp = cs.compaction;
  // 主输出 / 压缩输出分列，避免把 174k 主输出和 46.7k 成功摘要、60.8k 失败估算混在一起看。
  const assistant = { steps: assistants.length, inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens, totalTokens };
  const compOut = comp.usage.outputTokens + comp.failedEstimate.outputTokens;
  const compTotal = comp.usage.totalTokens + comp.failedEstimate.totalTokens;
  const allInput = inputTokens + comp.usage.inputTokens + comp.failedEstimate.inputTokens;
  const allCacheRead = cacheReadTokens + comp.usage.cacheReadTokens;
  const allCacheWrite = cacheWriteTokens + comp.usage.cacheWriteTokens;
  // 末尾连续无进展步数（与 sinceBaseline 同定义）。
  const callsBy = new Map();
  for (const o of objs) if (o.type === 'tool/call' && o.data) { const k = `${o.data.turn}:${o.data.step}`; if (!callsBy.has(k)) callsBy.set(k, []); callsBy.get(k).push(o.data.name); }
  const progressTools = new Set(['write', 'edit', 'apply_patch', 'pwsh', 'bash', 'subagent']);
  const isProgress = (n) => progressTools.has(n) || /^mcp__opentv__opentv_(run_node|run_workflow|batch_build_workflow|update_node|add_node|import_asset|create_canvas|create_project)$/.test(n || '');
  let noProgressStreak = 0;
  for (const a of assistants) { const names = callsBy.get(`${a.data.turn}:${a.data.step}`) || []; if (names.some(isProgress)) noProgressStreak = 0; else noProgressStreak++; }
  return {
    sessionId: meta.id || null, preset: meta.agentPreset || null, delegationDepth: meta.delegationDepth ?? null,
    steps: assistants.length,
    // 合计（含压缩摘要与失败估算）；assistant 是主循环实测，measured* 不含估算。
    inputTokens: allInput, cacheReadTokens: allCacheRead, cacheWriteTokens: allCacheWrite,
    outputTokens: outputTokens + compOut, totalTokens: totalTokens + compTotal,
    measuredInputTokens: inputTokens + comp.usage.inputTokens, measuredCacheReadTokens: cacheReadTokens + comp.usage.cacheReadTokens,
    measuredCacheWriteTokens: cacheWriteTokens + comp.usage.cacheWriteTokens, measuredOutputTokens: outputTokens + comp.usage.outputTokens,
    measuredTotalTokens: totalTokens + comp.usage.totalTokens,
    estimatedOutputTokens: comp.failedEstimate.outputTokens, estimatedTotalTokens: comp.failedEstimate.totalTokens,
    assistant, ...cs, compactionFailed: comp.failed, noProgressStreak,
    maxContext, lastContext, firstContext, avgContext: assistants.length ? Math.round((inputTokens + cacheReadTokens + cacheWriteTokens) / assistants.length) : 0,
    outputPerStep: assistants.length ? Math.round((outputTokens + compOut) / assistants.length) : 0,
    outputChars: { reasoning: rChars, text: tChars, toolArgs: aChars },
    toolsCount: header?.tools?.length ?? null,
    reasoningEffort: header?.config?.reasoningEffort ?? null,
    model: header?.config?.model ?? null,
    _objs: objs, _assistants: assistants, _lastSeq: objs.reduce((m, o) => Math.max(m, Number(o.seq) || 0), 0),
  };
}

function loadStats(file) {
  const s = statsFromObjs(parseLog(file));
  delete s._objs; delete s._assistants;
  return s;
}

const progressTools = new Set(['write', 'edit', 'apply_patch', 'pwsh', 'bash', 'subagent']);
const isProgressTool = (n) => progressTools.has(n) || /^mcp__opentv__opentv_(run_node|run_workflow|batch_build_workflow|update_node|add_node|import_asset|create_canvas|create_project)$/.test(n || '');

function sinceBaseline(objs, baseline) {
  const lastSeq = baseline.lastSeq || 0;
  const assistants = objs.filter((o) => o.type === 'assistant/message' && (Number(o.seq) || 0) > lastSeq);
  const callsByStep = new Map();
  for (const o of objs) {
    if (o.type === 'tool/call' && (Number(o.seq) || 0) > lastSeq && o.data) {
      const k = `${o.data.turn}:${o.data.step}`;
      if (!callsByStep.has(k)) callsByStep.set(k, []);
      callsByStep.get(k).push(o.data.name);
    }
  }
  let out = 0, ctx = 0, maxCtx = 0, streak = 0;
  for (const a of assistants) {
    const u = a.data?.usage || {};
    out += u.outputTokens || 0;
    ctx = contextOf(u);
    if (ctx > maxCtx) maxCtx = ctx;
    const k = `${a.data.turn}:${a.data.step}`;
    const names = callsByStep.get(k) || [];
    if (names.some(isProgressTool)) streak = 0; else streak++;
  }
  const errCount = new Map();
  for (const o of objs) {
    if (o.type === 'tool/result' && (Number(o.seq) || 0) > lastSeq) {
      const m = o.data?.message;
      if (m?.isError === true) {
        const txt = (m.content || []).map((c) => c.text || '').join('\n').slice(0, 120).replace(/\d+/g, '#').replace(/\s+/g, ' ').trim();
        if (txt) errCount.set(txt, (errCount.get(txt) || 0) + 1);
      }
    }
  }
  let sameErr = '', sameErrN = 0;
  for (const [k, v] of errCount) if (v > sameErrN) { sameErrN = v; sameErr = k; }
  const newOnes = objs.filter((o) => (Number(o.seq) || 0) > lastSeq);
  const compactionSince = newOnes.filter((o) => o.type === 'compaction/summary').length;
  const compactionStartedSince = newOnes.filter((o) => o.type === 'compaction/start').length;
  const compactionFailedSince = newOnes.filter((o) => o.type === 'compaction/end' && o.data?.error).length;
  return { newSteps: assistants.length, newOutputTokens: out, lastContext: ctx || null, maxContext: maxCtx || null, noProgressStreak: streak, sameErrorCount: sameErrN, sameError: sameErr, compactionSince, compactionStartedSince, compactionFailedSince };
}

// ---------- workorder ----------
function woPath(arg) {
  if (!arg || arg === true) return null;
  const cands = [path.resolve(arg), path.join(ROOT, arg), path.join(ROOT, 'data', 'workorders', arg.endsWith('.json') ? arg : arg + '.json')];
  for (const p of cands) { try { if (fs.statSync(p).isFile()) return p; } catch {} }
  return null;
}
function loadWo(arg) {
  const p = woPath(arg); if (!p) return null;
  try { return { wo: JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')), p }; } catch { return null; }
}
function ctxDir(id) { return path.join(ROOT, 'temp', 'xl-context', id); }
function budgetPath(id) { return path.join(ctxDir(id), 'budget.json'); }
const DEFAULT_LIMITS = { steps: 25, contextTokens: 450000, outputTokensPerStep: 4000, subagent: 0, noProgressSteps: 5, sameErrorRetries: 2 };

if (!cmd) out({ ok: false, error: '用法: budget.mjs start|check|audit|show <workorder> …' }, 2);

if (cmd === 'audit') {
  const specArg = flag('session', null);
  const specs = String(specArg || process.env.DSH_SESSION_ID || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!specs.length) out({ ok: false, error: '没有 session：设 --session 或 DSH_SESSION_ID' }, 1);
  const per = [];
  for (const s of specs) {
    const r = resolveSession(s);
    if (!r) { per.push({ spec: s, error: 'session log not found' }); continue; }
    const st = loadStats(r.file);
    st.sessionId = st.sessionId || r.id;
    per.push(st);
  }
  const good = per.filter((x) => !x.error);
  if (!good.length) out({ ok: false, error: '找不到可读的会话日志', sessions: per }, 1);
  const sum = (k) => good.reduce((a, b) => a + (b[k] || 0), 0);
  const steps = sum('steps'), outputTokens = sum('outputTokens');
  const sessionView = (x) => ({ sessionId: x.sessionId, preset: x.preset, steps: x.steps, totalTokens: x.totalTokens, outputTokens: x.outputTokens, maxContext: x.maxContext, lastContext: x.lastContext, avgContext: x.avgContext, outputPerStep: x.outputPerStep, compactions: x.compactions, compactionFailed: x.compactionFailed, measuredOutputTokens: x.measuredOutputTokens, estimatedOutputTokens: x.estimatedOutputTokens, assistant: x.assistant, compaction: x.compaction, noProgressStreak: x.noProgressStreak, reasoningEffort: x.reasoningEffort, model: x.model, toolsCount: x.toolsCount });
  const res = {
    ok: true, sessions: per.map((x) => x.error ? x : sessionView(x)),
    steps, totalTokens: sum('totalTokens'), inputTokens: sum('inputTokens'), cacheReadTokens: sum('cacheReadTokens'), cacheWriteTokens: sum('cacheWriteTokens'), outputTokens,
    maxContext: Math.max(...good.map((x) => x.maxContext || 0)), avgContext: steps ? Math.round(good.reduce((a, b) => a + (b.avgContext || 0) * b.steps, 0) / steps) : 0,
    lastContext: good[good.length - 1].lastContext, outputPerStep: steps ? Math.round(outputTokens / steps) : 0,
    compactions: good.reduce((a, b) => ({ started: a.started + b.compactions.started, succeeded: a.succeeded + b.compactions.succeeded, failed: a.failed + b.compactions.failed }), { started: 0, succeeded: 0, failed: 0 }),
    compactionFailed: sum('compactionFailed'), measuredOutputTokens: sum('measuredOutputTokens'), estimatedOutputTokens: sum('estimatedOutputTokens'),
    assistant: good.reduce((a, b) => { for (const k of ['steps', 'inputTokens', 'cacheReadTokens', 'cacheWriteTokens', 'outputTokens', 'totalTokens']) a[k] += b.assistant[k] || 0; return a; }, { steps: 0, inputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0, totalTokens: 0 }),
    noProgressStreak: good.length ? Math.max(...good.map((x) => x.noProgressStreak || 0)) : 0,
    warnings: [],
  };
  if (res.maxContext > 450000) res.warnings.push(`maxContext ${res.maxContext} > 450000`);
  if (res.outputPerStep > 4000) res.warnings.push(`outputPerStep ${res.outputPerStep} > 4000`);
  if (res.steps > 25) res.warnings.push(`steps ${res.steps} > 25`);
  if (res.compactionFailed > 0) {
    const est = good.reduce((a, b) => a + (b.compaction?.failedEstimate?.totalTokens || 0), 0);
    res.warnings.push(`compactionFailed ${res.compactionFailed} > 0（估算约 ${est} tokens）→ stop，不静默继续`);
    res.decision = 'stop'; res.stop = true; res.red = true;
  } else res.decision = 'continue';
  const awa = flag('workorder', null);
  if (awa) {
    const w = loadWo(awa);
    if (w) {
      const dir = ctxDir(w.wo.id); fs.mkdirSync(dir, { recursive: true });
      const f = path.join(dir, 'audit.json');
      fs.writeFileSync(f, JSON.stringify({ workorder: w.wo.id, generatedAt: new Date().toISOString(), ...res }, null, 2) + '\n', 'utf8');
      res.saved = path.relative(ROOT, f).replace(/\\/g, '/');
    }
  }
  out(res);
}

const wArg = args[1];
const loaded = loadWo(wArg);
if (!loaded) out({ ok: false, error: '缺 workorder 或文件不存在: ' + (wArg || '') }, 1);
const { wo, p: woFile } = loaded;
const id = wo.id;
const budgetFile = budgetPath(id);
const readBudget = () => { try { return JSON.parse(fs.readFileSync(budgetFile, 'utf8')); } catch { return null; } };

function doStart(stageOverride) {
  const stage = stageOverride || flag('stage', wo.stage);
  const sess = resolveSession(flag('session', null));
  if (!sess) return { ok: false, error: '找不到会话日志；设 --session 或 DSH_SESSION_ID' };
  const st = loadStats(sess.file);
  const limits = {
    steps: num(flag('steps', DEFAULT_LIMITS.steps), DEFAULT_LIMITS.steps),
    contextTokens: num(flag('context', DEFAULT_LIMITS.contextTokens), DEFAULT_LIMITS.contextTokens),
    outputTokensPerStep: num(flag('output', DEFAULT_LIMITS.outputTokensPerStep), DEFAULT_LIMITS.outputTokensPerStep),
    subagent: num(flag('subagent', 0), 0),
    noProgressSteps: DEFAULT_LIMITS.noProgressSteps,
    sameErrorRetries: DEFAULT_LIMITS.sameErrorRetries,
  };
  const objs = parseLog(sess.file);
  const lastSeq = objs.reduce((m, o) => Math.max(m, Number(o.seq) || 0), 0);
  const budget = {
    version: 1, workorder: id, stage, sessionId: sess.id, startedAt: new Date().toISOString(),
    baseline: { lastSeq, steps: st.steps, totalTokens: st.totalTokens, outputTokens: st.outputTokens, lastContext: st.lastContext },
    limits, lastDecision: 'continue', lastReasons: [], lastCheckAt: null, lastStats: null,
  };
  fs.mkdirSync(path.dirname(budgetFile), { recursive: true });
  fs.writeFileSync(budgetFile, JSON.stringify(budget, null, 2) + '\n', 'utf8');
  return { ok: true, workorder: id, stage, sessionId: sess.id, limits, baseline: budget.baseline, budgetFile: path.relative(ROOT, budgetFile).replace(/\\/g, '/') };
}

if (cmd === 'start') {
  const r = doStart();
  out(r, r.ok ? 0 : 1);
}

if (cmd === 'show') {
  const b = readBudget();
  if (!b) out({ ok: false, error: '预算条不存在；先 budget.mjs start ' + id }, 1);
  out({ ok: true, workorder: id, stage: b.stage, sessionId: b.sessionId, limits: b.limits, lastDecision: b.lastDecision, lastReasons: b.lastReasons, lastStats: b.lastStats, startedAt: b.startedAt });
}

if (cmd === 'check') {
  let budget = readBudget();
  if (!budget || budget.stage !== wo.stage) {
    const r = doStart(wo.stage);
    if (!r.ok) out(r, 1);
    out({ ok: true, workorder: id, decision: 'continue', reasons: [budget ? `stage 从 ${budget.stage} → ${wo.stage}：预算条已重新起基线` : '预算条不存在：已按当前 stage 起基线'], stage: wo.stage, sinceStage: { steps: 0, context: r.baseline.lastContext, outputTokens: 0, noProgressStreak: 0, sameErrorCount: 0 }, limits: r.limits });
  }
  const sess = resolveSession(flag('session', null));
  if (!sess) out({ ok: false, error: '找不到会话日志；设 --session 或 DSH_SESSION_ID' }, 1);
  const objs = parseLog(sess.file);
  const s = sinceBaseline(objs, budget.baseline);
  const limits = budget.limits || DEFAULT_LIMITS;
  const reasons = [];
  let decision = 'continue';
  if (wo.stage === 'blocked' || wo.blockedReason) { decision = 'stop'; reasons.push('blocked: ' + String(wo.blockedReason || '').slice(0, 200)); }
  else if (s.compactionFailedSince > 0) { decision = 'stop'; reasons.push(`本阶段出现 ${s.compactionFailedSince} 次压缩失败（已花输出但无摘要）→ stop，先修压缩配置/开新会话，不静默继续`); }
  else if (s.sameErrorCount >= (limits.sameErrorRetries || 2)) { decision = 'stop'; reasons.push(`同一错误已 ${s.sameErrorCount} 次: ${s.sameError.slice(0, 100)}`); }
  else {
    const ctx = s.lastContext ?? budget.baseline.lastContext ?? 0;
    if (ctx >= limits.contextTokens) {
      if (s.compactionSince > 0) { decision = 'newSession'; reasons.push(`压缩过仍 ${ctx} ≥ ${limits.contextTokens} → 封存重开 + 重新打包`); }
      else { decision = 'compact'; reasons.push(`上下文 ${ctx} ≥ ${limits.contextTokens} → 先压缩（/compact 或自动压缩线 ~472k），压后再查`); }
    }
    if (decision === 'continue' && s.newSteps >= limits.steps) { decision = 'newSession'; reasons.push(`本阶段已 ${s.newSteps} 步 ≥ ${limits.steps} → 封存重开 + 重新打包`); }
    if (decision === 'continue' && s.noProgressStreak >= (limits.noProgressSteps || 5)) { decision = 'newSession'; reasons.push(`连续 ${s.noProgressStreak} 步无新产物 → 封存重开`); }
  }
  if (!reasons.length) reasons.push('预算内 → continue');
  budget.lastDecision = decision; budget.lastReasons = reasons; budget.lastCheckAt = new Date().toISOString();
  budget.lastStats = { steps: s.newSteps, context: s.lastContext ?? budget.baseline.lastContext ?? 0, maxContext: s.maxContext ?? null, outputTokens: s.newOutputTokens, noProgressStreak: s.noProgressStreak, sameErrorCount: s.sameErrorCount, compactionStartedSince: s.compactionStartedSince, compactionSucceededSince: s.compactionSince, compactionFailedSince: s.compactionFailedSince };
  fs.writeFileSync(budgetFile, JSON.stringify(budget, null, 2) + '\n', 'utf8');
  out({ ok: true, workorder: id, stage: wo.stage, decision, reasons, sinceStage: budget.lastStats, limits: budget.limits, sessionId: sess.id });
}

out({ ok: false, error: '未知子命令: ' + cmd }, 2);
