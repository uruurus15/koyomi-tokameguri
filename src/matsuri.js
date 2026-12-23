// matsuri.js — 灯がともるたびに育つ縁日: 屋台・提灯のかざり・朝をとり戻したあとの花火
import { h2, css, mix, glow, shadow, blob, poly, rr, oval, body, ball, eye, stroke } from './core/art.js';
import { paperLantern } from './games/kairou/scene.js';
import { guestSprite } from './guests.js';
import { label, SANS } from './hud.js';
const sin = Math.sin, TAU = Math.PI * 2, GY = 218;
// at 屋台の場所 / toy もらえるもの / guest 店の者
export const STALLS = {
  shokudo: { at: 316, name: 'りんごあめ', toy: 'ringo', col: '#e8442c', n: 7, say: ['火の番の灯がともったお祝いだよ。ひとつどうぞ。', 'よく似合うよ。かじらないで持って歩くのが通なのさ。'] },
  niwa: { at: 572, name: '風車', toy: 'kaza', col: '#3f9a5a', n: 12, say: ['庭の風で、よく回るんだ。持っておいき。', '走ると、もっとよく回るよ。'] },
  kairou: { at: 836, name: 'お面', toy: 'men', col: '#8a4ac8', n: 21, say: ['狐の子に、狐のお面。これはゆかいだ。', '妖もびっくりして道をあけるかもね。'] },
  horiba: { at: 1092, name: '飴細工', toy: 'ame', col: '#e89a2a', n: 33, say: ['鐘の形の飴だよ。鳴らしても音はしないけどね。', 'もぐらの親方も、毎年これを買うんだ。'] },
  koudou: { at: 1548, name: '金魚すくい', toy: 'kingyo', col: '#2a9ac0', n: 44, say: ['上手だねえ！ はい、いちばん元気な子。', '坑道の青い灯みたいに、水が光るだろう？'] },
};
export const TOYS = Object.fromEntries(Object.entries(STALLS).map(([k, q]) => [q.toy, { place: k, name: q.name }]));
export const stallNear = (sv, x) => Object.keys(STALLS).find(k => sv.lit[k] && Math.abs(STALLS[k].at - x) < 30) || null;
const ROPES = { shokudo: [264, 402], niwa: [516, 612], kairou: [788, 902], horiba: [1056, 1124], koudou: [1486, 1650] };

const pole = (g, x, y0, y1) => { rr(g, x - 1.3, y0, 2.6, y1 - y0, 0.6); body(g, '#8a5432', y0, y1, { hi: 0.3, lw: 0.6 }); ball(g, x, y0 - 1, 2, '#ffd45a', { lw: 0.5 }); };
// ふたつの柱のあいだに、たるんだ綱と提灯・三角の旗
export function ropes(g, sv, cam, f, lit) {
  for (const k in ROPES) { if (!sv.lit[k]) continue; const [a, b] = ROPES[k], x0 = a - cam, x1 = b - cam; if (x1 < -20 || x0 > 500) continue; const y = GY - 72, w = x1 - x0, at = t => [x0 + w * t, y + 15 * 4 * t * (1 - t) + sin(f * 0.02 + t * 5) * 0.7];
    pole(g, x0, y - 2, GY + 4); pole(g, x1, y - 2, GY + 4); g.beginPath(); for (let i = 0; i <= 20; i++) { const p = at(i / 20); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } stroke(g, '#4a2a1c', 1);
    const n = Math.round(w / 11); for (let i = 1; i < n; i++) { const [px, py] = at(i / n); if (i % 3 === 0) paperLantern(g, px, py + 5.4, 0.62, i % 2 ? '#ff9c48' : STALLS[k].col, 0.4 + 0.6 * lit); else { const s = sin(f * 0.05 + i * 1.3) * 0.9; poly(g, [px - 2.7, py + 0.3, px + 2.7, py + 0.3, px + s, py + 6.2]); body(g, ['#ff6a5a', '#ffd45a', '#6ac8f0', '#8ad870', '#f0a0d0'][i % 5], py, py + 6, { lw: 0.45 }); } } }
}
export function drawToy(g, id, x, y, s, f, spin = 0.05) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const stick = (h, c = '#e8cfa0') => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); stroke(g, '#5a3420', 1.7); stroke(g, c, 0.9); };
  if (id === 'ringo') { stick(9); ball(g, 0, -11, 4.2, '#e8301e', { hi: 0.7, lw: 0.7 }); blob(g, [-3.6, -9, -2, -6.4, 0, -7.6, 2.4, -6.2, 3.7, -9.4, 0, -8.6]); g.fillStyle = 'rgba(255,190,150,0.75)'; g.fill(); oval(g, -1.5, -12.6, 1, 0.6, -0.6); g.fillStyle = '#fff'; g.fill(); }
  if (id === 'kaza') { stick(12); g.save(); g.translate(0, -13); g.rotate(f * spin); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(1, -5.6, 5.6, -5.4); g.quadraticCurveTo(4, -2, 0, 0); g.closePath(); body(g, ['#ff6a5a', '#ffd45a', '#6ac8f0', '#8ad870'][i], -6, 0, { lw: 0.5 }); } ball(g, 0, 0, 1.2, '#fff0b0', { lw: 0.4 }); g.restore(); }
  if (id === 'men') { blob(g, [-5.4, -5, -6, -11.6, -2.6, -8.4, 2.6, -8.4, 6, -11.6, 5.4, -5, 2.4, -0.6, -2.4, -0.6]); body(g, '#fffaf0', -12, 0, { lw: 0.75 }); for (const q of [-1, 1]) { poly(g, [q * 3.6, -7.4, q * 5.3, -10, q * 5, -6.2]); g.fillStyle = '#ff8a8a'; g.fill(); g.beginPath(); g.moveTo(q * 1.2, -5); g.quadraticCurveTo(q * 2.8, -6.4, q * 4.2, -5.4); stroke(g, '#3a1c10', 0.7); g.beginPath(); g.moveTo(q * 2.4, -2.8); g.lineTo(q * 4.6, -3.2); stroke(g, '#e0402c', 0.6); } oval(g, 0, -2, 0.8, 0.6); g.fillStyle = '#3a1c10'; g.fill(); oval(g, 0, -6.6, 0.7, 1.1); g.fillStyle = '#e0402c'; g.fill(); }
  if (id === 'ame') { stick(8); glow(g, 0, -10, 9, '#ffd060', 0.4); g.beginPath(); g.moveTo(-3.8, -7.4); g.quadraticCurveTo(-3.4, -13.6, 0, -14); g.quadraticCurveTo(3.4, -13.6, 3.8, -7.4); g.closePath(); body(g, '#ffb52e', -14, -7, { hi: 0.7, lw: 0.65 }); rr(g, -4.4, -8.4, 8.8, 1.8, 0.8); body(g, '#ffd060', -9, -6, { lw: 0.5 }); oval(g, -1.6, -11.4, 0.7, 1.4, 0.3); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); }
  if (id === 'kingyo') { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-1.4, 2, -1, 4); g.moveTo(0, 0); g.quadraticCurveTo(1.4, 2, 1, 4); stroke(g, '#ff6a8a', 0.7); blob(g, [-1, 3.6, -4.4, 7, -4, 11.6, 0, 13, 4, 11.6, 4.4, 7, 1, 3.6]); g.fillStyle = 'rgba(150,220,250,0.62)'; g.fill(); stroke(g, 'rgba(240,252,255,0.95)', 0.6); const a = f * 0.05, fx = sin(a) * 1.5, d = Math.cos(a) > 0 ? 1 : -1; g.save(); g.translate(fx, 9); g.scale(d, 1); poly(g, [-1.2, 0, -3.2, -1.5, -2.8, 0, -3.2, 1.5]); body(g, '#ff8a4a', -1.5, 1.5, { lw: 0.3 }); oval(g, 0, 0, 1.8, 1.2); body(g, '#ff4a2c', -1.2, 1.2, { hi: 0.5, lw: 0.4 }); eye(g, 0.9, -0.2, 0.4); g.restore(); oval(g, -2, 6.6, 0.5, 1); g.fillStyle = '#fff'; g.fill(); }
  g.restore();
}
export function stalls(g, sv, cam, f, lit, x) {
  for (const k in STALLS) { if (!sv.lit[k]) continue; const q = STALLS[k], X = q.at - cam, Y = GY + 9; if (X < -50 || X > 530) continue; const near = Math.abs(q.at - x) < 30;
    shadow(g, X, Y, 32, 4, 0.5); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, X, Y - 24, 46, '#ffb050', 0.4 * lit + 0.1); g.restore();
    rr(g, X - 22, Y - 42, 44, 30, 1); body(g, '#5a3022', Y - 42, Y - 12, { lw: 0.7 }); glow(g, X, Y - 27, 24, '#ffc870', 0.55);
    guestSprite(g, X, Y - 7 - (near ? Math.abs(sin(f * 0.12)) * 1.6 : 0), 0.17, q.n, '', 2, f, near ? 'happy' : 'wait');
    for (const s of [-1, 1]) { rr(g, X + s * 23 - 1.2, Y - 46, 2.4, 46, 0.5); body(g, '#9a6238', Y - 46, Y, { hi: 0.3, lw: 0.6 }); }
    rr(g, X - 25, Y - 14, 50, 14, 1); body(g, q.col, Y - 14, Y, { hi: 0.25, lo: 0.3, lw: 0.8 }); rr(g, X - 26, Y - 16, 52, 3.4, 0.8); body(g, '#d8a468', Y - 16, Y - 12, { hi: 0.4, lw: 0.6 });
    g.font = `bold 6.6px ${SANS}`; label(g, q.name, X, Y - 4.4, 6.6, '#fff6dc', '#3a100c', 'center', SANS);
    // 台の上の品
    for (const o of k === 'koudou' ? [-15, 15] : [-19, -13, 13, 19]) { if (k === 'koudou') { rr(g, X + o - 8, Y - 20, 16, 5, 1.4); body(g, '#5ac8ec', Y - 20, Y - 15, { hi: 0.5, lw: 0.6 }); for (let i = 0; i < 2; i++) { const u = sin(f * 0.03 + i * 2.4 + o) * 5; oval(g, X + o + u, Y - 17.8 + i * 1.2, 1.5, 0.8); g.fillStyle = i ? '#ff4a2c' : '#fff'; g.fill(); } } else drawToy(g, q.toy, X + o, Y - 15.4, 0.72, f + o * 9, 0.03); }
    // のれん屋根
    for (let i = 0; i < 8; i++) { const a = X - 28 + i * 7, c = i % 2 ? '#fff4dc' : q.col; g.beginPath(); g.moveTo(X - 23 + i * 5.75, Y - 56); g.lineTo(X - 23 + (i + 1) * 5.75, Y - 56); g.lineTo(a + 7, Y - 43); g.quadraticCurveTo(a + 3.5, Y - 37.6, a, Y - 43); g.closePath(); body(g, c, Y - 56, Y - 38, { hi: 0.3, lo: 0.24, lw: 0.6 }); } rr(g, X - 24, Y - 58, 48, 3, 1); body(g, '#9a6238', Y - 58, Y - 55, { lw: 0.6 });
    for (const s of [-1, 1]) paperLantern(g, X + s * 27, Y - 33 + sin(f * 0.04 + s) * 0.4, 0.56, '#ffb050', 0.5 + 0.5 * lit);
    if (near && f % 60 < 44) label(g, sv.toy === q.toy ? '' : 'もらう', X, Y - 62, 6.4, '#ffe9a0', '#3a100c', 'center', SANS); }
}
// 身につけたおもちゃ。back: 主人公より先に描く
export function wearToy(g, id, x, y, face, run, f, back) {
  const b = run ? Math.abs(sin(f * 0.26)) * 1.6 : sin(f * 0.05) * 0.4; if (!id) return;
  if (id === 'men') { if (!back) { g.save(); g.translate(x - face * 12.6, y - 33 - b); g.rotate(-face * 0.32); drawToy(g, 'men', 0, 6, 0.86, f); g.restore(); } return; }
  if (id === 'kingyo') { if (!back) drawToy(g, id, x - face * 9, y - 17 - b, 0.86, f); return; }
  if (!back) return; g.save(); g.translate(x - face * 10, y - 17 - b); g.rotate(-face * 0.42); drawToy(g, id, 0, 0, 1.25, f, run ? 0.42 : 0.06); g.restore();
}
// 花火（朝をとり戻したあとの夜空）
export function fireworks(g, f, cam) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const L = 190, n = Math.floor((f + i * 53) / L), t = (f + i * 53) % L, x = 30 + h2(n, i, 3) * 420 - cam * 0.02, y = 36 + h2(n, i, 4) * 62, c = ['#ff8a5a', '#ffd45a', '#7ad8ff', '#a8f07a', '#ff9ad0', '#c8a0ff'][Math.floor(h2(n, i, 5) * 6)], R = 30 + h2(n, i, 6) * 20;
    if (t < 46) { const k = t / 46, yy = 210 + (y - 210) * (1 - (1 - k) ** 2); for (let q = 0; q < 6; q++) { oval(g, x + sin((t - q) * 0.5) * 0.6, yy + q * 3.4, 0.9 - q * 0.1); g.fillStyle = `rgba(255,224,160,${(1 - q / 6) * (1 - k * 0.6)})`; g.fill(); } continue; }
    const k = Math.min(1, (t - 46) / 96); if (k >= 1) continue; const r = R * (1 - (1 - k) ** 3), al = (1 - k) ** 0.8; if (t < 56) glow(g, x, y, 60, c, (56 - t) / 10); const kind = Math.floor(h2(n, i, 7) * 3);
    for (const [m, z, col] of [[22, 1, c], [14, 0.62, '#fff4c8'], ...(kind === 1 ? [[9, 0.32, c]] : [])]) for (let q = 0; q < m; q++) { const a = q / m * TAU + n, px = x + Math.cos(a) * r * z, py = y + sin(a) * r * z + k * k * 14; g.globalAlpha = al * (kind === 2 && k > 0.4 && (f + q) % 5 < 2 ? 0.2 : 1); g.beginPath(); g.moveTo(x + Math.cos(a) * r * z * 0.8, y + sin(a) * r * z * 0.8 + k * k * 9); g.lineTo(px, py); stroke(g, col, 0.8); oval(g, px, py, 1.1); g.fillStyle = '#fffbe8'; g.fill(); } g.globalAlpha = 1; }
  g.restore();
}
void css; void mix;
