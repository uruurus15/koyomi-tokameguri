// daruma.js — 下の棚の達磨（川床では左の庭先）。開店のときは片目だけ。三膳の評判が目あてに届くと、跳ねて大きくなり、筆が来て両目がそろう。
// 上膳で座布団と金の帯、極膳で金の達磨になる。その日のあいだ残る（決まりには関わらない）
import { T, OX, OY } from './data.js';
import { body, blob, oval, rr, poly, stroke, glow, shadow, ball, clamp01 } from '../../core/art.js';
const S = Math.sin, BIG = 1.75, UP = 14, DAB = 34, WAKE = 42, DOWN = 104; export const LAST = 122; // UP 大きくなり終わる・DAB 筆がつく・WAKE 目が光る・DOWN もどり始める
export const seat = s => (s.ura ? [23, 246] : [OX + 3 * T + T / 2, OY + 8 * T + 14]); // 底のまん中。知らせの字（画面のまん中の下）にかからない、左の棚
const f = (g, c, x, y, a, b = a) => { oval(g, x, y, a, b); g.fillStyle = c; g.fill(); };
// x,y = 底のまん中。g2 = 格（-1 片目・0 両目・1 上膳・2 極膳）、ink = 二つめの目の濃さ
export function drawDaruma(g, x, y, z, rot, g2, ink, t) {
  g.save(); g.translate(x, y); g.scale(z, z); const gold = g2 >= 2, red = gold ? '#f0b830' : '#d83828', trim = gold ? '#fff4b8' : '#ffd048';
  if (g2 >= 1) { rr(g, -10.6, -2.6, 21.2, 4.4, 2); body(g, gold ? '#c8283c' : '#5c3c9c', -2.6, 1.8, { hi: 0.4, lw: 0.6 }); for (const q of [-1, 1]) { ball(g, q * 10.4, -0.4, 1.1, trim, { lw: 0.4 }); } g.translate(0, -2); }
  g.rotate(rot); blob(g, [-6, 0, -8, -7, -6, -15, 0, -18, 6, -15, 8, -7, 6, 0]); body(g, red, -18, 0, { hi: 0.5, lw: 0.8 }); oval(g, 0, -11.6, 5, 4.2); body(g, '#ffe8cc', -16, -7, { lw: 0.5 });
  for (const q of [-1, 1]) { oval(g, q * 2, -12, 1.5, 1.6); g.fillStyle = '#fff'; g.fill(); stroke(g, '#2c1410', 0.4); const a = q > 0 ? 1 : ink; if (a > 0) f(g, '#2c1410', q * 1.8, -11.9, 0.8 * a); if (a >= 1) f(g, '#fff', q * 1.8 - 0.25, -12.2, 0.24); g.beginPath(); g.moveTo(q * 0.8, -14.2); g.lineTo(q * 3.6, -14.8); stroke(g, '#2c1410', 0.9); }
  g.beginPath(); if (ink >= 1) { g.moveTo(-1.6, -9.6); g.quadraticCurveTo(0, -8.2, 1.6, -9.6); } else { g.moveTo(-1.4, -9); g.lineTo(1.4, -9); } stroke(g, '#2c1410', 0.6);
  for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 2, -5); g.quadraticCurveTo(q * 5, -5, q * 6, -8); stroke(g, trim, 0.8); } g.font = 'bold 4.6px "Yu Mincho",serif'; g.textAlign = 'center'; g.fillStyle = gold ? '#a01c18' : '#ffe070'; g.fillText('福', 0, -1.6);
  if (g2 >= 1) { g.beginPath(); g.moveTo(-6.6, -15.2); g.quadraticCurveTo(0, -17.6, 6.6, -15.2); stroke(g, '#5a3408', 2); g.beginPath(); g.moveTo(-6.6, -15.2); g.quadraticCurveTo(0, -17.6, 6.6, -15.2); stroke(g, gold ? '#fff8dc' : '#ffd048', 1.3); }
  if (gold && t !== undefined) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const k = Math.max(0, S(t * 0.05 + i * 2.1)); glow(g, [-5, 4.6, 1][i], [-13, -6, -17][i], 4, '#fff6c0', k * 0.8); } }
  g.restore();
}
function brush(g, x, y, a, al) { g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(a); poly(g, [0, 0, 1.5, -4, 1.7, -8, -1.7, -8, -1.5, -4]); g.fillStyle = '#231818'; g.fill(); rr(g, -1.9, -11, 3.8, 3.4, 0.4); body(g, '#f0e8d8', -11, -7.6, { lw: 0.5 }); rr(g, -1.4, -31, 2.8, 20.4, 1); body(g, '#b8823c', -31, -10.6, { hi: 0.5, lw: 0.6 }); rr(g, -1.6, -33, 3.2, 2.6, 0.8); body(g, '#c83828', -33, -30.4, { lw: 0.5 }); g.restore(); }
export function createDaruma() {
  let lv = -1, t = 0, was = -1;
  return {
    get lv() { return lv; }, get t() { return t; }, set(n) { lv = was = n; t = 0; }, rise(n) { if (n <= lv) return; was = lv; lv = n; t = 1; },
    // one = 夜の店など、格のない日: はじめから両目
    draw(g, s, one) {
      const [x, y] = seat(s), F = s.f; if (!t) { shadow(g, x, y, 9, 3, 0.45); drawDaruma(g, x, y - 1, 1, 0, one ? 0 : lv, one || lv >= 0 ? 1 : 0, F); return; }
      const up = clamp01(t / UP), dn = clamp01((t - DOWN) / (LAST - DOWN)), k = up * (1 - dn), z = 1 + (BIG - 1) * (1 - (1 - k) ** 2), hop = 7 * S(up * 3.1416) + 5 * S(dn * 3.1416), first = was < 0, wake = first ? WAKE : UP + 6, on = t >= wake, sway = on && !dn ? S((t - wake) * 0.2) * 0.26 * Math.exp(-(t - wake) * 0.028) : t < UP ? S(up * 6.283) * 0.12 : 0, Y = y - 1 + 4 * k;
      shadow(g, x, y + 4 * k, 9 * z, 3 * z, 0.45); const a = on ? Math.min(1, (t - wake) / 8) * (1 - dn) : 0;
      if (a > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, Y - 9 * z); g.rotate(t * 0.012); for (let i = 0; i < 12; i++) { g.rotate(0.5236); const L = (i & 1 ? 30 : 40) + 3 * S(t * 0.1 + i); poly(g, [-1, -13, 1, -13, 3.6, -L, -3.6, -L]); const q = g.createLinearGradient(0, -12, 0, -L); q.addColorStop(0, `rgba(255,214,110,${0.5 * a})`); q.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = q; g.fill(); } glow(g, 0, 0, 34, '#ffc050', 0.5 * a); g.restore(); }
      drawDaruma(g, x, Y - hop, z, sway, on ? lv : was, first ? clamp01((t - DAB) / 5) : 1, F);
      if (first && t > 16 && t < 56) { const q = clamp01((t - 16) / (DAB - 18)), o = clamp01((t - WAKE) / 12), e = 1 - (1 - q) ** 2, tap = t >= DAB - 2 && t < WAKE ? Math.abs(S((t - DAB + 2) * 0.39)) * 1.2 : 0; brush(g, x - 1.8 * z - 34 * (1 - e) - 20 * o, Y - hop - 11.9 * z - 20 * (1 - e) - 14 * o + tap, -0.5 + 0.3 * (1 - e), Math.min(1, q * 3) * (1 - o)); } // 筆は左から
      if (on && t < wake + 26) { const u = (t - wake) / 26; g.save(); g.globalCompositeOperation = 'lighter'; for (const [r, w] of [[1, 1.6], [0.7, 0.8]]) { g.beginPath(); g.ellipse(x, Y - 9 * z, 46 * u * r + 8, 36 * u * r + 7, 0, 0, 6.283); g.strokeStyle = `rgba(255,226,140,${0.8 * (1 - u)})`; g.lineWidth = w; g.stroke(); } g.restore(); }
      if (++t > LAST) { t = 0; was = lv; }
    },
  };
}
