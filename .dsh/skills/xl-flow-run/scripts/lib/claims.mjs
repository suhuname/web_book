// xl-flow-run 单一写者 claim（2026-12-27 验收机制）：
// - temp/xl-flow/claims/<workorder>.json = {token, owner, pid, stage, acquiredAt, heartbeatAt, leaseUntil, ttlMs}
// - 排他创建（wx）；被别的活跃会话占着 → lockedBy，不写任何业务文件。
// - 批量：全拿或全不拿（acquireMany），子进程用同一个 XL_CLAIM_TOKEN 继承（不重复拿）。
// - 租约 TTL 180s；持有者每 30s 续租（timers unref，不阻塞退出）。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DIRNAME = 'claims';
export function claimsDir(root) { return path.join(root, 'temp', 'xl-flow', DIRNAME); }
export function claimFile(root, id) { return path.join(claimsDir(root), `${id}.json`); }
export function newToken() { return (crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex')); }

export function readClaim(root, id) {
  try { return JSON.parse(fs.readFileSync(claimFile(root, id), 'utf8').replace(/^\uFEFF/, '')); } catch { return null; }
}

function writeExclusive(file, value) {
  const fd = fs.openSync(file, 'wx');
  try { fs.writeFileSync(fd, JSON.stringify(value, null, 2) + '\n', 'utf8'); } finally { fs.closeSync(fd); }
}

function lockInfo(c) {
  if (!c) return null;
  return { owner: c.owner || null, pid: c.pid ?? null, stage: c.stage || null, acquiredAt: c.acquiredAt ?? null, heartbeatAt: c.heartbeatAt ?? null, leaseUntil: c.leaseUntil ?? null };
}

/**
 * 拿单个 workorder 的写锁。
 * @returns {{ok:boolean, lockedBy?:any, token?:string, id?:string, release?:Function, renew?:Function, claim?:any}}
 */
export function acquireClaim({ root, id, stage = '', owner = null, token = null, ttlMs = 180000 }) {
  fs.mkdirSync(claimsDir(root), { recursive: true });
  const file = claimFile(root, id);
  const own = newToken();
  const me = {
    id, owner: owner || `pid:${process.pid}`, pid: process.pid, token: token || own, stage,
    acquiredAt: Date.now(), heartbeatAt: Date.now(), leaseUntil: Date.now() + ttlMs, ttlMs,
  };
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      writeExclusive(file, me);
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      const cur = readClaim(root, id);
      if (cur && Number(cur.leaseUntil) > Date.now()) {
        return { ok: false, lockedBy: lockInfo(cur), issues: [`lockedBy ${cur.owner || '?'}（${cur.stage || '?'}，心跳 ${new Date(Number(cur.heartbeatAt) || 0).toISOString()}，租约至 ${new Date(Number(cur.leaseUntil) || 0).toISOString()}）→ 不写，停手报告`] };
      }
      // 过期租约：只删掉刚刚读到的那个 token 的 claim，然后重试排他创建
      if (cur && cur.token) {
        const again = readClaim(root, id);
        if (again && again.token === cur.token) { try { fs.unlinkSync(file); } catch {} }
      }
      if (attempt === 3) return { ok: false, lockedBy: lockInfo(cur), issues: ['claim 竞争重试耗尽 → 停手报告'] };
    }
  }
  const claim = { id, token: me.token, stage, ttlMs };
  let hb = null;
  const renew = () => {
    const cur = readClaim(root, id);
    if (!cur || cur.token !== me.token) return false;
    cur.heartbeatAt = Date.now(); cur.leaseUntil = Date.now() + ttlMs; cur.stage = stage || cur.stage;
    try { fs.writeFileSync(file, JSON.stringify(cur, null, 2) + '\n', 'utf8'); return true; } catch { return false; }
  };
  const release = () => {
    try { if (hb) clearInterval(hb); } catch {}
    const cur = readClaim(root, id);
    if (cur && cur.token === me.token) { try { fs.unlinkSync(file); } catch {} }
  };
  hb = setInterval(renew, Math.max(2000, Math.min(30000, Math.floor(ttlMs / 6))));
  if (hb.unref) hb.unref();
  return { ok: true, id, token: me.token, claim: me, file, renew, release };
}

/** 批量：全部拿到才 ok；否则把本次已拿到的全部释放，回 lockedBy[]。 */
export function acquireMany({ root, ids, stage = '', owner = null, ttlMs = 180000 }) {
  const token = newToken();
  const got = [];
  const locked = [];
  for (const id of ids) {
    const a = acquireClaim({ root, id, stage, owner, token, ttlMs });
    if (!a.ok) locked.push({ workorder: id, ...(a.lockedBy || {}) });
    else got.push(a);
  }
  if (locked.length) { for (const a of got) { try { a.release(); } catch {} } return { ok: false, lockedBy: locked, issues: locked.map((l) => `lockedBy ${l.workorder}: ${l.owner || '?'}（${l.stage || '?'}）`) }; }
  return {
    ok: true, token,
    claims: got,
    releaseAll: () => { for (const a of got) { try { a.release(); } catch {} } },
  };
}

/** 子进程校验：env XL_CLAIM_TOKEN 必须等于该单当前 claim 的 token（父进程持有）。 */
export function verifyInheritedClaim({ root, id, token }) {
  const cur = readClaim(root, id);
  if (!cur) return { ok: false, lockedBy: null, issues: [`claim 不存在（父进程未持锁或已释放）: ${id}`] };
  if (cur.token !== token) return { ok: false, lockedBy: lockInfo(cur), issues: [`claim token 不匹配（claim 属于 ${cur.owner || '?'} / ${cur.stage || '?'}）`] };
  return { ok: true, claim: cur };
}

export function claimStatus(root, id) { return lockInfo(readClaim(root, id)); }
