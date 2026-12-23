// yoru.js — 終わらない夜の景色。波が進むほど夜が深まり、石灯籠と池の月が明るくなる。位に届くと、空へ灯籠が上がり、社の軒に提灯がひとつ灯る
import { T, OX, OY, CW, CH } from './data.js';
import { RANKS } from './endless.js';
import { glow, oval, rr, poly, body, stroke, h2 } from '../../core/art.js';
const S = Math.sin, C = Math.cos, TAU = 6.2832, cl = v => Math.max(0, Math.min(1, v));
export const doneOf = s => (s.calm || s.over === 'win' ? s.wave : Math.max(0, s.wave - 1)); // しのぎきった波
export const rankNo = s => RANKS.filter(q => doneOf(s) >= q[0]).length;
export const nextRank = s => RANKS.find(q => doneOf(s) < q[0]) || null;
export const deep = (base, w) => Math.min(0.46, Math.max(base, 0.24) + 0.011 * w); // 闇の濃さ
export const decoXY = (st, k) => st.deco.filter(q => q[2] === k).map(([c, r]) => [OX + c * T, OY + r * T]);
// 火の入った紙の灯籠
function andon(g, x, y, z, a, f, k) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(S(f * 0.03 + k) * 0.1); g.scale(z, z); poly(g, [-4.4, -6, 4.4, -6, 5.4, 5, -5.4, 5]); const q = g.createLinearGradient(0, -6, 0, 5); q.addColorStop(0, '#ff9a48'); q.addColorStop(0.6, '#ffd078'); q.addColorStop(1, '#fff4c4'); g.fillStyle = q; g.fill(); stroke(g, '#7a3416', 0.7); g.beginPath(); g.moveTo(-1.6, -6); g.lineTo(-1.9, 5); g.moveTo(1.6, -6); g.lineTo(1.9, 5); stroke(g, 'rgba(150,70,24,0.55)', 0.45); rr(g, -5.8, 4.6, 11.6, 1.4, 0.5); g.fillStyle = '#5a2a16'; g.fill(); g.restore(); }
export function createYoru() {
  let of = null, dk = null, rank = 0, rf = -999; const up = [];
  return {
    get at() { return rf; },
    dark(s, base) { if (of !== s) { of = s; dk = null; rank = rankNo(s); rf = -999; up.length = 0; } const to = deep(base, s.wave); dk = dk == null ? to : dk + (to - dk) * 0.012; return dk; },
    // 位に届いたら n を返す（届いたコマだけ）
    tick(s, f) { const n = rankNo(s); if (n <= rank) return 0; rank = n; rf = f; for (let i = 0; i < 8 + n * 2; i++) up.push({ x: h2(i, n, 1) * CW, y: CH + 12 + h2(i, n, 2) * 130, z: 0.55 + h2(i, n, 3) * 0.6, v: 0.55 + h2(i, n, 4) * 0.5, k: h2(i, n, 5) * 6 }); return n; },
    // 闇に開ける穴（光のあたる所）
    lights(s, L, f) { for (const [x, y] of decoXY(s.st, 'toro')) L(x + 8, y - 2, 46 + S(f * 0.11 + x) * 1.5, 0.85); for (const [x, y] of decoXY(s.st, 'pond')) L(x + 16, y + 16, 34, 0.6); },
    // 月あかりの青（昼の庭の緑を夜の色へ）
    moon(g, base, x, y) { if (base > 0.3) return; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(126,150,226)'; g.fillRect(x - 2, y - 2, CW + 4, CH + 4); g.restore(); },
    // 闇の上: 灯籠の火・池の月・月の光
    glows(g, s, X, Y, f, ray) {
      g.save(); g.globalCompositeOperation = 'lighter'; for (const [x, y] of decoXY(s.st, 'toro')) { const a = 0.36 + 0.05 * S(f * 0.17 + x); glow(g, X(x + 8), Y(y - 3), 34, '#ffa040', a); glow(g, X(x + 8), Y(y - 3.4), 8, '#ffe6a0', 0.8); }
      for (let i = 0; i < 3; i++) { g.save(); g.translate(60 + i * 130 + X(0) * 0.12, -34); g.rotate(1.02 + i * 0.07 + S(f * 0.002 + i * 2) * 0.03); g.globalAlpha = 0.055 + 0.025 * S(f * 0.007 + i * 1.9); g.drawImage(ray, 0, -34, 350, 68); g.restore(); } g.restore();
      for (const [x0, y0] of decoXY(s.st, 'pond')) { const x = X(x0 + 17), y = Y(y0 + 15); if (x < -30 || y < -30 || x > CW + 30 || y > CH + 30) continue; g.save(); glow(g, x, y, 17, '#d8e4ff', 0.5); g.beginPath(); for (let q = 0; q <= 40; q++) { const a = q / 40 * TAU, b = S(a), d = S(f * 0.045 + b * 5) * (0.18 + 0.75 * cl(b)); g[q ? 'lineTo' : 'moveTo'](x + C(a) * 5.8 + d, y + b * 4.5); } g.closePath(); const m = g.createRadialGradient(x - 1.6, y - 1.4, 0.5, x, y, 6.2); m.addColorStop(0, '#fffdf0'); m.addColorStop(0.75, '#ffeeb4'); m.addColorStop(1, '#f0d48c'); g.fillStyle = m; g.fill(); for (let i = 0; i < 3; i++) { const yy = y + 5.6 + i * 1.5, w = 4.2 - i * 1.1, d = S(f * 0.06 + i * 1.4) * 0.9; g.beginPath(); g.moveTo(x - w + d, yy); g.quadraticCurveTo(x + d, yy + 0.5, x + w + d, yy); stroke(g, `rgba(255,240,186,${0.7 - i * 0.18})`, 0.7); } g.restore(); }
    },
    // いちばん手前: 空へ上がる灯籠
    sky(g, f) { for (let i = up.length - 1; i >= 0; i--) { const q = up[i]; q.y -= q.v; q.x += S(f * 0.02 + q.k) * 0.22; if (q.y < -20) { up.splice(i, 1); continue; } const a = cl((q.y + 16) / 60) * 0.92; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, q.x, q.y, 22 * q.z, '#ff9a40', 0.5 * a); g.restore(); andon(g, q.x, q.y, q.z, a, f, q.k); } },
    // 位の名の札（こよみの上）
    plate(g, x, y, f, lab) { const t = f - rf; if (t < 0 || t > 170 || !rank) return; const k = 1 - (1 - cl(t / 14)) ** 3, nm = RANKS[rank - 1][1], w = nm.length * 11 + 18; g.save(); g.globalAlpha *= cl((170 - t) / 24); g.translate(Math.max(w / 2 + 40, Math.min(CW - w / 2 - 84, x)), Math.max(58, y - 34 - 6 * k)); g.scale(k, k); rr(g, -w / 2, -9.5, w, 17, 2.4); body(g, '#fff1cc', -9.5, 7.5, { hi: 0.4, lo: 0.2, lw: 1 }); rr(g, -w / 2 + 1.8, -7.6, w - 3.6, 13.2, 1.4); stroke(g, '#4a5cae', 0.7); lab(nm, 0, 3); g.restore(); },
    // 社の軒の提灯（社の灯の座標で描く）
    eaves(g, f) { g.beginPath(); g.moveTo(-17, -20); g.quadraticCurveTo(0, -25, 17, -20); stroke(g, '#5a3a1c', 1); for (let i = 0; i < 5; i++) { const x = -13.6 + i * 6.8, y = -20.6 - (1 - ((i - 2) / 2.4) ** 2) * 2.2, on = i < rank, sw = S(f * 0.04 + i) * 0.4; if (on) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x + sw, y + 4.4, 9, '#ff9a38', 0.6); g.restore(); } oval(g, x + sw, y + 4.4, 2.5, 3.1); body(g, on ? '#ffb850' : '#5c5668', y + 1, y + 7.6, { hi: on ? 0.7 : 0.25, lo: 0.3, lw: 0.6 }); g.beginPath(); for (const d of [-1, 0.6]) { g.moveTo(x + sw - 2.2, y + 4.4 + d); g.lineTo(x + sw + 2.2, y + 4.4 + d); } stroke(g, on ? 'rgba(170,60,16,0.6)' : 'rgba(20,16,30,0.5)', 0.4); } },
  };
}
void C; void TAU;
