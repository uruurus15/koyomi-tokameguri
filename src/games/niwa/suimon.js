// suimon.js — 水門: 月夜の庭の川上。水がたまったところを斬ると板が上がり、鉄砲水が川を下って、橋の上の虫をさらう（DOM 非依存）
// 勝手には開かないので、いつ流すかが勝負。波が橋に着くまでの間（ARRIVE）を読んで斬る
import { OY, T, ENEMIES } from './data.js';
import { riverLine, BR_X, BR_Y } from './works.js';
const hyp = Math.hypot;
// fill たまるまで / V 鉄砲水の速さ / reach 斬って届く余り / hurt 流れない大物が受ける傷（体力に対する割合）/ held その足止め / wide 橋の外まで届く広さ
export const SUI = { fill: 60 * 24, V: 3, reach: 13, row: 0.75, hurt: 0.3, bossHurt: 0.025, held: 80, wide: 8, open: 70, kag: 2 };
export function makeSuimon(st) {
  if (!st.river) return null; const P = riverLine(st.river), D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const y0 = OY + SUI.row * T; let j = 0; while (j < P.length - 1 && P[j][1] < y0) j++; return { x: P[j][0], y: P[j][1], P, D, d0: D[j], len: D[D.length - 1], w: 0, open: 0, d: -1, done: null, n: 0, swept: 0, best: 0, run: 0 };
}
export function flowPos(q, d) { const { P, D } = q; let i = 1; while (i < D.length - 1 && D[i] < d) i++; const k = Math.max(0, Math.min(1, (d - D[i - 1]) / (D[i] - D[i - 1] || 1))), [a, b] = P[i - 1], [x, y] = P[i]; return [a + (x - a) * k, b + (y - b) * k, Math.atan2(y - b, x - a)]; }
export const ready = q => !!q && q.w >= 1 && q.d < 0 && !q.open;
export function openGate(q, { fx, snd }) { q.w = 0; q.open = SUI.open; q.d = q.d0; q.done = new Set(); q.run = 0; q.n++; snd('suimon'); fx('suimon', { x: q.x, y: q.y }); }
const inWay = (b, e) => Math.abs(e.x - b.x) < BR_X + SUI.wide && Math.abs(e.y - b.y) < BR_Y + 3;
const light = e => !e.boss && !ENEMIES[e.id].bonusBug && e.r < 7;
// 毎コマ。sweep(e) = 川へ落とす、bump(e, 傷) = 流れない大物に傷
export function suimonStep(s, q, { fx, snd, sweep, bump }) {
  if (q.open > 0) q.open--; else if (q.w < 1 && q.d < 0) { q.w = Math.min(1, q.w + 1 / SUI.fill); if (q.w >= 1) { fx('suiFull', { x: q.x, y: q.y }); snd('drop'); } }
  if (q.d < 0) return; q.d += SUI.V; const [x, y] = flowPos(q, q.d);
  s.bridges.forEach((b, i) => { if (q.done.has(i) || hyp(b.x - x, b.y - y) > 9) return; q.done.add(i); let n = 0; for (const e of [...s.enemies]) if (!e.dead && !e.fly && !e.under && inWay(b, e)) { if (light(e)) { sweep(e); n++; } else { e.held = Math.max(e.held || 0, e.boss ? SUI.held / 2 : SUI.held); bump(e, e.maxHp * (e.boss ? SUI.bossHurt : SUI.hurt)); } } q.swept += n; q.run += n; fx('surge', { x: b.x, y: b.y, n }); snd('surge'); });
  if (q.d >= q.len) { q.best = Math.max(q.best, q.run); q.d = -1; }
}
// 橋 i に鉄砲水が着くまでのコマ数（ボットと試験が使う）
export function arrive(q, b) { let v = 1e9, d = 0; q.P.forEach(([x, y], i) => { const h = hyp(x - b.x, y - b.y); if (h < v) { v = h; d = q.D[i]; } }); return (d - (q.d >= 0 ? q.d : q.d0)) / SUI.V; }
