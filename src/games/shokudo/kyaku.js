// kyaku.js — 特別なお客の登場と、待っているあいだの持ちもの（決まりには関わらない）
//  常連: 赤い敷物がのびて、野点傘がひらく ／ 食通: 箸の紋の扇がぱちりとひらく ／ 子ども: 風車がまわる（待たせるほど速い）／ お供えの客: 上から金の光がさす
import { glow, poly, rr, oval, body, stroke, h2, css, clamp01 } from '../../core/art.js';
import { VH } from './data.js';
const S = Math.sin, C = Math.cos, TAU = 6.2832, back = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; // 行きすぎて戻る
export const isGuest = q => (q.o.vip ? 'vip' : ['tsuu', 'kid', 'offer'].includes(q.o.kind) ? q.o.kind : '');
// 並ぶ人ぜんぶの下に敷くもの
export function guestFloor(g, q) {
  if (isGuest(q) !== 'vip') return; const out = q.state === 'wait' ? 1 : clamp01(1 - q.t / 24), late = clamp01(1 - ((q.arr || 0) - 70) / 40) * out; if (late <= 0) return;
  const y0 = Math.max(q.ty + 12, q.y - 34), y1 = VH + 6; g.save(); g.globalAlpha = late; rr(g, q.x - 9, y0, 18, y1 - y0, 1.5); g.fillStyle = '#b02a24'; g.fill(); g.fillStyle = '#e8b84a'; g.fillRect(q.x - 7.4, y0 + 1, 1, y1 - y0); g.fillRect(q.x + 6.4, y0 + 1, 1, y1 - y0); for (let y = VH - 8; y > y0 + 6; y -= 13) { poly(g, [q.x, y - 2.6, q.x + 2.6, y, q.x, y + 2.6, q.x - 2.6, y]); g.fillStyle = 'rgba(255,214,120,0.6)'; g.fill(); }
  if (!(q.arr > 0)) { oval(g, q.x, y0 + 1, 10, 3.4); body(g, '#c8362e', y0 - 3, y0 + 5, { lw: 0.7 }); oval(g, q.x + 9, y0 + 1, 1.5, 2.6); g.fillStyle = '#e8b84a'; g.fill(); } g.restore(); // 巻いた先が、客の少し前をころがる
}
export function guestBack(g, q, f) {
  const k = isGuest(q); if (!k || q.state === 'angry') return; const a = clamp01((q.arr || 0) / 16), out = q.state === 'wait' ? 1 : clamp01(1 - q.t / 30); if (out <= 0) return; g.save(); g.globalAlpha *= out;
  if (k === 'vip' && a > 0) { // 野点傘
    const z = Math.max(0.05, back(a)), x = q.x + 5, y = q.y - 20 + S(f * 0.04) * 0.4, w = 15 * z; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 4, q.y + 9); stroke(g, '#5a2c1a', 1.6); g.beginPath(); g.moveTo(x - w, y + 2.4); g.quadraticCurveTo(x - w * 0.5, y - 7.4, x, y - 8.4); g.quadraticCurveTo(x + w * 0.5, y - 7.4, x + w, y + 2.4); for (let i = 5; i > -1; i--) { const X = x - w + w * 2 * i / 6; g.quadraticCurveTo(X + w / 6, y + 3.8, X, y + 2.4 - (i % 6 ? 0.8 : 0)); } g.closePath(); body(g, '#d8362e', y - 8, y + 3, { hi: 0.35, lo: 0.3, lw: 0.8 });
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x, y - 8.2); g.quadraticCurveTo(x + (i - 3) * w * 0.2, y - 5, x + (i - 3) * w / 3, y + 1.8); stroke(g, 'rgba(255,226,180,0.55)', 0.45); } g.beginPath(); g.moveTo(x - w * 0.72, y - 2.2); g.quadraticCurveTo(x, y - 5.4, x + w * 0.72, y - 2.2); stroke(g, '#fff0d0', 1.1); oval(g, x, y - 9, 1.5); g.fillStyle = '#ffce5a'; g.fill();
  }
  if (k === 'offer') { // 上からさす光
    const u = clamp01((q.t || 0) / 24), z = 0.8 + 0.2 * S(f * 0.08); g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createLinearGradient(0, q.y - 70, 0, q.y + 10); G.addColorStop(0, 'rgba(255,210,90,0)'); G.addColorStop(1, `rgba(255,226,130,${0.42 * u * z})`); g.fillStyle = G; poly(g, [q.x - 5, q.y - 70, q.x + 5, q.y - 70, q.x + 15, q.y + 10, q.x - 15, q.y + 10]); g.fill(); for (let i = 0; i < 7; i++) { const v = (f * 0.012 + h2(i, 51)) % 1; glow(g, q.x + (h2(i, 52) - 0.5) * 24, q.y - 60 + v * 66, 2.6, '#ffe89a', S(v * 3.14) * u); } g.restore();
  }
  g.restore();
}
export function guestFront(g, q, f, r) { // r = 残りの待ち 0〜1
  const k = isGuest(q); if (!k || q.state === 'angry') return; const a = clamp01((q.arr || 0) / 14), out = q.state === 'wait' ? 1 : clamp01(1 - q.t / 30); if (out <= 0) return; g.save(); g.globalAlpha *= out;
  if (k === 'kid') { q.spin = (q.spin || 0) + 0.08 + (1 - r) * 0.3 + (q.arr > 0 ? 0 : 0.22); const x = q.x + 9.5, y = q.y - 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1.6, y + 11); stroke(g, '#8a5a30', 1); g.translate(x, y); g.rotate(q.spin); for (let i = 0; i < 4; i++) { g.rotate(1.5708); poly(g, [0, 0, 1, -5.6, 5, -4.4]); body(g, i & 1 ? '#ffd45a' : '#ff6a8a', -6, 0, { lw: 0.5 }); } oval(g, 0, 0, 1); g.fillStyle = '#fff'; g.fill(); }
  if (k === 'tsuu' && a > 0) { // 扇: 骨が順にひらく
    const w = 2.3 * Math.max(0.04, back(a)), x = q.x + 9, y = q.y + 1; g.translate(x, y); g.rotate(0.35 + S(f * 0.07) * 0.09); const R = 11.5; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, -1.5708 - w / 2, -1.5708 + w / 2); g.closePath(); body(g, '#6a48a0', -R, 0, { hi: 0.4, lo: 0.25, lw: 0.7 }); g.beginPath(); g.arc(0, 0, R - 1.4, -1.5708 - w / 2, -1.5708 + w / 2); stroke(g, '#ffd878', 0.8); for (let i = 0; i < 6; i++) { const b = -1.5708 - w / 2 + w * i / 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(C(b) * 5, S(b) * 5); stroke(g, '#f0dcb0', 0.6); } if (a > 0.7) for (const d of [-1, 1]) { g.beginPath(); g.moveTo(-3 * d, -9.4); g.lineTo(3 * d, -4.8); stroke(g, '#fff0c8', 0.9); }
    if ((q.arr || 0) < 26 && a >= 1) { const v = (q.arr - 14) / 12; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const b = -2.5 + i * 0.47, r0 = 13 + v * 7; g.beginPath(); g.moveTo(C(b) * r0, S(b) * r0); g.lineTo(C(b) * (r0 + 4 * (1 - v)), S(b) * (r0 + 4 * (1 - v))); g.strokeStyle = css('#e8d0ff', 1 - v); g.lineWidth = 1; g.stroke(); } } }
  g.restore(); void TAU;
}
