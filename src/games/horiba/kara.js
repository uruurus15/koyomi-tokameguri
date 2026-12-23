// kara.js — 大鐘をおおう岩の殻の絵。鐘の形にぴったり張りついた石の板で、割れるたびに一枚ずつはがれ落ちる（遊びには関わらない）
// 座標は鐘の絵（crew.js の drawBell）と同じ: 中心の上が原点、高さ 32
import { mk, css, mix, lite, dark, glow, poly, oval, stroke, h2 } from '../../core/art.js';
const S = Math.sin, C = Math.cos, ROWS = [-7.5, -1, 6, 13.4, 21, 28, 34], COLS = 4;
// 段ごとの石: 0 = 苔のついた山の石 / 1 = 紫水晶のはえた底の石
const TONE = [{ c: ['#a89a8c', '#8f8378', '#b8a690', '#9c8f88'], gap: '#2c1c1c', moss: '#7cb04c' }, { c: ['#8a80a8', '#74699a', '#9a8cb4', '#7e78a4'], gap: '#1c1430', gem: ['#c49cff', '#8cd4ff', '#ff9cd8'] }];
const half = y => (y < 0 ? 9.6 + (y + 7.5) * 0.55 : 13.6 + Math.pow(y / 34, 1.5) * 10.2);
function build(sd) {
  const V = ROWS.map((y, j) => Array.from({ length: COLS + 1 }, (_, i) => { const e = i === 0 || i === COLS, u = i / COLS * 2 - 1, w = half(y), o = (j % 2 ? 0.5 : -0.5) * (e ? 0 : 3.4); return [u * w + o + (h2(i, j, sd) - 0.5) * (e ? 2.4 : 4.2), y + (h2(i, j, sd + 3) - 0.5) * (j === 0 || j === ROWS.length - 1 ? 1.6 : 3)]; })), L = [];
  for (let j = 0; j < ROWS.length - 1; j++) for (let i = 0; i < COLS; i++) { const q = [V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]], z = h2(i, j, sd + 7); for (const P of z < 0.24 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : z < 0.42 ? [[q[0], q[1], q[3]], [q[1], q[2], q[3]]] : [q]) L.push(plate(P, L.length, sd, j)); }
  // はがれる順: ばらばらに。ただし裾の板は残りやすい
  L.map((p, i) => [h2(i, 41, sd) + p.cy * 0.006, p]).sort((a, b) => b[0] - a[0]).forEach(([, p], i, A) => { p.at = (i + 0.6) / A.length; }); return L;
}
function plate(P, id, sd, row) {
  const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length, Q = P.map(([x, y]) => { const d = Math.hypot(x - cx, y - cy) || 1; return [(x - cx) * (1 - 0.42 / d), (y - cy) * (1 - 0.42 / d)]; }), R = [];
  // 角をすこし落として、割れ石らしく
  Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], z = 0.12 + h2(id, i, sd) * 0.1; R.push([a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * z], [a[0] + (b[0] - a[0]) * (1 - z), a[1] + (b[1] - a[1]) * (1 - z)]); });
  const ox = (h2(id, 11, sd) - 0.5) * 1.4 - 0.3, oy = (h2(id, 12, sd) - 0.5) * 1.2 - 0.5, I = R.map(([x, y]) => [x * 0.6 + ox, y * 0.56 + oy]); return { id, cx, cy, R, I, row, tone: h2(id, 13, sd), r: Math.sqrt(R.reduce((a, [x, y]) => a + x * x + y * y, 0) / R.length) };
}
const flat = L => L.flat();
const BOX = 26, FINE = 9; // 板は一度だけ焼いて使い回す（とどめの寄りでもぼけない細かさ）
function drawPlate(g, p, T, st, hot, f) { // 原点は板の中心
  bake(p, T);
  g.drawImage(p.img.c, -BOX / 2, -BOX / 2, BOX, BOX); if (hot) { poly(g, flat(p.R)); stroke(g, `rgba(255,206,96,${0.6 + 0.4 * S(f * 0.3 + p.id)})`, 0.8); }
}
function bake(p, T) { if (p.img) return false; p.img = mk(BOX, BOX, FINE); p.img.g.translate(BOX / 2, BOX / 2); bakePlate(p.img.g, p, T); return true; }
function bakePlate(g, p, T) {
  const c = T.c[Math.floor(p.tone * 4) % 4], sh = 0.1 + (p.cx + 20) / 40 * 0.3; // 右へいくほど陰
  g.save(); g.translate(0.5, 0.9); poly(g, flat(p.R)); g.fillStyle = T.gap; g.globalAlpha *= 0.75; g.fill(); g.restore();
  for (let i = 0; i < p.R.length; i++) { const a = p.R[i], b = p.R[(i + 1) % p.R.length], c1 = p.I[i], d = p.I[(i + 1) % p.I.length], nx = b[1] - a[1], ny = a[0] - b[0], n = Math.hypot(nx, ny) || 1, l = (-nx * 0.55 - ny * 0.8) / n; poly(g, [a[0], a[1], b[0], b[1], d[0], d[1], c1[0], c1[1]]); g.fillStyle = l > 0 ? lite(c, l * 0.5) : dark(c, Math.min(0.72, -l * 0.5 + sh * 0.5)); g.fill(); }
  poly(g, flat(p.I)); const y0 = Math.min(...p.I.map(q => q[1])), y1 = Math.max(...p.I.map(q => q[1])), q = g.createLinearGradient(-2, y0, 2, y1); q.addColorStop(0, lite(c, 0.34 - sh * 0.4)); q.addColorStop(1, dark(c, sh * 0.5)); g.fillStyle = q; g.fill();
  poly(g, flat(p.R)); stroke(g, css(mix(T.gap, c, 0.12)), 0.55);
  for (let i = 0; i < 3; i++) { oval(g, (h2(p.id, i, 5) - 0.5) * p.r, (h2(p.id, i, 6) - 0.5) * p.r, 0.35 + h2(p.id, i, 8) * 0.3); g.fillStyle = i % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(20,10,20,0.35)'; g.fill(); }
  if (T.moss && (p.row < 1 || p.tone > 0.58)) for (let i = 0; i < p.R.length; i++) { // 上を向いたふちに沿って生える苔
    const a = p.R[i], b = p.R[(i + 1) % p.R.length], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if ((a[0] - b[0]) / n > -0.72) continue; const m = Math.max(2, Math.ceil(n / 1.1)); for (const [c, dy, z] of [[css(mix(T.moss, '#1c3014', 0.5)), 0.75, 1], [T.moss, 0.2, 0.92], [lite(T.moss, 0.34), -0.25, 0.5]]) for (let q = 0; q <= m; q++) { if (z < 0.6 && h2(p.id, q * 3 + i, 24) < 0.45) continue; const u = q / m, r = (0.7 + h2(p.id * 7 + i, q, 22) * 0.55) * z; oval(g, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + dy + (z < 1 ? 0 : h2(p.id, q, 23) * 0.8), r, r * 0.86); g.fillStyle = c; g.fill(); } }
  if (T.gem && p.tone > 0.6) { const k = T.gem[p.id % 3]; for (let i = 0; i < 3; i++) { g.save(); g.rotate((i - 1) * 0.55 + p.cx * 0.03); const h = 3.2 + h2(p.id, i, 31) * 2.4, w = 0.95; poly(g, [-w, 0.8, -w, -h * 0.62, 0, -h, w, -h * 0.62, w, 0.8]); g.fillStyle = css(mix(k, '#4c2c80', 0.2)); g.fill(); poly(g, [-w, 0.8, -w, -h * 0.62, 0, -h, 0.1, 0.8]); g.fillStyle = lite(k, 0.45); g.fill(); poly(g, [-w, 0.8, -w, -h * 0.62, 0, -h, w, -h * 0.62, w, 0.8]); stroke(g, 'rgba(50,20,90,0.7)', 0.35); g.restore(); } }
}
export function createKara() {
  let L = null, key = -1, off = new Map(); const start = st => { L = build(57 + st * 31); key = st; off = new Map(); };
  // k: 残り 0〜1 / hit: 削られている / won: 割れきった
  // 鐘の間へ着くまでに、一コマ一枚ずつ焼いておく（着いた瞬間に引っかからないように）
  draw.warm = st => { if (key !== st) start(st); for (const p of L) if (bake(p, TONE[st])) return; };
  return draw;
  function draw(g, st, k, f, hit, won) {
    if (key !== st) start(st); else if (k > 0.999 && off.size) off = new Map(); const T = TONE[st];
    const on = L.filter(p => { const keep = !won && p.at <= k + 1 / L.length * 0.4 && k > 0; if (!keep && !off.has(p.id)) off.set(p.id, f); return keep; }), loose = 2 / L.length;
    // 殻と鐘のすきまの影と、内からもれる光
    if (on.length) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 15, 30, '#ffb840', 0.18 + 0.4 * (1 - k)); g.restore(); }
    for (const p of on) { const hot = p.at > k - loose * 1.6, j = hit ? 0.35 : hot ? 0.16 : 0; g.save(); g.translate(p.cx + (j ? S(f * 1.7 + p.id * 2.1) * j : 0), p.cy + (j ? C(f * 1.9 + p.id) * j : 0)); drawPlate(g, p, T, st, hot && k < 0.999, f); g.restore(); }
    // 金のひび: 残った板にひろがる
    if (k < 0.9 && on.length) { for (const p of on) { if (h2(p.id, 51) > (0.95 - k) * 1.1) continue; const a = p.R[0], b = p.R[p.R.length >> 1], m = [(h2(p.id, 52) - 0.5) * p.r, (h2(p.id, 53) - 0.5) * p.r]; for (const [c, w] of [['rgba(120,50,10,0.8)', 1.1], [`rgba(255,220,120,${0.7 + 0.3 * S(f * 0.1 + p.id)})`, 0.55]]) { g.beginPath(); g.moveTo(p.cx + a[0], p.cy + a[1]); g.lineTo(p.cx + m[0], p.cy + m[1]); g.lineTo(p.cx + b[0], p.cy + b[1]); stroke(g, c, w); } } }
    // はがれ落ちる板: はじけて、回りながら床へ
    for (const [id, t0] of off) { const t = f - t0; if (t < 0 || t > 46) continue; const p = L[id], d = Math.sign(p.cx) || (id % 2 ? 1 : -1), vx = d * (0.35 + h2(id, 61) * 0.7) + p.cx * 0.02, y = p.cy + -1.1 * t + 0.062 * t * t, fl = 33, yy = y > fl ? fl - Math.abs(S((y - fl) * 0.12)) * 3 * Math.max(0, 1 - (y - fl) / 40) : y; g.save(); g.globalAlpha *= Math.min(1, (46 - t) / 14); g.translate(p.cx + vx * t, yy); g.rotate(d * t * 0.09 * (0.5 + h2(id, 62))); const z = 1 - t * 0.004; g.scale(z, z); drawPlate(g, p, T, st, false, f); g.restore(); if (t < 12) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, p.cx, p.cy, 9 * (1 - t / 12) + 3, '#ffe090', 0.8 * (1 - t / 12)); g.restore(); } }
  }
}
