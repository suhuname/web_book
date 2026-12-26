// xl-flow-run report：从 qc.json / wrap-plan.json / workorder 机械生成 review.md；模型最多补 3–5 行 reviewNotes。
import fs from 'node:fs';
import path from 'node:path';
import { qcJsonPath, readJsonSafe, flowDir, unitKinds } from './qc.mjs';

const pad2 = (v) => String(v).padStart(2, '0');
const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');

export function runReport({ root, wo, dryRun = false, note = null }) {
  if (['verified', 'logged'].includes(wo.stage)) return { ok: true, stage: 'report', skipped: true, note: `已在 ${wo.stage}，不重写 review.md` };
  const qc = readJsonSafe(qcJsonPath(root, wo.id), null);
  if (!qc) return { ok: false, stage: 'report', issues: ['缺 temp/xl-flow/<id>/qc.json；先跑 flow audio-qc'] };
  if (qc.verdict === 'fail') return { ok: false, stage: 'report', issues: ['qc verdict=fail，先修失败项再生成 review：' + (qc.issues || []).slice(0, 5).join('；')], qcVerdict: 'fail' };
  const fd = flowDir(root, wo.id);
  const notesFile = path.join(fd, 'review-notes.txt');
  if (note !== null && note !== undefined && note !== true) {
    const lines = String(note).replace(/\r\n/g, '\n').split('\n').map((s) => s.trim()).filter(Boolean);
    if (lines.length > 5 || [...lines.join('\n')].length > 400) return { ok: false, stage: 'report', issues: ['reviewNotes 最多 5 行 / 400 字符'] };
    if (!dryRun) { fs.mkdirSync(fd, { recursive: true }); fs.writeFileSync(notesFile, lines.join('\n') + (lines.length ? '\n' : ''), 'utf8'); }
  } else if (note && note !== true) {
    // note=true：读已有 review-notes.txt
  }
  const noteText = fs.existsSync(notesFile) ? fs.readFileSync(notesFile, 'utf8').trim() : '';
  const wrap = readJsonSafe(path.join(fd, 'wrap-plan.json'), {}) || {};
  const segDir = path.join(root, `data/xl/ch${wo.chapter}/seg${pad2(wo.segment)}`);
  const lines = [];
  lines.push(`# ${wo.id} 《${wo.title || ''}》片段验收（xl-flow-run report）`, '');
  lines.push(`- 时间：${new Date().toISOString()}`);
  lines.push(`- 工作单：\`data/workorders/${wo.id}.json\``);
  lines.push(`- 结论：**${(wo.units || []).filter((u) => u.status === 'pass').length}/${(wo.units || []).length} PASS** · audio-qc verdict=${qc.verdict}（fail ${qc.counts?.fail ?? 0} / warn ${qc.counts?.warn ?? 0}）`);
  lines.push(`- 规则：${wo.params?.subtitleConvention || '原单'}；本文件由 qc.json 机械生成，不替代人工听审/声纹鉴定。`, '');
  lines.push('## 逐单元（规格 / 声音 / 数字证据）', '');
  for (const u of wo.units || []) {
    const qu = (qc.units || []).find((x) => x.unit === u.id);
    const ev = qu?.evidence;
    const kind = ev?.kind || unitKinds(u).label;
    const spec = ev ? `${ev.durationSec?.toFixed?.(3) ?? ev.durationSec}s ${ev.width}x${ev.height} ${ev.fps} ${ev.codec}+${ev.audio}` : '无 qc 证据';
    const ebu = ev?.ebu ? ` EBU I ${ev.ebu.integratedLufs} LUFS / TP ${ev.ebu.truePeakDbfs} dBFS` : '';
    const stt = ev?.stt ? ` STT ${ev.stt.validSegments}/${ev.stt.totalSegments} 有效段${ev.stt.text ? '「' + ev.stt.text + '」' : ''}${ev.vadSegments !== undefined ? ` VAD ${ev.vadSegments} 段` : ''}` : '';
    const verdict = qu?.verdict || '未知';
    const fails = (qu?.checks || []).filter((c) => c.verdict === 'fail').map((c) => c.id);
    const warns = (qu?.checks || []).filter((c) => c.verdict === 'warn').map((c) => c.id);
    lines.push(`- **${u.id} ${verdict.toUpperCase()}**（kind=${kind}；${spec}${ebu}；${stt}）${fails.length ? ' FAIL=' + fails.join(',') : ''}${warns.length ? ' warn=' + warns.join(',') : ''}`);
    lines.push(`  - 台词：${(u.dialogues || []).map((d) => `${d.speaker || ''}「${d.text || ''}」`).join(' / ') || '无'}；clip：\`${qu?.clip || u.clipPath || '—'}\``);
  }
  const f = qc.final;
  lines.push('', '## 成片 / 音轨', '');
  if (f?.evidence) lines.push(`- 成片 verdict=${f.verdict}：${f.evidence.duration?.toFixed?.(3) ?? f.evidence.duration}s ${f.evidence.width}x${f.evidence.height} ${f.evidence.fps} ${f.evidence.codec}+${f.evidence.audioCodec}/${f.evidence.audioChannels}ch/${f.evidence.audioSampleRate}；EBU I ${f.evidence.ebu?.integratedLufs} LUFS / TP ${f.evidence.ebu?.truePeakDbfs} dBFS。`);
  else lines.push('- 尚未 stitch 或未找到成片；成片级 EBU 待 audio-qc 补齐。');
  const warns = (f?.checks || []).filter((c) => c.verdict === 'warn').map((c) => `${c.id}: ${c.detail}`);
  if (warns.length) lines.push('- warn（保留原带、不压响度）：' + warns.join('；'));
  lines.push('', '## 字幕 / 换行', '');
  const subs = (wo.units || []).flatMap((u) => u.subtitleTimings || []);
  lines.push(`- subtitleTimings ${subs.length} 条；显示层换行 ${Object.keys(wrap).length} 条（只改 ASS 显示 \`\\N\`，不改 subtitleTimings.text / dialogues.text）。`);
  if (Object.keys(wrap).length) for (const [orig, disp] of Object.entries(wrap)) lines.push(`  - \`${disp.replace(/\n/g, ' ')}\``);
  lines.push('', '## 模型补充 reviewNotes（最多 5 行）', '');
  lines.push(...(noteText ? noteText.split('\n') : ['- （未补；只记录机械证据，不虚称主观判断）']));
  lines.push('', '## 证据', '');
  lines.push(`- \`temp/xl-flow/${wo.id}/qc.json\`；\`temp/xl-flow/${wo.id}/wrap-plan.json\`；\`temp/xl-flow/${wo.id}/stt-cache\`（全量按 clip 哈希在 temp/xl-flow/cache/）`);
  lines.push('- 声学/语音为本地 faster-whisper small + Silero VAD + EBU R128 抽检；同音误识不改原文；不伪称真人听审或专业混响测量。', '');
  const md = lines.join('\n');
  const outPath = path.join(segDir, 'review.md');
  if (dryRun) return { ok: true, stage: 'report', dryRun: true, applied: false, wouldWrite: path.relative(root, outPath).replace(/\\/g, '/'), chars: md.length, qcVerdict: qc.verdict };
  fs.mkdirSync(segDir, { recursive: true });
  const backupDir = path.join(fd, 'backup'); fs.mkdirSync(backupDir, { recursive: true });
  if (fs.existsSync(outPath)) fs.copyFileSync(outPath, path.join(backupDir, `review-before-report-${stamp()}.md`));
  fs.writeFileSync(outPath, md, 'utf8');
  return { ok: true, stage: 'report', applied: true, artifacts: [path.relative(root, outPath).replace(/\\/g, '/')], chars: md.length, qcVerdict: qc.verdict };
}
