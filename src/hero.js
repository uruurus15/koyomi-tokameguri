// hero.js — 小狐の巫女「こよみ」。どの場所でも、里でも、大きな立ち絵でも、この一つの絵を使う
// 単位: 足もと (0,0)、背の高さ約 28（耳の先まで）。cx = 左右の向き（-1〜1）、sy = 手前(1)〜奥(-1)
import { css, mix, lite, dark, glow, blob, poly, rr, oval, stroke as stroke0, clamp01 } from './core/art.js';

export const C = {
  hair: '#f5953f', hairD: '#c65f1e', hairL: '#ffc97c', tip: '#fff4e0', ear: '#5a2412', skin: '#ffeedd', skinD: '#f4c4a2', line: '#4a1a10',
  white: '#fffaf2', whiteD: '#cfc4dc', red: '#e23b3a', redD: '#8e1428', gold: '#ffcf52', fire: '#7fd0ff',
};
let LW = 1; const stroke = (g, c, lw, cap) => stroke0(g, c, lw * LW, cap); // 大きく描くときは線を細く
const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k, sin = Math.sin, cos = Math.cos;

const chain = (n, seg) => Array.from({ length: n }, (_, i) => ({ x: 0, y: (i + 1) * seg, vx: 0, vy: 0 }));
export function newHero() {
  return { f: null, x: 0, y: 0, tail: chain(6, 3), rib: [chain(3, 2), chain(3, 2)], lock: [{ x: 0, v: 0 }, { x: 0, v: 0 }], sl: { x: 0, y: 0, vx: 0, vy: 0 }, ph: 0, cx: 1, sy: 0.4, lean: 0, sq: 1, blink: 80, ear: 0, look: 0 };
}

// 1/60 秒ぶん揺れを進める
function tick(H, o, dx, dy, f) {
  const S = 0.9; dx = Math.max(-7, Math.min(7, dx)); dy = Math.max(-7, Math.min(7, dy));
  const tcx = o.cx ?? 1, tsy = o.sy ?? 0.4, tk = o.snapTurn ? 1 : 0.34; H.cx += (tcx - H.cx) * tk; H.sy += (tsy - H.sy) * tk;
  const cx = H.cx, side = Math.abs(cx), sp = Math.hypot(dx, dy);
  H.ph += (o.run ? 0.16 + sp * 0.075 : 0) * (o.pace || 1); if (!o.run) H.ph = Math.round(H.ph / Math.PI) * Math.PI * 0.12 + H.ph * 0.88;
  const st = o.pose; H.lean += (((st === 'dash' ? 0.42 : o.run && side > 0.5 ? Math.min(0.2, sp * 0.07) : 0) * Math.sign(cx || 1)) + (o.lean || 0) - H.lean) * 0.25;
  const sq = o.air ? 1 + Math.max(-0.08, Math.min(0.12, Math.abs(dy) * 0.022)) : o.land > 0 ? 1 - 0.18 * o.land : 1; H.sq += (sq - H.sq) * 0.4;
  // しっぽ: 腰から後ろ上へ反る。体の動きの逆に流れる
  const back = -(Math.sign(cx) || 1) * Math.max(0.25, side), wag = o.happy ? sin(f * 0.34) * 0.5 : sin(f * 0.055) * 0.16 + (o.run ? sin(H.ph) * 0.12 : 0);
  let px = 0, py = 0, an = 0, a = Math.atan2(-0.25 - (o.air ? dy * 0.16 : 0), back) , turn = (back < 0 ? 1 : -1) * 0.3;
  if (H.sy < -0.5) { const w = side < 0.35 ? 1 : back; a = Math.atan2(0.34, w); turn = (w < 0 ? 1 : -1) * 0.36; }
  for (let i = 0; i < 6; i++) {
    const n = H.tail[i]; n.x -= dx * S * 0.62; n.y -= dy * S * 0.62;
    const w = wag * (0.4 + i * 0.32); a += i === 0 ? 0 : i < 3 ? turn : -turn * 0.75; an = a + w; const L = 3.1, tx = px + cos(an) * L, ty = py + sin(an) * L;
    n.vx = (n.vx + (tx - n.x) * (0.3 - i * 0.028)) * 0.66; n.vy = (n.vy + (ty - n.y) * (0.3 - i * 0.028)) * 0.66; n.x += n.vx; n.y += n.vy;
    const d = Math.hypot(n.x - px, n.y - py) || 1; n.x = px + (n.x - px) / d * L; n.y = py + (n.y - py) / d * L; px = n.x; py = n.y;
  }
  for (const q of [0, 1]) { let rx = 0, ry = 0; H.rib[q].forEach((n, i) => {
    n.x -= dx * 0.7; n.y -= dy * 0.7; n.vx = (n.vx + (rx + back * 1.1 + (q ? 0.7 : -0.4) + sin(f * 0.09 + i + q) * 0.35 - n.x) * 0.2) * 0.76; n.vy = (n.vy + (ry + 1.7 - n.y) * 0.2) * 0.76; n.x += n.vx; n.y += n.vy;
    const d = Math.hypot(n.x - rx, n.y - ry) || 1, L = 2.1; n.x = rx + (n.x - rx) / d * L; n.y = ry + (n.y - ry) / d * L; rx = n.x; ry = n.y; }); }
  H.lock.forEach((l, i) => { l.x -= dx * 0.26; l.v = (l.v + (sin(f * 0.05 + i * 2) * 0.12 - l.x) * 0.22) * 0.78; l.x = Math.max(-2.6, Math.min(2.6, l.x + l.v)); });
  const s = H.sl; s.x -= dx * 0.4; s.y -= dy * 0.4; s.vx = (s.vx - s.x * 0.2) * 0.76; s.vy = (s.vy - s.y * 0.2) * 0.76; s.x = Math.max(-3, Math.min(3, s.x + s.vx)); s.y = Math.max(-3.4, Math.min(3, s.y + s.vy));
  if (--H.blink < 0) H.blink = 90 + ((f * 7919) % 160); if (H.ear > 0) H.ear--; else if ((f * 31) % 257 === 0) H.ear = 14;
}

// ---------- 部品 ----------
function drawTail(g, H, rx, ry, big, k = 1) {
  const P = [{ x: rx, y: ry }]; for (const n of H.tail) P.push({ x: rx + n.x * k, y: ry + n.y * k });
  const W = [1.4, 2.8, 4.2, 5, 4.4, 2.3, 0.1].map(v => v * k), L = [], R = [];
  for (let i = 0; i < 7; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(6, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d; L.push([P[i].x + nx * W[i], P[i].y + ny * W[i]]); R.push([P[i].x - nx * W[i], P[i].y - ny * W[i]]); }
  const path = () => { g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (let i = 1; i < 5; i++) g.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); g.quadraticCurveTo(L[5][0], L[5][1], P[6].x, P[6].y); g.quadraticCurveTo(R[5][0], R[5][1], (R[5][0] + R[4][0]) / 2, (R[5][1] + R[4][1]) / 2); for (let i = 4; i > 0; i--) g.quadraticCurveTo(R[i][0], R[i][1], (R[i][0] + R[i - 1][0]) / 2, (R[i][1] + R[i - 1][1]) / 2); g.lineTo(R[0][0], R[0][1]); g.closePath(); };
  path(); const gr = g.createLinearGradient(P[1].x, Math.min(P[3].y, P[4].y) - 5 * k, P[1].x, Math.max(P[2].y, P[4].y) + 5 * k); gr.addColorStop(0, C.hairL); gr.addColorStop(0.4, C.hair); gr.addColorStop(1, C.hairD); g.fillStyle = gr; g.fill();
  // 白い先（ぎざぎざの境）
  g.save(); path(); g.clip(); g.beginPath(); const m = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], ax = P[5].x - P[3].x, ay = P[5].y - P[3].y, al = Math.hypot(ax, ay) || 1, ux = ax / al, uy = ay / al;
  for (let i = 0; i <= 6; i++) { const q = m(L[4], R[4], i / 6 * 1.3 - 0.15), z = (i % 2 ? -1.7 : 0.9) * k; g[i ? 'lineTo' : 'moveTo'](q[0] + ux * z, q[1] + uy * z); }
  g.lineTo(R[6][0] + ux * 9 * k - uy * -9 * k, R[6][1] + uy * 9 * k + ux * -9 * k); g.lineTo(L[6][0] + ux * 9 * k + uy * -9 * k, L[6][1] + uy * 9 * k - ux * -9 * k); g.closePath(); g.fillStyle = C.tip; g.fill();
  // 光と影
  g.lineCap = 'round'; g.globalAlpha = 0.45; g.strokeStyle = '#ffe2a8'; g.lineWidth = 1.5 * k; const up = L[3][1] < R[3][1] ? L : R; g.beginPath(); g.moveTo(...m([P[1].x, P[1].y], up[1], 0.55)); g.quadraticCurveTo(...m([P[3].x, P[3].y], up[3], 0.6), ...m([P[4].x, P[4].y], up[4], 0.6)); g.stroke();
  if (big) { g.globalAlpha = 0.35; g.strokeStyle = C.hairD; g.lineWidth = 0.35 * k; for (let i = 1; i < 5; i++) for (const t of [0.25, 0.5, 0.75]) { const q = m(L[i], R[i], t), w = m(L[i + 1], R[i + 1], t + 0.05); g.beginPath(); g.moveTo(...q); g.quadraticCurveTo((q[0] + w[0]) / 2 + 0.4, (q[1] + w[1]) / 2, ...m(q, w, 0.75)); g.stroke(); } }
  g.restore(); path(); stroke(g, C.line, 0.62 * k);
}
function sleeve(g, sx, sy, hx, hy, H, w = 1, big) { // 肩から手へ。袂は下と外へ広がり、遅れて揺れる
  const dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; let nx = -uy, ny = ux; const out = Math.sign(sx) || 1; if (ny * 1.4 + nx * out * 0.8 < 0) { nx = -nx; ny = -ny; }
  const gx = H.sl.x * 0.7, gy = H.sl.y * 0.6, D = 3.9 * w, tx = hx - nx * 1.5 + ux * 0.5, ty = hy - ny * 1.5 + uy * 0.5, bx = hx + nx * D * 0.8 - ux * 0.5 + gx, by = hy + ny * D * 0.8 + D * 0.34 - uy * 0.5 + gy;
  g.beginPath(); g.moveTo(sx - nx * 1.5 - ux * 0.6, sy - ny * 1.5 - uy * 0.6); g.quadraticCurveTo(sx + dx * 0.5 - nx * 1.9, sy + dy * 0.5 - ny * 1.9, tx, ty);
  g.quadraticCurveTo(hx + ux * 1 + nx * 1, hy + uy * 1 + ny * 1, bx, by); g.quadraticCurveTo(bx - ux * 1.6 - 0.1, by - uy * 1.6 + 0.4, bx - ux * 2.6 - nx * 0.9, by - uy * 2.6 - ny * 0.9); g.quadraticCurveTo(sx + dx * 0.3 + nx * 2, sy + dy * 0.3 + ny * 2, sx + nx * 1.5, sy + ny * 1.5); g.closePath();
  const gr = g.createLinearGradient(0, Math.min(sy, hy) - 2, 0, Math.max(by, hy) + 0.6); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, C.white); gr.addColorStop(1, C.whiteD); g.fillStyle = gr; g.fill(); stroke(g, C.line, 0.55);
  g.beginPath(); g.moveTo(tx - ux * 0.75 + nx * 0.5, ty - uy * 0.75 + ny * 0.5); g.quadraticCurveTo(hx + ux * 0.2 + nx, hy + uy * 0.2 + ny, bx - ux * 0.9 - nx * 0.4, by - uy * 0.9 - 0.35); stroke(g, C.red, 0.7);
  if (big) { g.beginPath(); g.moveTo(sx + dx * 0.25 + nx * 0.6, sy + dy * 0.25 + ny * 0.6); g.quadraticCurveTo(sx + dx * 0.6 + nx * 1.4, sy + dy * 0.6 + ny * 1.4, bx - ux * 2 - nx * 1.4, by - uy * 2 - 1); stroke(g, 'rgba(120,100,150,0.4)', 0.35); }
}
function hand(g, x, y, claw, ang = 0) {
  oval(g, x, y, 1.25); g.fillStyle = C.skin; g.fill(); stroke(g, C.line, 0.45);
  if (claw) { g.save(); g.translate(x, y); g.rotate(ang); for (const q of [-0.9, 0, 0.9]) { g.beginPath(); g.moveTo(0.5, q - 0.42); g.quadraticCurveTo(2.4, q * 1.4 - 0.4, 3.3, q * 1.7 + 0.5); g.quadraticCurveTo(1.9, q * 1.3 + 0.5, 0.5, q + 0.42); g.closePath(); g.fillStyle = '#e6eefa'; g.fill(); stroke(g, '#46506a', 0.3); } g.beginPath(); g.moveTo(0.35, -1.25); g.lineTo(0.35, 1.25); stroke(g, '#8a94ac', 0.9); g.restore(); }
}
// 御幣の杖。先に狐火がともる
function staffAt(g, x, y, ang, f, fire = 1, big) {
  g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(-5.2, 0); g.lineTo(9.6, 0); stroke(g, C.line, 1.5); g.beginPath(); g.moveTo(-5, -0.1); g.lineTo(9.4, -0.1); stroke(g, '#c98a4c', 0.8);
  g.beginPath(); g.moveTo(8, -0.9); g.lineTo(8, 0.9); stroke(g, C.gold, 1);
  for (const q of [-1, 1]) { const s = sin(f * 0.12 + q) * 0.25; g.save(); g.translate(9, 0); g.rotate(q * 0.95 + s + (big ? 0 : 0)); g.beginPath(); g.moveTo(0, -0.9); g.lineTo(2.2, -1.1); g.lineTo(2, 0.1); g.lineTo(4.1, 0); g.lineTo(3.9, 1.2); g.lineTo(6, 1.1); g.lineTo(5.6, 2.7); g.lineTo(2.9, 2.6); g.lineTo(3, 1.5); g.lineTo(1, 1.5); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); stroke(g, '#7a5a78', 0.35); g.restore(); }
  if (fire > 0) { const w = 1 + sin(f * 0.21) * 0.1; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 11, 0, 9 * fire, '#3c9cff', 0.65); glow(g, 11, 0, 3.6 * fire * w, '#e8fbff', 0.9); g.restore(); }
  g.restore();
}
function face(g, H, o, fx, fy, cx, f, big) {
  const m = o.mood || (o.pose === 'hurt' ? 'hurt' : o.happy ? 'happy' : ''), bl = H.blink < 6 && !m, sp = 2.62 * (1 - 0.2 * Math.abs(cx)), ex = fx + cx * 1.15, ey = fy + 0.75;
  for (const q of [-1, 1]) {
    const far = q * cx < 0, x = ex + q * sp, w = far ? 1 - 0.26 * Math.abs(cx) : 1;
    g.fillStyle = 'rgba(255,110,96,0.34)'; oval(g, x + q * 0.75, ey + 2, 1.35 * w, 0.75); g.fill();
    if (m === 'hurt') { g.beginPath(); g.moveTo(x - q * -0.9, ey - 1); g.lineTo(x - q * 0.7, ey); g.lineTo(x - q * -0.9, ey + 0.9); stroke(g, C.line, 0.6); continue; }
    if (bl || m === 'sleep') { g.beginPath(); g.arc(x, ey - 0.2, 1.2 * w, 0.3, Math.PI - 0.3); stroke(g, C.line, 0.6); continue; }
    if (m === 'happy') { g.beginPath(); g.arc(x, ey + 0.8, 1.25 * w, Math.PI + 0.35, -0.35); stroke(g, C.line, 0.68); continue; }
    const rx = 1.5 * w, ry = m === 'fierce' ? 1.6 : 2.05;
    oval(g, x, ey, rx + 0.12, ry + 0.1); g.fillStyle = '#3a120c'; g.fill();
    const ig = g.createLinearGradient(0, ey - ry, 0, ey + ry); ig.addColorStop(0, '#6e1f12'); ig.addColorStop(0.5, '#c4501c'); ig.addColorStop(1, '#ffbe4a'); oval(g, x, ey + 0.12, rx * 0.84, ry * 0.86); g.fillStyle = ig; g.fill();
    g.fillStyle = '#2a0c0a'; oval(g, x + cx * 0.1, ey + 0.05, rx * 0.4, ry * 0.52); g.fill();
    g.fillStyle = '#ffffff'; oval(g, x - rx * 0.3, ey - ry * 0.4, rx * 0.4, ry * 0.31); g.fill(); if (big) { oval(g, x + rx * 0.34, ey + ry * 0.4, rx * 0.17); g.fill(); }
    { const fi = m === 'fierce', o1 = x + q * (rx + 0.42), i1 = x - q * (rx * 0.86); g.beginPath(); g.moveTo(i1, ey - ry * (fi ? 0.5 : 0.86)); g.quadraticCurveTo(x + q * 0.1, ey - ry * (fi ? 1.15 : 1.34), o1, ey - ry * (fi ? 0.95 : 0.28)); stroke(g, '#3a120c', 0.72); g.beginPath(); g.moveTo(o1 - q * 0.3, ey - ry * (fi ? 0.8 : 0.42)); g.lineTo(o1 + q * 0.34, ey - ry * (fi ? 1.05 : 0.5)); stroke(g, '#3a120c', 0.42);
      if (big) { g.beginPath(); g.moveTo(x - q * 0.9, ey - ry - (fi ? 0.75 : 1.35)); g.quadraticCurveTo(x + q * 0.2, ey - ry - (fi ? 1.25 : 1.75), x + q * 1.35, ey - ry - (fi ? 1.6 : 1.05)); stroke(g, C.hairD, 0.42); } }
  }
  const mx = ex + cx * 0.35, my = ey + 2.45; g.fillStyle = '#b8664a'; oval(g, mx, my - 0.95, 0.26, 0.16); g.fill();
  if (m === 'happy' || o.open) { g.beginPath(); g.moveTo(mx - 1.1, my - 0.2); g.quadraticCurveTo(mx, my + 2.2, mx + 1.1, my - 0.2); g.quadraticCurveTo(mx, my + 0.15, mx - 1.1, my - 0.2); g.closePath(); g.fillStyle = '#b02c30'; g.fill(); stroke(g, C.line, 0.38); }
  else if (m === 'hurt') { oval(g, mx, my + 0.4, 0.75, 0.65); g.fillStyle = '#a02830'; g.fill(); stroke(g, C.line, 0.35); }
  else { g.beginPath(); g.moveTo(mx - 0.85, my - 0.1); g.quadraticCurveTo(mx - 0.42, my + 0.5, mx, my); g.quadraticCurveTo(mx + 0.42, my + 0.5, mx + 0.85, my - 0.1); stroke(g, C.line, 0.4); }
  // 額の紅
  g.fillStyle = C.red; g.beginPath(); g.moveTo(fx + cx * 1.1, fy - 2.7); g.quadraticCurveTo(fx + cx * 1.1 + 0.55, fy - 1.9, fx + cx * 1.1, fy - 1.25); g.quadraticCurveTo(fx + cx * 1.1 - 0.55, fy - 1.9, fx + cx * 1.1, fy - 2.7); g.fill();
}

// o: { x, y, f, cx, sy, run, air, pose, k, aim, land, mood, happy, arts, staff, carry(g,x,y), scale, alpha }
// pose: '' | 'slash' | 'spin' | 'dash' | 'hurt' | 'cast' | 'dig' | 'climb' | 'carry' | 'chop' | 'up' | 'float' | 'sit'
export function drawHero(g, H, o) {
  const f = o.f || 0, S = o.scale || 1;
  if (H.f === null || Math.abs(f - H.f) > 30 || f < H.f) { H.cx = o.cx ?? 1; H.sy = o.sy ?? 0.4; H.x = o.x; H.y = o.y; if (H.f === null) for (let i = 0; i < 60; i++) tick(H, o, 0, 0, f); H.f = f; }
  const n = Math.min(4, Math.floor(f - H.f)); if (n > 0) { const dx = (o.x - H.x) / n / S, dy = (o.y - H.y) / n / S; for (let i = 0; i < n; i++) tick(H, o, dx, dy, f); H.f = f; H.x = o.x; H.y = o.y; }
  LW = S >= 2.4 ? 0.74 : 1; const cx = H.cx, sy = H.sy, d = cx >= 0 ? 1 : -1, back = sy < -0.5, side = Math.abs(cx) > 0.45, big = S >= 2.4, A = o.arts || {}, pose = o.pose || '', k = clamp01(o.k ?? 0), ph = H.ph;
  const run = o.run && !o.air, bob = run ? Math.abs(sin(ph)) * 1.15 : sin(f * 0.06) * 0.28, br = sin(f * 0.06) * 0.12;
  g.save(); g.translate(o.x, o.y); g.scale(S, S); if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  g.rotate(H.lean + (o.rot || 0)); g.scale(1 / Math.sqrt(H.sq), H.sq);
  const hip = -5.2 - bob, sh = -11 - bob, hy = -17.4 - bob - br, hx = cx * 0.9 + (pose === 'dash' ? d * 1.6 : 0);
  const tailNow = () => drawTail(g, H, -cx * 1.6, hip + 0.5, big);
  // 手の位置（前の手 = 杖の手、奥の手）
  const aim = o.aim ?? (back ? -1.2 : side ? (d > 0 ? 0 : Math.PI) : 1.2); let hf, hb, sa = null, fire = o.fire ?? 1;
  const sw = run ? sin(ph) : 0;
  hf = [d * 3.6 + cx * (1.8 + sw * 2.4), sh + 5.2 - (run ? Math.abs(sw) * 0.8 : 0)]; hb = [-d * 3.4 + cx * (0.6 - sw * 2.6), sh + 5.3 - (run ? Math.abs(sw) * 0.8 : 0)];
  if (o.air) { const u = Math.max(-1, Math.min(1, (o.vy ?? 0) / 4)); hf = [d * 5.2 + cx, sh + 2.6 - u * 2.6]; hb = [-d * 5.4 + cx * 0.4, sh + 3 - u * 3]; }
  sa = side ? (d > 0 ? -0.85 : Math.PI + 0.85) + (run ? -d * 0.25 + sw * 0.08 : 0) : (d > 0 ? -1.15 : -Math.PI + 1.15);
  if (pose === 'slash') { const e = 1 - (1 - k) ** 3, dir = o.flip ? -1 : 1, a = aim + dir * d * lerp(-1.9, 1.35, e); hf = [cos(a) * 5.4 + cx, sh + 2.4 + sin(a) * 4.4]; sa = a; hb = [-cos(aim) * 4 + cx * 0.6, sh + 3.4]; fire = 1.5; }
  else if (pose === 'spin') { const a = aim + k * TAU * 1.05 * d; hf = [cos(a) * 6, sh + 2.6 + sin(a) * 3.2]; sa = a; hb = [-cos(a) * 5, sh + 2.6 - sin(a) * 2.6]; fire = 1.8; }
  else if (pose === 'cast') { hf = [cos(aim) * 6.4, sh + 2 + sin(aim) * 5]; sa = aim; hb = [cos(aim) * 2.4 - d * 2, sh + 3.6]; fire = 1.7; }
  else if (pose === 'dash') { hf = [-d * 4.4, sh + 3.4]; sa = d > 0 ? Math.PI - 0.15 : 0.15; hb = [-d * 5.6, sh + 2.2]; }
  else if (pose === 'hurt') { hf = [d * 5.8, sh - 0.4]; hb = [-d * 5.8, sh - 0.2]; sa = -1.2 * d; }
  else if (pose === 'up') { hf = [d * 4.6, sh - 4.2]; hb = [-d * 4.8, sh - 4]; sa = -Math.PI / 2 + d * 0.3; fire = 1.6; }
  else if (pose === 'carry') { hf = [cx * 5.2 + (side ? 0 : 3.4), sh + 3.2 + sy * 0.8]; hb = [cx * 5 - (side ? 0 : 3.4), sh + 3.5 + sy * 0.8]; sa = null; }
  else if (pose === 'chop') { const c = Math.abs(sin(f * 0.42)); hf = [cx * 5 + (side ? 0 : 1.8), sh + 4.4 - c * 3.6 + sy]; hb = [cx * 4.6 - (side ? 0 : 2.2), sh + 4.6 + sy]; sa = null; }
  else if (pose === 'dig') { const a = aim, w = sin(f * 0.62), r1 = 4.4 + w * 2.4, r2 = 4.4 - w * 2.4; hf = [cos(a) * r1 - sin(a) * 1.9, sh + 3.2 + sin(a) * r1 + cos(a) * 1.9]; hb = [cos(a) * r2 + sin(a) * 1.9, sh + 3.2 + sin(a) * r2 - cos(a) * 1.9]; sa = null; }
  else if (pose === 'climb') { const c = Math.floor(f / 9) % 2; hf = [d * 4.8, sh - 1.4 + c * 2]; hb = [d * 4.6, sh + 1.6 - c * 2]; sa = null; }
  if (o.staff === false) sa = null;
  const kn = -d; // 奥の足が先
  // ---- 奥 ----
  if (!back) tailNow();
  if (sa !== null && back) staffAt(g, hf[0], hf[1], sa, f, fire, big);
  const armBack = () => { const s = -d * 2.7 + cx * 0.4; sleeve(g, s, sh + 1, hb[0], hb[1], H, 0.94, big); hand(g, hb[0], hb[1], A.claw, pose === 'dig' ? aim : Math.atan2(hb[1] - sh, hb[0] - s)); };
  const armFront = () => { const s = d * 2.5 - cx * 0.3; if (sa !== null && !back) staffAt(g, hf[0], hf[1], sa, f, fire, big); sleeve(g, s, sh + 1, hf[0], hf[1], H, 1, big); hand(g, hf[0], hf[1], A.claw, pose === 'dig' ? aim : sa ?? Math.atan2(hf[1] - sh, hf[0] - s)); };
  if (side || back) armBack(); if (back) armFront();
  // 足
  const foot = q => {
    let x = q * 1.9 * (side ? 0.72 : 1), y = 0; const p = ph + (q > 0 ? Math.PI : 0);
    if (run) { if (side) { x += cos(p) * 3.4 * d; y = -Math.max(0, sin(p)) * 2.8; } else y = -Math.max(0, sin(p)) * 2.4; }
    if (o.air) { x += side ? (q * d > 0 ? 1.8 : -2) * d : q * 0.4; y = q * d > 0 ? -2.3 : -0.4; } if (pose === 'dash') { x = -d * (2.6 + (q > 0 ? 2.8 : 0)); y = q > 0 ? -0.8 : -2.2; } if (pose === 'sit') { x = d * 3 + q; y = -0.4; }
    g.beginPath(); g.moveTo(q * 1.6, hip + 2); g.lineTo(x, y - 1.6); stroke(g, C.line, 2.5); g.beginPath(); g.moveTo(q * 1.6, hip + 2); g.lineTo(x, y - 1.6); stroke(g, C.skinD, 1.6);
    const fw = side ? 2.1 : 1.55; g.beginPath(); g.ellipse(x + d * (side ? 0.6 : 0), y - 1.05, fw, 1.25, 0, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); stroke(g, C.line, 0.5); g.beginPath(); g.moveTo(x - fw + d * (side ? 0.6 : 0) + 0.2, y - 0.05); g.lineTo(x + fw + d * (side ? 0.6 : 0) - 0.2, y - 0.05); stroke(g, '#7a2a1c', 0.75); g.beginPath(); g.moveTo(x + d * (side ? 0.9 : 0) - 0.7, y - 1.9); g.lineTo(x + d * (side ? 1.4 : 0) + 0.3, y - 0.7); stroke(g, C.red, 0.42);
  };
  foot(kn); foot(-kn);
  // 袴（膝丈でふわりと広がる）
  const fl = -H.sl.x * 0.35 + (run && side ? -cx * 0.9 : 0), hb0 = -1.9 - bob * 0.4 - Math.min(0, H.sl.y) * 0.5, ww = side ? 5.2 : 5.9;
  g.beginPath(); g.moveTo(-3.1, hip - 2.2); g.bezierCurveTo(-3.8, hip, -ww + fl * 0.5, hip + 1.5, -ww + fl, hb0); const hem = 6; for (let i = 0; i < hem; i++) { const x0 = lerp(-ww, ww, i / hem) + fl, x1 = lerp(-ww, ww, (i + 1) / hem) + fl; g.quadraticCurveTo((x0 + x1) / 2, hb0 + 1.15 + sin(ph * 2 + i) * (run ? 0.35 : 0), x1, hb0 + (i === 2 ? 0.35 : 0)); }
  g.bezierCurveTo(ww + fl * 0.5, hip + 1.5, 3.8, hip, 3.1, hip - 2.2); g.closePath(); const rg = g.createLinearGradient(0, hip - 2, 0, hb0 + 1); rg.addColorStop(0, '#f2564a'); rg.addColorStop(0.45, C.red); rg.addColorStop(1, C.redD); g.fillStyle = rg; g.fill(); stroke(g, '#4a0c14', 0.6);
  g.beginPath(); for (const i of [1, 2, 3, 4, 5]) { const t = i / 6; g.moveTo(lerp(-2.6, 2.6, t), hip - 1); g.quadraticCurveTo(lerp(-3.4, 3.4, t), hip + 1, lerp(-ww, ww, t) + fl, hb0 + 0.4); } stroke(g, 'rgba(96,8,24,0.55)', 0.42);
  if (big) { g.beginPath(); g.moveTo(-ww + fl + 0.7, hb0 - 0.6); g.quadraticCurveTo(fl, hb0 + 0.6, ww + fl - 0.7, hb0 - 0.6); stroke(g, 'rgba(255,207,82,0.75)', 0.35); }
  // 白衣
  const tw = side ? 3.1 : 3.5; g.beginPath(); g.moveTo(-tw + 0.2, hip - 1.4); g.quadraticCurveTo(-tw - 0.5, sh + 2.6, -tw + 0.4, sh + 0.2); g.quadraticCurveTo(0, sh - 1.5, tw - 0.4, sh + 0.2); g.quadraticCurveTo(tw + 0.5, sh + 2.6, tw - 0.2, hip - 1.4); g.closePath(); const wg = g.createLinearGradient(-tw, sh, tw, hip); wg.addColorStop(0, '#ffffff'); wg.addColorStop(0.6, C.white); wg.addColorStop(1, C.whiteD); g.fillStyle = wg; g.fill(); stroke(g, C.line, 0.55);
  if (!back) { const c0 = cx * 1.1; g.beginPath(); g.moveTo(-2.1 + c0 * 0.4, sh - 0.4); g.lineTo(c0 + 0.5, hip - 2); g.moveTo(2.1 + c0 * 0.4, sh - 0.4); g.lineTo(c0 - 0.4, hip - 2.6); stroke(g, C.red, 0.95); g.beginPath(); g.moveTo(-1.5 + c0 * 0.4, sh - 0.3); g.lineTo(c0 + 0.35, hip - 3); stroke(g, '#fff', 0.35); }
  rr(g, -tw + 0.1, hip - 2.5, tw * 2 - 0.2, 1.9, 0.6); g.fillStyle = '#c4242e'; g.fill(); stroke(g, '#4a0c14', 0.45); rr(g, -tw + 0.3, hip - 1.75, tw * 2 - 0.6, 0.45, 0.2); g.fillStyle = C.gold; g.fill();
  if (back) { for (const q of [-1, 1]) { g.beginPath(); g.moveTo(0, hip - 1.8); g.quadraticCurveTo(q * 3.6, hip - 4.6, q * 3.7, hip - 1.4); g.quadraticCurveTo(q * 2, hip - 0.8, 0, hip - 1.8); g.fillStyle = C.red; g.fill(); stroke(g, '#4a0c14', 0.45); } }
  // 腰の灯籠（大灯を覚えてから）
  if (A.lamp) { const lx = -d * 3.9 + H.sl.x * 0.5, ly = hip + 1.5; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, lx, ly, 9, '#ff9a30', 0.6 + 0.1 * sin(f * 0.13)); g.restore(); rr(g, lx - 1.3, ly - 1.5, 2.6, 3.1, 0.9); g.fillStyle = '#ffd678'; g.fill(); stroke(g, C.line, 0.45); g.beginPath(); g.moveTo(lx - 1, ly - 1.6); g.lineTo(lx + 1, ly - 1.6); g.moveTo(lx - 1, ly + 1.7); g.lineTo(lx + 1, ly + 1.7); stroke(g, '#3a2018', 0.7); }
  if (!side && !back) armBack();
  if (o.carry && back) o.carry(g, cx * 5, sh + 2.4);
  // ---- 頭 ----
  g.save(); g.translate(hx, hy); g.rotate((o.tilt || 0) + (run ? sin(ph * 2) * 0.02 : 0) + H.lean * -0.55);
  const ribbon = () => { const bx = -cx * 4.4, by = 3; for (const q of [0, 1]) { const R = H.rib[q]; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + R[0].x, by + R[0].y, bx + R[1].x, by + R[1].y); g.lineTo(bx + R[2].x, by + R[2].y); stroke(g, '#5a0e14', 1.9, 'butt'); g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + R[0].x, by + R[0].y, bx + R[1].x, by + R[1].y); g.lineTo(bx + R[2].x, by + R[2].y); stroke(g, C.red, 1.15, 'butt'); }
    for (const q of [-1, 1]) { g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + q * 1.6, by - 2.7, bx + q * 3.3, by - 1.7); g.quadraticCurveTo(bx + q * 3.5, by + 0.9, bx + q * 2.9, by + 1.3); g.closePath(); g.fillStyle = C.red; g.fill(); stroke(g, '#5a0e14', 0.4); } oval(g, bx, by, 0.95); g.fillStyle = C.gold; g.fill(); stroke(g, '#6a3a08', 0.35); };
  if (!back) ribbon();
  // 後ろ髪
  const l0 = H.lock[0].x, l1 = H.lock[1].x;
  g.beginPath(); g.moveTo(-6.3, -1); g.bezierCurveTo(-7.3, 2.6, -6.9 + l0 * 0.4, 5, -5.9 + l0, 6.7); g.quadraticCurveTo(-4.2 + l0 * 0.6, 5.5, -3 + l0 * 0.5, 6.4); g.quadraticCurveTo(-1 + l0 * 0.3, 5, 0.6, 6.1); g.quadraticCurveTo(2.4 + l1 * 0.3, 5.1, 3.6 + l1 * 0.5, 6.5); g.quadraticCurveTo(4.9 + l1 * 0.6, 5.6, 6 + l1, 6.6); g.bezierCurveTo(6.9 + l1 * 0.4, 5, 7.3, 2.6, 6.3, -1); g.closePath(); g.fillStyle = css(mix(C.hairD, C.hair, 0.25)); g.fill(); stroke(g, C.line, 0.6);
  // 耳
  for (const q of (cx > 0 ? [-1, 1] : [1, -1])) {
    const far = q * cx < 0 ? 0.9 : 1, tw2 = H.ear > 0 && q > 0 ? sin(H.ear * 0.9) * 0.16 : 0, droop = pose === 'hurt' || o.mood === 'sad' ? 0.6 : pose === 'dash' ? 0.35 : 0; g.save(); g.translate(q * 3.9 - cx * 0.7, -3.6); g.rotate(q * (0.2 + droop) + tw2 - H.sl.x * 0.03); g.scale(far * 0.92, 0.88);
    const ear = () => { g.beginPath(); g.moveTo(-2.7, 1); g.bezierCurveTo(-2.7, -2.4, -1.4, -5.4, q * 0.7, -7.4); g.bezierCurveTo(1.7, -5.4, 2.8, -2.4, 2.7, 1); g.closePath(); };
    ear(); const eg = g.createLinearGradient(0, -7.4, 0, 1); eg.addColorStop(0, C.ear); eg.addColorStop(0.26, C.ear); eg.addColorStop(0.42, C.hair); eg.addColorStop(1, C.hair); g.fillStyle = eg; g.fill(); stroke(g, C.line, 0.62);
    if (!back) { g.beginPath(); g.moveTo(-1.4 + cx * 0.4, 0.6); g.bezierCurveTo(-1.4 + cx * 0.4, -2, -0.6, -3.7, q * 0.35 + cx * 0.2, -4.9); g.bezierCurveTo(0.8, -3.6, 1.5 + cx * 0.4, -2, 1.4 + cx * 0.4, 0.6); g.closePath(); g.fillStyle = '#ffdcc4'; g.fill(); g.beginPath(); g.moveTo(-0.9 + cx * 0.4, 0.8); g.lineTo(-0.3 + cx * 0.3, -1.9); g.lineTo(0.2 + cx * 0.3, 0.2); g.lineTo(0.7 + cx * 0.3, -1.5); g.lineTo(1.1 + cx * 0.4, 0.8); g.fillStyle = '#fff8ee'; g.fill(); }
    g.restore();
  }
  const skull = () => { g.beginPath(); g.moveTo(-6.4, 0.6); g.bezierCurveTo(-6.9, -4.6, -3.8, -6.8, 0, -6.8); g.bezierCurveTo(3.8, -6.8, 6.9, -4.6, 6.4, 0.6); };
  if (back) {
    skull(); g.bezierCurveTo(6.8, 4, 5.6 + l1 * 0.5, 5.6, 4.8 + l1, 7); g.quadraticCurveTo(3.2, 5.8, 2 + l1 * 0.4, 7.3); g.quadraticCurveTo(0.6, 6, -0.6, 7.4); g.quadraticCurveTo(-2.4, 5.9, -3.6 + l0 * 0.6, 7); g.quadraticCurveTo(-6.6 + l0 * 0.4, 5, -6.4, 0.6); g.closePath(); const bg = g.createLinearGradient(0, -7, 0, 7); bg.addColorStop(0, C.hairL); bg.addColorStop(0.35, C.hair); bg.addColorStop(1, C.hairD); g.fillStyle = bg; g.fill(); stroke(g, C.line, 0.62);
    g.beginPath(); for (const x of [-3.4, -1.2, 1.2, 3.4]) { g.moveTo(x * 0.6, -4); g.quadraticCurveTo(x * 1.2, 0, x, 5); } stroke(g, 'rgba(150,64,16,0.45)', 0.42); g.beginPath(); g.ellipse(0, -3, 4.2, 1.5, 0, Math.PI + 0.3, -0.3); stroke(g, 'rgba(255,236,190,0.75)', 0.9); ribbon();
  } else {
    // 顔
    const fx = cx * 1.05, fy = 1.1; g.beginPath(); g.moveTo(fx - 5, fy - 2.6); g.bezierCurveTo(fx - 5.5, fy + 1.6, fx - 3.7 + cx * 0.5, fy + 4.4, fx + cx * 0.9, fy + 4.7); g.bezierCurveTo(fx + 3.7 + cx * 0.5, fy + 4.4, fx + 5.5, fy + 1.6, fx + 5, fy - 2.6); g.quadraticCurveTo(fx, fy - 6, fx - 5, fy - 2.6); g.closePath();
    const fg = g.createLinearGradient(0, fy - 4, 0, fy + 5); fg.addColorStop(0, '#f9d2b4'); fg.addColorStop(0.32, C.skin); fg.addColorStop(0.75, C.skin); fg.addColorStop(1, C.skinD); g.fillStyle = fg; g.fill(); stroke(g, C.line, 0.55);
    face(g, H, o, fx, fy, cx, f, big);
    // 横の髪
    for (const q of [-1, 1]) { const l = q < 0 ? l0 : l1, x = q * 5.7 - cx * 0.4; g.beginPath(); g.moveTo(x - 0.9, -2); g.bezierCurveTo(x - 1.4, 3, x - 0.9 + l * 0.7, 5.8, x - q * 0.5 + l * 1.3, 8.2); g.bezierCurveTo(x + 1.3 + l * 0.8, 5.8, x + 1.4, 3, x + 0.9, -2); g.closePath(); g.fillStyle = C.hair; g.fill(); stroke(g, C.line, 0.52); g.beginPath(); g.moveTo(x - 0.95 + l * 0.6, 4.6); g.lineTo(x + 1.1 + l * 0.6, 4.6); stroke(g, C.red, 0.9, 'butt'); }
    // 前髪
    const s = cx * 1.3; skull(); g.quadraticCurveTo(6.2, 2, 5.6 + s * 0.2, 2.6); g.quadraticCurveTo(5.4, 0.2, 4.6 + s * 0.4, -1.8); g.quadraticCurveTo(4.3 + s * 0.5, -0.8, 3.5 + s * 0.7, -0.3); g.quadraticCurveTo(3 + s * 0.8, -2, 1.7 + s, -3); g.quadraticCurveTo(1.1 + s, -1.4, -0.4 + s, -0.7); g.quadraticCurveTo(-0.3 + s, -2, -0.9 + s, -3); g.quadraticCurveTo(-1.9 + s * 0.9, -1.2, -3.4 + s * 0.7, -0.4); g.quadraticCurveTo(-3.8 + s * 0.6, -1.2, -4.1 + s * 0.5, -1.9); g.quadraticCurveTo(-5 + s * 0.3, 0.2, -5.6 + s * 0.2, 2.6); g.quadraticCurveTo(-6.2, 2, -6.4, 0.6); g.closePath();
    const hg = g.createLinearGradient(0, -7, 0, 2.5); hg.addColorStop(0, C.hairL); hg.addColorStop(0.42, C.hair); hg.addColorStop(1, css(mix(C.hair, C.hairD, 0.5))); g.fillStyle = hg; g.fill(); stroke(g, C.line, 0.6);
    g.beginPath(); g.ellipse(s * 0.5, -3.1, 4.6, 1.7, 0, Math.PI + 0.42, -0.42); stroke(g, 'rgba(255,244,210,0.85)', 0.95, 'butt'); if (big) { g.beginPath(); for (const x of [-4.6, -2.6, -0.4, 1.9, 4.1]) { g.moveTo(s * 0.5 + x * 0.35, -5.9); g.quadraticCurveTo(s * 0.7 + x * 0.85, -4, s * 0.8 + x, -1.9); } stroke(g, 'rgba(170,72,16,0.5)', 0.3); }
  }
  g.restore();
  // ---- 手前 ----
  if (!back) { if (o.carry) o.carry(g, cx * 5.6, sh + 2.2 + sy * 1.4); armFront(); if (o.carry && !side) hand(g, hb[0], hb[1], A.claw, 0); }
  if (back) tailNow();
  g.restore();
}
