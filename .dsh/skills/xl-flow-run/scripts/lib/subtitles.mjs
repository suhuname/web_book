// xl-flow-run subtitles / stt-timing：词级 STT → 只改 spoken/inner 的 subtitleTimings（全局秒）→ 重算 ASS 显示层换行计划。
// narration / message 只上字幕：保持原显示时段，不对音效点。未匹配/低置信 → needModelDecision，不瞎写。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sha256File, latestClipFor, ensureSpeech, unitKinds, flowDir, readJsonSafe } from './qc.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WRAP_PY = path.resolve(__dirname, '..', 'py', 'wrap_plan.py');
const cleanText = (s) => String(s || '').replace(/[【】（）()「」《》〈〉“”‘’"'，。！？、；：…—\-\s,.!?;:·]/g, '');
const R = (n) => Math.round(Number(n) * 1000) / 1000;

export function timingIsVoiced(t) {
  if (!t) return false;
  if (t.kind === 'narration' || t.kind === 'message') return false;
  if (t.speaker === '旁白') return false;
  if (/^【[\s\S]*】$/.test(String(t.text || '').trim())) return false;
  if (/^[^：:]{1,16}：/.test(String(t.text || '').trim()) && !/^（/.test(String(t.text || '').trim()) && t.kind !== 'inner') {
    // v4 消息字幕「发送者：原文」只在 timing.kind === 'message' 时可靠，不能只靠冒号猜；保留为 voiced 交给对齐。
  }
  return true;
}

// Needleman-Wunsch：给每个 expected 字一个 ASR 字下标（-1 表示插入）。
export function alignChars(exp, asr) {
  const n = exp.length, m = asr.length;
  const dp = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  const bt = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1)); // 1 diag,2 up(expected gap),3 left(asr gap)
  for (let i = 0; i <= n; i++) dp[i][0] = -2 * i;
  for (let j = 0; j <= m; j++) dp[0][j] = -2 * j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    const diag = dp[i - 1][j - 1] + (exp[i - 1] === asr[j - 1] ? 2 : -1);
    const up = dp[i - 1][j] - 2;
    const left = dp[i][j - 1] - 2;
    if (diag >= up && diag >= left) { dp[i][j] = diag; bt[i][j] = 1; }
    else if (up >= left) { dp[i][j] = up; bt[i][j] = 2; }
    else { dp[i][j] = left; bt[i][j] = 3; }
  }
  const map = new Array(n).fill(-1);
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && bt[i][j] === 1) { map[i - 1] = j - 1; i--; j--; }
    else if (i > 0 && (j === 0 || bt[i][j] === 2)) { i--; }
    else j--;
  }
  let matches = 0;
  for (let k = 0; k < n; k++) if (map[k] >= 0 && exp[k] === asr[map[k]]) matches++;
  // 删除的字（-1）借用邻近 ASR 下标，保证区间边界有词可落。
  for (let k = 0; k < n; k++) if (map[k] < 0) {
    let a = k - 1; while (a >= 0 && map[a] < 0) a--;
    let b = k + 1; while (b < n && map[b] < 0) b++;
    if (a >= 0) map[k] = map[a];
    else if (b < n) map[k] = map[b];
    else map[k] = Math.max(0, Math.min(m - 1, k));
  }
  return { map, matches, matchRatio: n ? matches / n : 0 };
}

function sttWordChars(stt) {
  const chars = [];
  for (const s of stt.segments || []) {
    for (const w of s.words || []) {
      const c = cleanText(w.word);
      for (const ch of c) chars.push({ ch, start: Number(w.start), end: Number(w.end) });
    }
  }
  return chars;
}

function validStt(stt) { return stt && Array.isArray(stt.segments) && stt.segments.length > 0 && stt.segments.every((s) => s.avg_logprob > -1.0 && s.no_speech_prob < 0.45); }

// ASS 分轨：Elevated 上轨（混排单元 spoken）与 Default 底轨（旁白/内心）垂直带分离，可同时显示。
// 同轨重叠才是叠字，跨轨并行不算。
function subtitleLane(t) {
  if (t.placement === 'raised' || t.style === 'Elevated') return 'top';
  if (t.style === 'Message') return 'message';
  return 'bottom';
}

function validateTimings(u, timings) {
  const errs = [];
  const laneEnd = new Map();
  for (const t of timings) {
    const a = Number(t.start), b = Number(t.end);
    if (!(Number.isFinite(a) && Number.isFinite(b)) || b <= a) errs.push(`bad span ${JSON.stringify(t)}`);
    if (a < -1e-6 || b > (u.endSec ?? 15) + 1e-3 || a < (u.startSec ?? 0) - 1e-3) errs.push(`out of unit ${u.startSec}-${u.endSec}: ${a}-${b}`);
    const lane = subtitleLane(t);
    const prev = laneEnd.get(lane) ?? -Infinity;
    if (a < prev - 1e-6) errs.push(`same-lane overlap at ${a} < prevEnd ${prev} (${lane})`);
    laneEnd.set(lane, Math.max(prev, b));
  }
  return errs;
}

// 纯计划（不改 wo）：返回每 unit 的 newTimings + diff + unresolved。
export function planSubtitles({ root, wo, compute = true }) {
  const plan = { ok: true, issues: [], unresolved: [], diffs: [], units: {} };
  const jobs = [];
  for (const u of wo.units || []) {
    const timings = Array.isArray(u.subtitleTimings) ? u.subtitleTimings : [];
    const voicedIdx = timings.map((t, i) => timingIsVoiced(t) ? i : -1).filter((i) => i >= 0);
    if (!voicedIdx.length) continue;
    const clip = latestClipFor(wo, u.id);
    if (!clip) { plan.issues.push(`${u.id} 无 generated/pass clip，不能校时`); continue; }
    const abs = path.isAbsolute(clip.path) ? clip.path : path.join(root, clip.path);
    if (!fs.existsSync(abs)) { plan.issues.push(`${u.id} clip 不存在 ${clip.path}`); continue; }
    const sha = sha256File(abs);
    jobs.push({ key: u.id, clipAbs: abs, sha, kind: 'voiced' });
  }
  let speech = new Map();
  try { speech = ensureSpeech(root, jobs, { compute }); } catch (e) { plan.ok = false; plan.issues.push(String(e.message || e)); }
  for (const u of wo.units || []) {
    const timings = Array.isArray(u.subtitleTimings) ? u.subtitleTimings : [];
    const voicedIdx = timings.map((t, i) => timingIsVoiced(t) ? i : -1).filter((i) => i >= 0);
    if (!voicedIdx.length) { plan.units[u.id] = { timings: timings.map((t) => ({ ...t })), changes: [], note: '仅旁白/消息字幕，保持原显示时段' }; continue; }
    const job = jobs.find((j) => j.key === u.id);
    if (!job) { plan.unresolved.push(`${u.id}: 缺 clip/STT 任务`); continue; }
    const stt = speech.get(u.id)?.stt;
    if (!stt) { plan.unresolved.push(`${u.id}: 缺 STT（未计算或失败）`); continue; }
    if (!validStt(stt)) { plan.unresolved.push(`${u.id}: STT 有低置信/空段（avg_logprob≤-1 或 no_speech≥0.45），交模型判断`); continue; }
    const chars = sttWordChars(stt);
    if (!chars.length) { plan.unresolved.push(`${u.id}: STT 无有效词`); continue; }
    const asrStr = chars.map((c) => c.ch).join('');
    const parts = voicedIdx.map((i) => ({ i, text: cleanText(timings[i].text) }));
    const exp = parts.map((p) => p.text).join('');
    if (!exp) { plan.unresolved.push(`${u.id}: 发声字幕文本为空`); continue; }
    const al = alignChars(exp, asrStr);
    if (al.matchRatio < 0.5) { plan.unresolved.push(`${u.id}: 文本与 ASR 匹配率 ${al.matchRatio.toFixed(2)} < 0.5（可能错句/缺声）`); continue; }
    const newTimings = timings.map((t) => ({ ...t }));
    const changes = [];
    let off = 0; let bad = false;
    for (const p of parts) {
      const s = off, e = off + p.text.length; off = e;
      const idxs = [];
      for (let k = s; k < e; k++) { const j = al.map[k]; if (j >= 0) idxs.push(j); }
      if (!idxs.length) { bad = true; break; }
      const a = R(u.startSec + chars[Math.min(...idxs)].start);
      const b = R(u.startSec + chars[Math.max(...idxs)].end);
      const old = timings[p.i];
      newTimings[p.i] = { ...old, start: a, end: b };
      if (Math.abs((old.start ?? 0) - a) > 1e-6 || Math.abs((old.end ?? 0) - b) > 1e-6) changes.push({ index: p.i, text: String(old.text || '').slice(0, 80), old: [old.start, old.end], new: [a, b] });
    }
    if (bad) { plan.unresolved.push(`${u.id}: 词级对齐无可用区间`); continue; }
    const errs = validateTimings(u, newTimings);
    if (errs.length) { plan.unresolved.push(`${u.id}: 对齐后不合法 ${errs.slice(0, 2).join('; ')}（保留旧时段，交模型）`); continue; }
    plan.units[u.id] = { timings: newTimings, changes, matchRatio: +al.matchRatio.toFixed(3), note: `STT 词级对齐（覆盖 ${(al.matchRatio * 100).toFixed(0)}%，同音误识不改原文）` };
    if (changes.length) plan.diffs.push({ unit: u.id, changes, matchRatio: +al.matchRatio.toFixed(3) });
  }
  // 跨 unit 0–15 不重叠（若本轮有 diff 的，按新时段；其余按原时段）。
  const all = [];
  for (const u of wo.units || []) {
    const t = plan.units[u.id]?.timings || u.subtitleTimings || [];
    for (const x of t) all.push({ unit: u.id, start: x.start, end: x.end, lane: subtitleLane(x) });
  }
  all.sort((a, b) => a.start - b.start);
  const laneEnds = new Map();
  for (const x of all) {
    const prev = laneEnds.get(x.lane) ?? -Infinity;
    if (x.start < prev - 1e-6) { plan.issues.push(`跨 unit 同轨字幕重叠：${x.unit} ${x.start} < prevEnd ${prev} (${x.lane})`); plan.ok = false; }
    laneEnds.set(x.lane, Math.max(prev, x.end));
  }
  for (const x of all) if (x.start < -1e-6 || x.end > 15 + 1e-3) { plan.issues.push(`字幕越出 0–15s：${x.unit} ${x.start}-${x.end}`); plan.ok = false; }
  return plan;
}

function tryWrap(root, woPath, outPath) {
  const candidates = [process.env.XL_PIL_PYTHON, 'E:/Project/.venv/Scripts/python.exe', 'python'].filter(Boolean);
  let last = '';
  for (const py of candidates) {
    if (py !== 'python' && !fs.existsSync(py)) continue;
    const r = spawnSync(py, [WRAP_PY, woPath, outPath], { encoding: 'utf8', env: { ...process.env, PYTHONPATH: '', PYTHONUTF8: '1' }, windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
    if (r.status === 0) { try { return { ok: true, ...JSON.parse(r.stdout.trim().split(/\r?\n/).pop()), path: path.relative(root, outPath).replace(/\\/g, '/') }; } catch { return { ok: true, path: path.relative(root, outPath).replace(/\\/g, '/') }; } }
    last = (r.stderr || r.stdout || '').slice(-300);
  }
  return { ok: false, error: 'wrap-plan Python 失败: ' + last };
}

// 应用到磁盘（写前备份），并重算换行计划。
export function applySubtitles({ root, woPath, wo, plan, dryRun = false }) {
  const out = { ok: plan.ok, dryRun, changedUnits: 0, changedSpans: 0, wrap: null, issues: [...plan.issues], needModelDecision: [...plan.unresolved], applied: false };
  if (!plan.ok || dryRun) { out.changes = plan.diffs; return out; }
  const changed = (wo.units || []).filter((u) => (plan.units[u.id]?.changes || []).length > 0);
  if (!changed.length) {
    // 没时间改动也可重算换行计划（当前 wo 已是 0 改动）
    const wrapDir = flowDir(root, wo.id); fs.mkdirSync(wrapDir, { recursive: true });
    const wrapOut = path.join(wrapDir, 'wrap-plan.json');
    out.wrap = tryWrap(root, woPath, wrapOut);
    if (!out.wrap.ok) out.issues.push(out.wrap.error);
    out.changes = [];
    return out;
  }
  const backupDir = path.join(flowDir(root, wo.id), 'backup'); fs.mkdirSync(backupDir, { recursive: true });
  const backup = path.join(backupDir, `subtitles-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.copyFileSync(woPath, backup); out.backup = backup;
  const at = new Date().toISOString();
  for (const u of changed) {
    const pu = plan.units[u.id];
    u.subtitleTimings = pu.timings;
    const kinds = unitKinds(u).label;
    if (!String(u.notes || '').includes('STT 校时')) u.notes = (u.notes ? u.notes + '｜' : '') + `STT 校时（faster-whisper small，词级时间 + unit.startSec=${u.startSec}）：${pu.note}`;
    wo.checks = wo.checks || [];
    wo.checks.push({ id: `stt-timing-${wo.id}-${u.id}-${Date.now().toString(36)}`, gate: 'xl-stitch', at, status: 'pass', detail: `STT 校时 ${wo.id}/${u.id}（${kinds}）：${pu.changes.length} 条 spoken/inner 字幕按词级首尾修正；narration/message 保持显示时段；${pu.note}。` });
    out.changedUnits++; out.changedSpans += pu.changes.length;
  }
  wo.updatedAt = at;
  fs.writeFileSync(woPath, JSON.stringify(wo, null, 2) + '\n', 'utf8');
  const wrapDir = flowDir(root, wo.id); fs.mkdirSync(wrapDir, { recursive: true });
  const wrapOut = path.join(wrapDir, 'wrap-plan.json');
  out.wrap = tryWrap(root, woPath, wrapOut);
  if (!out.wrap.ok) out.issues.push(out.wrap.error);
  out.artifacts = [wrapOut, backup].filter(Boolean).map((p) => path.relative(root, p).replace(/\\/g, '/'));
  out.applied = true;
  out.changes = plan.diffs;
  out.ok = out.issues.length === 0;
  return out;
}
