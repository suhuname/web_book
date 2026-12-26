#!/usr/bin/env node
// 校验 data/xl/chN/segSS/prompts.md：五时间码 / 台词逐字 / 字幕表 / 无偷懒引用
// 用法: node .dsh/skills/xl-storyboard-prompts/scripts/check-prompts.mjs data/workorders/ch7_seg02.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');

const woArg = process.argv[2] || 'data/workorders/ch7_seg02.json';
const woPath = path.isAbsolute(woArg) ? woArg : path.join(ROOT, woArg);
const errors = [];
const oks = [];

function readText(p) {
  return fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
}

if (!fs.existsSync(woPath)) {
  console.error('缺少工作单: ' + woPath);
  process.exit(2);
}
const wo = JSON.parse(readText(woPath));
const rel = (p) => path.isAbsolute(p) ? path.relative(ROOT, p) : p;
const promptsRel = wo.source?.promptsFile;
const promptsAbs = promptsRel ? path.join(ROOT, promptsRel) : null;
if (!promptsAbs || !fs.existsSync(promptsAbs)) {
  console.error('缺少 promptsFile: ' + (promptsRel || '(未设置)') + '（先写 prompts.md 并回填 source.promptsFile）');
  process.exit(2);
}
const md = readText(promptsAbs);

// 1) 五个时间码
const marks = ['0-3秒', '3-6秒', '6-9秒', '9-12秒', '12-15秒'];
const missing = marks.filter((m) => !md.includes(m));
if (missing.length) errors.push('提示词缺时间码: ' + missing.join('、'));
else oks.push('五个时间码齐全 (0-3 / 3-6 / 6-9 / 9-12 / 12-15 秒)');

// 2) 不许偷懒引用
if (/同上|接上段/.test(md)) errors.push('出现「同上」或「接上段」');
else oks.push('无「同上 / 接上段」');

// 3) 章节正文逐字比对
const chapterRel = wo.source?.chapterFile || `data/chapters/ch_${wo.chapter}.json`;
const chapterAbs = path.join(ROOT, chapterRel);
let content = '';
if (!fs.existsSync(chapterAbs)) errors.push('找不到章节文件: ' + chapterRel);
else {
  const ch = JSON.parse(readText(chapterAbs));
  content = String(ch.content || '');
}

// 4) 台词表
const lines = md.split('\n');
const rows = [];
let inDialogue = false;
for (const line of lines) {
  if (/^##\s*台词表/.test(line)) { inDialogue = true; continue; }
  if (inDialogue && /^##\s/.test(line)) { inDialogue = false; continue; }
  if (inDialogue && /^\|/.test(line)) {
    const cells = line.split('|').slice(1, -1).map((s) => s.trim());
    if (!cells.length || /^时间$/.test(cells[0]) || /^-+$/.test(cells[0])) continue;
    rows.push(cells);
  }
}
if (!rows.length) errors.push('未找到「## 台词表」下的表格行');
else {
  let badCols = 0;
  for (let i = 0; i < rows.length; i++) {
    const c = rows[i];
    if (c.length < 5) { errors.push(`台词表第 ${i + 1} 行少于 5 列: ${c.join(' | ')}`); badCols++; continue; }
    const [time, speaker, line, sub, how] = c;
    if (!line || line !== sub) errors.push(`台词表第 ${i + 1} 行「台词」≠「字幕文案」: ${line} / ${sub}`);
    if (!/后期字幕|硬字幕/.test(how)) errors.push(`台词表第 ${i + 1} 行「呈现」不是后期字幕/硬字幕: ${how}`);
    if (content && !content.includes(line)) errors.push(`第 ${i + 1} 行台词在章节正文里找不到逐字原文: ${line}`);
    if (!speaker) errors.push(`第 ${i + 1} 行缺说话人`);
    if (!marks.some((m) => time.includes(m.replace('秒', '')) || time.includes(m))) {
      // 时间列可写 0-3秒 / 0-3; 只要含数字片段即可
      if (!/\d/.test(time)) errors.push(`第 ${i + 1} 行时间列不合法: ${time}`);
    }
  }
  if (!badCols) oks.push(`台词表 ${rows.length} 行：台词=字幕、归属齐全、逐字命中章节正文`);
}

// 5) 图片引用 + 负向词 + 参考图映射
if (!/图片\s*1|图片1/.test(md)) errors.push('提示词没有写图片编号（图片1 …）');
else oks.push('提示词写了图片编号');
if (!/##\s*参考图映射/.test(md)) errors.push('缺「## 参考图映射」小节');
if (!/##\s*负向词/.test(md)) errors.push('缺「## 负向词」小节');

// 6) 质量提醒：15 秒提示词字数上限（台词 40–70 字）
const promptSection = (md.split(/^##\s*15\s*秒提示词[^\n]*\n/m)[1] || '').split(/^##\s/m)[0] || '';
const promptText = promptSection.trim();
if (promptText.length < 120) errors.push('15 秒提示词正文过短（<120 字符），像是没写完');
const dialogueChars = rows.reduce((n, c) => n + (c[2] || '').replace(/[\s，。！？：；“”"'、—-]/g, '').length, 0);
if (dialogueChars > 70) errors.push(`台词 ${dialogueChars} 字 > 15 秒容量 70 字`);
else if (dialogueChars > 0) oks.push(`台词 ${dialogueChars} 字（≤70）`);

console.log('== check-prompts: ' + wo.id + ' ==');
console.log('提示词文件: ' + rel(promptsAbs));
for (const s of oks) console.log('  ✔ ' + s);
for (const s of errors) console.log('  ✘ ' + s);
if (errors.length) {
  console.log(`\n结论：未通过（${errors.length} 项）`);
  process.exit(1);
}
console.log('\n结论：通过');
