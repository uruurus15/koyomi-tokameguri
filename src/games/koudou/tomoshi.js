// tomoshi.js — 灯籠をともしたとき: 火が頭の上へ跳ねて傘のようにひらき、道の足もとが灯籠から左右へ順に金色に光って、小さな紙の灯りが浮かぶ
// 決まりには関わらない。床に炎は置かない（敵の火や炉の火と見分けがつかなくなる）
import { T, cx, isSolid, tileAt, TL } from './core.js';
import { glow, rr, stroke, flame, h2, clamp01 } from '../../core/art.js';
const REACH = 19, STEP = 2.2, LIFE = 74, LEAP = 18, OPEN = 46; export const LAST = Math.ceil(REACH * STEP) + LIFE; // STEP 一升すすむこま
const top = (s, c, r) => (isSolid(s, c, r) || tileAt(s, c, r) === TL.ONEWAY) && !isSolid(s, c, r - 1);
// 灯籠の足もとから左右へ、床の高さをたどる。段差は上へ3升・下へ5升まで。穴とトゲの上はとばす
export function floorPath(s, x, y) {
  const c0 = Math.floor(x / T), r0 = Math.round(y / T), L = [];
  for (const d of [-1, 1]) { let r = r0; for (let i = d < 0 ? 0 : 1; i <= REACH; i++) { const c = c0 + d * i; if (c < 0 || c >= s.w) break; let q = null; for (const k of [0, -1, 1, -2, 2, -3, 3, 4, 5]) if (r + k > 0 && r + k < s.h && top(s, c, r + k)) { q = r + k; break; } if (q === null) { if (isSolid(s, c, r - 1)) break; continue; } r = q; const u = tileAt(s, c, q - 1); if (u !== TL.SPIKE && u !== TL.LIQUID) L.push({ x: c * T, y: q * T, d: i, k: h2(c, 61) }); } }
  return L;
}
const paper = (g, x, y, z, a, sw) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(sw); g.scale(z, z); rr(g, -2, -2.6, 4, 5.2, 1.4); g.fillStyle = '#ffd98a'; g.fill(); rr(g, -1, -1.8, 2, 3.6, 0.9); g.fillStyle = '#fff8dc'; g.fill(); g.beginPath(); g.moveTo(-1.6, -2.8); g.lineTo(1.6, -2.8); g.moveTo(-1.6, 2.8); g.lineTo(1.6, 2.8); stroke(g, '#9a4a20', 0.8); g.restore(); };
export function createTomoshi() {
  let Q = [];
  return {
    get n() { return Q.length; },
    start(s, x, y) { Q.push({ x, y, t: 0, L: floorPath(s, x, y + 18) }); if (Q.length > 3) Q.shift(); },
    tick() { for (const q of Q) q.t++; Q = Q.filter(q => q.t <= LAST); },
    // 暗い段で、光が通った所の闇をひらく
    lights(L) { for (const q of Q) for (const e of q.L) { if (e.d % 3) continue; const u = (q.t - e.d * STEP) / LIFE; if (u > 0 && u < 1) L(e.x + 8, e.y - 8, 44, 0.8 * Math.sin(Math.sqrt(u) * 3.14)); } },
    draw(g, f) {
      for (const q of Q) {
        const t = q.t; g.save(); g.globalCompositeOperation = 'lighter';
        const k = clamp01(1 - t / 40), r = 16 + 190 * (1 - (1 - clamp01(t / 34)) ** 2); if (k > 0) { glow(g, q.x, q.y, r, '#ffb050', 0.42 * k); glow(g, q.x, q.y, 34, '#ffe6a8', 0.7 * k); }
        for (const e of q.L) { const u = (t - e.d * STEP) / LIFE; if (u <= 0 || u >= 1) continue; const a = Math.sin(Math.sqrt(u) * 3.14), G = g.createLinearGradient(0, e.y - 13, 0, e.y + 2); G.addColorStop(0, 'rgba(255,190,90,0)'); G.addColorStop(0.8, `rgba(255,196,100,${0.32 * a})`); G.addColorStop(1, `rgba(255,236,170,${0.75 * a})`); g.fillStyle = G; g.fillRect(e.x, e.y - 13, T, 15); if (e.k < 0.5) glow(g, e.x + 8, e.y - 6 - u * 26, 10, '#ffc060', 0.55 * a); }
        // 火が跳ねて、傘のようにひらく
        const X = q.x, up = q.y - 64; if (t < LEAP) { const v = t / LEAP, y = q.y - 14 + (up - q.y + 14) * (1 - (1 - v) ** 2); for (let i = 1; i < 6; i++) glow(g, X, y + i * 5 * (1 - v * 0.6), 9 - i, '#ff9a3a', 0.5 - i * 0.08); glow(g, X, y, 18, '#ffc060', 0.7); g.globalCompositeOperation = 'source-over'; flame(g, X, y + 6, 9, 15, f); }
        else if (t < LEAP + OPEN) { const v = (t - LEAP) / OPEN, a = 1 - v * v; for (let i = 0; i < 9; i++) { const n = (i - 4) / 4, m = 1 - (1 - v) ** 2.4; for (let j = 0; j < 5; j++) { const w = Math.max(0, m - j * 0.045), x = X + n * 58 * w, y = up - (1 - n * n * 0.7) * 26 * Math.sin(Math.min(1, w * 1.2) * 1.571) + w * w * (18 + 30 * n * n); glow(g, x, y, 6 - j * 0.8, j ? '#ff9a3a' : '#ffe6a0', a * (0.8 - j * 0.15)); } } glow(g, X, up, 40 * (0.5 + v), '#ffd080', 0.5 * (1 - v) ** 2); }
        g.restore();
        for (const e of q.L) { if (e.k >= 0.5) continue; const u = (t - e.d * STEP) / LIFE; if (u <= 0 || u >= 1) continue; paper(g, e.x + 8 + Math.sin(u * 5 + e.k * 20) * 2.4, e.y - 6 - u * 26, 0.6 + 0.5 * Math.min(1, u * 5), clamp01((1 - u) * 2.4), Math.sin(u * 7 + e.k * 9) * 0.18); }
      }
    },
  };
}
// ともった灯籠のまわりを、小さな灯りの虫が三つめぐる。front = 手前がわ
export function drawKomushi(g, b, f, front) { const x = cx(b), y = b.y + 4; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = f * (0.021 + i * 0.004) + i * 2.1 + b.x, z = Math.sin(a); if (z > 0 !== front) continue; const X = x + Math.cos(a) * (14 + i * 3), Y = y + z * 4 - 2 + Math.sin(f * 0.05 + i * 2) * 5; glow(g, X, Y, 5, '#ffc860', 0.7); glow(g, X, Y, 1.8, '#fffbe0', 1); } g.restore(); }
