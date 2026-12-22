// hang.js — 主の間の吊り物。斬るか狐火で落とし、主に当てると短く崩れる（DOM 非依存）
import { cx, cy, snd, fx } from './core.js';
import { breakBoss } from './great.js';
export const HANG = {
  moss: { name: 'しめ縄の吊り岩', w: 34, h: 30, up: 74, R: 0, say: '崩れ落ちた！' },
  forge: { name: '煮えた釜', w: 32, h: 26, up: 76, R: 46, say: '釜がひっくり返った！' },
  abyss: { name: '星灯籠', w: 24, h: 30, up: 84, R: 84, say: '星があふれた！', burst: true },
  crystal: { name: '大つらら水晶', w: 30, h: 38, up: 74, R: 40, say: '水晶が砕けちった！' },
  momiji: { name: '大いが栗', w: 32, h: 30, up: 76, R: 44, say: 'いががはじけた！' },
  dawn: { name: '朝告げの大鈴', w: 28, h: 30, up: 82, R: 80, say: '鈴の音がひびきわたった！', burst: true },
};
export const H_AT = [0.27, 0.73], H_BACK = 60 * 14, H_LOWER = 70, H_SHAKE = 14, H_BREAK = 66, H_DMG = 0.08;
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export function makeHangs(s) {
  const q = HANG[s.def.theme], A = s.arena; if (!q) return [];
  return H_AT.map((k, i) => ({ i, k: s.def.theme, x: Math.round(A.x0 + (A.x1 - A.x0) * k - q.w / 2), y0: A.floor - q.up - q.h, y: A.floor - q.up - q.h, w: q.w, h: q.h, vy: 0, st: 'hang', t: 0 }));
}
export function stepHangs(s, hb, hitEnemy) {
  const b = s.boss, A = s.arena; if (!A || !b) return; const up = !b.dead && s.arenaT > 70;
  for (const h of s.hangs) {
    const q = HANG[h.k]; h.t++;
    if (h.st === 'gone') { if (h.t >= H_BACK) { h.st = 'lower'; h.t = 0; h.hot = false; } }
    else if (h.st === 'lower') { h.y = h.y0 - (1 - h.t / H_LOWER) ** 2 * (h.y0 - A.top + h.h); if (h.t >= H_LOWER) { h.y = h.y0; h.st = 'hang'; h.t = 0; } }
    else if (h.st === 'hang') {
      if (!up) continue; const shot = s.projs.find(o => o.from === 'player' && !o.dead && hit(o, h));
      if (shot || (hb && hit(hb, h))) { if (shot) shot.dead = true; h.st = 'shake'; h.t = 0; s.hangN = (s.hangN || 0) + 1; snd(s, q.burst ? 'chime' : 'clang'); fx(s, 'hangCut', { x: cx(h), y: h.y, k: h.k }); }
    } else if (h.st === 'shake') { if (h.t >= H_SHAKE) { if (q.burst) land(s, h, q, hitEnemy); else { h.st = 'fall'; h.vy = 1; snd(s, 'whoosh'); } } }
    else if (h.st === 'fall') { h.vy = Math.min(9, h.vy + 0.5); h.y += h.vy; if ((up && hit(h, b)) || h.y + h.h >= A.floor) { h.y = Math.min(h.y, A.floor - h.h); land(s, h, q, hitEnemy); } }
  }
}
function land(s, h, q, hitEnemy) {
  const b = s.boss, x = cx(h), y = cy(h); h.st = 'gone'; h.t = 0; s.shake = Math.max(s.shake, 9); snd(s, q.burst ? 'beam' : 'thud');
  const near = q.R && Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)) < q.R, got = !b.dead && s.arenaT > 70 && (hit(h, b) || near); fx(s, 'hangLand', { x, y: h.y + h.h, k: h.k, got, R: q.R });
  if (!got) return; s.hangHit = (s.hangHit || 0) + 1; if (!b.great) breakBoss(s, b, H_BREAK, b.greatCd || 0); hitEnemy(s, b, Math.max(2, Math.round(b.maxHp * H_DMG)), 'd', 'drop');
}
