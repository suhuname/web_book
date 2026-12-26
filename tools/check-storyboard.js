#!/usr/bin/env node
/**
 * 拆片脚本校验 —— 检查 data/storyboard_chN.md 的结构与一致性
 *
 * 用法:
 *   node tools/check-storyboard.js ch_1
 *
 * 校验项:
 *   1. 附录二正文与 data/chapters/chN.json 逐字一致
 *   2. 头部「共 N 个片段」= 总表行数 = 片段小节数
 *   3. 片段编号从 1 连续递增
 *   4. 声明总时长 = 段数 × 15 秒
 *   5. 每段包含 0-3 / 3-6 / 6-9 / 9-12 / 12-15 秒五个时间码
 *
 * 退出码: 0 通过 / 1 校验失败 / 2 参数或文件缺失
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SECONDS_PER_SEGMENT = 15;

const idArg = (process.argv[2] || '').trim();
if (!idArg) {
  console.error('用法: node tools/check-storyboard.js <chapterId>    例: node tools/check-storyboard.js ch_1 或 ch1');
  process.exit(2);
}
// 章节文件统一为 data/chapters/ch_N.json；入参兼容 ch1 / ch_1
const num = idArg.replace(/^ch_?/, '');
const id = 'ch_' + num;

const chapterPath = path.join(ROOT, 'data', 'chapters', id + '.json');
// 分镜文件名兼容 storyboard_ch1.md / storyboard_ch_1.md 两种写法
const mdCandidates = ['storyboard_ch' + num + '.md', 'storyboard_' + num + '.md', 'storyboard_' + id + '.md'];
const mdPath = mdCandidates
  .map((f) => path.join(ROOT, 'data', f))
  .find((p) => fs.existsSync(p)) || path.join(ROOT, 'data', mdCandidates[0]);

for (const [label, p] of [['章节文件', chapterPath], ['分镜文件', mdPath]]) {
  if (!fs.existsSync(p)) {
    console.error('缺少' + label + ': ' + p);
    process.exit(2);
  }
}

const chapter = JSON.parse(fs.readFileSync(chapterPath, 'utf8'));
const md = fs.readFileSync(mdPath, 'utf8').replace(/\r\n/g, '\n');
const errors = [];
const oks = [];
const fail = (m) => errors.push(m);
const ok = (m) => oks.push(m);

const cnChars = (chapter.content.match(/[\u4e00-\u9fff]/g) || []).length;

// ---------- 1. 附录二正文 ----------
const appendixAt = md.indexOf('## 附录二');
if (appendixAt < 0) {
  fail('缺少「## 附录二 · 正文」小节');
} else {
  const body = md
    .slice(appendixAt)
    .split('\n')
    .slice(1)
    .filter((l) => !l.trim().startsWith('>'))
    .join('\n')
    .trim();
  const src = String(chapter.content || '').trim();
  if (body === src) {
    ok('附录二与 ' + id + '.json 逐字一致（' + src.length + ' 字符）');
  } else {
    fail('附录二与 ' + id + '.json 不一致（附录 ' + body.length + ' 字符 / 原文 ' + src.length + ' 字符）');
  }
}

// ---------- 2. 段数三处一致 ----------
const headSegMatch = md.match(/共\s*\**\s*(\d+)\s*个片段/);
const heads = [...md.matchAll(/^###\s*片段\s*(\d+)/gm)].map((m) => Number(m[1]));

const tableSection = (md.split('## 一、片段总表')[1] || '').split(/\n##\s/)[0];
const tableRows = tableSection
  .split('\n')
  .filter((l) => /^\|\s*\d+\s*\|/.test(l)).length;

const headCount = headSegMatch ? Number(headSegMatch[1]) : null;
if (!headCount) fail('头部未找到「共 N 个片段」声明');
if (headCount && headCount !== heads.length) {
  fail('头部声明 ' + headCount + ' 段，实际片段小节 ' + heads.length + ' 段');
}
if (headCount && headCount !== tableRows) {
  fail('头部声明 ' + headCount + ' 段，总表实际 ' + tableRows + ' 行');
}
if (headCount && headCount === heads.length && headCount === tableRows) {
  ok('段数三处一致：' + headCount + ' 段');
}

// ---------- 3. 编号连续 ----------
const seqOk = heads.every((n, i) => n === i + 1) && heads.length > 0;
if (!seqOk) {
  fail('片段编号不是从 1 连续递增：' + heads.join(', '));
} else {
  ok('片段编号连续 1–' + heads.length);
}

// ---------- 4. 总时长 ----------
const durMatch = md.match(/总时长\s*\**\s*(\d+)\s*分\s*(\d+)\s*秒/);
const expectSec = heads.length * SECONDS_PER_SEGMENT;
const expectText = Math.floor(expectSec / 60) + ' 分 ' + (expectSec % 60) + ' 秒';
if (!durMatch) {
  fail('头部未找到「总时长 X 分 Y 秒」声明');
} else {
  const declared = Number(durMatch[1]) * 60 + Number(durMatch[2]);
  if (declared !== expectSec) {
    fail('声明总时长 ' + Math.floor(declared / 60) + ' 分 ' + (declared % 60) + ' 秒，应为 ' + expectText + '（' + heads.length + ' 段 × 15 秒）');
  } else {
    ok('总时长 = ' + heads.length + ' × 15 秒 = ' + expectText);
  }
}

// ---------- 5. 每段五个时间码 ----------
const MARKS = ['0-3秒', '3-6秒', '6-9秒', '9-12秒', '12-15秒'];
const segRe = /^###\s*片段\s*(\d+)[^\n]*\n([\s\S]*?)(?=^###\s*片段\s*\d+|^##\s|^---\s*$)/gm;
const missing = [];
for (const m of md.matchAll(segRe)) {
  const no = m[1];
  const block = m[2];
  const lack = MARKS.filter((k) => !block.includes(k));
  if (lack.length) missing.push('片段 ' + no + ' 缺 ' + lack.join('、'));
}
if (missing.length) {
  fail('时间码不完整：\n    ' + missing.join('\n    '));
} else if (heads.length) {
  ok('时间码齐全：' + heads.length + '/' + heads.length + ' 段');
}

// ---------- 汇总 ----------
console.log('== ' + id + ' 拆片校验 ==');
console.log('章节：' + (chapter.title || id) + '｜正文 ' + cnChars + ' 字');
console.log('片段：' + heads.length + ' 段 × 15 秒 = ' + expectText + '（' + expectSec + ' 秒）');
for (const s of oks) console.log('  ✔ ' + s);
for (const s of errors) console.log('  ✘ ' + s);
if (errors.length) {
  console.log('\n结论：未通过（' + errors.length + ' 项）');
  process.exit(1);
}
console.log('\n结论：通过');
