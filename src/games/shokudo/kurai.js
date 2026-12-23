// kurai.js — 大繁盛の日の位。敷物の五つの紋が、位に届くたびにひとつずつ金に灯る。前の記録を越えると、敷物の縁を光が走りつづける
import { T, OX, OY } from './data.js';
import { RANKS } from './bustle.js';
import { css, mix, glow, oval, rr, poly, body, stroke } from '../../core/art.js';
const S = Math.sin, C = Math.cos, TAU = 6.2832, RX = OX + T * 2, RY = OY + T * 4 + 11, RW = T * 11, RH = 34, cl = v => Math.max(0, Math.min(1, v));
export const rankNo = n => RANKS.filter(q => n >= q[0]).length;
export const nextRank = n => RANKS.find(q => n < q[0]) || null;
export const crestAt = i => [RX + (i + 0.5) * RW / 5, RY + RH / 2];
const tomoe = (g, r, c) => { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3 - 0.5); oval(g, r * 0.42, 0, r * 0.3); g.fillStyle = c; g.fill(); g.beginPath(); g.moveTo(r * 0.7, -r * 0.08); g.quadraticCurveTo(r * 0.76, r * 0.62, -r * 0.05, r * 0.78); g.quadraticCurveTo(r * 0.46, r * 0.5, r * 0.3, r * 0.24); g.closePath(); g.fill(); g.restore(); } };
export function createKurai(label) {
  let of = null, at = [], over = -1;
  return {
    floor(g, s, add) { // 床の上、台とこよみの下
      if (!s.st.bustle) return; if (of !== s) { of = s; at = []; over = -1; } const f = s.f, n = rankNo(s.served); while (at.length < n) at.push(f); if (over < 0 && s.best > 0 && s.served > s.best) over = f;
      // 次の紋: 近づくほど、縁に金の弧がのびる
      const nx = nextRank(s.served); if (nx) { const [x, y] = crestAt(n), a0 = n ? RANKS[n - 1][0] : 0, k = (s.served - a0) / (nx[0] - a0); if (k > 0) { g.beginPath(); g.arc(x, y, 12.9, -Math.PI / 2, -Math.PI / 2 + TAU * k); stroke(g, '#7a3a10', 2.6); g.beginPath(); g.arc(x, y, 12.9, -Math.PI / 2, -Math.PI / 2 + TAU * k); stroke(g, '#ffd668', 1.5); } }
      at.forEach((t0, i) => { const t = f - t0, [x, y] = crestAt(i), k = cl(t / 16), turn = (1 - cl(t / 46)) ** 2 * 9 + f * 0.004, z = 1 + S(cl(t / 22) * Math.PI) * 0.28;
        add(() => glow(g, x, y, 22 + 14 * (1 - cl(t / 60)), '#ffc850', 0.3 + 0.07 * S(f * 0.05 + i) + 0.55 * (1 - cl(t / 60)))); g.save(); g.translate(x, y); g.scale(z, z); for (let j = 0; j < 16; j++) { const a = j * TAU / 16 + f * 0.003; poly(g, [C(a - 0.12) * 11, S(a - 0.12) * 11, C(a) * (14 + j % 2 * 1.4) * k, S(a) * (14 + j % 2 * 1.4) * k, C(a + 0.12) * 11, S(a + 0.12) * 11]); g.fillStyle = '#f0b840'; g.fill(); }
        oval(g, 0, 0, 11.6); body(g, css(mix('#fff4e0', '#ffcf58', k)), -11.6, 11.6, { hi: 0.55, lo: 0.32, lw: 0.9 }); g.save(); g.rotate(turn); tomoe(g, 11, '#a02c1c'); g.restore(); oval(g, 0, 0, 10.6); stroke(g, 'rgba(160,80,16,0.8)', 0.6); g.save(); oval(g, 0, 0, 11); g.clip(); const q = (f + i * 47) % 230; if (q < 40) { g.rotate(0.5); g.fillStyle = 'rgba(255,255,240,0.6)'; g.fillRect(-16 + q * 0.8, -14, 3.4, 28); } g.restore(); g.restore();
        if (t < 40) { const r = 12 + t * 0.9; g.beginPath(); g.arc(x, y, r, 0, TAU); stroke(g, `rgba(255,226,130,${1 - t / 40})`, 2.4 * (1 - t / 40) + 0.3); } });
      if (over >= 0) for (let i = 0; i < 22; i++) { const L = 2 * (RW + RH), d = (i * L / 22 + (f - over) * 0.7) % L, [x, y] = d < RW ? [RX + d, RY] : d < RW + RH ? [RX + RW, RY + d - RW] : d < 2 * RW + RH ? [RX + RW - (d - RW - RH), RY + RH] : [RX, RY + RH - (d - 2 * RW - RH)]; add(() => glow(g, x, y, i % 2 ? 4 : 6, i % 2 ? '#fff0b0' : '#ffc040', 0.75)); }
    },
    front(g, s) { // 灯ったときだけ、位の名の札が立つ
      if (!s.st.bustle || of !== s) return; at.forEach((t0, i) => { const t = s.f - t0; if (t > 150) return; const [x, y] = crestAt(i), up = 1 - (1 - cl(t / 14)) ** 3, w = RANKS[i][1].length * 11 + 16; g.save(); g.globalAlpha *= cl((150 - t) / 22); g.translate(x, y - 14 * up - 6); g.scale(1, up); rr(g, -w / 2, -9, w, 16, 2.4); body(g, '#fff1cc', -9, 7, { hi: 0.4, lo: 0.2, lw: 1 }); rr(g, -w / 2 + 1.8, -7.2, w - 3.6, 12.4, 1.4); stroke(g, '#c8402c', 0.7); label(RANKS[i][1], 0, 3, 10, '#8c2016', undefined, 'rgba(255,248,226,0.95)'); g.restore(); });
    },
  };
}
