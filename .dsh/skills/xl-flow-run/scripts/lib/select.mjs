// 工作单选择器（build-pack / flow 共用）：单件是批量的特例。
//   --workorder id|path
//   --workorders a,b,c
//   --chapter 14 --from 07 --count 5
//   --chapter 14 --segments 07-11
//   --chapter 14 --pending 5
import fs from 'node:fs';
import path from 'node:path';

export const SELECTOR_FLAGS = new Set(['workorder', 'workorders', 'chapter', 'from', 'count', 'pending', 'segments']);

export function flag(args, name, def) {
  const i = args.indexOf('--' + name);
  if (i < 0) return def;
  const v = args[i + 1];
  return v && !v.startsWith('--') ? v : true;
}
export const has = (args, name) => args.includes('--' + name);
const pad2 = (v) => String(v).padStart(2, '0');

export function resolveWoFile(arg, root) {
  if (!arg || arg === true) return null;
  const cands = [path.resolve(arg), path.join(root, arg), path.join(root, 'data', 'workorders', arg.endsWith('.json') ? arg : arg + '.json')];
  for (const p of cands) { try { if (fs.statSync(p).isFile()) return p; } catch {} }
  return null;
}

export function readWoHeader(file, root) {
  try {
    const w = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    return { id: w.id || path.basename(file).replace(/\.json$/i, ''), chapter: Number(w.chapter), segment: Number(w.segment), stage: w.stage || '', route: w.route, next: w.next, _file: file, _wo: w };
  } catch { return null; }
}

function parseSegments(spec) {
  const out = [];
  for (const part of String(spec).split(',').map((x) => x.trim()).filter(Boolean)) {
    const m = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (m) { for (let i = Number(m[1]); i <= Number(m[2]); i++) out.push(i); }
    else if (/^\d+$/.test(part)) out.push(Number(part));
    else throw new Error('--segments 格式应为 07-11 或 07,09,11: ' + part);
  }
  return out;
}

function listAll(root) {
  const dir = path.join(root, 'data', 'workorders');
  let names = [];
  try { names = fs.readdirSync(dir).filter((f) => f.endsWith('.json')); } catch { return []; }
  const out = [];
  for (const n of names) {
    const h = readWoHeader(path.join(dir, n), root);
    if (!h) continue;
    // 排除 batch 聚合文件（如 ch14_seg07–11.json，没有 units）
    if (!Array.isArray(h._wo.units) || !h._wo.id) continue;
    out.push(h);
  }
  return out.sort((a, b) => a.chapter - b.chapter || a.segment - b.segment || a.id.localeCompare(b.id));
}

// 返回 { requestMode:'single'|'batch', ids:[], files:[], headers:[], batchLabel, batchRequested }
export function selectWorkorders(argv, { root }) {
  const batchRequested = ['workorders', 'chapter', 'from', 'count', 'pending', 'segments'].some((n) => has(argv, n));
  const single = flag(argv, 'workorder');
  const listArg = flag(argv, 'workorders');
  let headers = [];
  if (listArg && listArg !== true) {
    for (const s of String(listArg).split(',').map((x) => x.trim()).filter(Boolean)) {
      const f = resolveWoFile(s, root);
      if (!f) throw new Error('找不到 workorder: ' + s);
      const h = readWoHeader(f, root); if (!h) throw new Error('workorder 不可读: ' + s); headers.push(h);
    }
  } else if (single && single !== true) {
    const f = resolveWoFile(single, root);
    if (!f) throw new Error('找不到 workorder: ' + single);
    const h = readWoHeader(f, root); if (!h) throw new Error('workorder 不可读: ' + single); headers.push(h);
  } else {
    const all = listAll(root);
    const chapter = flag(argv, 'chapter');
    const chapterN = chapter === undefined || chapter === true ? null : Number(String(chapter).replace(/^ch/i, ''));
    let pool = chapterN ? all.filter((h) => h.chapter === chapterN) : all;
    if (has(argv, 'segments')) {
      const segs = new Set(parseSegments(flag(argv, 'segments')));
      pool = pool.filter((h) => segs.has(h.segment));
    } else if (has(argv, 'from') || has(argv, 'count')) {
      const from = Number(flag(argv, 'from', 1));
      const count = Number(flag(argv, 'count', 1));
      if (!Number.isFinite(from) || !Number.isFinite(count) || count < 1) throw new Error('--from/--count 需为正整数');
      pool = pool.filter((h) => h.segment >= from).slice(0, count);
    } else if (has(argv, 'pending')) {
      const p = flag(argv, 'pending', true);
      const n = p === true ? Infinity : Number(p);
      pool = pool.filter((h) => !['verified', 'blocked'].includes(h.stage)).slice(0, Number.isFinite(n) ? n : undefined);
    } else if (chapterN) {
      // 只给 --chapter：该章所有未 verified 的待办，按段号排序（便于 --chapter 14 --stage status 看全章）
      pool = pool.filter((h) => !['verified', 'blocked'].includes(h.stage));
    }
    headers = pool;
  }
  if (!headers.length) throw new Error('选择器没有匹配任何 workorder');
  const ids = headers.map((h) => h.id);
  const files = headers.map((h) => h._file);
  return { requestMode: batchRequested || headers.length > 1 ? 'batch' : 'single', ids, files, headers, batchLabel: batchLabel(headers), headersOnly: headers.map(({ _wo, ...h }) => h) };
}

export function batchLabel(headers) {
  if (!headers.length) return 'batch_none';
  const chs = new Set(headers.map((h) => h.chapter));
  if (chs.size === 1 && headers.every((h) => Number.isFinite(h.segment))) {
    const segs = headers.map((h) => h.segment).sort((a, b) => a - b);
    return `ch${headers[0].chapter}_seg${pad2(segs[0])}-${pad2(segs[segs.length - 1])}`;
  }
  return `batch_${headers[0].id}_${headers.length}`;
}

// 把批量选择器展开后，给单件子进程转发除选择器以外的参数。
export function forwardArgs(argv) {
  const out = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const name = a.slice(2);
      if (SELECTOR_FLAGS.has(name)) {
        const v = argv[i + 1];
        if (v !== undefined && !v.startsWith('--')) i++;
        continue;
      }
      out.push(a);
      const v = argv[i + 1];
      if (v !== undefined && !v.startsWith('--')) { out.push(v); i++; }
    }
  }
  return out;
}

export function nextSkillOf(wo, fallback = {}) {
  if (Array.isArray(wo.route) && wo.route.length) return wo.route[0];
  if (Array.isArray(wo.next) && wo.next.length) return wo.next[0];
  return fallback[wo.stage] || null;
}
