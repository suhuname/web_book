#!/usr/bin/env node
// 校验 data/xl/chN/segSS/prompts.md：五时间码 / 台词逐字 / 字幕表 / 内心独白 / 旁白 / 声音 / 无偷懒引用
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
const warns = [];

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
const convention = wo.params?.subtitleConvention;
const v5 = convention === 'v5'; // v5 继承 v4；旁白也改为只上字幕、不念
const v4 = convention === 'v4' || v5; // v4 继承 v3 的括号 / 旁白；手机消息改为只上字幕（发送者：原文）
const v2 = convention === 'v2' || convention === 'v3' || v4; // v2 起的括号 / 手机消息归属规则
const v3 = convention === 'v3' || v4; // v3 起的旁白规则
// v3 内心独白「疑似预叙 / 全知」措辞：只 warn（语义要人判），不直接判错
const SUSPECT_INNER = /那时的[我她他]|还不知道|仍不知道|并不知道|殊不知|谁也不知道|谁都不知道|没人知道|谁也没想到|没人想到|多年[之以]?后|后来才|从此|注定|终将|必将|即将|将会|将要|最后一次|她不知道|他不知道|往后的日子/;
// v3 内心独白「疑似人物当前状态 / 动作描写」措辞：只 warn；这类描写按规则属旁白
const SUSPECT_STATE = /眼眶|红了眼|眼睛(红|酸|湿)|鼻(子|尖)(一酸|发酸|酸)|声音(发颤|颤抖|抖)|颤抖|发抖|哆嗦|心跳|呼吸|喘了口气|喉咙(发紧|发干)|眼泪|泪水|泪光|脸红|脸一红|发烫|攥紧|握紧|咬(了咬|紧)嘴唇|嘴唇(发颤|颤抖)|低下头|抬起头|别过脸|转过身/;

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
const promptSection = (md.split(/^##\s*15\s*秒提示词[^\n]*\n/m)[1] || '').split(/^##\s/m)[0] || '';
const promptText = promptSection.trim();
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
    if (!/后期字幕|硬字幕/.test(how)) errors.push(`台词表第 ${i + 1} 行「呈现」不是后期字幕/硬字幕: ${how}`);
    const isInner = /内心独白/.test(speaker || '');
    const isNarration = !isInner && /^旁白/.test((speaker || '').trim());
    const isMessage = v2 && !isInner && !isNarration && /消息/.test(speaker || '');
    if (isInner) {
      if (v2) {
        if (!line || sub !== `（${line}）`) errors.push(`台词表第 ${i + 1} 行内心独白字幕文案要用全角括号包住原文（台词列仍写括号内原文）: ${line} / ${sub}`);
      } else if (!line || line !== sub) errors.push(`台词表第 ${i + 1} 行「台词」≠「字幕文案」: ${line} / ${sub}`);
      if (!/我/.test(line)) errors.push(`第 ${i + 1} 行是内心独白但不是第一人称（缺「我」）: ${line}`);
      if (!/画外音|内心声/.test(how)) errors.push(`第 ${i + 1} 行内心独白的「呈现」要写画外音 / 内心声: ${how}`);
      if (!/[^·・\s()（）]+/.test(speaker.replace(/内心独白/g, '').replace(/[·・()（）\s]/g, ''))) {
        errors.push(`第 ${i + 1} 行内心独白没写是谁的独白（如「林晚·内心独白」）: ${speaker}`);
      }
      if (v3) {
        const hit = String(line || '').match(SUSPECT_INNER);
        if (hit) warns.push(`第 ${i + 1} 行内心独白含疑似预叙 / 全知措辞「${hit[0]}」，请按归属四问复核：未发生或人物不知道的应改 kind:"narration"（旁白）: ${line}`);
        const hitState = String(line || '').match(SUSPECT_STATE);
        if (hitState) warns.push(`第 ${i + 1} 行内心独白含疑似人物当前状态 / 动作描写「${hitState[0]}」，按 v3 规则这类描述属旁白（kind:"narration"），请复核: ${line}`);
      }
    } else if (isNarration) {
      if (!v3) errors.push(`第 ${i + 1} 行是旁白，但工作单不是 v3 起（新单 params.subtitleConvention 应为 "v5"）: ${speaker}`);
      if ((speaker || '').trim() !== '旁白') errors.push(`第 ${i + 1} 行旁白说话人只写「旁白」: ${speaker}`);
      if (!line || sub !== `【${line}】`) errors.push(`第 ${i + 1} 行旁白字幕文案要用全角方头括号包住原文（台词列仍写括号内原文）: ${line} / ${sub}`);
      if (v5) {
        if (!/后期字幕|硬字幕/.test(how)) errors.push(`第 ${i + 1} 行 v5 旁白「呈现」要写后期字幕: ${how}`);
        if (/画外音|念出|读出/.test(how)) errors.push(`第 ${i + 1} 行 v5 旁白只上字幕，「呈现」不要写画外音 / 念出: ${how}`);
        if (line && promptText.includes(line)) errors.push(`15 秒提示词不要写这条旁白原文（v5 只上字幕、不念，模型会读）: ${line}`);
      } else if (!/画外音|旁白/.test(how)) errors.push(`第 ${i + 1} 行旁白的「呈现」要写旁白画外音: ${how}`);
    } else if (isMessage) {
      if (v4) {
        const sender = String(speaker || '').replace(/\s*[·・(（]\s*消息\s*[)）]?\s*$/, '').trim();
        if (!line || sub !== `${sender}：${line}`) errors.push(`台词表第 ${i + 1} 行 v4 手机消息「字幕文案」要写「发送者：原文」（全角冒号，台词列仍写原文）: ${line} / ${sub}`);
        if (/画外音|念出|读出/.test(how)) errors.push(`第 ${i + 1} 行 v4 手机消息只上字幕，「呈现」不要写画外音 / 念出: ${how}`);
        if (!/后期字幕|硬字幕/.test(how)) errors.push(`第 ${i + 1} 行手机消息「呈现」要写后期字幕: ${how}`);
        if (line && promptText.includes(line)) errors.push(`15 秒提示词不要写这条手机消息原文（v4 只上字幕、不念，模型会读）: ${line}`);
        if (/手机消息语音|本人念出|本音念出|念出自己发出的消息/.test(promptText)) errors.push('v4 手机消息只上字幕：15 秒提示词不要写手机消息朗读句');
      } else {
        if (!line || line !== sub) errors.push(`台词表第 ${i + 1} 行消息「台词」≠「字幕文案」: ${line} / ${sub}`);
        if (!/画外音/.test(how)) errors.push(`第 ${i + 1} 行手机消息的「呈现」要写发送者画外音: ${how}`);
        if (!/(念出|读出)/.test(how)) errors.push(`第 ${i + 1} 行手机消息的「呈现」要写本音念出: ${how}`);
        if (!promptText.includes(line)) errors.push(`15 秒提示词没写这条手机消息原文: ${line}`);
        if (!/手机消息/.test(promptText)) errors.push('有手机消息的新段：15 秒提示词要写「手机消息」语音');
        if (!/画外音/.test(promptText)) errors.push('有手机消息的新段：15 秒提示词要写「画外音」');
        if (!/(念出|读出)/.test(promptText)) errors.push('有手机消息的新段：15 秒提示词要写发送者「念出」消息');
        if (/无语音|消息字幕/.test(promptText)) errors.push('v2 手机消息禁止写「无语音 / 消息字幕」：必须由发送者本音念出');
      }
    } else if (content && !content.includes(line)) errors.push(`第 ${i + 1} 行台词在章节正文里找不到逐字原文: ${line}`);
    if (!speaker) errors.push(`第 ${i + 1} 行缺说话人`);
    if (!marks.some((m) => time.includes(m.replace('秒', '')) || time.includes(m))) {
      // 时间列可写 0-3秒 / 0-3; 只要含数字片段即可
      if (!/\d/.test(time)) errors.push(`第 ${i + 1} 行时间列不合法: ${time}`);
    }
  }
  if (!badCols) oks.push(`台词表 ${rows.length} 行：台词=字幕、归属齐全、对白逐字命中章节正文`);
}

// 5) 图片引用 + 负向词 + 参考图映射
if (!/图片\s*1|图片1/.test(md)) errors.push('提示词没有写图片编号（图片1 …）');
else oks.push('提示词写了图片编号');
if (!/##\s*参考图映射/.test(md)) errors.push('缺「## 参考图映射」小节');
if (!/##\s*负向词/.test(md)) errors.push('缺「## 负向词」小节');

// 6) 质量提醒：15 秒提示词字数上限（台词 40–70 字）
if (promptText.length < 120) errors.push('15 秒提示词正文过短（<120 字符），像是没写完');
const dialogueChars = rows.reduce((n, c) => n + (c[2] || '').replace(/[\s，。！？：；“”"'、—-]/g, '').length, 0);
if (dialogueChars > 70) errors.push(`台词 ${dialogueChars} 字 > 15 秒容量 70 字`);
else if (dialogueChars > 0) oks.push(`台词 ${dialogueChars} 字（≤70）`);

// 7) 2026-12-25 起：旁白改第一人称内心独白（要有声音，只在提示词里写人物说话声 + 音效，无配乐）
const innerRows = rows.filter((c) => c.length >= 5 && /内心独白/.test(c[1] || ''));
if (innerRows.length) {
  for (const c of innerRows) {
    if (c[2] && !promptText.includes(c[2])) errors.push(`15 秒提示词没写这条内心独白原文: ${c[2]}`);
  }
  const hasSfx = /音效/.test(promptText);
  if (!hasSfx) errors.push('有内心独白的新段：15 秒提示词缺「音效」段（声音=人物说话声+音效）');
  const negSection = (md.split(/^##\s*负向词[^\n]*\n/m)[1] || '').split(/^##\s/m)[0] || '';
  const hasNoMusic = /(背景音乐|配乐|BGM)/.test(negSection);
  if (!hasNoMusic) errors.push('负向词缺「背景音乐 / 配乐 / BGM」');
  const hasEcho = /(回音|混响|回声)/.test(promptText);
  if (!hasEcho) errors.push('有内心独白的新段：15 秒提示词缺内心独白的回音／混响声线（比现场对白更重）');
  const hasInnerTimbre = /(更轻|更内收|气声)/.test(promptText);
  if (!hasInnerTimbre) errors.push('有内心独白的新段：15 秒提示词缺内心独白声线与现场对白的区别（更轻／更内收／气声）');
  if (hasSfx && hasNoMusic && hasEcho && hasInnerTimbre) oks.push(`内心独白 ${innerRows.length} 行：第一人称 + 画外音；音效已写；负向压配乐；内心声线更轻更内收 + 更重回音`);
}

// 7b) 手机消息：v2/v3 必须念出来；v4 只上字幕（发送者：原文），不进 prompt
if (v2) {
  const messageRows = rows.filter((c) => c.length >= 5 && !/内心独白/.test(c[1] || '') && /消息/.test(c[1] || ''));
  if (messageRows.length && v4) {
    const bad = errors.some((e) => /手机消息|消息原文|角色名/.test(e));
    if (!bad) oks.push(`手机消息 ${messageRows.length} 行：只上字幕（发送者：原文），台词表角色名已加，提示词无消息原文 / 朗读句`);
  } else if (messageRows.length) {
    const bad = errors.some((e) => /手机消息|消息原文/.test(e));
    if (!bad) oks.push(`手机消息 ${messageRows.length} 行：发送者画外音念出（prompt 含原文，非无语音字幕）`);
  }
}

// 7c) 2026-12-26 v3：旁白 kind:"narration" 念出来；v5 起改为只上字幕、不念
const narrationRows = rows.filter((c) => c.length >= 5 && /^旁白/.test((c[1] || '').trim()));
if (narrationRows.length) {
  if (v5) {
    for (const c of narrationRows) {
      if (c[2] && promptText.includes(c[2])) errors.push(`15 秒提示词不要写这条旁白原文（v5 只上字幕、不念）: ${c[2]}`);
    }
    if (/旁白|叙述者/.test(promptText)) errors.push('有旁白的 v5 新段：旁白只上字幕、不念，15 秒提示词不要写「旁白 / 叙述者」声线句');
    if (!errors.some((e) => /旁白/.test(e))) oks.push(`旁白 ${narrationRows.length} 行：v5 只上字幕【】、不念，提示词无旁白原文 / 朗读句`);
  } else {
    for (const c of narrationRows) {
      if (c[2] && !promptText.includes(c[2])) errors.push(`15 秒提示词没写这条旁白原文: ${c[2]}`);
    }
    if (!/旁白/.test(promptText)) errors.push('有旁白的 v3 新段：15 秒提示词要写「旁白」画外音');
    if (!/画外/.test(promptText)) errors.push('有旁白的 v3 新段：15 秒提示词要写「画外」');
    if (!/叙述者/.test(promptText)) errors.push('有旁白的 v3 新段：15 秒提示词要写「叙述者」');
    if (!/不对口型|嘴唇闭合/.test(promptText)) errors.push('有旁白的 v3 新段：15 秒提示词要写「不对口型」');
    if (!errors.some((e) => /旁白/.test(e))) oks.push(`旁白 ${narrationRows.length} 行：第三人称 + 【】字幕 + 独立旁白声线画外念出`);
  }
}

console.log('== check-prompts: ' + wo.id + ' ==');
console.log('提示词文件: ' + rel(promptsAbs));
for (const s of oks) console.log('  ✔ ' + s);
for (const s of warns) console.log('  ⚠ ' + s);
for (const s of errors) console.log('  ✘ ' + s);
if (errors.length) {
  console.log(`\n结论：未通过（${errors.length} 项）`);
  process.exit(1);
}
console.log('\n结论：通过');
