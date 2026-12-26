#!/usr/bin/env node
// 把 .dsh/skills/xl-* 外链接进 .hermes/skills（Hermes 项目技能层），新建 xl 技能后自动接上。
// 规则：
//   - 普通技能：整个目录 junction（Windows）/ dir symlink（其它平台）指向 .dsh/skills/<id>，不复制。
//   - 目录里含嵌套 SKILL.md（如 xl-verify-evolve/archive/<skill>/vN/SKILL.md）：建壳目录，
//     SKILL.md 硬链接（同 inode）+ 顶层子目录分别外链，跳过含嵌套 SKILL.md 的子目录，
//     否则 Hermes 扫到同名旧版会报 Ambiguous skill name。
//   - 幂等；`.hermes/skills` 不存在就跳过（本项目没接 Hermes 时不建目录）。
// 用法:
//   node .dsh/skills/xl-skill-authoring/scripts/sync-hermes-links.mjs          # 同步（补齐缺的外链）
//   node .dsh/skills/xl-skill-authoring/scripts/sync-hermes-links.mjs --check  # 只检查，不改盘
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DEFAULT = path.resolve(__dirname, '../../../..');

const normalizeLink = (p) => {
  if (!p) return '';
  const s = String(p).replace(/^\\\\\?\\/, '').replace(/^\\\?\?\\/, '');
  return path.resolve(s);
};

function activeSkillIds(skillsRoot) {
  return fs.readdirSync(skillsRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name.startsWith('xl-'))
    .map((e) => e.name)
    .filter((id) => fs.existsSync(path.join(skillsRoot, id, 'SKILL.md')))
    .sort();
}

function hasNestedSkillMd(dir, depth = 0) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return false; }
  for (const e of entries) {
    if (e.isDirectory()) {
      if (hasNestedSkillMd(path.join(dir, e.name), depth + 1)) return true;
    } else if (e.name === 'SKILL.md' && depth > 0) {
      return true;
    }
  }
  return false;
}

function linkOk(dst, src) {
  let st;
  try { st = fs.lstatSync(dst); } catch { return false; }
  if (!st.isSymbolicLink()) return false;
  try { return normalizeLink(fs.readlinkSync(dst)) === path.resolve(src); } catch { return false; }
}

function makeLink(src, dst, check) {
  if (linkOk(dst, src)) return 'ok';
  if (check) return 'missing';
  if (fs.existsSync(dst) || (() => { try { fs.lstatSync(dst); return true; } catch { return false; } })()) {
    const st = fs.lstatSync(dst);
    if (!st.isSymbolicLink()) return 'conflict';       // 真目录/真文件，不动
    fs.unlinkSync(dst);                                 // 断了或指错的旧链接，重建
  }
  fs.symlinkSync(src, dst, process.platform === 'win32' ? 'junction' : 'dir');
  return 'created';
}

function linkFile(src, dst, check) {
  let same = false;
  try {
    const a = fs.statSync(src); const b = fs.statSync(dst);
    same = a.ino === b.ino && a.dev === b.dev;
  } catch { /* dst 不存在 */ }
  if (same) return 'ok';
  if (check) return 'missing';
  try { fs.unlinkSync(dst); } catch { /* 首次创建 */ }
  try { fs.linkSync(src, dst); } catch { fs.copyFileSync(src, dst); } // 跨盘时退回拷贝
  return 'created';
}

/**
 * 同步 .hermes/skills 外链。返回 { skipped, created[], ok[], errors[], missing[] }。
 * @param {{root?: string, check?: boolean}} opts
 */
export function syncHermesLinks(opts = {}) {
  const root = opts.root || ROOT_DEFAULT;
  const check = !!opts.check;
  const skillsRoot = path.join(root, '.dsh', 'skills');
  const hermesRoot = path.join(root, '.hermes', 'skills');
  const res = { skipped: false, created: [], ok: [], errors: [], missing: [] };

  if (!fs.existsSync(hermesRoot)) {
    res.skipped = true;
    return res;
  }

  for (const id of activeSkillIds(skillsRoot)) {
    const src = path.join(skillsRoot, id);
    const dst = path.join(hermesRoot, id);
    if (hasNestedSkillMd(src)) {
      // 壳目录：避免嵌套 SKILL.md 被 Hermes 当成同名技能
      if (!check && !fs.existsSync(dst)) fs.mkdirSync(dst, { recursive: true });
      if (!fs.existsSync(dst)) { res.missing.push(id); continue; }
      let bad = false;
      const r1 = linkFile(path.join(src, 'SKILL.md'), path.join(dst, 'SKILL.md'), check);
      if (r1 === 'created') res.created.push(`${id}/SKILL.md`);
      if (r1 === 'missing') { bad = true; res.missing.push(`${id}/SKILL.md`); }
      for (const e of fs.readdirSync(src, { withFileTypes: true })) {
        if (e.name === 'SKILL.md') continue;
        const s = path.join(src, e.name);
        const d = path.join(dst, e.name);
        if (e.isDirectory()) {
          if (hasNestedSkillMd(s)) continue;            // archive 之类，跳过
          const r = makeLink(s, d, check);
          if (r === 'created') res.created.push(`${id}/${e.name}`);
          else if (r === 'missing') { bad = true; res.missing.push(`${id}/${e.name}`); }
          else if (r === 'conflict') res.errors.push(`${id}/${e.name} 已存在且不是外链`);
        } else {
          const r = linkFile(s, d, check);
          if (r === 'created') res.created.push(`${id}/${e.name}`);
          else if (r === 'missing') { bad = true; res.missing.push(`${id}/${e.name}`); }
        }
      }
      if (!bad) res.ok.push(id);
    } else {
      const r = makeLink(src, dst, check);
      if (r === 'created') res.created.push(id);
      else if (r === 'ok') res.ok.push(id);
      else if (r === 'missing') res.missing.push(id);
      else if (r === 'conflict') res.errors.push(`${id} 已存在且不是外链`);
    }
  }
  return res;
}

// CLI
if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const check = process.argv.includes('--check');
  const r = syncHermesLinks({ check });
  if (r.skipped) {
    console.log('跳过：没有 .hermes/skills（本项目未接 Hermes 项目技能层）');
  } else {
    if (r.created.length) console.log('新建外链 ' + r.created.length + ' 个: ' + r.created.join(', '));
    if (r.ok.length) console.log('已就位 ' + r.ok.length + ' 个技能');
    if (r.missing.length) console.log('缺外链: ' + r.missing.join(', '));
    for (const e of r.errors) console.log('冲突: ' + e);
    console.log(r.errors.length || r.missing.length ? '结论：未通过' : '结论：通过');
    process.exit(r.errors.length || r.missing.length ? 1 : 0);
  }
}
