// kuguri.js — 鳥居をくぐって次の間へ。前の間の絵が下へ流れ、上から次の間が降りてきて、手前を大きな鳥居が通りすぎる
// 決まりは止めない（入ってすぐの 30 こまは、もとから傷を受けない）。前の間の絵は、門に近づいたときだけ写しておく
import { VW, VH, RY0 } from './core.js';
import { body, rr, poly, glow, stroke, flame, smooth, clamp01 } from '../../core/art.js';
export const LEN = 26;
function gate(g, x, y, z, f) { // 正面から見た大きな鳥居。y = 笠木の高さ
  g.save(); g.translate(x, y); g.scale(z, z);
  for (const q of [-1, 1]) { poly(g, [q * 66 - 8, 8, q * 66 + 8, 8, q * 72 + 9, 190, q * 72 - 9, 190]); const L = g.createLinearGradient(q * 69 - 10, 0, q * 69 + 10, 0); for (const [a, c] of [[0, '#7c1c18'], [0.24, '#c83c28'], [0.42, '#ee7a50'], [0.6, '#c43624'], [1, '#64141a']]) L.addColorStop(a, c); g.fillStyle = L; g.fill(); stroke(g, '#3a0c10', 1.4); for (const [y, w] of [[52, 9.4], [120, 9.8]]) { rr(g, q * (66.5 + y * 0.03) - w, y, w * 2, 5, 1); body(g, '#2e2026', y, y + 5, { lw: 0.8 }); } rr(g, q * 72 - 12, 168, 24, 24, 2); body(g, '#2a1c20', 168, 192, { lw: 1.2 }); }
  rr(g, -86, 34, 172, 10, 1.5); body(g, '#c23a26', 34, 44, { hi: 0.35, lw: 1.4 }); poly(g, [-104, -2, 104, -2, 98, 12, -98, 12]); body(g, '#cc4430', -2, 12, { hi: 0.4, lw: 1.4 }); g.beginPath(); g.moveTo(-114, -14); g.quadraticCurveTo(0, -4, 114, -14); g.lineTo(108, 0); g.quadraticCurveTo(0, 5, -108, 0); g.closePath(); body(g, '#2e2026', -14, 4, { hi: 0.3, lw: 1.4 });
  rr(g, -11, 12, 22, 24, 1.5); body(g, '#3a2620', 12, 36, { lw: 1.2 }); rr(g, -8, 15, 16, 18, 1); g.fillStyle = '#f0d8a0'; g.fill(); flame(g, 0, 30, 9, 13, f, ['#c83c28', '#ee7a40', '#ffd890']); g.beginPath(); g.moveTo(-76, 50); g.quadraticCurveTo(-38, 64, 0, 54); g.quadraticCurveTo(38, 64, 76, 50); stroke(g, '#8a6a38', 5); g.beginPath(); g.moveTo(-76, 49.4); g.quadraticCurveTo(-38, 63, 0, 53); g.quadraticCurveTo(38, 63, 76, 49.4); stroke(g, '#e8cc88', 3); for (const x of [-52, -26, 26, 52]) { poly(g, [x - 3, 60, x + 3, 60, x + 1, 67, x + 5, 67, x - 1, 78, x + 1, 70, x - 3, 70]); g.fillStyle = '#fffaf0'; g.fill(); stroke(g, '#a89a88', 0.6); } g.restore();
}
export function createKuguri() {
  let old = null, now = null, age = 99, t = LEN, dx = 240; const mk = c => { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; return q; };
  const copy = (to, c) => { const g = to.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'copy'; g.drawImage(c, 0, 0); };
  return {
    get on() { return t < LEN; }, tick() { age++; if (t < LEN) t++; }, stop() { t = LEN; age = 99; },
    begin() { if (old && age <= 4) t = 0; },
    // 毎こまの終わり（道具の字を描くまえ）に呼ぶ
    draw(g, s, SS, f) {
      const c = g.canvas; if (!c || !c.width) return; const r = s.room, p = s.p;
      if (t >= LEN) { if (r.open && r.rewardTaken && p.y < RY0 + 40 && !s.over) { if (!old || old.width !== c.width || old.height !== c.height) { old = mk(c); now = mk(c); } copy(old, c); age = 0; dx = p.x; } return; }
      const k = smooth(0, 1, (t + 1) / (LEN + 1)), Y = VH * k; copy(now, c); g.save(); g.setTransform(SS, 0, 0, SS, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.drawImage(old, 0, Y, VW, VH); g.drawImage(now, 0, Y - VH, VW, VH);
      const G = g.createLinearGradient(0, Y - 56, 0, Y + 56), a = 0.85 * Math.sin(k * 3.14) ** 0.6; G.addColorStop(0, 'rgba(10,6,14,0)'); G.addColorStop(0.5, `rgba(10,6,14,${a})`); G.addColorStop(1, 'rgba(10,6,14,0)'); g.fillStyle = G; g.fillRect(0, Y - 56, VW, 112);
      const X = dx + (240 - dx) * k, top = -210 + (VH + 230) * k; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, X, top + 90, 90, '#ffb060', 0.28 * clamp01(Math.sin(k * 3.14))); g.restore(); gate(g, X, top, 1.25, f); g.restore();
    },
  };
}
