// xl-flow-run reject / reject-retry：把验收失败的 clip 归档、记为 rejected、只让该 unit 回 gate_pass；
// 同档同 prompt 下一次只重跑该 unit（不自动提交，不花钱）。成本/已付 attempt 事实保留。
import fs from 'node:fs';
import path from 'node:path';
import { flowDir } from './qc.mjs';

const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');
const nextArchive = (root, cPath, uid) => {
  const dir = path.dirname(path.join(root, cPath));
  const ext = path.extname(cPath) || '.mp4';
  const base = path.join(dir, `${uid}.v`);
  for (let n = 1; n < 100; n++) if (!fs.existsSync(`${base}${n}${ext}`)) return path.join(dir, `${uid}.v${n}${ext}`);
  throw new Error('archive 名字用完');
};
const relOf = (root, p) => path.relative(root, p).replace(/\\/g, '/');

const REASONS = {
  audio_overload: '音频过载/真峰值超 −1 dBFS', no_voice: '应有人声但缺失/低置信误识', noise: '噪声/失真', wrong_shot: '错镜/错动作/不符合分镜',
  character_mismatch: '验收硬失败：脸/发型/服装一眼就明显不是该角色或该换装版本',
  key_action_missing: '验收硬失败：该 unit 的关键动作 / 核心节拍没有发生',
  ghosting: '验收硬失败：明显叠影、重影、多手多脚、身体扭曲穿帮',
  watermark_text: '验收硬失败：水印、乱码、错误烧字、不该有的文字',
  continuity: '接缝/连贯性', subtitle: '字幕不可用（应由 subtitles/stitch 修，不建议重生成）', other: '其他验收失败',
};

export function runReject({ root, woPath, wo, unit, reasonCode, evidence = '', dryRun = false }) {
  if (wo.stage !== 'clips') return { ok: false, stage: 'reject', issues: [`reject 只在 clips 阶段（clip-review 前）；当前 ${wo.stage}`] };
  if (!unit) return { ok: false, stage: 'reject', issues: ['缺 --unit <u1|u2|u3>'] };
  if (!reasonCode || !REASONS[reasonCode]) return { ok: false, stage: 'reject', issues: ['缺/未知 --reason-code，允许: ' + Object.keys(REASONS).join(', ')] };
  const u = (wo.units || []).find((x) => x.id === unit);
  if (!u) return { ok: false, stage: 'reject', issues: [`无 unit ${unit}`] };
  const idx = (wo.clips || []).map((c, i) => ({ c, i })).filter((x) => x.c.unit === unit && x.c.status === 'generated').pop();
  if (!idx) return { ok: false, stage: 'reject', issues: [`${unit} 无 generated clip 可拒收（已经不是 generated）`] };
  const clipAttempts = (wo.attempts || []).filter((a) => a.kind === 'clip' && a.unit === unit && (a.status === 'success' || a.costUsd > 0)).length;
  const attemptNo = Math.max(Number(u.attemptCount) || 0, clipAttempts);
  if (attemptNo >= 3) return { ok: false, stage: 'reject', issues: [`retry_exhausted：${unit} 已 ${attemptNo} 次（上限 3），停手报告，不再重跑`], retry_exhausted: true };
  if (wo.costUsd + 0.0095 > (wo.hardCapUsd ?? Infinity) + 1e-9) return { ok: false, stage: 'reject', issues: [`重试预算不足：$${wo.costUsd} + $0.0095 > hardCap $${wo.hardCapUsd}`] };
  const c = idx.c;
  const rawAbs = path.join(root, c.path);
  if (!fs.existsSync(rawAbs)) return { ok: false, stage: 'reject', issues: [`clip 文件不存在 ${c.path}`] };
  const arcAbs = nextArchive(root, c.path, unit);
  const arcRel = relOf(root, arcAbs);
  const ev = String(evidence || '').trim().slice(0, 500);
  const why = `[${reasonCode}] ${REASONS[reasonCode]}${ev ? '：' + ev : ''}`;
  if (dryRun) return { ok: true, stage: 'reject', dryRun: true, applied: false, unit, reasonCode, attempt: attemptNo, wouldArchive: arcRel, wouldRetry: { unit, model: wo.params?.videoModel, prompt: 'unchanged', frame: 'reuse', projectedCostUsd: Math.round((wo.costUsd + 0.0095) * 1e6) / 1e6, hardCapUsd: wo.hardCapUsd }, costUsd: wo.costUsd };

  // backup + archive + rollback only this unit
  const fd = flowDir(root, wo.id); const backupDir = path.join(fd, 'backup'); fs.mkdirSync(backupDir, { recursive: true });
  const backup = path.join(backupDir, `reject-${unit}-${stamp()}.json`); fs.copyFileSync(woPath, backup);
  fs.renameSync(rawAbs, arcAbs);
  c.path = arcRel; c.status = 'rejected'; c.reviewReason = why; c.reviewedAt = new Date().toISOString();
  // archive temp candidate so a later run cannot be mistaken for old evidence
  const cand = path.join(fd, 'videos', `${unit}.mp4`);
  if (fs.existsSync(cand)) {
    const ext = path.extname(cand) || '.mp4'; let v = 1; while (fs.existsSync(cand.replace(/\.mp4$/i, `.v${v}${ext}`))) v++;
    fs.renameSync(cand, cand.replace(/\.mp4$/i, `.v${v}${ext}`));
  }
  u.status = 'gate_pass'; u.clipPath = arcRel;
  wo.checks = wo.checks || [];
  wo.checks.push({ id: `clip-review-reject-${wo.id}-${unit}-att${attemptNo}`, gate: 'xl-clip-review', at: new Date().toISOString(), status: 'fail', detail: `${unit} REJECT（attempt ${attemptNo}）：${why}。旧 clip 归档 ${arcRel}；已付 attempts/cost 保留；只回退该 unit 为 gate_pass（同档同 prompt 同首帧重试），stage=gate、next=xl-happywan；剩余可重试 ${Math.max(0, 2 - attemptNo)} 次（attemptCount<3）。` });
  wo.stage = 'gate';
  wo.route = ['xl-happywan', 'xl-clip-review', 'xl-stitch', 'xl-production-log', 'xl-verify-evolve'];
  wo.next = ['xl-happywan'];
  wo.updatedAt = new Date().toISOString();
  fs.writeFileSync(woPath, JSON.stringify(wo, null, 2) + '\n', 'utf8');
  return { ok: true, stage: 'reject', applied: true, unit, reasonCode, archived: arcRel, attempt: attemptNo, next: 'xl-happywan', needModelDecision: [`只重跑 ${unit}：去掉 --dry-run 运行 flow videos（同档同 prompt，不动其他 unit，不换模型）`], costUsd: wo.costUsd, projectedCostUsd: Math.round((wo.costUsd + 0.0095) * 1e6) / 1e6, hardCapUsd: wo.hardCapUsd, backup: relOf(root, backup), artifacts: [arcRel] };
}
