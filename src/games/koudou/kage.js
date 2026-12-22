// kage.js — 影踏み: 道ばたの狐の石像を斬ると、自分の影が起きて、すこし前の自分と同じ道を追ってくる。踏まれずに逃げきれば、金の蛍が心をゆるす（DOM 非依存）
import { T, TL, cx, cy, fx, snd, tileAt } from './core.js';
export const LAG = 84, LAST = 60 * 22, NEAR = 9, ARM = 150, HOLD = 26; // 影のおくれ（コマ） / 逃げきるまで / ふれる近さ
export function placeKage(s) {
  const L = s.L, x0 = L.start.x + 10, x1 = L.gateX - 8, c = x0 + (x1 - x0) * 0.06, near = x => s.picks.some(k => Math.abs(k.x + 6 - (x * T + 8)) < 30) || L.spawns.some(q => Math.abs(q.x - x) < 3) || s.signs.some(q => Math.abs(q.x - x * T) < 30) || s.pends.some(q => Math.abs(q.ax - x * T - 8) < Math.sin(q.amp) * q.len + q.r + 40) || s.carts.some(q => Math.abs(q.x - x * T) < 60); // 揺れる刃とトロッコのそばには置かない
  for (let d = 0; d < 34; d++) for (const q of [d, -d]) { const x = Math.round(c + q); if (x < 3 || near(x)) continue; let y = s.h - 2; while (y > 2 && tileAt(s, x, y) === TL.SOLID) y--; if (tileAt(s, x, y) !== TL.EMPTY || tileAt(s, x, y + 1) !== TL.SOLID || tileAt(s, x, y - 1) !== TL.EMPTY) continue; if ([-1, 1].some(a => tileAt(s, x + a, y + 1) !== TL.SOLID || tileAt(s, x + a, y) !== TL.EMPTY)) continue; return { x: x * T + 8, y: (y + 1) * T, st: 'idle', t: 0, tr: new Float32Array(LAG * 3), sx: 0, sy: 0, sf: 1, tip: false, arm: 0 }; }
  return null;
}
export function stepKage(s, { hurt, bag, A, wake }) {
  const k = s.kage, p = s.p; if (!k) return; const x = cx(p), y = cy(p), gone = p.deadT || p.hazT;
  if (k.st === 'idle') {
    const d = Math.abs(x - k.x); k.near = d < 70 && Math.abs(p.y + p.h - k.y) < 40; if (k.arm > 0) k.arm--; if (k.near && !k.tip) { k.tip = true; snd(s, 'ringout'); }
    if (gone || !(s.pressed & A) || d > 24 || Math.abs(p.y + p.h - k.y) > 12 || s.enemies.some(e => !e.dead && !e.harmless && Math.abs(cx(e) - x) < 60 && Math.abs(cy(e) - y) < 40)) return;
    if (!k.arm) { k.arm = ARM; snd(s, 'kage'); fx(s, 'kageArm', { x: k.x, y: k.y - 14 }); return; } if (k.arm > ARM - HOLD) return; // 一度目で目をさまし、すこし間をおいた二度目で影が起きる（連打の誤爆よけ）
    k.st = 'run'; k.t = 0; for (let i = 0; i < LAG; i++) { k.tr[i * 3] = k.x; k.tr[i * 3 + 1] = k.y - p.h; k.tr[i * 3 + 2] = p.face; } s.kageN = (s.kageN || 0) + 1; fx(s, 'kage', { x: k.x, y: k.y - 14 }); snd(s, 'kage'); s.msg = { text: '影が起きた。立ちどまると踏まれる。逃げきろう', t: 150 }; return;
  }
  if (k.st !== 'run') { k.t++; return; }
  const end = ok => { k.st = ok ? 'won' : 'lost'; k.t = 0; }, i = (k.t % LAG) * 3; k.sx = k.tr[i] + p.w / 2; k.sy = k.tr[i + 1] + p.h / 2; k.sf = k.tr[i + 2]; k.tr[i] = p.x; k.tr[i + 1] = p.y; k.tr[i + 2] = p.face; k.t++;
  if (p.deadT) { end(false); fx(s, 'kageGone', { x: k.sx, y: k.sy }); return; }
  if (k.t >= LAST || (s.arena && k.t > LAST / 2)) { end(true); s.kageWon = true; s.hotCalm = true; for (const e of s.enemies) if (e.type === 'hotaru' && e.state) { e.state = 0; e.t = 0; e.hx = e.x; e.hy = e.y; } fx(s, 'kageWon', { x: k.sx, y: k.sy }); snd(s, 'relic'); bag(s, 'iwana', 2, x, y - 10); if (s.hotaruFled && !s.hotaruGot && s.hotaruAt) { s.hotaruFled = false; wake(s); } s.msg = { text: s.hotaruGot || !s.hotaruAt ? '影がおじぎをして消えた' : '影がおじぎをして消えた。金の蛍が心をゆるし、居場所を光で知らせている', t: 190 }; return; }
  if (s.arena) { end(false); return; }
  if (k.t > LAG + 10 && !gone && p.inv <= 0 && Math.abs(k.sx - x) < NEAR && Math.abs(k.sy - y) < NEAR + 4) { end(false); hurt(s, 1, k.sx); fx(s, 'kageHit', { x, y }); s.msg = { text: '影に踏まれた', t: 90 }; }
}
