#!/usr/bin/env node
// xl-video 预设的技能目录白名单：.dsh/skills/xl-* 去掉写书/主站/旧版三线，其余全部外链进 .dsh/video-skills。
// 只建 junction（Windows）/目录符号链接（其它平台），不复制；技能目录裁剪在 preset 里用 includeDefaultRoots:false 实现。
// 用法: node .dsh/xl-video-preset/sync-video-skills.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SKILLS = path.join(ROOT, '.dsh', 'skills');
const VIDEO = path.join(ROOT, '.dsh', 'video-skills');
const EXCLUDE = /^xl-(write|web|old)-/;
const check = process.argv.includes('--check');

const norm = (p) => path.resolve(String(p).replace(/^\\\\\?\\/, ''));
const eligible = fs.readdirSync(SKILLS, { withFileTypes: true })
  .filter((e) => e.isDirectory() && e.name.startsWith('xl-') && !e.name.startsWith('_'))
  .map((e) => e.name)
  .filter((id) => !EXCLUDE.test(id) && fs.existsSync(path.join(SKILLS, id, 'SKILL.md')))
  .sort();

if (!check) fs.mkdirSync(VIDEO, { recursive: true });
const created = [], ok = [], errors = [];
for (const id of eligible) {
  const src = path.join(SKILLS, id);
  const dst = path.join(VIDEO, id);
  let lst = null;
  try { lst = fs.lstatSync(dst); } catch {}
  if (lst) {
    if (!lst.isSymbolicLink()) { errors.push(`${id}: 已存在且不是外链`); continue; }
    let target = '';
    try { target = norm(fs.readlinkSync(dst)); } catch {}
    if (target.toLowerCase() !== norm(src).toLowerCase()) { errors.push(`${id}: 外链指向错误 ${target}`); continue; }
    ok.push(id);
    continue;
  }
  if (check) { errors.push(`${id}: 缺外链`); continue; }
  try {
    fs.symlinkSync(src, dst, process.platform === 'win32' ? 'junction' : 'dir');
    created.push(id);
  } catch (e) { errors.push(`${id}: ${e.message}`); }
}
// 清理已不符合白名单的旧外链（只动 symlink）。
if (!check && fs.existsSync(VIDEO)) {
  for (const name of fs.readdirSync(VIDEO)) {
    if (eligible.includes(name)) continue;
    const p = path.join(VIDEO, name);
    try { if (fs.lstatSync(p).isSymbolicLink()) fs.unlinkSync(p); } catch {}
  }
}
console.log(JSON.stringify({ ok: errors.length === 0, count: eligible.length, created, ok: ok.length, errors }));
process.exitCode = errors.length ? 1 : 0;
