#!/usr/bin/env node
// xl-role-lock 自检：manifest 里角色的定妆图文件是否存在、full 图是不是 3:4。
// 用法: node .dsh/skills/xl-role-lock/scripts/check-role.mjs <角色名|id|all>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const arg = process.argv[2] || 'all';
const MANIFEST = path.join(ROOT, 'assets', 'manifest.json');
const errors = [];
const warns = [];
const oks = [];
const fail = (s) => errors.push(s);
const warn = (s) => warns.push(s);
const ok = (s) => oks.push(s);

let manifest;
try { manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8').replace(/^\uFEFF/, '')); }
catch (e) { console.error('读不了 assets/manifest.json: ' + e.message); process.exit(2); }

const chars = Object.entries(manifest.characters || {});
const picked = arg === 'all' ? chars : chars.filter(([id, c]) => id === arg || c.name === arg);
if (!picked.length) { console.error(`找不到角色: ${arg}（用 id、中文名或 all）`); process.exit(2); }

function dims(absFile) {
  try {
    const out = execFileSync(process.env.FFPROBE_PATH || 'ffprobe', [
      '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', absFile,
    ], { encoding: 'utf8', windowsHide: true }).trim();
    const [w, h] = out.split(',').map(Number);
    return w && h ? { w, h } : null;
  } catch (e) { return null; }
}

console.log('== check-role: ' + (arg === 'all' ? '全部角色' : arg) + ' ==');
for (const [id, c] of picked) {
  const locks = Array.isArray(c.locks) ? c.locks : [];
  if (!locks.length) warn(`${id} ${c.name}: 没有任何 lock（还没有定妆资产；要用时先补）`);
  const seen = new Map();
  let fullOk = 0;
  for (const [i, lk] of locks.entries()) {
    const tag = `${id} ${c.name} lock[${i}] ${lk.view || '?'}/${lk.variant || '?'}`;
    for (const k of ['view', 'variant', 'file', 'source']) if (!lk[k]) fail(`${tag}: 缺 ${k}`);
    if (lk.view === 'full') {
      const key = String(lk.variant || '');
      seen.set(key, (seen.get(key) || 0) + 1);
    }
    if (!lk.file) continue;
    const abs = path.join(ROOT, lk.file);
    if (!fs.existsSync(abs)) { fail(`${tag}: 文件不存在 ${lk.file}`); continue; }
    const isRolePng = String(lk.file || '').replace(/\\/g, '/').startsWith('assets/role/');
    if (lk.view === 'full' && isRolePng) {
      const d = dims(abs);
      if (!d) { warn(`${tag}: ffprobe 读不到尺寸 ${lk.file}`); continue; }
      const ratio = d.w / d.h;
      if (Math.abs(ratio - 3 / 4) > 0.02) fail(`${tag}: 不是 3:4 (${d.w}×${d.h}) ${lk.file}`);
      else { fullOk++; ok(`${id} ${c.name} full ${lk.variant} ${d.w}×${d.h}`); }
    }
  }
  for (const [variant, n] of seen) if (n > 1) warn(`${id} ${c.name}: full variant「${variant}」有 ${n} 条 lock（历史重复，只提示）`);
  if (!fullOk) warn(`${id} ${c.name}: 没有 assets/role/ 下的 3:4 full 定妆图`);
}

for (const s of oks) console.log('  ✔ ' + s);
for (const s of warns) console.log('  ⚠ ' + s);
for (const s of errors) console.log('  ✘ ' + s);
console.log(`\n${errors.length ? `结论：未通过（${errors.length} 项）` : '结论：通过'}（警告 ${warns.length} 项）`);
process.exit(errors.length ? 1 : 0);
