// guests.js — 食堂の客（着物を着た里の動物たち）。種・着物・役まわりの組み合わせで描き、小さな紙にためて使い回す
import { css, lite, dark, glow, poly, rr, oval, blob, stroke, h2 } from './core/art.js';
import { speciesOf } from './kao.js';
import { form, Bf as B, Yf as Y, Of as O, limb, line, both } from './portraits.js';

const S = Math.sin, C = Math.cos;
const SP = {
  usagi: { c: ['#fff8f2', '#d8b48c', '#b8b4c4'], in: '#f7a8b0' }, neko: { c: ['#fff4e4', '#4a4654', '#e8a04c'], in: '#f0a0a0' }, inu: { c: ['#e8a45a', '#f4e6d0', '#7a5a48'], in: '#c8745c' },
  kuma: { c: ['#8a5c3c', '#5c4a4c', '#c09468'], in: '#d8a078' }, saru: { c: ['#a8784c', '#8c6a5c', '#c8a070'], in: '#f4b49c' }, risu: { c: ['#c87a40', '#a85c34', '#d89a5c'], in: '#f0c0a0' }, yagi: { c: ['#f4efe6', '#d8d0c4', '#c8bcb0'], in: '#e8b0a8' },
  tanuki: { c: ['#a88460', '#94765c', '#b89470'], in: '#5a4238' }, shika: { c: ['#cc8a4c', '#b87840', '#d89c60'], in: '#f4c8b0' }, uri: { c: ['#c08a54', '#a87448', '#cc9c68'], in: '#f0a898' }, fukurou: { c: ['#a08468', '#8c8494', '#c0a078'], in: '#f4ead4' }, hitsuji: { c: ['#f6dcc4', '#5c4c4c', '#e8c8ac'], in: '#f0a8a4' },
};
const ROBE = ['#c8505a', '#4078b0', '#4e9a58', '#c88a30', '#8a5ab0', '#3a908c', '#d06a90', '#5a6a94'], OBI = ['#f0c860', '#7a2c44', '#2c4a7a', '#f4ead8', '#c8402c'];

// 体つき: [胴の幅, 胴の背, 頭の大きさ]。小柄 = 栗鼠・兎・猫・羊、大柄 = 熊・狸・鹿
const BUILD = { risu: [0.84, 0.76, 0.93], usagi: [0.86, 0.9, 0.95], neko: [0.88, 0.95, 0.97], hitsuji: [1.04, 0.84, 1], saru: [0.94, 0.9, 0.98], uri: [1.08, 0.82, 1], inu: [1, 1, 1], yagi: [0.88, 1.12, 0.97], fukurou: [1.16, 0.88, 1.02], tanuki: [1.24, 0.96, 1.02], kuma: [1.32, 1.12, 1.07], shika: [0.86, 1.2, 0.95] };
// 頭の輪郭（右半分。てっぺんの高さと、上から下への曲線）
const HEAD = {
  usagi: [-58, [30, -60, 45, -42, 46, -14], [47, 18, 30, 34, 0, 34]], neko: [-54, [30, -57, 52, -44, 55, -16], [56, -6, 60, 0, 64, 2], [58, 8, 54, 12, 48, 16], [36, 30, 20, 33, 0, 33]],
  inu: [-58, [32, -60, 50, -42, 52, -14], [54, -2, 58, 4, 62, 8], [50, 13, 44, 18, 38, 24], [24, 34, 12, 36, 0, 36]], kuma: [-55, [36, -58, 58, -42, 61, -10], [63, 22, 36, 36, 0, 36]],
  saru: [-60, [32, -62, 48, -44, 49, -16], [53, -4, 51, 16, 38, 24], [26, 32, 12, 33, 0, 33]], risu: [-56, [30, -58, 46, -42, 47, -20], [62, -8, 64, 15, 48, 25], [34, 34, 14, 33, 0, 33]],
  yagi: [-58, [30, -60, 47, -44, 46, -18], [45, 8, 32, 42, 0, 43]], shika: [-58, [30, -60, 48, -42, 47, -18], [45, 6, 28, 44, 0, 45]],
  tanuki: [-55, [34, -58, 54, -42, 57, -14], [62, -4, 68, 4, 72, 10], [61, 14, 55, 16, 50, 21], [36, 32, 20, 34, 0, 34]], uri: [-58, [28, -60, 44, -40, 49, -14], [60, 16, 42, 37, 0, 37]],
  fukurou: [-50, [26, -55, 52, -56, 57, -34], [61, 2, 44, 32, 0, 38]], hitsuji: [-56, [30, -58, 44, -38, 45, -14], [45, 14, 28, 37, 0, 38]],
};
function headPath(g, H) { const L = H.slice(1), P = [[0, H[0]], ...L.map(q => [q[4], q[5]])]; g.beginPath(); g.moveTo(0, H[0]); for (const q of L) g.bezierCurveTo(...q); for (let i = L.length - 1; i >= 0; i--) { const q = L[i], p = P[i]; g.bezierCurveTo(-q[2], q[3], -q[0], q[1], -p[0], p[1]); } g.closePath(); }
// 狸・鹿・うり坊・ふくろう・羊の耳と角
function extraEars(g, sp, c, K, ear) {
  if (sp === 'tanuki') ear(() => oval(g, 36, -52, 14, 15), () => { oval(g, 37, -50, 7.6, 8.6); g.fillStyle = K.in; g.fill(); });
  if (sp === 'uri') ear(() => { g.beginPath(); g.moveTo(20, -50); g.quadraticCurveTo(34, -76, 52, -72); g.quadraticCurveTo(60, -54, 46, -34); g.closePath(); }, () => { g.beginPath(); g.moveTo(30, -50); g.quadraticCurveTo(38, -64, 48, -64); g.quadraticCurveTo(52, -52, 43, -40); g.closePath(); g.fillStyle = K.in; g.fill(); });
  if (sp === 'fukurou') ear(() => { g.beginPath(); g.moveTo(16, -54); g.quadraticCurveTo(34, -66, 48, -84); g.quadraticCurveTo(56, -56, 46, -32); g.closePath(); });
  if (sp === 'shika') {
    both(g, () => { for (const [w, k] of [[8.4, '#5a3a20'], [5, '#d8b07c']]) { line(g, k, w, 17, -52, 22, -74, 34, -88, 36, -106); line(g, k, w, 23, -76, 14, -86, 13, -98); line(g, k, w, 33, -88, 46, -92, 52, -102); } });
    ear(() => { g.beginPath(); g.moveTo(36, -42); g.quadraticCurveTo(58, -62, 78, -56); g.quadraticCurveTo(74, -34, 46, -26); g.closePath(); }, () => { g.beginPath(); g.moveTo(46, -42); g.quadraticCurveTo(58, -53, 70, -51); g.quadraticCurveTo(66, -39, 50, -33); g.closePath(); g.fillStyle = K.in; g.fill(); });
  }
  if (sp === 'hitsuji') {
    ear(() => { g.beginPath(); g.moveTo(42, -26); g.quadraticCurveTo(70, -30, 74, -10); g.quadraticCurveTo(58, -4, 44, -12); g.closePath(); }, () => { g.beginPath(); g.moveTo(50, -22); g.quadraticCurveTo(64, -23, 67, -12); g.quadraticCurveTo(58, -9, 50, -14); g.closePath(); g.fillStyle = K.in; g.fill(); });
  }
}
// 顔のもよう
function extraFace(g, sp, c, K) {
  if (sp === 'tanuki') { both(g, () => { g.save(); g.translate(26, -6); g.rotate(0.42); oval(g, 0, 0, 19, 12.6); g.fillStyle = 'rgba(82,58,50,0.8)'; g.fill(); g.restore(); g.fillStyle = 'rgba(255,240,222,0.72)'; oval(g, 22, -8, 8.9, 10.9); g.fill(); }); B(g, '#5aa84a', [-4, -56, -22, -72, 4, -92, 24, -74, 6, -57], { lw: 3.2 }); line(g, '#2c6a34', 2.2, 1, -57, 2, -72, 4, -86); }
  if (sp === 'uri') { for (const x of [-26, -9, 9, 26]) line(g, 'rgba(255,236,200,0.85)', 5.4, x * 0.72, -55 + Math.abs(x) * 0.12, x, -38, x * 1.08, -25); }
  if (sp === 'shika') for (const [x, y, r] of [[0, -46, 3.6], [-14, -42, 3], [14, -42, 3], [-6, -34, 2.6], [7, -33, 2.6]]) { g.fillStyle = '#fff4dc'; oval(g, x, y, r); g.fill(); }
  if (sp === 'fukurou') { both(g, () => { oval(g, 21, -7, 25, 26); g.fillStyle = K.in; g.fill(); stroke(g, dark(c, 0.3), 2.4); for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.5; line(g, 'rgba(140,110,80,0.4)', 1.8, 21 + C(a) * 16, -7 + S(a) * 16, 21 + C(a) * 23, -7 + S(a) * 23); } oval(g, 22, -8, 12, 13.4); g.fillStyle = '#f0b83c'; g.fill(); }); for (let i = 0; i < 5; i++) line(g, dark(c, 0.35), 2.6, -12 + i * 6, -50 + Math.abs(i - 2), -9 + i * 6, -45 + Math.abs(i - 2), -6 + i * 6, -50 + Math.abs(i - 2)); }
  if (sp === 'hitsuji') {
    const W = [[-46, -30, 15], [-36, -50, 17], [-16, -62, 18], [6, -66, 18], [27, -57, 17], [44, -38, 15], [-22, -44, 14], [0, -46, 15], [22, -42, 13]];
    for (const [x, y, r] of W) { oval(g, x, y, r + 2.4); g.fillStyle = '#8a7468'; g.fill(); } for (const [x, y, r] of W) { oval(g, x, y, r); g.fillStyle = '#fffaf0'; g.fill(); } for (const [x, y, r] of W) { g.beginPath(); g.arc(x, y, r * 0.55, 0.3, 3.4); stroke(g, 'rgba(190,170,160,0.75)', 2.4); }
    both(g, () => { for (const [w, k] of [[10, '#5a4230'], [6.6, '#d8b888']]) { g.beginPath(); g.moveTo(36, -44); g.bezierCurveTo(56, -60, 74, -44, 66, -28); g.bezierCurveTo(60, -18, 48, -24, 53, -33); g.lineCap = 'round'; stroke(g, k, w); } });
  }
}
function nose(g, sp, mood) {
  if (sp === 'uri') { O(g, '#f0a898', 0, 5, 14.6, 9.6, 0, { lw: 3 }); both(g, () => { oval(g, 5, 5, 2.4, 3.6); g.fillStyle = '#7a3a34'; g.fill(); }); return; }
  if (mood === 2) { B(g, '#b8323c', [-7, 6, 7, 6, 3, 19, -3, 19], { lw: 2.6 }); } B(g, '#f0a030', [0, -4, 9, 3, 0, mood === 2 ? 11 : 17, -9, 3], { lw: 3 });
}

// 種ごとの着こなし。羽織とちゃんちゃんこ・えりもと・帯の持ちもの・前かけ。役まわりのある客（旅・祭り・子ども）は役の装いのまま
const COAT = { kuma: ['#34466c', 96, 1], fukurou: ['#5c3c70', 96, 1], yagi: ['#66784c', 96, 1], saru: ['#b8342c', 82, 0] };
function coat(g, sp) { const [k, b] = COAT[sp]; both(g, () => form(g, () => { g.beginPath(); g.moveTo(22, 23); g.bezierCurveTo(54, 42, 57, 74, 51, b); g.quadraticCurveTo(38, b + 4, 25, b + 3); g.bezierCurveTo(28, 70, 24, 48, 10, 30); g.closePath(); }, k, [8, 22, 56, b + 4], { hi: 0.4, lo: 0.4, lw: 3.8, rw: 4, tex: () => { line(g, sp === 'saru' ? '#2c2430' : lite(k, 0.45), 6, 12, 28, 26, 50, 25, b + 4); if (sp !== 'saru') { oval(g, 41, 48, 6); g.fillStyle = '#fff4dc'; g.fill(); oval(g, 41, 48, 2.6); g.fillStyle = k; g.fill(); } } })); if (sp !== 'saru') { line(g, '#5a4636', 5.6, -22, 53, 0, 58, 22, 53); line(g, '#fff4dc', 3, -22, 53, 0, 58, 22, 53); O(g, '#fff4dc', 0, 57, 5, 4.4, 0, { lw: 2.4 }); } }
function eri(g, sp, sway) { // えりもと
  if (sp === 'neko') { line(g, '#6a1c20', 9, -25, 30, 0, 42, 25, 30); line(g, '#d8382c', 5.4, -25, 30, 0, 42, 25, 30); O(g, '#f4c040', 0, 45, 9, 8.6, 0, { lw: 3 }); line(g, '#6a4414', 2.4, -5, 46, 0, 47, 5, 46); oval(g, 0, 49, 1.8, 2.4); g.fillStyle = '#4a2c10'; g.fill(); }
  const mk = sp === 'inu' ? '#3c8a4c' : sp === 'risu' ? '#e0a02c' : 0; if (mk) { form(g, () => { g.beginPath(); g.moveTo(-26, 40); g.lineTo(-10, 42); g.quadraticCurveTo(-10 + sway * 3, 60, -14 + sway * 5, 74); g.lineTo(-32 + sway * 5, 72); g.quadraticCurveTo(-28, 56, -26, 40); g.closePath(); }, mk, [-32, 40, -8, 74], { lw: 3.2 }); form(g, () => { g.beginPath(); g.moveTo(-36, 25); g.quadraticCurveTo(0, 46, 36, 25); g.quadraticCurveTo(42, 38, 30, 46); g.quadraticCurveTo(0, 58, -30, 46); g.quadraticCurveTo(-42, 38, -36, 25); g.closePath(); }, mk, [-40, 25, 40, 56], { hi: 0.45, lw: 3.4, tex: () => { if (sp === 'inu') for (const [x, y] of [[-22, 41], [-4, 47], [14, 44], [28, 38]]) { g.beginPath(); g.arc(x, y, 4.4, 0.4, 5); stroke(g, 'rgba(255,255,240,0.85)', 2); } else for (let i = -3; i <= 3; i++) line(g, 'rgba(255,246,214,0.8)', 3, i * 10 - 2, 28, i * 10 + 2, 60); } }); }
  if (sp === 'shika') { B(g, '#5c8468', [-42, 26, 0, 38, 42, 26, 48, 44, 0, 76, -48, 44], { lw: 3.4, lo: 0.2 }); for (const [x, y] of [[-24, 44], [0, 58], [24, 44]]) momiji(g, x, y, 9, '#ffc058'); }
}
function momiji(g, x, y, r, k) { line(g, k, r * 0.18, x, y, x + r * 0.12, y + r * 1.05); g.beginPath(); g.moveTo(x, y + r * 0.34); [[2.5, 0.62], [3.4, 1], [4.05, 1.04], [4.712, 1.16], [5.37, 1.04], [6.02, 1], [6.92, 0.62]].forEach(([a, q], i) => { const m = a - 0.3; g.lineTo(x + C(m) * r * 0.36, y + S(m) * r * 0.36); g.quadraticCurveTo(x + C(a - 0.2) * r * q * 0.72, y + S(a - 0.2) * r * q * 0.72, x + C(a) * r * q, y + S(a) * r * q); g.quadraticCurveTo(x + C(a + 0.2) * r * q * 0.72, y + S(a + 0.2) * r * q * 0.72, x + C(a + 0.3) * r * 0.36, y + S(a + 0.3) * r * 0.36); }); g.closePath(); g.fillStyle = k; g.fill(); }
function koshi(g, sp, sway, robe) { // 帯の持ちもの
  if (sp === 'usagi') { form(g, () => { g.beginPath(); g.moveTo(-27, 71); g.quadraticCurveTo(0, 76, 27, 71); g.lineTo(30, 93); g.quadraticCurveTo(0, 100, -30, 93); g.closePath(); }, '#fffaf0', [-30, 71, 30, 98], { lw: 3, lo: 0.14 }); g.beginPath(); g.arc(0, 86, 6.6, 0, 7); g.fillStyle = '#f4b83c'; g.fill(); return; }
  if (sp === 'uri') { const k = ['#c8505a', '#d06a90', '#c88a30', '#8a5ab0'].includes(robe) ? '#2c4a8c' : '#d8402c'; B(g, k, [-19, 40, 19, 40, 27, 64, 0, 88, -27, 64], { lw: 3.4 }); oval(g, 0, 62, 10.4); g.fillStyle = '#fff4dc'; g.fill(); oval(g, 0, 62, 5); g.fillStyle = k; g.fill(); return; }
  if (sp === 'yagi' || sp === 'fukurou') { g.save(); g.translate(-13, 62); g.rotate(-0.32); rr(g, -7, -17, 14, 30, 3); g.fillStyle = '#5a4030'; g.fill(); rr(g, -4.8, -14.8, 9.6, 25.6, 2); g.fillStyle = sp === 'yagi' ? '#fffaf0' : '#e8c878'; g.fill(); line(g, '#d8382c', 3, -5, -3, 5, -3); g.restore(); return; }
  const x = -17 + sway * 1.6; line(g, '#5a2c1c', 3.4, -17, 68, x, 76);
  if (sp === 'kuma') { O(g, '#e8c890', x, 86, 12, 10.6, 0, { lw: 3.2 }); rr(g, x - 8.4, 74, 16.8, 6, 2); g.fillStyle = '#7a4a24'; g.fill(); line(g, '#f4a820', 4, x - 7, 82, x - 5, 88); line(g, '#f4a820', 4, x + 3, 82, x + 3, 91); }
  else if (sp === 'tanuki') { B(g, '#8c5230', [x - 4, 72, x + 4, 72, x + 5, 80, x + 13, 90, x + 10, 99, x - 10, 99, x - 13, 90, x - 5, 80], { lw: 3.2 }); oval(g, x, 91, 6.4, 5.4); g.fillStyle = '#fff4dc'; g.fill(); }
  else if (sp === 'risu') { O(g, '#d8924c', x, 87, 8.8, 10.4, 0, { lw: 3 }); g.beginPath(); g.ellipse(x, 80, 11, 6.6, 0, Math.PI, 0); g.closePath(); g.fillStyle = '#6a4224'; g.fill(); stroke(g, '#3a2010', 2.6); }
  else if (sp === 'saru') { O(g, '#f0c060', x, 81, 6.6, 6.4, 0, { lw: 2.8 }); O(g, '#f0c060', x, 92, 9.6, 8.6, 0, { lw: 2.8 }); line(g, '#c8302c', 3, x - 5, 86, x + 5, 86); }
  else if (sp === 'hitsuji') for (const [dx, y, k] of [[-5, 83, '#e06a7c'], [8, 89, '#5a9ad0']]) { O(g, k, x + dx, y, 9, 8.6, 0, { lw: 2.8 }); for (const a of [-3, 1, 5]) line(g, lite(k, 0.6), 1.8, x + dx - 6, y + a - 2, x + dx, y + a, x + dx + 6, y + a - 3); }
}
// 髪かざり: 五弁の花・玉かんざし・もみじ・ねじり鉢巻き（半分ほどの客がつける）
function kazari(g, n, HW) {
  const q = h2(n, 3, 91); if (q > 0.52) return; const d = h2(n, 4, 91) < 0.5 ? -1 : 1, x = d * 30 * Math.min(1, HW), y = -46, i0 = Math.floor(h2(n, 5, 91) * 4), hana = ['#ff8aa0', '#fff4f0', '#a88cf0', '#ff9a4c'][i0];
  if (q < 0.22) { for (const [r, k] of [[7.2, dark(hana, 0.45)], [5.2, hana]]) for (let i = 0; i < 5; i++) { g.fillStyle = k; oval(g, x + C(i * 1.257) * 6.6, y + S(i * 1.257) * 6.6, r); g.fill(); } g.fillStyle = '#ffd860'; oval(g, x, y, 3.8); g.fill(); }
  else if (q < 0.32) { line(g, '#6a4a20', 5, x + d * 14, y - 12, x - d * 8, y + 7); line(g, '#f4d070', 2.4, x + d * 14, y - 12, x - d * 8, y + 7); O(g, ['#e04838', '#3c9a8c', '#4878c8', '#f0a030'][i0], x + d * 14, y - 13, 7.4, 7.4, 0, { lw: 2.8 }); }
  else if (q < 0.4) { momiji(g, x, y, 17.5, '#6a1c14'); momiji(g, x, y - 0.4, 13.6, ['#e8502c', '#f0982c', '#e8502c', '#d83c4c'][i0]); }
  else { g.save(); g.scale(HW, 1); const k = ['#f8f4ec', '#f8f4ec', '#7ab0d8', '#f0b0b8'][i0]; form(g, () => { g.beginPath(); g.moveTo(-53, -27); g.quadraticCurveTo(0, -48, 53, -27); g.lineTo(52, -37); g.quadraticCurveTo(0, -59, -52, -37); g.closePath(); }, k, [-53, -57, 53, -27], { lw: 3.4, tex: () => { for (let i = -4; i <= 4; i++) line(g, dark(k, 0.3), 2.2, i * 12 - 4, -30, i * 12 + 4, -56); } }); B(g, k, [d * 46, -40, d * 58, -54, d * 66, -44, d * 58, -34], { lw: 3 }); B(g, k, [d * 47, -32, d * 63, -28, d * 60, -18, d * 48, -24], { lw: 3 }); g.restore(); }
}
// 待っている口。ふくらんだ口もとの種は「ω」、ほかは口の端をすこし上げる
const OMEGA = { neko: 1, usagi: 1, risu: 1, inu: 1, tanuki: 1, hitsuji: 1 };

// pose: null = 立って待つ。{ act: 'walk' 歩く | 'carry' 皿をかかえて歩く | 'mad' 肩をいからせて帰る | 'joy' 両手をあげて跳ねる, ph: 足の運び }
const LIFT = 7;
export function guestArt(g, n, kind, mood, blink, sway, pose = null) { if (!pose) return art(g, n, kind, mood, blink, sway, null); g.save(); g.translate(0, -LIFT); art(g, n, kind, mood, blink, sway + S(pose.ph) * 0.8, pose); g.restore(); }
function art(g, n, kind, mood, blink, sway, pose) {
  const h = n * 2654435761 >>> 0, sp = speciesOf(n, kind), K = SP[sp], c = K.c[(h >>> 5) % 3], trav = kind === 'offer' || kind === 'vip', fest = kind === 'group', kid = kind === 'kid', old = kind === 'tsuu', robe = trav ? '#d8982c' : fest ? '#2c4a8c' : kid ? '#f0b83a' : old ? '#5a4470' : ROBE[(h >>> 8) % ROBE.length], obi = fest ? '#d8402c' : trav ? '#9c2c2c' : OBI[(h >>> 12) % OBI.length], white = '#fff8ea', [bw, bh, hk] = BUILD[sp], HW = HEAD[sp][1][4] / 54;
  // しっぽ・荷
  if (sp === 'risu') form(g, () => { g.beginPath(); g.moveTo(20, 92); g.bezierCurveTo(72, 96, 82, 40, 58, 18); g.bezierCurveTo(44, 8, 34, 22, 46, 34); g.bezierCurveTo(52, 60, 36, 72, 14, 74); g.closePath(); }, c, [14, 12, 78, 94], { lw: 4 }); if (sp === 'inu') form(g, () => { g.beginPath(); g.moveTo(34, 82); g.bezierCurveTo(74, 78, 74, 40, 52, 42); g.bezierCurveTo(40, 46, 56, 56, 34, 66); g.closePath(); }, c, [30, 40, 72, 84], { lw: 4 }); if (sp === 'neko') limb(g, c, [30, 86, 62, 82, 62 + sway * 5, 54, 72 + sway * 8, 38], 7, 5.4, { lw: 3.6 }); if (sp === 'saru') limb(g, c, [30, 88, 60, 92, 70, 72 + sway * 4, 58, 60], 5, 4, { lw: 3.4 });
  if (sp === 'tanuki') form(g, () => { g.beginPath(); g.moveTo(28, 92); g.bezierCurveTo(66, 100, 92, 76, 84, 50); g.bezierCurveTo(76, 34, 58, 44, 54, 58); g.bezierCurveTo(48, 70, 36, 72, 24, 74); g.closePath(); }, c, [24, 40, 88, 98], { lw: 4, tex: () => { for (const x of [50, 68, 84]) line(g, 'rgba(60,40,36,0.75)', 8, x - 6, 34 + (90 - x) * 0.4, x + 10, 98); } });
  if (trav) { form(g, () => { g.beginPath(); g.moveTo(-60, 62); g.quadraticCurveTo(-66, 20, -20, 18); g.quadraticCurveTo(20, 18, 20, 62); g.closePath(); }, '#4a9a58', [-64, 18, 20, 64], { lw: 4, tex: () => { for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-52 + (i % 4) * 18, 30 + Math.floor(i / 4) * 16, 7, 0.4, 5); stroke(g, 'rgba(255,255,255,0.6)', 2.2); } } }); }
  g.save(); g.translate(0, 96); g.scale(bw, bh); g.translate(0, -96);
  const sole = sp === 'usagi' || sp === 'yagi' ? '#e8ddd0' : dark(c, 0.2); if (!pose) both(g, () => O(g, sole, 19, 96, 14, 7, 0, { lw: 3.6 }));
  else both(g, q => { const s = S(pose.ph + (q > 0 ? 0 : Math.PI)), up = pose.act === 'joy' ? 3 : Math.max(0, s) * (pose.act === 'mad' ? 19 : 14), y = 96 + LIFT / bh - up, x = 19 + (pose.act === 'joy' ? 3 : -Math.min(0, s) * 1.5); limb(g, sole, [18, 84, 19, 90, x, y - 2], 8, 7, { lw: 3 }); O(g, sole, x, y, 14 + up * 0.12, 7 + up * 0.16, 0, { lw: 3.6 }); }); // 左右の足をかわるがわる上げる
  // 着物
  form(g, () => { g.beginPath(); g.moveTo(-28, 24); g.bezierCurveTo(-52, 46, -54, 74, -47, 94); g.quadraticCurveTo(0, 102, 47, 94); g.bezierCurveTo(54, 74, 52, 46, 28, 24); g.closePath(); }, robe, [-52, 24, 52, 99], { hi: 0.38, lo: 0.42, lw: 4, rw: 5, tex: () => { const p = (h >>> 16) % 4; g.globalAlpha = 0.5; if (fest) { for (let i = 0; i < 12; i++) { poly(g, [-60 + i * 10, 90, -55 + i * 10, 80, -50 + i * 10, 90]); g.fillStyle = '#fff'; g.fill(); } } else if (p === 0) for (let i = 0; i < 9; i++) line(g, lite(robe, 0.6), 3, -52 + i * 13, 24, -56 + i * 14, 100); else if (p === 1) for (let i = 0; i < 12; i++) { g.fillStyle = lite(robe, 0.7); oval(g, S(i * 2.7) * 44, 58 + C(i * 4.1) * 34, 4.4); g.fill(); } else if (p === 2) for (let i = 0; i < 6; i++) line(g, lite(robe, 0.6), 3, -56, 36 + i * 12, 56, 36 + i * 12); else for (let i = 0; i < 9; i++) { const x = S(i * 3.1) * 42, y = 60 + C(i * 2.3) * 32; for (let j = 0; j < 5; j++) { g.fillStyle = lite(robe, 0.75); oval(g, x + C(j * 1.257) * 4, y + S(j * 1.257) * 4, 2.8); g.fill(); } } g.globalAlpha = 1; } });
  if (!fest) for (const q of [1, -1]) { line(g, dark(white, 0.6), 12, q * 20, 22, q * 6, 38, -q * 12, 52); line(g, white, 7, q * 20, 22, q * 6, 38, -q * 12, 52); } else { both(g, () => { line(g, '#f4f0e0', 9, 20, 24, 14, 50, 13, 96); }); B(g, lite(c, 0.4), [-13, 30, 0, 24, 13, 30, 12, 60, -12, 60], { lw: 0, rim: 0 }); }
  form(g, () => { g.beginPath(); g.moveTo(-51, 60); g.quadraticCurveTo(0, 68, 51, 60); g.lineTo(51, 74); g.quadraticCurveTo(0, 82, -51, 74); g.closePath(); }, obi, [-51, 58, 51, 82], { hi: 0.4, lw: 3.4, rw: 3 }); if (kid) B(g, '#e84c3c', [-30, 26, 0, 40, 30, 26, 36, 46, 0, 58, -36, 46], { lw: 3.4 });
  // 腕（卓に手をそえる）
  // 機嫌がよければ片手をあげ、待ちくたびれると卓に手をそえ、怒ると腕を組む
  const plain = !trav && !fest && !kid, sode = plain && COAT[sp] && COAT[sp][2] ? COAT[sp][0] : robe; if (plain) { if (COAT[sp]) coat(g, sp); if (!old && kind !== 'okawari') eri(g, sp, sway); koshi(g, sp, sway, robe); }
  both(g, q => { const hand = sp === 'saru' ? K.in : c, arm = (p, x, y) => { limb(g, sode, p, 11, 9, { lw: 3.6 }); O(g, hand, x, y, 8.6, 8, 0, { lw: 3.2 }); }; if (pose) {
    const s = S(pose.ph + (q > 0 ? Math.PI : 0)); // 腕は足と逆に振る
    if (pose.act === 'joy') arm([36, 40, 62, 34, 60, 8], 61, 0); else if (pose.act === 'carry') arm([36, 40, 60, 54, 46, 66], 41, 68); else if (pose.act === 'mad') arm([36, 40, 66, 50, 54 - s * 10, 62 - s * 13], 51 - s * 12, 65 - s * 15); else arm([36, 40, 56, 54, 50 - s * 7, 68 - s * 9], 48 - s * 9, 73 - s * 11);
  } else if (mood === 2 && q > 0) { limb(g, sode, [36, 40, 60, 52, 64, 32 + sway * 2], 11, 8.6, { lw: 3.6 }); O(g, hand, 66, 24 + sway * 2, 8.6, 8, 0, { lw: 3.2 }); } else if (mood === 0) { limb(g, sode, [38, 38, 56, 58, 14, 62 + q * 4], 11, 9, { lw: 3.6 }); O(g, hand, 6, 60 + q * 4, 8, 7, 0, { lw: 3.2 }); } else { limb(g, sode, [36, 40, 54, 52, 42, 68], 11, 9.4, { lw: 3.6 }); O(g, hand, 38, 71, 8.4, 7.6, 0, { lw: 3.2 }); } });
  if (old) { limb(g, '#8a5a30', [-52, 96, -54, 60, -46, 40], 3, 3, { lw: 2.6 }); }
  g.restore(); // 胴の伸び縮みはここまで
  if (sp === 'hitsuji') for (const [x, r] of [[-34, 11], [34, 11], [-18, 13], [18, 13], [0, 13]]) { const y = 24 + 72 * (1 - bh) + (34 - Math.abs(x)) * 0.16; oval(g, x, y, r + 2); g.fillStyle = '#8a7468'; g.fill(); oval(g, x, y, r); g.fillStyle = '#fffaf0'; g.fill(); }
  // 頭: 耳
  const hy = 72 * (1 - bh); g.save(); g.translate(0, hy + 30); g.scale(hk, hk); g.translate(0, -30); const ear = (fn, c2) => both(g, () => { form(g, fn, c, [10, -110, 60, -20], { hi: 0.3, lw: 4, rw: 3 }); c2 && c2(); });
  if (sp === 'usagi') ear(() => { g.beginPath(); g.moveTo(8, -48); g.bezierCurveTo(4, -84, 14, -108, 24 + sway * 3, -110); g.bezierCurveTo(40, -100, 38, -66, 32, -44); g.closePath(); }, () => { g.beginPath(); g.moveTo(15, -54); g.bezierCurveTo(13, -80, 18, -96, 24 + sway * 3, -98); g.bezierCurveTo(32, -88, 30, -66, 27, -50); g.closePath(); g.fillStyle = K.in; g.fill(); });
  if (sp === 'neko' || sp === 'inu') ear(() => { g.beginPath(); g.moveTo(14, -52); g.quadraticCurveTo(26, -80, 42, -84); g.quadraticCurveTo(54, -60, 48, -28); g.closePath(); }, () => { g.beginPath(); g.moveTo(24, -52); g.quadraticCurveTo(32, -68, 40, -72); g.quadraticCurveTo(46, -56, 43, -38); g.closePath(); g.fillStyle = K.in; g.fill(); });
  if (sp === 'kuma' || sp === 'saru' || sp === 'risu') ear(() => { const [x, y, r] = sp === 'kuma' ? [36, -50, 16] : sp === 'saru' ? [52, -16, 14] : [30, -58, 11]; oval(g, x, y, r, sp === 'risu' ? r * 1.5 : r); }, () => { const [x, y, r] = sp === 'kuma' ? [36, -49, 8] : sp === 'saru' ? [53, -16, 8] : [30, -57, 5.4]; oval(g, x, y, r, sp === 'risu' ? r * 1.5 : r); g.fillStyle = K.in; g.fill(); });
  extraEars(g, sp, c, K, ear);
  if (sp === 'yagi') { ear(() => { g.beginPath(); g.moveTo(40, -34); g.quadraticCurveTo(70, -38, 72, -18); g.quadraticCurveTo(56, -14, 42, -20); g.closePath(); }); both(g, () => form(g, () => { g.beginPath(); g.moveTo(12, -50); g.quadraticCurveTo(14, -84, 40, -88); g.quadraticCurveTo(26, -72, 28, -48); g.closePath(); }, '#b8a080', [12, -88, 40, -48], { lw: 3.6 })); }
  form(g, () => { headPath(g, HEAD[sp]); }, c, [-58, -60, 58, 40], { hi: 0.42, lo: 0.34, lw: 4.2, rw: 5, tex: () => { if (sp === 'neko' && c === '#fff4e4') { B(g, '#e8a04c', [-60, -70, -10, -70, -14, -34, -56, -26], { lw: 0, rim: 0 }); B(g, '#4a4654', [20, -70, 60, -60, 58, -30, 26, -38], { lw: 0, rim: 0 }); } if (sp === 'neko' && c === '#e8a04c') for (const x of [-12, 0, 12]) line(g, '#a85c1c', 5, x, -62, x * 0.8, -44); if (sp === 'risu') for (const x of [-9, 9]) line(g, '#5c2c14', 6, x, -62, x * 0.9, -34); } });
  // 口まわりの白・顔の肌
  if (sp === 'saru') { B(g, K.in, [-36, -8, -30, -34, -8, -32, 0, -26, 8, -32, 30, -34, 36, -8, 26, 24, 0, 29, -26, 24], { lw: 0, rim: 0, lo: 0.14 }); } else if (sp !== 'usagi' && sp !== 'fukurou' && sp !== 'uri') { O(g, lite(c, sp === 'yagi' ? 0.5 : 0.78), 0, 13, 24, 16.4, 0, { lw: 0, rim: 0, lo: 0.1 }); } if (sp === 'inu') both(g, () => { oval(g, 21, -30, 6, 4); g.fillStyle = '#fff4e0'; g.fill(); });
  extraFace(g, sp, c, K);
  // 目鼻口
  if (blink || (mood === 2 && (h & 7) === 0)) both(g, () => { g.beginPath(); g.arc(22, -4, 8.4, 3.5, 5.9); stroke(g, '#2c1810', 4.4); }); else both(g, () => { g.fillStyle = '#2c1810'; oval(g, 22, -8, 7.6, 9.6); g.fill(); g.fillStyle = '#fff'; oval(g, 24.4, -12, 2.9, 3.4); g.fill(); });
  if (mood === 0) both(g, () => line(g, '#3a1c10', 5, 10, -20, 32, -28)); else if (old) both(g, () => line(g, '#fff', 5, 12, -25, 30, -27)); g.fillStyle = sp === 'kuma' || sp === 'inu' || sp === 'yagi' ? '#2c1a18' : '#e8707c'; if (sp === 'fukurou' || sp === 'uri') nose(g, sp, mood); else if (sp !== 'saru') { oval(g, 0, 4, 6.4, 4.4); g.fill(); } else { oval(g, -3, 5, 1.6); g.fill(); oval(g, 3, 5, 1.6); g.fill(); }
  const my = sp === 'uri' ? 5 : 0; if (sp === 'fukurou') { /* くちばしが口 */ } else g.save(), g.translate(0, my);
  if (sp === 'fukurou') { /* くちばしが口 */ } else if (mood === 2) { g.beginPath(); g.moveTo(-9, 12); g.quadraticCurveTo(0, 27, 9, 12); g.quadraticCurveTo(0, 15, -9, 12); g.closePath(); g.fillStyle = '#b8323c'; g.fill(); stroke(g, '#4a1a14', 2.6); } else if (mood === 1) { g.beginPath(); if (OMEGA[sp]) { g.moveTo(-9, 12.5); g.quadraticCurveTo(-5, 19.5, 0, 13); g.quadraticCurveTo(5, 19.5, 9, 12.5); } else { g.moveTo(-7, 14); g.quadraticCurveTo(0, 19, 7, 14); } g.lineCap = 'round'; stroke(g, '#4a1a14', 3.2); } else line(g, '#4a1a14', 4, -9, 20, 0, 11, 9, 20);
  if (sp !== 'fukurou') g.restore();
  for (const q of [-1, 1]) { g.fillStyle = mood ? 'rgba(255,110,100,0.5)' : 'rgba(255,60,40,0.6)'; oval(g, q * 37, 7, 8, 5); g.fill(); }
  if (sp === 'neko' || sp === 'risu') both(g, () => { line(g, 'rgba(60,40,40,0.55)', 2, 32, 12, 56, 8); line(g, 'rgba(60,40,40,0.55)', 2, 32, 17, 54, 20); });
  // かぶりもの
  if (trav) { form(g, () => { g.beginPath(); g.moveTo(-72, -36); g.quadraticCurveTo(-30, -62, 0, -92); g.quadraticCurveTo(30, -62, 72, -36); g.quadraticCurveTo(0, -54, -72, -36); g.closePath(); }, '#e2bc68', [-72, -92, 72, -36], { lw: 4, tex: () => { for (let i = -6; i <= 6; i++) line(g, 'rgba(130,86,26,0.45)', 2, 0, -92, i * 6, -66, i * 13, -36); } }); both(g, () => line(g, '#c8302a', 4, 44, -42, 46, 0, 22, 32)); }
  if (fest) { g.save(); g.scale(HW, 1); form(g, () => { g.beginPath(); g.moveTo(-54, -24); g.quadraticCurveTo(0, -50, 54, -24); g.lineTo(53, -36); g.quadraticCurveTo(0, -62, -53, -36); g.closePath(); }, '#f8f4ec', [-54, -58, 54, -24], { lw: 3.6 }); for (let i = 0; i < 6; i++) { g.fillStyle = '#d8402c'; oval(g, -40 + i * 16, -37 - S((i + 0.5) / 6 * 3.14) * 9, 3.4); g.fill(); } B(g, '#f8f4ec', [48, -36, 64, -46, 68, -34, 56, -26], { lw: 3 }); g.restore(); }
  if (old) { both(g, () => { oval(g, 21, -8, 14, 12.4); g.fillStyle = 'rgba(210,236,255,0.22)'; g.fill(); stroke(g, '#3a2c20', 3.6); }); line(g, '#3a2c20', 3.6, -8, -10, 8, -10); form(g, () => { g.beginPath(); g.moveTo(-12, 25); g.quadraticCurveTo(-8, 54, 2, 60); g.quadraticCurveTo(12, 48, 12, 25); g.closePath(); }, '#fffdf6', [-12, 25, 12, 60], { lw: 3 }); }
  if (kid) { B(g, '#e84c3c', [18, -62, 30, -74, 36, -62, 28, -54], { lw: 3 }); B(g, '#e84c3c', [18, -62, 4, -72, 2, -58, 12, -54], { lw: 3 }); O(g, '#ffd34a', 17, -62, 5, 5, 0, { lw: 2.4 }); } if (plain && !old) kazari(g, n, HW);
  if (kind === 'okawari') { B(g, '#fffaf0', [-22, 28, 0, 34, 22, 28, 20, 52, 0, 58, -20, 52], { lw: 3.2, lo: 0.16 }); }
  g.restore();
}
// 盤面へ: 足もと (x, y)。高さはおよそ 200*s
const cache = new Map(), BOX = 256, TOP = 140, Q = 0.62;
// state: 'wait' 立つ | 'walk' 'come' 'happy' 歩く | 'carry' | 'angry' | 'joy'
const ACT = { walk: 'walk', come: 'walk', happy: 'walk', carry: 'carry', angry: 'mad', joy: 'joy' };
export function guestSprite(g, x, y, s, n, kind, mood, f, state) {
  const act = ACT[state], step = f * (act === 'mad' ? 0.33 : 0.25) + n, beat = act ? Math.floor(step / 0.7854) & 7 : 0;
  const blink = (f + n * 57) % 220 < 7, sw = Math.round(S(f * 0.06 + n) * 2) / 2, key = `${n % 997}|${kind || ''}|${mood}|${blink ? 1 : 0}|${sw}${act ? act + beat : ''}`; let c = cache.get(key);
  if (!c) { if (cache.size > 150) cache.clear(); c = document.createElement('canvas'); c.width = c.height = Math.ceil(BOX * Q); const q = c.getContext('2d'); q.scale(Q, Q); q.translate(BOX / 2, TOP); guestArt(q, n, kind, mood, blink, sw, act ? { act, ph: beat * 0.7854 } : null); cache.set(key, c); }
  const hop = act === 'joy' ? Math.abs(S(f * 0.25)) * 3 : act ? Math.abs(S(step)) * 1.1 : 0, br = 1 + S(f * 0.06 + n) * 0.012, k = kind === 'kid' ? 0.8 : 1; g.save(); g.translate(x, y - hop); g.rotate(act ? S(step) * (act === 'mad' ? 0.07 : 0.045) : 0); g.scale(s * k * (2 - br), s * k * br); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, -BOX / 2, -TOP - 99, BOX, BOX); g.restore();
}
void css; void glow; void rr; void blob; void Y;
// 顔ぶれ帳の札。まだ来ていない種は影だけ
const kaoN = {}; for (let n = 3; n < 400; n++) { const s = speciesOf(n, ''); if (!kaoN[s]) kaoN[s] = n; }
export function paintKao(box, known) { for (const c of box.querySelectorAll('[data-kao]')) { const g = c.getContext('2d'), k = c.dataset.kao; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 150, 150); g.setTransform(0.72, 0, 0, 0.72, 75, k === 'shika' ? 88 : 79); /* 鹿は角が高いので下げる */ guestArt(g, kaoN[k], '', 2, false, 0); if (!known(k)) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(90,60,50,0.34)'; g.fillRect(0, 0, 150, 150); g.globalCompositeOperation = 'source-over'; } } }
