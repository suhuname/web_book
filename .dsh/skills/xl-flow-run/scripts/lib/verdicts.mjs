// xl-flow-run 视觉判决（2026-12-27 验收机制）：
// - 固定 rubric：references/acceptance-rubric.json（只 4 类硬失败；其余不拒绝 / 不写保留项）。
// - 每 unit 1 张 contact sheet（4 帧，ffmpeg tile），路径按 clip sha 固化：同字节复用。
// - 判决缓存 temp/xl-flow/review-cache.json，键 = clipSha|rubricId@sheetSpecVersion；clip 变了自动失效。
// - 一次提交：flow finish ... --verdicts '{"<wo>/<unit>":"pass"|<code>@<帧号1-4>", ...}'。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { flowDir, readJsonSafe, sha256File, latestClipFor } from './qc.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RUBRIC_PATH = path.resolve(__dirname, '..', '..', 'references', 'acceptance-rubric.json');

export function loadAcceptanceRubric(root) {
  const p = root ? path.join(root, '.dsh/skills/xl-flow-run/references/acceptance-rubric.json') : RUBRIC_PATH;
  return JSON.parse(fs.readFileSync(fs.existsSync(p) ? p : RUBRIC_PATH, 'utf8').replace(/^\uFEFF/, ''));
}

export function reviewCachePath(root) { return path.join(root, 'temp', 'xl-flow', 'review-cache.json'); }
export function loadReviewCache(root) {
  const c = readJsonSafe(reviewCachePath(root), null);
  if (!c || typeof c !== 'object') return { version: 1, entries: {} };
  c.entries = c.entries && typeof c.entries === 'object' ? c.entries : {};
  return c;
}
export function saveReviewCache(root, incoming) {
  const p = reviewCachePath(root);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const latest = loadReviewCache(root);
  latest.version = 1;
  latest.entries = { ...latest.entries, ...(incoming.entries || {}) };
  fs.writeFileSync(p, JSON.stringify(latest, null, 2) + '\n', 'utf8');
}
export function sheetSpecVersion(rubric) { return String(rubric?.visual?.sheet?.specVersion || 'contact-v1'); }
export function verdictCacheKey(clipSha, rubric) { return `${clipSha}|${rubric.id}@${sheetSpecVersion(rubric)}`; }
export function getCachedVerdict(cache, clipSha, rubric) {
  if (!cache || !cache.entries || !clipSha) return null;
  return cache.entries[verdictCacheKey(clipSha, rubric)] || null;
}

const relOf = (root, p) => path.relative(root, p).replace(/\\/g, '/');
export function sheetPath(root, woId, unitId, clipSha) {
  return path.join(flowDir(root, woId), 'sheets', `${unitId}-${String(clipSha).slice(0, 10)}.png`);
}

/**
 * 生成（或复用）unit 的 contact sheet。返回 {ok, sheet(相对路径), sheetSha, width, height, cached}
 */
export function ensureSheet({ root, wo, unit, clipAbs, clipSha, rubric }) {
  const uid = typeof unit === 'string' ? unit : unit.id;
  const out = sheetPath(root, wo.id, uid, clipSha);
  let cached = fs.existsSync(out);
  if (!cached) {
    try {
      const spec = rubric.visual.sheet;
      const frames = Number(spec.frames) || 4;
      const step = Number(spec.frameStep) || 30;
      const w = Number(spec.tileWidth) || 400, h = Number(spec.tileHeight) || 225;
      fs.mkdirSync(path.dirname(out), { recursive: true });
      const vf = `select='not(mod(n,${step}))',scale=${w}:${h},tile=${frames}x1`;
      const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', clipAbs, '-vf', vf, '-frames:v', '1', out], { encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
      if (r.status !== 0 || !fs.existsSync(out)) return { ok: false, error: 'contact sheet ffmpeg 失败: ' + String(r.stderr || r.stdout || '').slice(-300) };
    } catch (e) { return { ok: false, error: 'contact sheet 失败: ' + String(e.message || e).slice(0, 200) }; }
  }
  return { ok: true, cached, sheet: relOf(root, out), sheetSha: sha256File(out), frames: Number(rubric.visual.sheet.frames) || 4 };
}

/** 解析 "pass" | "code@2" | "reject:code@2" | {code,frame} → {verdict,code,frame} | {error} */
export function parseVerdictValue(v, rubric) {
  const hard = rubric.visual?.hardFails || {};
  let s = v;
  if (v && typeof v === 'object') {
    if (v.verdict === 'pass') return { verdict: 'pass', code: null, frame: null };
    s = v.reject || v.code || v.value || '';
    if (v.frame !== undefined && !String(s).includes('@')) s = `${s}@${v.frame}`;
  }
  s = String(s || '').trim();
  if (/^(pass|ok|通过)$/i.test(s)) return { verdict: 'pass', code: null, frame: null };
  s = s.replace(/^reject\s*[:：]\s*/i, '');
  const m = /^([a-z_]+)(?:@(\d+))?$/i.exec(s);
  if (!m) return { error: `无法解析判决值 "${String(v).slice(0, 60)}"（要 pass 或 <code>@<帧号>）` };
  const code = m[1].toLowerCase();
  if (!hard[code]) return { error: `不在硬失败码表里: ${code}（允许: ${Object.keys(hard).join(', ')}；其余疑点不拒绝）` };
  const frame = m[2] ? Number(m[2]) : null;
  const maxFrame = Number(rubric.visual.sheet.frames) || 4;
  if (frame !== null && (frame < 1 || frame > maxFrame)) return { error: `${code}@${frame} 帧号须 1-${maxFrame}` };
  return { verdict: 'reject', code, frame };
}

function splitVerdictKey(k) {
  const m = /^([^/:]+)[/:](.+)$/.exec(String(k).trim());
  if (m) return { wo: m[1], unit: m[2] };
  return { wo: null, unit: String(k).trim() };
}

/** 解析 --verdicts：JSON object（{"wo/u1":"pass"} 或 {"u1":"code@2"}）或 "wo/u1=pass,wo/u2=code@2"。 */
export function parseVerdictsArg(raw) {
  if (raw === undefined || raw === null || raw === true) return { entries: [], error: null };
  const txt = String(raw).trim();
  if (!txt) return { entries: [], error: null };
  const entries = [];
  let parsed = null;
  try { parsed = JSON.parse(txt); } catch {}
  if (parsed && typeof parsed === 'object') {
    if (Array.isArray(parsed)) {
      for (const it of parsed) {
        if (!it || typeof it !== 'object') return { entries: [], error: 'verdicts 数组项须为 {unit,...,verdict/code}' };
        const key = it.key || (it.workorder ? `${it.workorder}/${it.unit}` : (it.unit || ''));
        const sp = splitVerdictKey(key);
        let raw = it.verdict;
        if (it.verdict === 'reject' || it.code) raw = `${it.code || (it.reject || '')}${it.frame !== undefined ? '@' + it.frame : ''}`;
        if (raw === 'reject') raw = it.reject || '';
        entries.push({ wo: it.wo || it.workorder || sp.wo || null, unit: sp.unit, raw });
      }
    } else {
      for (const [k, v] of Object.entries(parsed)) { const sp = splitVerdictKey(k); entries.push({ wo: sp.wo, unit: sp.unit, raw: v }); }
    }
  } else {
    for (const part of txt.split(/[;\n]+/).map((x) => x.trim()).filter(Boolean)) {
      for (const piece of part.split(',').map((x) => x.trim()).filter(Boolean)) {
        const m = /^(.+?)\s*=\s*(.+)$/.exec(piece);
        if (!m) return { entries: [], error: `verdicts 项格式应为 <wo>/<unit>=pass|<code>@帧号：${piece.slice(0, 60)}` };
        const sp = splitVerdictKey(m[1]); entries.push({ wo: sp.wo, unit: sp.unit, raw: m[2].trim() });
      }
    }
  }
  return { entries, error: null };
}

/**
 * 把模型判决写入缓存（按当前 latest clip 的 sha 绑定）。
 * 批量时同一份 --verdicts 会传给每个子进程：只应用属于本单的条目，别的单条目跳过。
 */
export function applyVerdicts({ root, wo, raw, session = null }) {
  const rubric = loadAcceptanceRubric(root);
  const { entries, error } = parseVerdictsArg(raw);
  if (error) return { ok: false, applied: 0, issues: [error] };
  if (!entries.length) return { ok: false, applied: 0, issues: ['--verdicts 为空（要 --verdicts \'{"<wo>/<unit>":"pass"}\' 或 code@帧号）'] };
  const cache = loadReviewCache(root);
  const applied = []; const issues = [];
  for (const e of entries) {
    if (e.wo && e.wo !== wo.id) continue;
    const u = (wo.units || []).find((x) => x.id === e.unit);
    if (!u) { issues.push(`未知 unit ${e.unit}（本单可选: ${(wo.units || []).map((x) => x.id).join(',')}）`); continue; }
    const pv = parseVerdictValue(e.raw, rubric);
    if (pv.error) { issues.push(`${u.id}: ${pv.error}`); continue; }
    const clip = latestClipFor(wo, u.id);
    if (!clip?.path) { issues.push(`${u.id} 没有 generated/pass clip，不能判`); continue; }
    const abs = path.isAbsolute(clip.path) ? clip.path : path.join(root, clip.path);
    if (!fs.existsSync(abs)) { issues.push(`${u.id} clip 文件不存在 ${clip.path}`); continue; }
    const sha = sha256File(abs);
    const sh = ensureSheet({ root, wo, unit: u, clipAbs: abs, clipSha: sha, rubric });
    if (!sh.ok) { issues.push(`${u.id} ${sh.error}`); continue; }
    cache.entries[verdictCacheKey(sha, rubric)] = {
      clipSha: sha, rubric: rubric.id, sheetSpecVersion: sheetSpecVersion(rubric),
      verdict: pv.verdict, code: pv.code || null, frame: pv.frame ?? null,
      sheet: sh.sheet, sheetSha: sh.sheetSha, workorder: wo.id, unit: u.id,
      judgedAt: new Date().toISOString(), judgedBy: session || null,
    };
    applied.push({ unit: u.id, verdict: pv.verdict, code: pv.code || null, frame: pv.frame ?? null });
  }
  if (issues.length) return { ok: false, applied: applied.length, issues, verdicts: applied };
  if (applied.length) saveReviewCache(root, cache);
  return { ok: true, applied: applied.length, verdicts: applied, skipped: entries.length - applied.length };
}
