// actors.js — 灯守・敵・ボス・弾・拾い物の絵（すべて手続き描画。大きさと位置は当たり判定に合わせる）
import { T, cx, cy, clamp } from './core.js';
import { snap, css, lite, dark, mix, glow, shadow, puff, blob, poly, rr, oval, body, ball, eye, stroke, flame, h2 } from '../../core/art.js';
import { bossSprite } from '../../bossart.js';

const TAU = 6.2832;
// ---------- 灯守 ----------
export function lampLit(g, x, y, sc, c, f) { // 手さげランタン（つり手の所が原点）
  g.save(); g.translate(x, y); g.scale(sc, sc);
  g.beginPath(); g.arc(0, 1.2, 1.5, Math.PI, 0); stroke(g, '#2a2024', 0.6);
  poly(g, [-2.2, 1.7, 0, 0.6, 2.2, 1.7]); g.fillStyle = '#6b4a30'; g.fill(); stroke(g, '#1e1418', 0.4);
  rr(g, -1.9, 1.7, 3.8, 4.4, 0.7); const gr = g.createRadialGradient(0, 4.2, 0.2, 0, 4.2, 2.7); gr.addColorStop(0, '#fffbe6'); gr.addColorStop(0.45, css(c)); gr.addColorStop(1, dark(c, 0.45)); g.fillStyle = gr; g.fill(); stroke(g, '#1e1418', 0.45);
  g.beginPath(); g.moveTo(0, 1.8); g.lineTo(0, 2.7); g.moveTo(-1.9, 6.1); g.lineTo(1.9, 6.1); stroke(g, '#3c2a20', 0.7);
  flame(g, 0, 5.7, 1.7, 2.7 + Math.sin(f * 0.3) * 0.3, f, ['#ff9a30', '#ffe070', '#ffffff']); g.restore();
}
// 斬りの三日月。a0→a1 の弧、先ほど太い
export function crescent(g, x, y, r, a0, a1, w, k, c) {
  const n = 14; g.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + (a1 - a0) * t; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } for (let i = n; i >= 0; i--) { const t = i / n, a = a0 + (a1 - a0) * t, q = r - w * Math.sin(Math.pow(t, 0.8) * Math.PI); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = css(c, k); g.fill();
}

// ---------- 敵 ----------
const PAL = { crawler: { moss: '#8a6a3c', crystal: '#4f74b8', forge: '#b8542c', dawn: '#a0606c', abyss: '#54488c' }, bat: { moss: '#6a5490', crystal: '#4a5cb0', forge: '#8a3c48', dawn: '#905880', abyss: '#584494' } };
export function drawFoe(g, e, s, f, th) {
  const nm = s.def.theme, white = e.flash > 0 && e.flash % 4 < 2, C = c => (white ? '#ffffff' : c), L = white ? { line: 0.1 } : {}, dir = e.face || 1, X = e.x + (e.shakeX || 0), Y = e.y, mx = X + e.w / 2, by = Y + e.h, sd = (e.sx || 0) * 1.7;
  const ground = !['bat', 'wisp', 'hotaru', 'rock', 'jet'].includes(e.type) && !(e.type === 'drop' && e.state < 2);
  if (ground && e.onGround !== false) shadow(g, mx, by - 0.2, e.w * 0.55, 1.8, 0.35);
  g.save(); g.translate(snap(mx), snap(by));
  switch (e.type) {
    case 'crawler': {
      g.scale(dir, 1); if (e.kid) g.scale(0.66, 0.66); const c = C(e.kid ? lite(PAL.crawler[nm], 0.22) : PAL.crawler[nm]); g.strokeStyle = C('#1c1418');
      for (let i = 0; i < 4; i++) { const a = Math.sin(f * 0.28 + sd + i * 1.7) * 1.3; g.beginPath(); g.moveTo(-4 + i * 2.7, -3); g.lineTo(-5 + i * 2.9 + a * 0.4, -1.6); g.lineTo(-5 + i * 2.9 + a, 0); stroke(g, C('#241a1e'), 0.95); }
      ball(g, 5.3, -4, 2.6, C(dark(PAL.crawler[nm], 0.35)), { ry: 2.4, ...L }); // 頭
      g.beginPath(); g.moveTo(6.4, -5.8); g.quadraticCurveTo(8.4, -8.4, 9.4, -7.6); g.moveTo(5.4, -6.2); g.quadraticCurveTo(6.6, -9.4, 7.8, -9.2); stroke(g, C('#241a1e'), 0.5);
      g.beginPath(); g.moveTo(-7.6, -2.4); g.bezierCurveTo(-8, -8.2, -4, -10.8, -0.4, -10.6); g.bezierCurveTo(3.6, -10.4, 5.6, -7, 5.4, -2.4); g.quadraticCurveTo(-1, -1.3, -7.6, -2.4); g.closePath(); body(g, c, -11, -1.5, { hi: 0.42, lo: 0.48, lw: 0.65, ...L });
      if (!white) { g.beginPath(); g.moveTo(-1.6, -10.4); g.quadraticCurveTo(-3, -6, -2.2, -2); g.moveTo(2.4, -9.6); g.quadraticCurveTo(2.3, -6, 2.7, -2); stroke(g, dark(c, 0.5), 0.5); for (const [x, y, r] of [[-4.6, -6.4, 1.15], [0, -7.6, 1.2], [0.4, -4.2, 0.9], [-4.6, -3.5, 0.7], [3.9, -5.4, 0.7]]) { g.fillStyle = css(th.top2, 0.75); oval(g, x, y, r, r * 0.8); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.5)'; oval(g, -3, -9, 1.9, 0.6, -0.4); g.fill(); }
      glow(g, 6.4, -4.4, 3.2, '#ffc860', 0.6); eye(g, 6.4, -4.4, 0.85, C('#ffe490'), false); eye(g, 6.7, -4.3, 0.4, '#3a1808', false); break;
    }
    case 'drop': {
      if (e.state === 0) { const ay = Math.floor(e.anchorY / 16) * 16 - 16 - by; g.beginPath(); g.moveTo(0, ay); g.lineTo(0, -9); stroke(g, 'rgba(230,232,250,0.6)', 0.45); }
      const c = C(nm === 'crystal' ? '#46488e' : nm === 'forge' ? '#7a3434' : nm === 'abyss' ? '#3e3270' : '#5c3a5c'), mv = e.state === 2 ? Math.sin(f * 0.4 + sd) : Math.sin(f * 0.06 + sd) * 0.4;
      for (const d of [-1, 1]) for (let k = 0; k < 4; k++) { const y0 = -6.5 + k * 1.1, q = (k % 2 ? mv : -mv) * 1.1; g.beginPath(); g.moveTo(d * 2.4, y0); g.quadraticCurveTo(d * (5 + k * 0.3), y0 - 4 + k + q, d * (7.3 - k * 0.5), y0 + 1.6 + k * 1.2 + q); stroke(g, C('#1e141f'), 1); }
      ball(g, 0, -6.4, 4.6, c, { ry: 4.2, ...L }); if (!white) { poly(g, [0, -9.6, 1.4, -7.4, 0, -5.2, -1.4, -7.4]); g.fillStyle = css(th.top2, 0.7); g.fill(); }
      ball(g, 0, -2.9, 2.5, C(dark(c, 0.25)), { ry: 2.1, ...L }); for (const [x, y, r] of [[-1.1, -3.1, 0.6], [1.1, -3.1, 0.6], [-0.4, -4.1, 0.35], [0.4, -4.1, 0.35]]) { glow(g, x, y, r * 4, '#ff4030', 0.7); g.fillStyle = '#ff6a50'; oval(g, x, y, r); g.fill(); } break;
    }
    case 'puff': {
      const sw = e.state === 1 ? 1 + 0.45 * (1 - e.t / 42) + 0.06 * Math.sin(f * 0.9) : 1 + 0.04 * Math.sin(f * 0.08 + sd), r = 5.7 * sw, hot = e.state === 1 && f % 6 < 3, c = C(hot ? '#f4d8ff' : '#b088cc');
      for (const x of [-3, 0, 3]) { g.beginPath(); g.moveTo(x * 0.5, -3); g.quadraticCurveTo(x, -1.5, x * 1.3, 0); stroke(g, C('#5a3a68'), 1.4); }
      if (e.state === 1) glow(g, 0, -r - 1, r * 2.4, '#e0a8ff', 0.5); ball(g, 0, -r - 0.6, r, c, L);
      if (!white) for (let i = 0; i < 9; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 9) * r * 0.82; g.fillStyle = i % 2 ? 'rgba(250,232,255,0.75)' : 'rgba(110,64,140,0.45)'; oval(g, Math.cos(a) * q, -r - 0.6 + Math.sin(a) * q, 0.75 * sw); g.fill(); }
      for (const x of [-1.8, 1.8]) eye(g, x, -r + 0.2, 0.9, '#2c1836'); g.beginPath(); g.arc(0, -r + 1.4, 0.8, 0.2, Math.PI - 0.2); stroke(g, '#2c1836', 0.4); break;
    }
    case 'slime': {
      const k = (e.squash || 0) / 8, q = e.onGround ? 1 + k * 0.35 + 0.04 * Math.sin(f * 0.2 + sd) : 0.85, w = e.w * q * 0.56, h = e.h / q * (e.onGround ? 1.05 : 1.25);
      g.beginPath(); g.moveTo(-w, 0); g.bezierCurveTo(-w * 1.25, -h * 0.75, -w * 0.62, -h, 0, -h); g.bezierCurveTo(w * 0.62, -h, w * 1.25, -h * 0.75, w, 0); g.quadraticCurveTo(0, 0.9, -w, 0); g.closePath();
      const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, C('rgba(214,250,140,0.92)')); gr.addColorStop(0.5, C('rgba(132,206,84,0.86)')); gr.addColorStop(1, C('rgba(46,120,66,0.95)')); g.fillStyle = gr; g.fill(); stroke(g, C('#1d4a30'), 0.65);
      if (!white) { g.fillStyle = 'rgba(30,90,50,0.45)'; oval(g, 0, -h * 0.34, w * 0.42, h * 0.24); g.fill(); g.fillStyle = 'rgba(255,255,255,0.85)'; oval(g, -w * 0.42, -h * 0.72, w * 0.2, h * 0.1, -0.5); g.fill(); g.fillStyle = 'rgba(255,255,255,0.4)'; oval(g, w * 0.5, -h * 0.3, w * 0.08, h * 0.12); g.fill(); for (let i = 0; i < 3; i++) { const t = (f * 0.01 + i * 0.33) % 1; g.fillStyle = `rgba(235,255,200,${0.6 * (1 - t)})`; oval(g, (i - 1) * w * 0.4, -h * 0.75 * t, 0.5); g.fill(); } }
      const er = e.mini ? 0.7 : 1; for (const x of [-1.9, 1.9]) eye(g, (x + dir * 1.1) * er, -h * 0.5, er, '#12301e'); break;
    }
    case 'hopper': {
      g.scale(dir, 1); const cr = e.onGround ? 1 : 0, y = cr ? 0 : -1.5, c = C('#6c9c3e');
      for (const x of [-4, 3.4]) { g.beginPath(); g.moveTo(x, -4 + y); g.quadraticCurveTo(x - 3.8, -5.5 + y + cr * 2, x - (cr ? 2 : 3), cr ? -0.8 : 1.2); stroke(g, C('#2c4420'), 2.5); g.beginPath(); g.moveTo(x, -4 + y); g.quadraticCurveTo(x - 3.8, -5.5 + y + cr * 2, x - (cr ? 2 : 3), cr ? -0.8 : 1.2); stroke(g, C('#5c8a38'), 1.5); g.beginPath(); g.moveTo(x - (cr ? 2.6 : 4), cr ? -0.5 : 1.4); g.lineTo(x + (cr ? 1 : -1), cr ? -0.5 : 1.9); stroke(g, C('#2c4420'), 1.2); }
      g.beginPath(); g.moveTo(-5.6, -3 + y); g.bezierCurveTo(-6.6, -8 + y, -2.6, -11.4 + y, 1.6, -11 + y); g.bezierCurveTo(6, -10.6 + y, 7, -6.8 + y, 5.8, -3.4 + y); g.quadraticCurveTo(0, -0.7 + y, -5.6, -3 + y); g.closePath(); body(g, c, -11.5 + y, -1.5 + y, { hi: 0.45, lw: 0.65, ...L });
      if (!white) { g.beginPath(); g.moveTo(-3.4, -2.6 + y); g.quadraticCurveTo(1, -5 + y, 5.4, -3.8 + y); g.quadraticCurveTo(0.6, -1 + y, -3.4, -2.6 + y); g.fillStyle = 'rgba(236,240,190,0.8)'; g.fill(); for (const [x, yy, r] of [[-3, -8, 1.1], [-1, -9.8, 0.7], [-4.2, -5.6, 0.7]]) { g.fillStyle = 'rgba(40,74,32,0.6)'; oval(g, x, yy + y, r); g.fill(); } }
      ball(g, 3.1, -9.8 + y, 2.6, C('#fffbe8'), { hi: 0.2, lo: 0.18, ...L }); g.fillStyle = '#e8a820'; oval(g, 3.7, -9.8 + y, 1.55); g.fill(); eye(g, 4, -9.8 + y, 1, '#181410'); g.beginPath(); g.moveTo(2.2, -4.9 + y); g.quadraticCurveTo(4.4, -4 + y, 6, -5.4 + y); stroke(g, '#24381a', 0.5); break;
    }
    case 'bat': {
      const c = C(PAL.bat[nm]), rest = e.state === 0, w = rest ? 0 : Math.sin(f * 0.42 + sd); g.translate(0, -5);
      if (rest) { g.scale(1, -1); g.translate(0, 1); }
      for (const d of [-1, 1]) { g.beginPath(); if (rest) { g.moveTo(d * 1, -3); g.bezierCurveTo(d * 5, -3, d * 5, 3, d * 1.6, 6); g.lineTo(d * 0.6, 3); } else { const y = -w * 6.5; g.moveTo(d * 1.6, -2); g.quadraticCurveTo(d * 5.5, y - 4, d * 11, y); g.quadraticCurveTo(d * 9.2, y + 1.6, d * 8.4, y * 0.6 + 4.2); g.quadraticCurveTo(d * 6.6, y * 0.5 + 1.6, d * 5.2, y * 0.35 + 4.2); g.quadraticCurveTo(d * 3.8, 1.6, d * 1.6, 3); } g.closePath(); body(g, C(dark(c, 0.22)), -6, 6, { hi: 0.32, lw: 0.55, ...L }); if (!rest && !white) { g.beginPath(); g.moveTo(d * 1.8, -1); g.lineTo(d * 8.6, -w * 4 + 3.6); g.moveTo(d * 1.8, -1); g.lineTo(d * 5.3, -w * 2.4 + 3.6); stroke(g, dark(c, 0.55), 0.35); } }
      ball(g, 0, 0, 3.5, c, { ry: 3.9, ...L }); for (const d of [-1, 1]) { poly(g, [d * 0.7, -3, d * 2.9, -6.4, d * 3, -1.9]); body(g, c, -6.4, -2, { lw: 0.45, ...L }); poly(g, [d * 1.4, -3.4, d * 2.5, -5.2, d * 2.5, -2.8]); g.fillStyle = 'rgba(240,150,170,0.6)'; g.fill(); }
      if (rest) { g.beginPath(); g.moveTo(-1.8, 0); g.lineTo(-0.7, 0.2); g.moveTo(0.7, 0.2); g.lineTo(1.8, 0); stroke(g, '#1c1424', 0.45); } else { for (const x of [-1.3, 1.3]) { glow(g, x, -0.4, 3, '#ff5a6a', 0.7); eye(g, x, -0.4, 0.8, '#ffd0c8', false); eye(g, x, -0.3, 0.42, '#a01828', false); } poly(g, [-1, 1.6, -0.6, 2.9, -0.2, 1.6]); g.fillStyle = '#fff'; g.fill(); poly(g, [0.2, 1.6, 0.6, 2.9, 1, 1.6]); g.fill(); } break;
    }
    case 'spitter': {
      g.scale(dir, 1); const pf = e.t < 18 ? 1.14 + 0.05 * Math.sin(f * 0.8) : 1 + 0.02 * Math.sin(f * 0.07 + sd), c = C(nm === 'crystal' ? '#5678d8' : nm === 'forge' ? '#c85434' : '#b84a78');
      g.beginPath(); g.moveTo(-3.2, 0); g.bezierCurveTo(-2.4, -3, -3.2, -5.4, -2.6, -7.6); g.lineTo(3.2, -7.6); g.bezierCurveTo(3.4, -5, 2.8, -3, 3.8, 0); g.closePath(); body(g, C('#eadcc2'), -8, 0, { lo: 0.3, lw: 0.6, ...L });
      g.beginPath(); g.moveTo(-8.4 * pf, -6); g.bezierCurveTo(-8.4 * pf, -12.6 * pf, -3.6, -14.8 * pf, 0, -14.8 * pf); g.bezierCurveTo(3.8, -14.8 * pf, 8.4 * pf, -12.6 * pf, 8.4 * pf, -6); g.quadraticCurveTo(0, -3.6, -8.4 * pf, -6); g.closePath(); body(g, c, -15, -4, { hi: 0.42, lo: 0.4, lw: 0.7, ...L });
      if (!white) { g.beginPath(); g.moveTo(-7.6 * pf, -5.8); g.quadraticCurveTo(0, -3.7, 7.6 * pf, -5.8); g.quadraticCurveTo(0, -5.4, -7.6 * pf, -5.8); g.fillStyle = 'rgba(255,232,214,0.7)'; g.fill(); for (const [x, y, r] of [[-4.4, -9, 1.7], [0.4, -12, 1.4], [4.4, -8.8, 1.3], [-1, -7.8, 0.8], [6.4, -7, 0.7]]) { g.fillStyle = 'rgba(255,244,230,0.92)'; oval(g, x * pf, y * pf, r, r * 0.85); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.45)'; oval(g, -4 * pf, -12.3 * pf, 2, 0.8, -0.5); g.fill(); }
      eye(g, 0.4, -3.6, 0.85); eye(g, 2.7, -3.6, 0.75); oval(g, 2, -1.6, e.t < 18 ? 1.2 : 0.6); g.fillStyle = '#5a2030'; g.fill(); break;
    }
    case 'knight': {
      g.scale(dir, 1); const st = e.state, w = Math.sin(f * 0.16 + sd) * (Math.abs(e.vx) > 0.1 ? 1 : 0), c = C('#7c84a0');
      for (const [x, a] of [[-2.4, w], [2.4, -w]]) { rr(g, x - 1.6 + a, -4.6, 3.2, 4.6, 0.8); body(g, C('#454b62'), -5, 0, { lw: 0.5, ...L }); }
      rr(g, -5.2, -12.4, 10, 8.8, 2.4); body(g, c, -13, -3, { hi: 0.4, lw: 0.65, ...L }); if (!white) { g.beginPath(); g.moveTo(-5, -7.4); g.lineTo(4.6, -7.4); stroke(g, dark(c, 0.5), 0.6); g.fillStyle = '#d8a848'; oval(g, 0, -7.4, 1); g.fill(); g.beginPath(); g.moveTo(-0.2, -12); g.lineTo(-0.2, -8.4); stroke(g, dark(c, 0.35), 0.4); }
      ball(g, -4, -11.4, 2.3, C('#8c94b0'), { ry: 2, ...L });
      g.beginPath(); g.moveTo(-1.6, -17.2); g.bezierCurveTo(-5.6, -21, -8.4, -17.4, -7.6, -13.4 + Math.sin(f * 0.1) * 0.5); g.bezierCurveTo(-6.4, -15.8, -4.4, -16, -2.4, -15); g.closePath(); body(g, C('#b83c40'), -20, -13, { lw: 0.5, ...L });
      rr(g, -4, -18, 8.8, 7.4, 3); body(g, C('#a4acc6'), -18.4, -10.6, { hi: 0.5, lo: 0.42, lw: 0.65, ...L }); rr(g, -0.9, -15.4, 5.9, 1.9, 0.6); g.fillStyle = '#12101a'; g.fill(); const ec = st === 1 || st === 3 ? '#ff5a38' : '#ffd070'; glow(g, 2.7, -14.5, 4.6, ec, 0.85); g.fillStyle = css(ec); oval(g, 1.4, -14.5, 0.75, 0.55); g.fill(); oval(g, 3.7, -14.5, 0.75, 0.55); g.fill();
      const low = st === 2; g.save(); g.translate(low ? 5 : 7, low ? -3.6 : -7.6); if (low) g.rotate(1.1); g.beginPath(); g.moveTo(-2.4, -6.6); g.quadraticCurveTo(0, -7.6, 2.4, -6.6); g.lineTo(2.4, 1.6); g.quadraticCurveTo(1.7, 5.4, 0, 7); g.quadraticCurveTo(-1.7, 5.4, -2.4, 1.6); g.closePath(); body(g, C('#4e587c'), -7, 7, { hi: 0.5, lw: 0.7, ...L }); if (!white) { stroke(g, '#c8a860', 0.5); g.fillStyle = '#e8c870'; poly(g, [0, -3.6, 1.2, -1, 0, 2.6, -1.2, -1]); g.fill(); } g.restore(); break;
    }
    case 'hotaru': {
      const fl = e.state === 1, wf = Math.sin(f * (fl ? 1.2 : 0.5)); g.translate(0, -5); g.scale(dir, 1); g.globalCompositeOperation = 'lighter'; glow(g, -1, 1.5, 17, '#ffc840', 0.55 + Math.sin(f * 0.15) * 0.2); g.globalCompositeOperation = 'source-over';
      for (const d of [-1, 1]) { g.save(); g.translate(0.4, -2); g.rotate(-0.5 + d * 0.35 - wf * 0.5); oval(g, -3.2, -1.8, 4, 1.5, 0.5); g.fillStyle = 'rgba(255,252,226,0.72)'; g.fill(); stroke(g, 'rgba(255,220,140,0.8)', 0.3); g.restore(); }
      ball(g, -1.8, 1, 3.1, '#ffd850', { hi: 0.8, lo: 0.1, ry: 2.6, line: 0.45 }); ball(g, 2, -0.8, 2.1, '#5a3a20', {}); eye(g, 2.9, -1.1, 0.7); g.beginPath(); g.moveTo(3, -2.6); g.quadraticCurveTo(4.6, -4.6, 5.4, -4); stroke(g, '#3a2418', 0.4); break;
    }
    case 'wisp': {
      const hot = nm === 'forge', a = hot ? '#ff7a28' : '#4ad8d0', b = hot ? '#ffd070' : '#b4fff2'; g.translate(0, -5); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 19, a, 0.55); g.globalCompositeOperation = 'source-over';
      g.save(); g.rotate(clamp(-(e.vx || 0) * 0.35, -0.7, 0.7)); g.translate(0, 5); flame(g, 0, 0, 11, 16 + Math.sin(f * 0.2 + sd) * 1.6, f + sd * 9, e.state === 1 ? ['#ffffff', '#ffffff', '#ffffff'] : [C(css(a, 0.75)), C(b), '#ffffff']); g.restore(); const ec = hot ? '#7a1c08' : '#0c4450'; for (const x of [-1.6, 1.6]) { g.fillStyle = ec; oval(g, x + dir * 0.7, 0.8, 0.75, 1.15); g.fill(); } g.beginPath(); g.arc(dir * 0.7, 2.7, 0.9, 0, Math.PI); g.fill(); break;
    }
    case 'rock': {
      poly(g, [-5.6, -14, 5.6, -14, 3.6, -7.5, 1.6, -4, 0.4, 0.4, -1.6, -4.6, -3.8, -8]); body(g, C(nm === 'crystal' ? '#6a94d0' : '#767684'), -14, 0, { hi: 0.4, lo: 0.4, lw: 0.65, ...L }); if (!white) { poly(g, [-4.8, -13.6, -1, -13.6, -0.6, -3, -2.4, -7]); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fill(); poly(g, [2.6, -13.6, 5, -13.6, 3, -7.6, 1.4, -5]); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill(); } break;
    }
    case 'jet': {
      if (e.phase === 2) { g.globalCompositeOperation = 'lighter'; glow(g, 0, -22, 34, '#ff7020', 0.6); g.globalCompositeOperation = 'source-over'; flame(g, 0, -2, 15, 47 + Math.sin(f * 0.7) * 3, f * 2.4); flame(g, 0, -2, 9, 30 + Math.sin(f * 0.9) * 3, f * 3, ['#ffb03a', '#ffe88a', '#ffffff']); }
      if (e.phase === 1) { for (let i = 0; i < 3; i++) { const t = (f * 0.03 + i / 3) % 1; puff(g, Math.sin(i * 4 + f * 0.05) * 3, -5 - t * 16, 3 + t * 5, '#a89088', 0.6 * (1 - t), i); } glow(g, 0, -4, 11, '#ff7a28', 0.8); }
      rr(g, -7.4, -4.4, 14.8, 4.8, 1); body(g, '#5a4c4c', -4.6, 0.4, { hi: 0.3, lw: 0.6 }); rr(g, -4.6, -4.8, 9.2, 1.8, 0.7); g.fillStyle = e.phase ? '#ffb050' : '#180c0c'; g.fill(); stroke(g, '#1c1214', 0.5); for (const x of [-6, 6]) { g.fillStyle = '#a89888'; oval(g, x, -2, 0.6); g.fill(); } break;
    }
    case 'jar': {
      g.beginPath(); g.moveTo(-2.6, 0); g.bezierCurveTo(-7.4, -2.4, -7, -8.4, -3, -9.8); g.lineTo(-3, -11.4); g.lineTo(3, -11.4); g.lineTo(3, -9.8); g.bezierCurveTo(7, -8.4, 7.4, -2.4, 2.6, 0); g.closePath(); body(g, C('#b4713e'), -12, 0, { hi: 0.4, lo: 0.5, lw: 0.65, ...L }); rr(g, -3.9, -12.8, 7.8, 2, 0.9); body(g, C('#cc8c54'), -13, -10.8, { lw: 0.5, ...L }); if (!white) { g.beginPath(); for (let i = 0; i <= 10; i++) g[i ? 'lineTo' : 'moveTo'](-5.4 + i * 1.08, -5.6 + (i % 2 ? -1 : 0.6)); stroke(g, '#f0d8a8', 0.6); g.fillStyle = 'rgba(255,255,255,0.42)'; oval(g, -3.4, -7, 0.9, 2, 0.3); g.fill(); } break;
    }
  }
  g.restore();
}

// ---------- ボス ----------
export function drawBossArt(g, b, s, f, th) {
  const X = snap(b.x), Y = snap(b.y), dir = b.face || 1, white = b.flash > 0 && b.flash % 4 < 2, C = c => (white ? '#ffffff' : c), L = white ? { line: 0.1 } : {};
  if (b.broken && !b.flipDraw) for (let i = 0; i < 5; i++) { const a = f * 0.11 + i * TAU / 5; star(g, X + b.w / 2 + Math.cos(a) * 19, Y - 7 + Math.sin(a) * 4.4, 2.7, '#ffe070'); }
  if (b.broken && b.type === 'beetle' && !b.flipDraw) { b.flipDraw = true; g.save(); g.translate(0, Y + b.h - 4); g.scale(1, -1); g.translate(0, -Y); drawBossArt(g, b, s, f * 2.2, th); g.restore(); b.flipDraw = false; return; }
  switch (b.type) {
    case 'beetle': {
      const roll = b.state === 'roll', sq = b.squash ? 3 : 0, wob = b.wobble || 0; if (!b.great || b.great.k === 'prep') shadow(g, X + 20, Y + 28, 24, 3.4, 0.45); g.save(); g.translate(X + 20 + (roll ? 0 : wob), Y + 28);
      if (roll) { g.translate(0, -14); g.rotate(f * 0.5 * dir); ball(g, 0, 0, 16.4, C('#8c5a2e'), { hi: 0.55, lo: 0.55, lw: 1.3, ...L }); if (!white) { for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(7, -4, 14.8, 0); stroke(g, '#2e1c10', 1); g.fillStyle = 'rgba(151,196,99,0.75)'; oval(g, 8, -5, 2.6, 1.5, 0.5); g.fill(); } } g.restore(); break; }
      g.scale(dir, 1); for (let i = 0; i < 4; i++) { const a = Math.sin(f * 0.2 + i * 2) * 1.8, x = -14 + i * 9.4; for (const [w, c] of [[3.2, '#1a100a'], [1.7, '#6a4628']]) { g.beginPath(); g.moveTo(x, -8); g.lineTo(x - 3 + a, -5.4); g.lineTo(x - 1 + a, 0.4); stroke(g, C(c), w); } }
      // 首と頭
      g.beginPath(); g.moveTo(13, -21 + sq); g.bezierCurveTo(20, -23 + sq, 28, -18 + sq, 28, -10 + sq); g.bezierCurveTo(27, -3.6, 20, -2.4, 12, -4.4); g.closePath(); body(g, C('#4a2f1c'), -22 + sq, -3, { hi: 0.46, lw: 1, ...L });
      // 大あごと触角
      for (const q of [0, 1]) { g.beginPath(); g.moveTo(25, -7 + q * 1.6); g.quadraticCurveTo(31, -7 + q * 2, 31.4, -2.2 + q); stroke(g, C('#1a100a'), 2.4); g.beginPath(); g.moveTo(25, -7 + q * 1.6); g.quadraticCurveTo(31, -7 + q * 2, 31.4, -2.2 + q); stroke(g, C('#7a5230'), 1); }
      // 二またの大角
      g.beginPath(); g.moveTo(18, -19 + sq); g.bezierCurveTo(25, -22 + sq, 28, -28 + sq, 27, -37 + sq); g.quadraticCurveTo(29.4, -34 + sq, 31, -35.4 + sq); g.quadraticCurveTo(32, -39 + sq, 36.4, -40.6 + sq); g.bezierCurveTo(37, -29 + sq, 34, -18 + sq, 25.6, -13.4 + sq); g.closePath(); body(g, C('#5c3c22'), -40 + sq, -13, { hi: 0.6, lo: 0.5, lw: 1, ...L }); if (!white) { g.beginPath(); g.moveTo(22, -18.6 + sq); g.quadraticCurveTo(29, -23 + sq, 30.4, -32 + sq); stroke(g, 'rgba(255,226,180,0.55)', 0.8); }
      const dz = b.state === 'dizzy', ang = b.state === 'rollPrep' || b.state === 'leapPrep'; glow(g, 23.6, -11 + sq, ang ? 10 : 7, dz ? '#88aaff' : ang ? '#ff5a20' : '#ffb830', 0.9); ball(g, 23.6, -11 + sq, 2.7, C(dz ? '#a8c0ff' : '#ffc23a'), { hi: 0.8, lw: 0.6 }); g.fillStyle = '#2a0c04'; oval(g, 24.4, -11 + sq, 0.8, 1.9); g.fill(); g.beginPath(); g.moveTo(20, -15.4 + sq); g.lineTo(27, -13.2 + sq); stroke(g, C('#1a0e08'), 1.5);
      // 甲羅
      const sh = () => { g.beginPath(); g.moveTo(-23, -3.6); g.bezierCurveTo(-27, -21 + sq, -15, -32 + sq, -1, -32 + sq); g.bezierCurveTo(12, -32 + sq, 21, -22 + sq, 19.4, -3.6); g.quadraticCurveTo(0, 0, -23, -3.6); g.closePath(); }; sh(); body(g, C('#8c5a2e'), -32 + sq, -1, { hi: 0.5, lo: 0.58, lw: 1.3, ...L });
      if (!white) { g.save(); sh(); g.clip(); for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(-1 + (i - 5) * 1.6, -33 + sq); g.quadraticCurveTo((i - 5) * 4.4, -16, (i - 5) * 4.9 - 1, 0); stroke(g, 'rgba(52,28,12,0.42)', 0.7); } g.beginPath(); g.moveTo(-2, -33); g.quadraticCurveTo(-7, -15, -5, 0); stroke(g, '#2c1808', 1.5); g.beginPath(); g.moveTo(-1, -33); g.quadraticCurveTo(-5.6, -15, -3.8, 0); stroke(g, 'rgba(255,222,170,0.5)', 0.6);
        g.fillStyle = 'rgba(255,238,200,0.34)'; oval(g, -10, -25 + sq, 7, 2.6, -0.5); g.fill(); for (const [x, y, r] of [[-16, -13, 4], [9, -20, 4.4], [2, -8, 3.4], [-8, -29, 4.6], [14, -9, 2.8]]) { blob(g, [x - r, y, x - r * 0.4, y - r * 0.8, x + r * 0.7, y - r * 0.6, x + r, y + r * 0.3, x, y + r * 0.7]); g.fillStyle = 'rgba(128,178,74,0.92)'; g.fill(); stroke(g, 'rgba(50,84,24,0.6)', 0.5); for (let j = 0; j < 5; j++) { g.fillStyle = 'rgba(214,240,140,0.85)'; oval(g, x + Math.cos(j * 2.4) * r * 0.55, y + Math.sin(j * 2.4) * r * 0.36, 0.55); g.fill(); } } g.restore();
        for (let i = 0; i < 9; i++) { const x = -14 + i * 2.6, y = -30.6 + sq + Math.abs(i - 5) ** 2 * 0.22, h = 3 + (i * 7 % 4), w = Math.sin(f * 0.06 + i) * 1; g.beginPath(); g.moveTo(x - 0.6, y + 1); g.quadraticCurveTo(x + w * 0.4, y - h * 0.6, x + w, y - h); g.quadraticCurveTo(x + 0.8 + w * 0.4, y - h * 0.5, x + 0.8, y + 1); g.closePath(); g.fillStyle = i % 2 ? '#9acb58' : '#6a9c38'; g.fill(); } }
      g.restore(); if (dz) for (let i = 0; i < 4; i++) { const a = f * 0.12 + i * 1.57; star(g, X + 20 + dir * 14 + Math.cos(a) * 12, Y - 4 + Math.sin(a) * 3.4, 2.2, '#ffe070'); } break;
    }
    case 'moth': {
      const fl = Math.sin((b.flap || 0) * 0.35); g.save(); g.translate(X + 17, Y + 13); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 46, '#58b8ff', 0.4); g.globalCompositeOperation = 'source-over';
      for (const d of [-1, 1]) { g.save(); g.scale(d * (0.84 + 0.16 * fl), 1);
        const wing = (pts, c0, c1) => { blob(g, pts); const gr = g.createRadialGradient(3, 0, 2, 12, 0, 26); gr.addColorStop(0, C(c0)); gr.addColorStop(1, C(c1)); g.fillStyle = gr; g.fill(); stroke(g, C('rgba(226,248,255,0.9)'), 0.7); };
        wing([2, 2, 8, 4, 17, 9 - fl * 3, 19, 17 - fl * 4, 11, 20 - fl * 3, 5, 12], 'rgba(196,236,255,0.92)', 'rgba(72,120,220,0.72)');
        wing([1, -2, 6, -14 - fl * 5, 17, -21 - fl * 7, 27, -16 - fl * 6, 25, -4 - fl * 3, 13, 4], 'rgba(170,228,255,0.95)', 'rgba(48,96,214,0.78)');
        if (!white) { g.beginPath(); for (const [x, y] of [[20, -17 - fl * 6], [24, -9 - fl * 4], [15, 1], [15, 15 - fl * 3]]) { g.moveTo(2, 0); g.quadraticCurveTo(x * 0.5, y * 0.3, x, y); } stroke(g, 'rgba(220,246,255,0.55)', 0.5); oval(g, 17.5, -11 - fl * 4.5, 3.6, 3.2); g.fillStyle = 'rgba(18,30,90,0.75)'; g.fill(); oval(g, 17.5, -11 - fl * 4.5, 2, 1.8); g.fillStyle = '#ffe9a0'; g.fill(); oval(g, 12, 12 - fl * 2, 2); g.fillStyle = 'rgba(18,30,90,0.6)'; g.fill(); }
        g.restore(); }
      for (let i = 0; i < 4; i++) ball(g, 0, 11.5 - i * 3, 3.2 + i * 0.6, C(i % 2 ? '#5c6cb0' : '#8ea4e0'), { ry: 2.8, lw: 0.6, ...L }); blob(g, [-5.4, -1, -6, -6, 0, -7.6, 6, -6, 5.4, -1, 0, 1]); body(g, C('#e8f2ff'), -8, 1, { lw: 0.6, ...L }); ball(g, 0, -8.4, 4.4, C('#7488cc'), { ry: 3.9, ...L });
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 1.6, -11.6); g.quadraticCurveTo(d * 4, -18, d * 9, -18.4); stroke(g, C('#dff2ff'), 0.7); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(d * (3 + k * 1.6), -14.6 - k * 1.1); g.lineTo(d * (4.6 + k * 1.5), -13 - k * 1.1); stroke(g, C('#dff2ff'), 0.4); } glow(g, d * 1.9, -8.6, 4.4, '#a0f0ff', 0.7); eye(g, d * 1.9, -8.6, 1.35, C('#e0fbff'), false); eye(g, d * 1.9, -8.4, 0.65, '#1a2a6a', false); }
      if (b.state === 'fanPrep') { g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 16 + (30 - b.t) * 0.7, '#d8f6ff', 0.95); } g.restore(); break;
    }
    case 'golem': {
      const arm = b.arm || 0, hot = b.state === 'breathPrep' || b.state === 'breath', cc = hot ? '#fff0a0' : '#ff8a30', pul = 0.75 + 0.25 * Math.sin(f * 0.1); shadow(g, X + 20, Y + 44, 26, 3.6, 0.5); const ak = Math.round(Math.max(0, Math.min(1, arm)) * 10) / 10; if (hot) glow(g, X + 20, Y + 22, 46, '#ff7a20', 0.7); void cc; bossSprite(g, 'golem', X + 20, Y + 45, 0.285, f, { white, flip: dir < 0, sy: b.tired ? 0.95 : 1 + Math.sin(f * 0.07) * 0.01, sx: b.tired ? 1.03 : 1, rot: b.tired ? 0.05 : Math.sin(f * 0.04) * 0.012, k: { arm: ak, hot, key: `${ak}${hot}` } });
      if (b.tired) for (let i = 0; i < 3; i++) { const t = ((f + i * 14) % 42) / 42; puff(g, X + 20 + Math.sin(f * 0.07 + i * 2) * 7, Y - 4 - t * 18, 4 + t * 7, '#d8d0c8', 0.7 * (1 - t), i); } break;
    }
    case 'shade': {
      const dash = b.state === 'dash', bob = Math.sin(f * 0.08) * 1.6, W = b.w, H = b.h, ga = g.globalAlpha, rage = b.hp <= b.maxHp / 2;
      const fig = (x, a, core) => { g.globalAlpha = ga * a; g.save(); g.translate(x + W / 2, Y + H + bob); g.scale(dir * W / 10, H / 14.5); const c = core ? C('#2a1a3a') : '#3a1c50';
        g.beginPath(); g.moveTo(-3, -9); g.bezierCurveTo(-5, -6, -6, -4, -6.4, -0.6); for (let i = 0; i < 6; i++) g.lineTo(-6.4 + (i + 1) * 2, i % 2 ? -0.4 + Math.sin(f * 0.2 + i) * 0.5 : -2.4); g.bezierCurveTo(5, -5, 4, -7, 3, -9); g.closePath(); body(g, c, -10, 0, { hi: 0.12, lo: 0.6, lw: 0.4, ...L });
        g.beginPath(); g.moveTo(-3.9, -8.6); g.bezierCurveTo(-5.4, -12, -4.6, -16.3, -0.4, -17.1); g.bezierCurveTo(-1.2, -18.3, -3, -18.8, -4.6, -18); g.bezierCurveTo(-1.8, -20, 1.8, -18.4, 3, -16); g.bezierCurveTo(4.7, -13.6, 4.7, -10.6, 3.6, -8.6); g.closePath(); body(g, core ? C('#1c1028') : '#2a1440', -19, -8, { hi: 0.18, lw: 0.4, ...L });
        if (core) { oval(g, 1.3, -11.9, 3, 2.9); g.fillStyle = '#07040c'; g.fill(); for (const ex of [0.4, 2.8]) { glow(g, ex, -11.9, 3, '#ff3040', 0.95); g.fillStyle = b.flash > 0 ? '#fff' : '#ff7070'; poly(g, [ex - 0.9, -12.6, ex + 0.9, -11.9, ex - 0.6, -11.4]); g.fill(); } g.beginPath(); g.moveTo(3, -5); g.lineTo(9.4, -7.2); stroke(g, '#0c0812', 1.4); g.beginPath(); g.moveTo(3.4, -5.1); g.lineTo(9.2, -7.1); stroke(g, '#d878a0', 0.6); } g.restore(); };
      if (dash) for (let i = 4; i >= 1; i--) fig(X - b.vx * i * 2, 0.2 * (5 - i) / 4, false); for (let i = 0; i < 5; i++) { const t = (f * 0.02 + i / 5) % 1; puff(g, X + W / 2 + Math.sin(i * 2.4) * W * 0.5, Y + H - t * 20, 4 + t * 5, '#3c1c54', 0.5 * (1 - t), i % 3); } fig(X, 1, true); g.globalAlpha = ga;
      const lx = X + W / 2 + dir * (W / 2 + 4), ly = Y + 9 + bob; g.globalCompositeOperation = 'lighter'; glow(g, lx, ly + 5, 20, rage ? '#ff4030' : '#d04080', 0.7); g.globalCompositeOperation = 'source-over'; lampLit(g, lx, ly, 1.5, rage ? '#ff5040' : '#d85090', f); break;
    }
    case 'eater': {
      const x = X + 18, y = Y + 18; g.globalCompositeOperation = 'lighter'; glow(g, x, y, 54, '#7a48ff', 0.6); g.globalCompositeOperation = 'source-over';
      const ex = Math.round(clamp((cx(s.p) - x) / 30, -1, 1) * 4) * 2.4 * (dir < 0 ? 1 : 1), ey = Math.round(clamp((cy(s.p) - y) / 30, -1, 1) * 4) * 1.8, bm = b.state === 'beamPrep'; if (bm) glow(g, x, y, 40, '#ff4a8a', 0.6 + 0.3 * Math.sin(f * 0.5)); bossSprite(g, 'eater', x, y + 31.4, 0.315, f, { white, sx: bm ? 0.94 : 1 + Math.sin(f * 0.06) * 0.02, sy: bm ? 0.94 : 1 - Math.sin(f * 0.06) * 0.02, k: { lx: ex, ly: ey, hot: bm, key: `${ex}|${ey}|${bm}` } }); break;
    }
  }
}
export function star(g, x, y, r, c, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = c; g.fill(); }

// ---------- 弾 ----------
export function drawShot(g, q, f) {
  const w = q.w, h = q.h, X = q.x, Y = q.y, x = X + w / 2, y = Y + h / 2, a = Math.atan2(q.vy || 0, q.vx || 0), add = fn => { g.save(); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); };
  if (q.refl || q.kind === 'light') { add(() => { glow(g, x, y, 15, '#ffc050', 0.8); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(5, 0); g.quadraticCurveTo(2, -3.4, -4, -2); g.lineTo(-17, 0); g.lineTo(-4, 2); g.quadraticCurveTo(2, 3.4, 5, 0); const gr = g.createLinearGradient(-17, 0, 5, 0); gr.addColorStop(0, 'rgba(255,170,60,0)'); gr.addColorStop(1, '#ffe9a8'); g.fillStyle = gr; g.fill(); }); g.fillStyle = '#fffdf0'; oval(g, x, y, 2.4); g.fill(); return; }
  switch (q.kind) {
    case 'spore': glow(g, x, y, 8, '#d8a8ff', 0.7); ball(g, x, y, 2.8, '#dcb8f8', { lw: 0.45 }); for (let i = 0; i < 6; i++) { const b = i * 1.047 + f * 0.05; g.beginPath(); g.moveTo(x + Math.cos(b) * 2.6, y + Math.sin(b) * 2.6); g.lineTo(x + Math.cos(b) * 4, y + Math.sin(b) * 4); stroke(g, '#ecd8ff', 0.5); } break;
    case 'spit': glow(g, x, y, 10, '#e070b0', 0.5); ball(g, x, y, 4, '#d06aa4', { hi: 0.7 }); g.fillStyle = 'rgba(208,106,164,0.7)'; oval(g, x - Math.cos(a) * 5, y - Math.sin(a) * 5, 1.8); g.fill(); oval(g, x - Math.cos(a) * 8, y - Math.sin(a) * 8, 1); g.fill(); break;
    case 'pebble': g.save(); g.translate(x, y); g.rotate(f * 0.2); blob(g, [-w * 0.6, 0, -w * 0.4, -h * 0.55, w * 0.3, -h * 0.6, w * 0.6, -h * 0.1, w * 0.4, h * 0.5, -w * 0.3, h * 0.55]); body(g, '#9a8468', -h * 0.6, h * 0.6, { hi: 0.4 }); g.restore(); break;
    case 'wave': { const d = q.vx > 0 ? 1 : -1; g.save(); g.translate(x, Y + h); g.scale(d, 1); g.beginPath(); g.moveTo(-w * 0.9, 0); g.bezierCurveTo(-w * 0.3, -2, -w * 0.1, -h, w * 0.35, -h * 1.1); g.bezierCurveTo(w * 0.05, -h * 0.6, w * 0.5, -h * 0.3, w * 0.6, 0); g.closePath(); body(g, '#cbb48c', -h, 0, { hi: 0.5 }); g.restore(); puff(g, x - d * 6, Y + h - 3, 7, '#d8c8a8', 0.5, f >> 3 & 1); break; }
    case 'shard': case 'icicle': { glow(g, x, y, 9, '#9fe6ff', 0.55); const p = q.kind === 'icicle' ? [X - 0.5, Y, X + w + 0.5, Y, x + 1, Y + h * 0.7, x, Y + h] : [x, Y - 0.6, X + w + 0.6, y, x, Y + h + 0.6, X - 0.6, y]; poly(g, p); body(g, '#a4e2ff', Y, Y + h, { hi: 0.7, lo: 0.35, lw: 0.5 }); poly(g, [x, p[1], x + 0.2, Y + h * 0.9, X + w * 0.18, Y + h * (q.kind === 'icicle' ? 0.1 : 0.5)]); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fill(); break; }
    case 'fire': add(() => glow(g, x, y, 17, '#ff7020', 0.7)); g.save(); g.translate(x, y); g.rotate(a - Math.PI / 2); g.translate(0, 5); flame(g, 0, 0, 10, 16, f * 2); g.restore(); break;
    case 'pillar': add(() => glow(g, x, y, w * 2.2, '#ff6a20', 0.6, h * 0.75)); flame(g, x, Y + h, w * 1.05, h * 1.12, f * 2.2); flame(g, x, Y + h, w * 0.65, h * 0.75, f * 3, ['#ffb03a', '#ffe88a', '#ffffff']); break;
    case 'orb': add(() => glow(g, x, y, 15, '#8040e0', 0.8)); ball(g, x, y, 5.6, '#6a34c0', { hi: 0.75, lo: 0.5 }); g.beginPath(); g.arc(x, y, 7.6, f * 0.2, f * 0.2 + 1.8); stroke(g, 'rgba(208,176,255,0.8)', 0.8); g.beginPath(); g.arc(x, y, 7.6, f * 0.2 + 3.14, f * 0.2 + 4.94); stroke(g, 'rgba(208,176,255,0.8)', 0.8); break;
    case 'tendril': { const k = Math.min(1, q.t / 6), b = Y + h, sw = Math.sin(f * 0.25 + X) * 3; g.beginPath(); g.moveTo(X, b); g.quadraticCurveTo(X + w * 0.1 + sw, b - h * k * 0.5, x + sw, b - h * k); g.quadraticCurveTo(X + w * 0.9 + sw, b - h * k * 0.5, X + w, b); g.closePath(); body(g, '#36246c', b - h, b, { hi: 0.4, lw: 0.8 }); g.beginPath(); g.moveTo(x, b); g.quadraticCurveTo(x + sw * 0.6, b - h * k * 0.5, x + sw, b - h * k * 0.92); stroke(g, '#a070ff', 1); break; }
    case 'beam': add(() => { const gr = g.createLinearGradient(0, Y - 9, 0, Y + h + 9); gr.addColorStop(0, 'rgba(140,80,255,0)'); gr.addColorStop(0.5, 'rgba(170,110,255,0.95)'); gr.addColorStop(1, 'rgba(140,80,255,0)'); g.fillStyle = gr; g.fillRect(X, Y - 9, w, h + 18); }); g.fillStyle = 'rgba(244,232,255,0.96)'; g.fillRect(X, Y + 1.5 + Math.sin(f) * 0.5, w, h - 3); break;
    default: ball(g, x, y, w / 2, '#ffffff');
  }
}

// ---------- 拾い物・置き物 ----------
export function gem(g, x, y, r, c, f) { // 灯の欠片
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * 3.2, c, 0.55 + 0.12 * Math.sin(f * 0.1)); g.restore(); const k = Math.cos(f * 0.05), w = r * (0.62 + 0.38 * Math.abs(k));
  poly(g, [x, y - r * 1.15, x + w, y - r * 0.2, x, y + r * 1.15, x - w, y - r * 0.2]); body(g, c, y - r, y + r, { hi: 0.6, lo: 0.35, lw: 0.5 }); poly(g, [x, y - r * 1.15, x + w * 0.3 * k, y - r * 0.1, x - w, y - r * 0.2]); g.fillStyle = 'rgba(255,255,255,0.72)'; g.fill(); poly(g, [x, y + r * 1.15, x + w * 0.3 * k, y - r * 0.1, x + w, y - r * 0.2]); g.fillStyle = 'rgba(150,70,10,0.32)'; g.fill();
}
export function heart(g, x, y, r, c = '#ff5a6c') { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.9, y - r * 1.3, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.9, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r); g.closePath(); body(g, c, y - r, y + r, { hi: 0.45, lo: 0.3, lw: 0.55 }); g.fillStyle = 'rgba(255,255,255,0.8)'; oval(g, x - r * 0.45, y - r * 0.38, r * 0.2, r * 0.13, -0.6); g.fill(); }
export function drawItemArt(g, k, f) {
  const bob = k.kind === 'shard' || k.kind === 'relic' ? Math.sin((k.t + f) * 0.08) * 2 : 0, x = k.x, y = k.y + bob;
  if (k.kind === 'shard') gem(g, x + 4, y + 4, 4.5, '#ffc84a', f + k.x);
  else if (k.kind === 'relic') { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x + 6, y + 6, 22, '#6af0ff', 0.6); g.restore(); lampLit(g, x + 6, y - 3, 2.2, '#8af6ff', f); }
  else if (k.kind === 'heart') { glow(g, x + 5, y + 5, 11, '#ff6a78', 0.45); heart(g, x + 5, y + 4.5, 4.6 + Math.sin(f * 0.15) * 0.3); }
  else if (k.kind === 'mote') { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x + 3, y + 3, 9, '#ffd060', 0.8); g.restore(); g.fillStyle = '#fffbe0'; oval(g, x + 3, y + 3, 1.7); g.fill(); }
}
export function drawBeaconArt(g, b, f) { // 石の台にのった灯籠
  const x = snap(b.x + 6), y = b.y + 22; shadow(g, x, y, 9, 2, 0.4); if (b.lit) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y - 17, 34, '#ffb040', 0.5 + Math.sin(f * 0.13) * 0.06); g.restore(); }
  poly(g, [x - 7, y, x - 5.4, y - 3, x + 5.4, y - 3, x + 7, y]); body(g, '#7c7a86', y - 3, y, { lw: 0.6 }); poly(g, [x - 2, y - 3, x - 1.5, y - 11, x + 1.5, y - 11, x + 2, y - 3]); body(g, '#8c8a96', y - 11, y - 3, { lw: 0.6 }); rr(g, x - 5.4, y - 12.6, 10.8, 2.2, 0.8); body(g, '#9a98a4', y - 13, y - 10, { lw: 0.6 });
  rr(g, x - 4.2, y - 20.6, 8.4, 8.2, 1); g.fillStyle = b.lit ? '#ffcf70' : '#2c2a36'; g.fill(); if (b.lit) { flame(g, x, y - 13, 4.8, 7.4, f); } g.beginPath(); for (const d of [-4.2, 0, 4.2]) { g.moveTo(x + d, y - 20.6); g.lineTo(x + d, y - 12.6); } stroke(g, '#4a4652', 0.9);
  g.beginPath(); g.moveTo(x - 8, y - 19.6); g.quadraticCurveTo(x - 4, y - 21, x - 1.6, y - 25.6); g.lineTo(x + 1.6, y - 25.6); g.quadraticCurveTo(x + 4, y - 21, x + 8, y - 19.6); g.quadraticCurveTo(x, y - 18.6, x - 8, y - 19.6); g.closePath(); body(g, '#6a6876', y - 26, y - 19, { hi: 0.35, lw: 0.7 }); ball(g, x, y - 26.6, 1.5, '#9a98a4', { lw: 0.5 });
}
export function drawSignArt(g, q) {
  const x = snap(q.x + 8), y = q.y + 14; shadow(g, x, y, 5, 1.4, 0.35); rr(g, x - 1.2, y - 9, 2.4, 9.4, 0.5); body(g, '#6a4830', y - 9, y, { lw: 0.5 }); g.save(); g.translate(x, y - 10.5); g.rotate(-0.04); poly(g, [-8.4, -4.4, 8, -4.8, 8.8, -0.4, 7.8, 4.4, -8.2, 4.6, -8.8, 0.4]); body(g, '#a87a4c', -5, 5, { hi: 0.4, lw: 0.7 }); g.beginPath(); g.moveTo(-8, 1.8); g.quadraticCurveTo(0, 0.6, 8, 2); stroke(g, 'rgba(70,40,20,0.4)', 0.4); g.beginPath(); g.moveTo(-5.4, -2); g.lineTo(4.6, -2); g.moveTo(-5.4, 0); g.lineTo(5.6, 0); g.moveTo(-5.4, 2.2); g.lineTo(2, 2.2); stroke(g, '#4a2c18', 0.75); for (const d of [-7, 6.8]) { g.fillStyle = '#e0d0b0'; oval(g, d, -3.2, 0.5); g.fill(); } g.restore();
}
void T; void lite; void mix;
