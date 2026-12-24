// oyokoview.js — 第二形態のまわりの絵: 変身の繭、技の気配（降る黒い火・割れ目・爪あと・あぎと）、影の狐、水鏡のふちの火。決まりは oyoko.js
import { RX0, RX1, RY0 } from './core.js';
import { HEN, yami } from './oyoko.js';
import { POND } from './okunoin.js';
import { glow, oval, stroke, flame, puff, clamp01, h2, body } from '../../core/art.js';
import { yokoFight } from '../../yokobody.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, add = (g, fn) => { g.save(); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); }, ease = k => k * k * (3 - 2 * k), KURO = ['#ff3a5a', '#4a0a2c', '#12041a'];
// ---------- 変身 ----------
export function henFox(g, e, s, f) { // 白い妖狐がくずれ、水鏡からのびた黒い尾がまゆになって包む
  const t = s.hen ? s.hen.t : 0, w = clamp01((t - HEN.wrap + 14) / 44), X = e.x, Y = e.y + 13, sh = t > HEN.wrap ? S(t * 2.1) * (t - HEN.wrap) / 26 : 0; g.save(); if (w > 0) { oval(g, X, Y - 3, 66 * w, 21 * w); g.fillStyle = 'rgba(5,2,14,0.88)'; g.fill(); add(g, () => { for (let i = 0; i < 3; i++) { const k = (f * 0.022 + i / 3) % 1; oval(g, X, Y - 3, 66 * k * w, 21 * k * w); stroke(g, `rgba(255,60,96,${0.7 * (1 - k)})`, 1.2); } }); }
  g.save(); g.globalAlpha *= 1 - clamp01((t - HEN.wrap - 14) / 26); yokoFight(g, e, s, f); g.restore(); if (w <= 0) { g.restore(); return; }
  const last = clamp01((t - HEN.open + 26) / 26), H = 92 * ease(w), R = 40 + 5 * S(t * 0.4) * last; g.translate(X + sh, Y); add(g, () => { glow(g, 0, -H * 0.5, 90, '#ff3050', 0.35 + 0.5 * last); });
  for (let i = 0; i < 9; i++) { // 九本の黒い尾が、ねじれながら上でとじる
    const a = i / 9 * PI * 2 + t * 0.035, z = C(a), pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12, r = R * S(PI * Math.min(1, 0.16 + 0.84 * u)) ** 0.8, q = a + u * 2.2; pts.push([C(q) * r, -u * H + S(q) * r * 0.26]); }
    const wd = 15 * (0.8 + 0.2 * z); g.lineCap = 'round'; g.lineJoin = 'round'; const L = () => { g.beginPath(); pts.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); }; L(); stroke(g, '#05030c', wd + 3); L(); stroke(g, z > 0 ? '#241a46' : '#120c28', wd); L(); stroke(g, z > 0 ? 'rgba(120,92,190,0.5)' : 'rgba(60,44,110,0.4)', wd * 0.3); add(g, () => { L(); stroke(g, `rgba(255,64,96,${0.35 + 0.65 * last})`, 1.2 + 2.6 * last); if (last > 0.4) { L(); stroke(g, `rgba(255,244,224,${last - 0.3})`, 1.2 * last); } });
    const [x, y] = pts[12]; flame(g, x, y + 4, 9, 18 + S(f * 0.3 + i) * 4, f + i * 9, KURO); }
  for (let i = 0; i < 8; i++) { const a = f * 0.05 + i * 0.785, r = R + 26 - ((f * 0.7 + i * 13) % 30); puff(g, C(a) * r, -H * 0.4 + S(a) * r * 0.6, 14, '#0c0618', 0.6, i % 3); } g.restore();
}
export function henEvent(e, P, burst) {
  if (e.t === 'henFall') { P({ x: e.x, y: e.y - 8, ring: true, life: 40, size: 14, color: '#ffffff', grow: 3.4, add: true }); burst(e.x, e.y - 10, 30, '#cfe2ff', 3.2, 40, 2, true); return true; }
  if (e.t === 'henOpen') { for (const r of [3, 5, 7.4]) P({ x: e.x, y: e.y - 8, ring: true, life: 46, size: 18, color: r > 6 ? '#ff4060' : r > 4 ? '#ffb0a0' : '#ffffff', grow: r, add: true }); burst(e.x, e.y - 14, 60, '#ff4a60', 5.4, 56, 2.6, true); burst(e.x, e.y - 14, 40, '#3a1a5c', 4.2, 60, 4); return true; }
  return false;
}
// ---------- 水鏡のふちの黒い火 ----------
let ring = 0; export function rimFire(g, s, f, front) { const on = s.boss && s.boss.form === 2 && !s.boss.dead; if (!front) ring += ((on ? 1 : 0) - ring) * 0.04; if (ring < 0.02) return; const [X, Y, rx, ry] = POND, d = yami(s) ? 1 : 0.6; for (let i = 0; i < 46; i++) { const a = (i + 0.8 * h2(i, 1, 8)) / 46 * PI * 2, low = S(a) > 0.1; if (low !== !!front) continue; const h = (7 + 22 * h2(i, 3, 8) ** 2) * d * ring, x = X + C(a) * (rx + 3), y = Y + S(a) * (ry + 3); add(g, () => glow(g, x, y - 2, 11, '#ff2a4c', 0.35 * ring * d)); g.globalAlpha = 0.85 * ring; flame(g, x, y + 3, 5 + 5 * h2(i, 3, 8), h + S(f * 0.27 + i * 2) * 2.4, f * 1.1 + i * 13, KURO); g.globalAlpha = 1; } }
// ---------- 技の気配（床） ----------
const jag = (w, k, sd) => { const n = 11, a = Math.atan2(w.y2 - w.y1, w.x2 - w.x1), L = Math.hypot(w.x2 - w.x1, w.y2 - w.y1) * k, P = []; for (let i = 0; i <= n; i++) { const q = (h2(i, sd, 5) - 0.5) * 8 * (i && i < n ? 1 : 0); P.push([w.x1 + C(a) * L * i / n - S(a) * q, w.y1 + S(a) * L * i / n + C(a) * q]); } return P; };
export function yamiWarn(g, s, f) {
  for (const w of s.warns) { if (!w.yami) continue; const k = clamp01(1 - w.t / w.t0);
    if (w.crack) { const P = jag(w, Math.min(1, k * 1.5), Math.round(w.x2 + w.y2)), L = () => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); }; g.lineJoin = 'round'; g.lineCap = 'round'; L(); stroke(g, '#080310', 4.4); add(g, () => { L(); stroke(g, `rgba(255,80,90,${0.4 + 0.6 * k})`, 1.8); }); }
    if (w.claw) add(g, () => { const a = Math.atan2(w.y2 - w.y1, w.x2 - w.x1), L = Math.hypot(w.x2 - w.x1, w.y2 - w.y1) * k; for (const q of [-8, 0, 8]) { g.beginPath(); g.moveTo(w.x1 - S(a) * q, w.y1 + C(a) * q); g.lineTo(w.x1 + C(a) * L - S(a) * q, w.y1 + S(a) * L + C(a) * q); g.lineCap = 'round'; stroke(g, `rgba(255,236,220,${0.75 * k})`, 1.2); } });
    if (w.fall || w.bite) { oval(g, w.x, w.y, w.r * (0.3 + 0.6 * k), w.r * (0.3 + 0.6 * k)); g.fillStyle = `rgba(8,2,18,${0.5 * k})`; g.fill(); } }
}
// ---------- 技の気配（手前） ----------
const hits = []; export function yamiHit(w) { if (w.yami) hits.push({ w, t: 0 }); }
export function yamiFront(g, s, f) {
  for (const w of s.warns) { if (!w.yami) continue; const k = clamp01(1 - w.t / w.t0);
    if (w.fall && k > 0.3) { const q = (k - 0.3) / 0.7, y = w.y - 190 * (1 - q * q); add(g, () => glow(g, w.x, y - 6, 22, '#ff3a58', 0.6)); g.save(); g.translate(w.x, y); g.rotate(PI); g.restore(); flame(g, w.x, y + 7, 13, 34, f * 1.4 + w.x, KURO); g.fillStyle = '#fff0dc'; oval(g, w.x, y + 1, 2); g.fill(); }
    if (w.bite && k > 0.35) { const q = ease((k - 0.35) / 0.65), R = w.r; for (const d of [-1, 1]) for (let i = -3; i <= 3; i++) { const x = w.x + i * R * 0.27, b = w.y + d * R * Math.sqrt(1 - (i * 0.27) ** 2) * 0.92, h = (23 - Math.abs(i) * 3) * q; g.beginPath(); g.moveTo(x - 4.4, b); g.lineTo(x + 4.4, b); g.lineTo(x, b - d * h); g.closePath(); body(g, '#f4e6da', b - 14, b + 14, { lw: 0.8 }); } }
  }
  for (let i = hits.length - 1; i >= 0; i--) { const { w } = hits[i], t = ++hits[i].t; if (t > 22) { hits.splice(i, 1); continue; } const k = t / 22, a = 1 - k;
    if (w.crack) for (let j = 1; j < 9; j++) { const u = j / 9, x = w.x1 + (w.x2 - w.x1) * u, y = w.y1 + (w.y2 - w.y1) * u, h = 24 * S(PI * clamp01(k * 1.5 - u * 0.4)); if (h > 1) { g.globalAlpha = a; flame(g, x, y + 4, 10, h, f * 1.5 + j * 9, KURO); g.globalAlpha = 1; } }
    else if (w.fall) { g.globalAlpha = a; for (let j = 0; j < 7; j++) { const q = j * 0.898, r = w.r * (0.25 + 0.7 * k); flame(g, w.x + C(q) * r, w.y + S(q) * r * 0.8 + 3, 8, 17 * a + 4, f * 1.4 + j * 7, KURO); } g.globalAlpha = 1; add(g, () => glow(g, w.x, w.y, w.r * 1.5, '#ff5060', 0.6 * a)); }
    else if (w.claw) add(g, () => { const an = Math.atan2(w.y2 - w.y1, w.x2 - w.x1); for (const q of [-9, 0, 9]) { g.beginPath(); g.moveTo(w.x1 - S(an) * q, w.y1 + C(an) * q); g.lineTo(w.x2 - S(an) * q, w.y2 + C(an) * q); g.lineCap = 'round'; stroke(g, `rgba(255,60,90,${a})`, 3.4 * a + 0.2); } });
    else if (w.bite || w.kind === 'circle') add(g, () => { oval(g, w.x, w.y, w.r * (0.7 + k * 0.7)); stroke(g, `rgba(255,120,130,${a})`, 4 * a); }); }
}
export function yamiShot(g, q, f) { // 黒い火の玉: ふちが赤く光り、芯は闇
  add(g, () => glow(g, q.x, q.y, q.r * 3.4, '#ff2e50', 0.75)); g.save(); g.translate(q.x, q.y); g.rotate(Math.atan2(q.vy, q.vx) + PI * 1.5 + PI); flame(g, 0, q.r * 1.3, q.r * 2.9, q.r * 5, f * 1.4 + q.x, ['#d81a44', '#ff8a62', '#ffd8b0']); g.restore(); oval(g, q.x, q.y, q.r * 0.78); g.fillStyle = '#12041a'; g.fill(); stroke(g, '#fff0dc', 0.7);
}
// ---------- 影の狐 ----------
const pt = (a, b, k) => a + (b - a) * k;
export function kagegi(g, e, f, X, Y, face) { // 小さな影の狐。駆ける → 身をしずめる → 飛びぬける → 息をつく
  const w = e.kg ||= { x: e.x, y: e.y, ph: e.uid, d: 1, c: 0, o: [] }, v = Math.min(5, Math.hypot(e.x - w.x, e.y - w.y)); w.x = e.x; w.y = e.y; w.ph += v * 0.3; const aim = e.state === 'aim', rest = e.state === 'rest'; if (!rest) w.d = C(aim ? e.ang : face) >= 0 ? 1 : -1; w.c += ((aim ? 1 : 0) - w.c) * 0.25; const leap = rest && e.t < 12 ? 1 - e.t / 12 : 0, tire = rest && e.t > 14 ? 1 : 0, go = Math.min(1, v / 0.9);
  if (aim) { w.fx = X; w.fy = Y; } if (leap > 0 && w.fx != null) for (let i = 1; i < 6; i++) { const k = i / 6; g.globalAlpha = 0.5 * leap * k; flame(g, pt(w.fx, X, k), pt(w.fy, Y, k) + 7, 9, 17, f + i * 7, KURO); g.globalAlpha = 1; }
  g.save(); g.translate(X, Y + 8); add(g, () => glow(g, 0, -7, 21, '#ff2e50', 0.42)); g.fillStyle = 'rgba(4,2,12,0.5)'; oval(g, 0, 0, 10, 3); g.fill(); g.scale(w.d, 1); const c = w.c, by = -9 + c * 3.4 + tire * 1.2 + S(w.ph * 2) * 0.8 * go - leap * 6, tl = leap > 0 ? -0.1 : S(f * 0.12 + e.uid) * 0.2;
  for (const [i, a, L] of [[0, 2.75, 16], [1, 3.15, 18], [2, 3.5, 15]]) { const q = a + tl + (leap ? 0 : 0.25 * (i - 1)) + c * 0.35, x = -7 + C(q) * L, y = by - 1 + S(q) * L; g.beginPath(); g.moveTo(-6, by - 2); g.quadraticCurveTo(-7 + C(q - 0.5) * L * 0.6, by + S(q - 0.5) * L * 0.6 - 3, x, y); g.quadraticCurveTo(-7 + C(q + 0.4) * L * 0.6, by + S(q + 0.4) * L * 0.6 + 2, -6, by + 2); g.closePath(); g.fillStyle = '#1c1236'; g.fill(); stroke(g, '#ff4a62', 0.7); flame(g, x, y + 3, 4.6, 9, f * 1.3 + i * 9, KURO); }
  const leg = (x, q, far) => { const a = leap ? (x > 0 ? -0.5 : 0.6) : S(w.ph + q) * 0.75 * go, L = -by - 0.4, kx = x + S(a) * L * 0.55 + (x > 0 ? 0.8 : -1.2), ex = x + S(a) * L * (leap ? 1.5 : 1) + c * (x > 0 ? 3 : -2), ey = leap ? by + 5 : -Math.max(0, C(w.ph + q)) * 2.4 * go; g.beginPath(); g.moveTo(x, by + 1); g.quadraticCurveTo(kx, by + L * 0.5, ex, ey); g.lineCap = 'round'; stroke(g, '#05030c', 4); stroke(g, far ? '#120c26' : '#241a44', 2.6); g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + 2.2, ey); stroke(g, '#f4e0d4', 1.1); }; leg(5, 0.6, 1); leg(-5, PI + 0.6, 1); leg(6.4, PI, 0); leg(-6.4, 0, 0);
  g.beginPath(); g.moveTo(-9, by); g.bezierCurveTo(-8, by - 7, 2, by - 5 + c * 2, 8, by - 5 + c * 2); g.bezierCurveTo(11, by - 2, 9, by + 4, 4, by + 4); g.bezierCurveTo(-2, by + 2.4, -8, by + 5, -9, by); g.closePath(); g.fillStyle = '#1c1338'; g.fill(); stroke(g, '#05030c', 1); add(g, () => { for (const x of [-3, 0, 3]) { g.beginPath(); g.moveTo(x, by - 2); g.lineTo(x + 1, by + 2); stroke(g, '#ff4a62', 0.8); } }); for (let i = 0; i < 4; i++) { const x = -6 + i * 4; flame(g, x, by - 3 + c, 4, 7 + S(f * 0.3 + i) * 1.4, f + i * 8, KURO); }
  g.translate(10 + c * 1.6, by - 5 + c * 4 + tire * 2); g.rotate(-0.1 + c * 0.25 + tire * 0.25 - leap * 0.2); for (const [x, q] of [[-3.4, -0.35], [0.4, -0.1]]) { g.save(); g.translate(x, -3); g.rotate(q - leap * 0.6); g.beginPath(); g.moveTo(-2, 1); g.lineTo(0, -7.4); g.lineTo(2.2, 1); g.closePath(); g.fillStyle = '#241a44'; g.fill(); stroke(g, '#05030c', 0.8); g.restore(); }
  g.beginPath(); g.moveTo(-5, 0); g.bezierCurveTo(-5, -5, 1, -5.6, 4, -3); g.lineTo(9.6, 0.4); g.quadraticCurveTo(9.6, 2.4, 7, 2.6); g.quadraticCurveTo(0, 4.4, -4, 3.6); g.closePath(); const q = g.createLinearGradient(-4, 0, 9, 1); q.addColorStop(0, '#d8c4cc'); q.addColorStop(1, '#fffaf0'); g.fillStyle = q; g.fill(); stroke(g, '#05030c', 0.9); g.beginPath(); g.moveTo(-3, 1.6); g.lineTo(3, 1); stroke(g, '#e8213f', 0.9); add(g, () => glow(g, 2, -1, 6, '#ff3a50', 1)); g.beginPath(); g.moveTo(-0.4, -2.4); g.quadraticCurveTo(2.6, -2.4, 4.2, 0); g.quadraticCurveTo(1.4, 0.4, -0.4, -2.4); g.closePath(); g.fillStyle = '#ffd060'; g.fill(); stroke(g, '#05030c', 0.4); if (aim || leap) { g.beginPath(); g.moveTo(3, 3); g.lineTo(8, 5.6); g.lineTo(7.6, 2.6); g.closePath(); g.fillStyle = '#7a0c2c'; g.fill(); }
  g.restore();
}
void RX0; void RX1; void RY0;
