// okukabe.js — 掘ったあとの奥の壁に残る、昔の掘り場と地の底の名残り。掘れたますの分だけ見える（絵だけ。遊びには関わらない）
import { T, W, H, SURF, AIR, dep, ERA } from './data.js';
import { SS, mk, h2, lite, dark, glow, blob, poly, rr, oval, body, stroke } from '../../core/art.js';
const CW = 7, CH = 5, BW = CW * T, BH = CH * T, S = Math.sin, C = Math.cos;
const cv = (g, c, w, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.lineCap = 'round'; stroke(g, c, w); };
const wood = (g, x, y, w, h, c = '#a06c40', sd = 1) => { rr(g, x, y, w, h, 1); body(g, c, y, y + h, { hi: 0.34, lo: 0.42, lw: 0.9 }); g.save(); rr(g, x, y, w, h, 1); g.clip(); const v = h > w; for (let i = 0; i < 4; i++) { const k = (i + 0.5 + (h2(i, sd, 3) - 0.5) * 0.6) / 4; g.beginPath(); if (v) { g.moveTo(x + w * k, y); g.quadraticCurveTo(x + w * k + 0.9, y + h / 2, x + w * k, y + h); } else { g.moveTo(x, y + h * k); g.quadraticCurveTo(x + w / 2, y + h * k + 0.9, x + w, y + h * k); } stroke(g, 'rgba(50,24,10,0.35)', 0.5); } g.restore(); };
const lamp = (g, x, y, k = 1) => { g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.moveTo(0, -8); g.lineTo(0, -4); stroke(g, '#3a2214', 0.8); glow(g, 0, 1, 22, '#ffb050', 0.55); rr(g, -2.6, -4.6, 5.2, 1.6, 0.5); body(g, '#4a3020', -4.6, -3, { lw: 0.5 }); oval(g, 0, 1, 4.2, 4.6); body(g, '#ffc860', -4, 6, { hi: 0.6, lo: 0.2, lw: 0.7 }); for (const y0 of [-1, 1, 3]) cv(g, 'rgba(150,80,20,0.6)', 0.5, -3.9, y0, 0, y0 + 0.8, 3.9, y0); g.restore(); };
const stone = (g, x, y, r, c, sd) => { const p = []; for (let i = 0; i < 7; i++) { const a = i * 0.8976, q = r * (0.8 + h2(i, sd, 5) * 0.4); p.push(x + C(a) * q, y + S(a) * q * 0.8); } blob(g, p); body(g, c, y - r, y + r, { hi: 0.36, lo: 0.46, lw: 0.8 }); };
const crystal = (g, x, y, h, w, a, c) => { g.save(); g.translate(x, y); g.rotate(a); poly(g, [-w, 0, -w, -h * 0.72, 0, -h, w, -h * 0.72, w, 0]); g.fillStyle = c; g.fill(); poly(g, [-w, 0, -w, -h * 0.72, 0, -h, -w * 0.1, 0]); g.fillStyle = lite(c, 0.45); g.fill(); poly(g, [w * 0.4, 0, w * 0.4, -h * 0.82, w, -h * 0.72, w, 0]); g.fillStyle = dark(c, 0.35); g.fill(); poly(g, [-w, 0, -w, -h * 0.72, 0, -h, w, -h * 0.72, w, 0]); stroke(g, dark(c, 0.65), 0.7); g.restore(); };
const SHALLOW = [
  (g, d) => { // 昔の坑木と吊り灯
    for (const x of [14, 90]) { wood(g, x, 12, 8, 66, '#a06c40', x); for (const y of [26, 60]) { rr(g, x - 1, y, 10, 3, 0.8); body(g, '#6a5a50', y, y + 3, { lw: 0.5 }); } } poly(g, [22, 34, 40, 18, 44, 18, 22, 40]); body(g, '#8a5a34', 18, 40, { lw: 0.8 }); poly(g, [90, 34, 72, 18, 68, 18, 90, 40]); body(g, '#8a5a34', 18, 40, { lw: 0.8 }); wood(g, 6, 9, 100, 9, '#b07a48', 4); lamp(g, 56, 30, 1.25);
    for (let i = 0; i < 3; i++) { wood(g, 34 + i * 15, 66, 13, 12, '#8c5c36', i); } void d;
  },
  g => { // 大きな木の根
    for (const [c, w] of [['#3a1f12', 9], ['#8a5c38', 6.6], ['#c08a58', 1.6]]) { cv(g, c, w, 8, -4, 20, 26, 44, 34, 74, 44, 78, 84); cv(g, c, w * 0.72, 44, 34, 30, 52, 34, 84); cv(g, c, w * 0.66, 100, -4, 92, 22, 70, 42); cv(g, c, w * 0.42, 62, 40, 94, 46, 108, 66); cv(g, c, w * 0.34, 30, 24, 10, 36, 6, 58); cv(g, c, w * 0.3, 34, 60, 46, 70, 52, 84); }
  },
  g => { // はしごと、つるべの桶
    for (const x of [18, 36]) wood(g, x, -4, 4.4, 90, '#a87444', x); for (let i = 0; i < 7; i++) wood(g, 17, 4 + i * 12, 24, 3.4, '#c08c58', i); wood(g, 52, 6, 54, 7, '#8c5c36', 9); oval(g, 80, 16, 8, 8); body(g, '#7c6a5c', 8, 24, { lw: 0.9 }); oval(g, 80, 16, 3); body(g, '#3c2c24', 13, 19, { lw: 0.5 }); cv(g, '#d8bc84', 1.4, 73, 16, 72, 36, 73, 50); cv(g, '#d8bc84', 1.4, 87, 16, 88, 30, 87, 80); poly(g, [63, 50, 83, 50, 80, 68, 66, 68]); body(g, '#a87040', 50, 68, { hi: 0.36, lo: 0.4, lw: 0.9 }); for (const y of [54, 63]) { g.beginPath(); g.moveTo(64, y); g.lineTo(82, y); stroke(g, '#5a4a40', 1.3); } for (let i = 0; i < 4; i++) stone(g, 67 + i * 4.4, 49, 3.2, i % 2 ? '#d89a5c' : '#b8c0cc', i);
  },
  g => { // 忘れ物の棚
    wood(g, 12, 40, 88, 5, '#a87040', 2); wood(g, 12, 66, 88, 5, '#a87040', 5); for (const x of [14, 92]) wood(g, x, 26, 5, 56, '#8a5a34', x); for (const [x, y, r, c] of [[28, 33, 7, '#b86a44'], [44, 34.5, 5.4, '#6c8c9c'], [32, 59, 6.6, '#8a7a5c'], [80, 58.6, 7, '#a8543c']]) { blob(g, [x - r * 0.5, y - r, x - r, y - r * 0.2, x - r * 0.7, y + r, x + r * 0.7, y + r, x + r, y - r * 0.2, x + r * 0.5, y - r]); body(g, c, y - r, y + r, { hi: 0.42, lo: 0.4, lw: 0.9 }); rr(g, x - r * 0.62, y - r * 1.2, r * 1.24, r * 0.4, 0.8); body(g, lite(c, 0.25), y - r * 1.2, y - r * 0.8, { lw: 0.6 }); }
    poly(g, [58, 40, 62, 28, 78, 28, 82, 40]); body(g, '#e0c070', 28, 40, { hi: 0.4, lw: 0.9 }); cv(g, 'rgba(110,70,20,0.6)', 0.6, 60, 35, 70, 37, 80, 35); g.save(); g.translate(56, 60); g.rotate(-0.5); wood(g, -1.4, -12, 2.8, 24, '#b07a48', 3); cv(g, '#3c4048', 3.4, -10, -9, 0, -15, 10, -9); cv(g, '#b8c0cc', 1.8, -10, -9, 0, -15, 10, -9); g.restore(); lamp(g, 56, 22, 0.9);
  },
];
const bone = '#e8dabc';
const FOSSIL = [
  g => { // 大きな渦貝
    oval(g, 56, 42, 35, 33); body(g, '#cfae86', 8, 76, { hi: 0.36, lo: 0.44, lw: 1.2 }); for (const [w, c] of [[4.4, 'rgba(80,44,34,0.75)'], [1.3, '#f4e2c0']]) { g.beginPath(); for (let i = 0; i <= 110; i++) { const a = i * 0.17, r = 32 * Math.pow(0.915, a); g[i ? 'lineTo' : 'moveTo'](56 + C(a) * r - (w < 2 ? 0.9 : 0), 42 + S(a) * r * 0.95 - (w < 2 ? 0.9 : 0)); } stroke(g, c, w); } for (let i = 0; i < 26; i++) { const a = i * 0.2417, r0 = 33.5, r1 = 23; g.beginPath(); g.moveTo(56 + C(a) * r1, 42 + S(a) * r1 * 0.95); g.quadraticCurveTo(56 + C(a + 0.12) * 28, 42 + S(a + 0.12) * 27, 56 + C(a + 0.06) * r0, 42 + S(a + 0.06) * r0 * 0.95); stroke(g, 'rgba(90,52,38,0.45)', 1); }
  },
  g => { // 大魚の骨
    cv(g, '#5a3c34', 5, 22, 42, 60, 30, 96, 44); cv(g, bone, 3, 22, 42, 60, 30, 96, 44); for (let i = 0; i < 11; i++) { const k = i / 10, x = 32 + k * 56, y = 38 - S(k * 3.1) * 4 + k * 3, L = 18 - Math.abs(k - 0.3) * 17; for (const q of [-1, 1]) { cv(g, '#5a3c34', 3, x, y, x + 5, y + q * L * 0.6, x + 9, y + q * L); cv(g, bone, 1.6, x, y, x + 5, y + q * L * 0.6, x + 9, y + q * L); } } blob(g, [2, 44, 10, 30, 26, 28, 32, 42, 26, 56, 10, 54]); body(g, bone, 28, 56, { hi: 0.3, lo: 0.36, lw: 1 }); oval(g, 17, 38, 4.4); g.fillStyle = '#4a2c28'; g.fill(); for (let i = 0; i < 5; i++) poly(g, [4 + i * 4, 47, 6 + i * 4, 52, 8 + i * 4, 47]), g.fillStyle = '#4a2c28', g.fill(); poly(g, [94, 44, 110, 28, 105, 44, 110, 62]); body(g, bone, 28, 62, { hi: 0.3, lo: 0.36, lw: 0.9 });
  },
  g => { // 地の底に埋もれた肋骨
    cv(g, '#5a3c38', 9, -4, 70, 50, 56, 116, 68); cv(g, bone, 6, -4, 70, 50, 56, 116, 68); for (let i = 0; i < 6; i++) { const x = 12 + i * 17; for (const [c, w] of [['#5a3c38', 6], [bone, 3.8], ['rgba(255,255,255,0.35)', 1]]) cv(g, c, w, x, 64 - S(i / 5 * 3.1) * 4, x - 9, 30, x + 6, 8 + Math.abs(i - 2.5) * 3); }
  },
  g => { // 掘りかけの貝の層
    for (let i = 0; i < 22; i++) { const x = 12 + i * 4.2, y = 40 + S(x * 0.05) * 8 + (((i * 7) % 5) - 2) * 6, r = 4 + h2(i, 3, 9) * 5, c = ['#e0c4a4', '#c89a88', '#d8d0c0', '#b8a0b0'][i % 4]; g.save(); g.translate(x, y); g.rotate(h2(i, 4) * 6); g.beginPath(); g.moveTo(0, r * 0.8); g.quadraticCurveTo(-r * 1.3, 0, -r * 0.7, -r * 0.7); g.quadraticCurveTo(0, -r * 1.2, r * 0.7, -r * 0.7); g.quadraticCurveTo(r * 1.3, 0, 0, r * 0.8); g.closePath(); body(g, c, -r, r, { hi: 0.36, lo: 0.36, lw: 0.7 }); for (const k of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.moveTo(0, r * 0.7); g.lineTo(k * r, -r * 0.8); stroke(g, 'rgba(90,50,50,0.4)', 0.5); } g.restore(); }
  },
];
const DEEP = [
  g => { glow(g, 56, 50, 58, '#6090ff', 0.5); for (let i = 0; i < 13; i++) { const x = 8 + i * 8, k = 1 - Math.abs(i - 6) / 8; crystal(g, x, 80, 16 + k * 40 + h2(i, 7) * 12, 3.4 + k * 2.6, (i - 6) * 0.07 + (h2(i, 8) - 0.5) * 0.2, ['#5c8ce8', '#8c74e0', '#4cb4dc'][i % 3]); } }, // 水晶の林
  g => { blob(g, [-8, -8, 120, -8, 116, 16, 92, 22, 60, 17, 28, 23, -4, 16]); body(g, '#4c5482', -8, 22, { hi: 0.2, lo: 0.4, lw: 0.9 }); for (let i = 0; i < 12; i++) { const x = 4 + i * 9.6, L = 18 + h2(i, 3, 4) * 44, w = 4 + h2(i, 4, 4) * 2.4; blob(g, [x - w, -4, x + w, -4, x + w * 0.6, L * 0.5, x, L, x - w * 0.6, L * 0.5]); body(g, i % 2 ? '#7078a8' : '#5c6494', 0, L, { hi: 0.36, lo: 0.42, lw: 0.8 }); if (i % 3 === 1) { glow(g, x, L + 3, 7, '#8ae0ff', 0.6); oval(g, x, L + 2, 1.2, 1.7); g.fillStyle = '#c8f4ff'; g.fill(); } } }, // つらら石
  g => { // 岩に彫られた古い鳥居
    blob(g, [16, 74, 8, 44, 18, 14, 54, 5, 94, 13, 104, 44, 97, 75, 56, 79]); body(g, '#5a6090', 5, 79, { hi: 0.18, lo: 0.4, lw: 1 }); for (const [o, c] of [[1.2, 'rgba(20,20,50,0.8)'], [0, '#98a4d4']]) { g.fillStyle = c; for (const x of [32, 74]) { rr(g, x + o, 34 + o, 6, 46, 1); g.fill(); } rr(g, 26 + o, 40 + o, 60, 4.6, 1); g.fill(); poly(g, [18 + o, 22 + o, 56 + o, 27 + o, 94 + o, 22 + o, 90 + o, 32 + o, 56 + o, 34 + o, 22 + o, 32 + o]); g.fill(); } glow(g, 56, 62, 26, '#70d8ff', 0.5); oval(g, 56, 62, 7); stroke(g, '#a8f0ff', 1.3); cv(g, '#a8f0ff', 1.1, 52, 63, 56, 58, 60, 63);
  },
];
const EMBER = [
  g => { for (const [w, c] of [[5, 'rgba(40,6,6,0.8)'], [2.6, '#e05a24'], [0.9, '#ffe0a0']]) { cv(g, c, w, -4, 22, 24, 30, 36, 46, 52, 60, 84, 52); cv(g, c, w * 0.8, 36, 46, 30, 64, 40, 84); cv(g, c, w * 0.8, 84, 52, 100, 46, 116, 60); cv(g, c, w * 0.6, 62, 56, 66, 34, 84, 18); } glow(g, 48, 50, 50, '#ff6020', 0.4); },
  g => { for (let i = 0; i < 9; i++) { const x = 2 + i * 12.6, y = 8 + h2(i, 2, 7) * 28; poly(g, [x, y + 3, x + 3.4, y, x + 9.4, y, x + 12.6, y + 3, x + 12.6, 84, x, 84]); body(g, i % 2 ? '#6a4450' : '#54343e', y, 84, { hi: 0.26, lo: 0.5, lw: 0.9 }); for (let j = 0; j < 3; j++) { const q = y + 14 + j * 17 + h2(i, j) * 6; if (q < 80) cv(g, 'rgba(255,120,60,0.4)', 0.7, x, q, x + 6, q + 1.4, x + 12.6, q); } } }, // 柱の岩
];
const LIT = { 0: [56, 34, '#ffb050'], 3: [56, 26, '#ffb050'] };
// 絵の四辺は土の闇へ溶かす（端が四角く切れて見えないように）
function paint(id, d) { const a = mk(BW, BH), g = a.g; id(g, d); g.save(); g.globalCompositeOperation = 'destination-in'; for (const [x0, y0, x1, y1, k] of [[0, 0, BW, 0, 14 / BW], [0, 0, 0, BH, 12 / BH]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(k, '#000'); q.addColorStop(1 - k, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-1, -1, BW + 2, BH + 2); } g.restore(); return a; }
export const SETS = [SHALLOW, FOSSIL, DEEP, EMBER], paintWall = paint;
const setOf = d => (ERA === 2 ? (d < 150 ? FOSSIL : DEEP) : d < 40 ? SHALLOW : d < 95 ? FOSSIL : d < 155 ? DEEP : EMBER);
export function createWall() {
  const memo = new Map(), full = new Map(), M = document.createElement('canvas'); M.width = CW * 4 + 8; M.height = CH * 4 + 8; const mg = M.getContext('2d');
  // 埋蔵物・鐘の間・鈴のほこら・湯に重なる升は使わない。隣りあう升に同じ絵を置かない
  function spot(s, a, b) {
    const h = h2(a, b, s.seed % 997 + 3); if (h > 0.74) return null; const c0 = a * CW + Math.floor(h2(a, b, 11) * 3) - 1, r0 = SURF + 3 + b * (CH + 1) + Math.floor(h2(a, b, 12) * 2); if (r0 + CH >= Math.min(H - 1, s.hall.r0 - 1)) return null;
    for (const v of s.caves) { const B = v.box; if (c0 <= B.c1 && c0 + CW > B.c0 && r0 <= B.r1 && r0 + CH > B.r0) return null; } for (const [c, r, w] of [...s.suzu.map(q => [q.c - 1, q.r, 3]), [s.spring.c0, s.spring.r, 5]]) if (c < c0 + CW - 1 && c + w > c0 + 1 && r >= r0 && r <= r0 + CH) return null; const L = setOf(dep(r0 + 2)); return { c0, r0, L, k: (a + b * 2 + (s.seed % L.length)) % L.length, flip: h2(a, b, 13) > 0.5 };
  }
  return function draw(g, s, ox, oy, vw, vh, f) {
    const b0 = Math.max(0, Math.floor((oy / T - SURF - 4) / (CH + 1)) - 1), b1 = Math.floor(((oy + vh) / T - SURF) / (CH + 1)) + 1; for (const k of memo.keys()) { const b = Math.floor(k / 100); if (b < b0 - 2 || b > b1 + 2) memo.delete(k); }
    for (let b = b0; b <= b1; b++) for (let a = 0; a <= W / CW; a++) {
      const key = b * 100 + a; let m = memo.get(key); if (m === undefined || (m && m.s !== s)) { const q = spot(s, a, b); memo.set(key, m = q ? { ...q, s, h: null, n: 0, c: null } : { s, no: 1 }); } if (m.no) continue;
      const x = m.c0 * T - ox, y = m.r0 * T - oy; if (x > vw || x + BW < 0 || y > vh || y + BH < 0) continue;
      let h = 7, n = 0; for (let r = m.r0; r < m.r0 + CH; r++) for (let c = m.c0; c < m.c0 + CW; c++) { const v = c > 0 && c < W - 1 && s.g[r * W + c] === AIR; if (v) n++; h = (h * 3 + (v ? 1 : 2)) | 0; } if (n < 3) continue;
      if (m.h !== h) { m.h = h; m.c ||= mk(BW, BH); const id = m.L[m.k]; let art = full.get(id); if (!art) full.set(id, art = paint(id, dep(m.r0))); mg.clearRect(0, 0, 60, 40); mg.fillStyle = '#000'; for (let r = m.r0; r < m.r0 + CH; r++) for (let c = m.c0; c < m.c0 + CW; c++) if (c > 0 && c < W - 1 && s.g[r * W + c] === AIR) mg.fillRect((c - m.c0) * 4 + 4, (r - m.r0) * 4 + 4, 4, 4);
        const q = m.c.g; q.save(); q.setTransform(SS, 0, 0, SS, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, BW, BH); q.save(); if (m.flip) { q.translate(BW, 0); q.scale(-1, 1); } q.drawImage(art.c, 0, 0, BW, BH); q.restore(); q.globalCompositeOperation = 'destination-in'; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(M, -16, -16, M.width * 4, M.height * 4); q.restore(); }
      g.save(); g.globalAlpha = m.L === SHALLOW ? 0.5 : m.L === FOSSIL ? 0.54 : 0.48; g.drawImage(m.c.c, x, y, BW, BH); const l = m.L === SHALLOW && LIT[m.k]; if (l) { const lx = Math.floor(l[0] / T) + m.c0, ly = Math.floor(l[1] / T) + m.r0; if (s.g[ly * W + lx] === AIR) { g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; glow(g, x + l[0], y + l[1], 30 + S(f * 0.07 + a) * 1.5, l[2], 0.2); } } g.restore();
    }
  };
}
