// actors.js — 灯守・敵・ボス・弾・拾い物の絵（すべて手続き描画。大きさと位置は当たり判定に合わせる）
import { FAN_T, eaterSpots } from './bosses.js';
import { T, cx, cy, clamp } from './core.js';
import { snap, css, lite, dark, mix, glow, shadow, puff, blob, poly, rr, oval, body, ball, eye, stroke, flame, h2 } from '../../core/art.js';
import { foeArt } from './foeart.js';
import { bossSprite } from '../../bossart.js';
import { onibi, halo } from '../../onibi.js';
import { withRim } from '../../core/rim.js';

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
// 描き込んだ絵は foeart.js。ここは残り（蜘蛛・蛍・火の玉・仕掛け）
const PAL = { crawler: { momiji: '#a85c34', moss: '#8a6a3c', crystal: '#4f74b8', forge: '#b8542c', dawn: '#a0606c', abyss: '#54488c' }, bat: { momiji: '#8a4a5c', moss: '#6a5490', crystal: '#4a5cb0', forge: '#8a3c48', dawn: '#905880', abyss: '#584494' } };
// 糸おろし蜘蛛: ぶら下がるあいだは糸をつかみ、下りると八本の足で歩く。ふさふさの胴に鬼の面の模様
const SPI = { crystal: ['#4c56a8', '#8ce0ff'], forge: ['#7a5a9c', '#ffd45a'], abyss: ['#a86cc8', '#ffd45a'], dawn: ['#7a4a6a', '#ffc880'] };
function spider(g, e, f, by, nm, C, L, white, sd, dir) {
  const [c0, c1] = SPI[nm] || ['#6a4468', '#ffd45a'], c = C(c0), hang = e.state === 0, run = e.state === 2, S = Math.sin, bob = run ? Math.abs(S(f * 0.4 + sd)) * 0.5 : S(f * 0.06 + sd) * 0.3, leg = C(dark(c0, 0.42)), ink = C(dark(c0, 0.72));
  if (hang) { const ay = Math.floor(e.anchorY / 16) * 16 - 16 - by; g.beginPath(); g.moveTo(0, ay); g.lineTo(0, -10.5); stroke(g, 'rgba(236,238,255,0.75)', 0.5); for (let y = ay + 6; y < -14; y += 9) { oval(g, 0, y, 0.5); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill(); } }
  withRim(g, 0, -7, 22, g => {
  g.save(); g.translate(0, -bob);
  for (const d of [-1, 1]) for (let k = 0; k < 4; k++) { const q = run ? S(f * 0.4 + sd + k * 1.7 + d) * 1.3 : S(f * 0.06 + sd + k) * 0.35, x0 = d * 2.6, y0 = -5.4 + k * 0.8, kx = d * [4.9, 7.2, 8, 6][k], ky = hang && k < 2 ? -11.6 + k * 1.6 : [-11.6, -9.8, -6.8, -4][k] + q * 0.4, fx = hang && k < 2 ? d * (2 + k * 2.4) : d * [6, 8.9, 10.8, 7.4][k] + q, fy = hang ? (k < 2 ? -14.4 + k * 1.4 : -1 + k * 0.9) : bob + 0.2 - Math.max(0, q) * 0.7; g.beginPath(); g.moveTo(x0, y0); g.lineTo(kx, ky); g.lineTo(fx, fy); stroke(g, ink, 1.7); g.beginPath(); g.moveTo(x0, y0); g.lineTo(kx, ky); g.lineTo(fx, fy); stroke(g, leg, 0.9); oval(g, kx, ky, 0.75); g.fillStyle = C(c1); g.fill(); }
  g.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU, r = i % 2 ? 1 : 0.9; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 5.4 * r, -7.6 + S(a) * 4.7 * r); } g.closePath(); body(g, c, -12.4, -3, { hi: 0.42, lo: 0.42, lw: 0.75, ...L });
  if (!white) { for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 0.6, -9.4); g.quadraticCurveTo(d * 2.2, -8.2, d * 3.5, -10.4); g.quadraticCurveTo(d * 3.4, -7.4, d * 0.8, -8.2); g.closePath(); g.fillStyle = c1; g.fill(); } poly(g, [0, -11.8, 0.8, -10.4, 0, -9.6, -0.8, -10.4]); g.fillStyle = c1; g.fill(); oval(g, -2, -10.9, 1.1, 0.6, -0.5); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill(); }
  const hx = run ? dir * 1.2 : 0, hy = -3.5; ball(g, hx, hy, 3.5, C(lite(c0, 0.12)), { ry: 2.9, lw: 0.7, ...L }); if (white) { g.restore(); return; }
  for (const d of [-1, 1]) { oval(g, hx + d * 1.45, hy - 0.3, 1.15, 1.25); g.fillStyle = '#fffbe8'; g.fill(); stroke(g, ink, 0.35); oval(g, hx + d * 1.3 + (run ? dir * 0.3 : 0), hy - 0.1 + (hang ? 0.3 : 0), 0.62, 0.78); g.fillStyle = '#c02838'; g.fill(); oval(g, hx + d * 1.3 + 0.15, hy - 0.45, 0.24); g.fillStyle = '#fff'; g.fill(); oval(g, hx + d * 0.55, hy - 1.95, 0.36); g.fillStyle = '#ff7a60'; g.fill(); g.beginPath(); g.moveTo(hx + d * 0.5, hy - 1.2); g.lineTo(hx + d * 2.5, hy - 2); stroke(g, ink, 0.5); poly(g, [hx + d * 0.25, hy + 1.5, hx + d * 1.15, hy + 1.4, hx + d * 0.55, hy + 2.9]); g.fillStyle = '#fff6dc'; g.fill(); stroke(g, ink, 0.25); }
  g.restore();
  });
}
export function drawFoe(g, e, s, f, th) {
  const nm = s.def.theme, white = e.flash > 0 && e.flash % 4 < 2, C = c => (white ? '#ffffff' : c), L = white ? { line: 0.1 } : {}, dir = e.face || 1, X = e.x + (e.shakeX || 0), Y = e.y, mx = X + e.w / 2, by = Y + e.h, sd = (e.sx || 0) * 1.7;
  const ground = !['bat', 'wisp', 'hotaru', 'rock', 'jet'].includes(e.type) && !(e.type === 'drop' && e.state < 2);
  if (ground && e.onGround !== false) shadow(g, mx, by - 0.2, e.w * 0.55, 1.8, 0.35);
  g.save(); g.translate(snap(mx), snap(by));
  if (e.type === 'hopper' && e.onGround !== false && e.t > 0 && e.t < 14) { const k = 1 - e.t / 14; g.scale(1 + k * 0.16, 1 - k * 0.24); }
  if (e.type === 'knight' && (e.state === 1 || e.state === 3)) { const k = e.state === 3 ? 0.24 : -0.2 * Math.min(1, (26 - e.t) / 10); g.transform(1, 0, -dir * k, 1, e.state === 1 ? Math.sin(f * 1.9) * 0.5 : 0, 0); }
  if (foeArt(g, e, f, sd, C, L, white, th, nm, dir)) { g.restore(); return; }
  switch (e.type) {
    case 'drop': spider(g, e, f, by, nm, C, L, white, sd, dir); break;
    case 'hotaru': {
      const fl = e.state === 1, wf = Math.sin(f * (fl ? 1.2 : 0.5)); g.translate(0, -5); g.scale(dir, 1); g.globalCompositeOperation = 'lighter'; glow(g, -1, 1.5, 17, '#ffc840', 0.55 + Math.sin(f * 0.15) * 0.2); g.globalCompositeOperation = 'source-over';
      for (const d of [-1, 1]) { g.save(); g.translate(0.4, -2); g.rotate(-0.5 + d * 0.35 - wf * 0.5); oval(g, -3.2, -1.8, 4, 1.5, 0.5); g.fillStyle = 'rgba(255,252,226,0.72)'; g.fill(); stroke(g, 'rgba(255,220,140,0.8)', 0.3); g.restore(); }
      ball(g, -1.8, 1, 3.1, '#ffd850', { hi: 0.8, lo: 0.1, ry: 2.6, line: 0.45 }); ball(g, 2, -0.8, 2.1, '#5a3a20', {}); eye(g, 2.9, -1.1, 0.7); g.beginPath(); g.moveTo(3, -2.6); g.quadraticCurveTo(4.6, -4.6, 5.4, -4); stroke(g, '#3a2418', 0.4); break;
    }
    case 'wisp': {
      const hot = nm === 'forge'; halo(g, 0, -5, 20, hot ? '#ff7a28' : '#4ad8d0', 0.55); g.rotate(clamp(-(e.vx || 0) * 0.35, -0.7, 0.7)); const up = e.state === 1; if (up) { halo(g, 0, -6, 26, '#ffffff', 0.4 + 0.3 * Math.sin(f * 0.8)); g.translate(Math.sin(f * 1.9) * 0.6, 0); } onibi(g, up ? 5.6 : 4.7, f * (up ? 2 : 1) + sd * 9, up ? (hot ? ['#e85010', '#ffb040', '#fff0a8', '#ffffff'] : ['#1898a0', '#80fff0', '#e0fffa', '#ffffff']) : hot ? ['#c83c10', '#ff7a28', '#ffd070', '#fff6d8'] : ['#128088', '#30c4c0', '#a4fff0', '#f0fffc'], { look: dir * 0.8, white, mood: up ? 'angry' : 'sly' }); break;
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
// 飛んでくる道の予告。k とともに伸びる。w は道の太さ、len は届く長さ
function rays(g, b, L, c0, c1, w = 7, len = 260) { const k = 1 - b.t / FAN_T, x = b.x + b.w / 2, y = b.y + b.h / 2, r = 40 + k * (len - 40); g.save(); g.lineCap = 'round'; for (const a of L) { const c = Math.cos(a), q = Math.sin(a); for (const [lw, col] of [[w, `rgba(${c0},${0.1 + k * 0.14})`], [1.6, `rgba(${c1},${0.35 + k * 0.5})`]]) { g.beginPath(); g.moveTo(x + c * 16, y + q * 16); g.lineTo(x + c * r, y + q * r); stroke(g, col, lw); } } g.restore(); }
// 炉の番人の構え: 火炎はのけぞって火を吸いこみ、火柱は踏んばって床へ熱を送り、跳びは深くしゃがむ（当たりと時間は bosses.js のまま）
const RISE = 16;
function golemPose(b) {
  if (b.state === 'breathPrep') { const k = clamp(1 - b.t / 32, 0, 1); return { sy: 1 + k * 0.05, sx: 1 - k * 0.02, rot: -0.13 * Math.min(1, k * 1.6) }; }
  if (b.state === 'breath') return { sy: 0.98, sx: 1.02, rot: 0.09 };
  if (b.state === 'jets') { const k = b.t > RISE ? Math.min(1, (60 - b.t) / 10) : Math.max(0, b.t / RISE - 0.5); return { sy: 1 - k * 0.1, sx: 1 + k * 0.06, rot: 0 }; }
  if (b.state === 'jumpPrep') { const k = Math.min(1, (24 - b.t) / 14); return { sy: 1 - k * 0.2, sx: 1 + k * 0.1, rot: 0 }; }
  if (b.state === 'jump') return b.vy < 0 ? { sy: 1.08, sx: 0.95, rot: 0.05 } : { sy: 1.02, sx: 1, rot: -0.05 };
  return { sy: 1, sx: 1, rot: 0 };
}
function golemBack(g, b, s, X, Y, f) {
  const A = s.arena, fl = A ? A.floor : Y + b.h;
  if (b.state === 'jump' && A) { // 落ちる所: 影が濃くなり、輪がちぢむ
    let x = b.x, y = b.y, v = b.vy, n = 0; while (n < 90 && y + b.h < fl) { v = Math.min(v + 0.35, 7); y += v; x = clamp(x + b.vx, A.x0, A.x1 - b.w); n++; } const k = clamp(1 - n / 44, 0, 1), lx = x + b.w / 2;
    shadow(g, lx, fl, 16 + 14 * k, 3 + 1.4 * k, 0.35 + 0.4 * k); oval(g, lx, fl - 1, 58 - 28 * k, 7 - 2.6 * k); g.fillStyle = `rgba(255,60,40,${0.14 + 0.16 * k})`; g.fill(); stroke(g, `rgba(255,226,190,${0.55 + 0.4 * k})`, 1.2);
  }
  if (b.state === 'jets' && b.t > RISE) { const k = Math.min(1, (60 - b.t) / 30); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, X + 20, fl, 60 * k + 14, '#ff6a20', 0.7, 13); g.restore(); for (let i = 0; i < 5; i++) { const x = X + 20 + (i - 2) * 26 * k; g.beginPath(); g.moveTo(X + 20 + (i - 2) * 7, fl); g.lineTo((X + 20 + x) / 2 + Math.sin(i * 5) * 4, fl + 3); g.lineTo(x, fl + 1.5); stroke(g, `rgba(255,190,90,${k})`, 1.6); } }
}
function golemFront(g, b, X, Y, dir, f) {
  const mx = X + 20 + dir * 13, my = Y + 13;
  if (b.state === 'breathPrep') { const k = clamp(1 - b.t / 32, 0, 1); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, mx, my, 12 + 26 * k, '#ffb040', 0.5 + 0.5 * k); glow(g, mx, my, 5 + 11 * k, '#ffffff', 0.9 * k); g.restore();
    for (let i = 0; i < 9; i++) { const u = (k * 2.4 + i * 0.31) % 1, a = i * 2.4 + 0.6, r = 46 * (1 - u); g.beginPath(); g.moveTo(mx + Math.cos(a) * r, my + Math.sin(a) * r * 0.8); g.lineTo(mx + Math.cos(a) * (r + 9 * (1 - u)), my + Math.sin(a) * (r + 9 * (1 - u)) * 0.8); stroke(g, `rgba(255,240,170,${u * 0.95})`, 1.5); } }
  if (b.state === 'breath') { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, mx + dir * 6, my + 2, 22 + Math.sin(f * 0.9) * 4, '#ffb040', 0.9); g.restore(); }
  if (b.state === 'jumpPrep') { const k = Math.min(1, (24 - b.t) / 20); for (let i = 0; i < 6; i++) { const u = (k * 1.5 + i * 0.17) % 1, q = i % 2 ? 1 : -1; puff(g, X + 20 + q * (20 + u * 26), Y + 42 - u * 7, 4 + u * 8, '#f0e4d8', 0.75 * (1 - u) * Math.min(1, k * 3), i % 3); } }
}
export function drawBossArt(g, b, s, f, th) {
  const X = snap(b.x), Y = snap(b.y), dir = b.face || 1, white = b.flash > 0 && b.flash % 4 < 2, C = c => (white ? '#ffffff' : c), L = white ? { line: 0.1 } : {};
  if (b.broken && !b.flipDraw) for (let i = 0; i < 5; i++) { const a = f * 0.11 + i * TAU / 5; star(g, X + b.w / 2 + Math.cos(a) * 19, Y - 7 + Math.sin(a) * 4.4, 2.7, '#ffe070'); }
  if (b.broken && b.type === 'beetle' && !b.flipDraw) { b.flipDraw = true; g.save(); g.translate(0, Y + b.h - 4); g.scale(1, -1); g.translate(0, -Y); drawBossArt(g, b, s, f * 2.2, th); g.restore(); b.flipDraw = false; return; }
  switch (b.type) {
    case 'beetle': {
      const roll = b.state === 'roll', sq = b.squash ? 3 : 0, wob = b.wobble || 0; if (!b.great || b.great.k === 'prep') shadow(g, X + 20, Y + 28, 24, 3.4, 0.45); g.save(); g.translate(X + 20 + (roll ? 0 : wob), Y + 28);
      if (roll) { g.translate(0, -14); g.rotate(f * 0.5 * dir); ball(g, 0, 0, 16.4, C('#34755f'), { hi: 0.55, lo: 0.55, lw: 1.3, ...L }); if (!white) { for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(7, -4, 14.8, 0); stroke(g, '#2e1c10', 1); g.fillStyle = 'rgba(151,196,99,0.75)'; oval(g, 8, -5, 2.6, 1.5, 0.5); g.fill(); } } g.restore(); break; }
      g.scale(dir, 1); for (let i = 0; i < 4; i++) { const a = Math.sin(f * 0.2 + i * 2) * 1.8, x = -14 + i * 9.4; for (const [w, c] of [[3.2, '#1a100a'], [1.7, '#6a4628']]) { g.beginPath(); g.moveTo(x, -8); g.lineTo(x - 3 + a, -5.4); g.lineTo(x - 1 + a, 0.4); stroke(g, C(c), w); } }
      // 首と頭
      g.beginPath(); g.moveTo(13, -21 + sq); g.bezierCurveTo(20, -23 + sq, 28, -18 + sq, 28, -10 + sq); g.bezierCurveTo(27, -3.6, 20, -2.4, 12, -4.4); g.closePath(); body(g, C('#4a2f1c'), -22 + sq, -3, { hi: 0.46, lw: 1, ...L });
      // 大あごと触角
      for (const q of [0, 1]) { g.beginPath(); g.moveTo(25, -7 + q * 1.6); g.quadraticCurveTo(31, -7 + q * 2, 31.4, -2.2 + q); stroke(g, C('#1a100a'), 2.4); g.beginPath(); g.moveTo(25, -7 + q * 1.6); g.quadraticCurveTo(31, -7 + q * 2, 31.4, -2.2 + q); stroke(g, C('#7a5230'), 1); }
      // 二またの大角
      g.beginPath(); g.moveTo(18, -19 + sq); g.bezierCurveTo(25, -22 + sq, 28, -28 + sq, 27, -37 + sq); g.quadraticCurveTo(29.4, -34 + sq, 31, -35.4 + sq); g.quadraticCurveTo(32, -39 + sq, 36.4, -40.6 + sq); g.bezierCurveTo(37, -29 + sq, 34, -18 + sq, 25.6, -13.4 + sq); g.closePath(); body(g, C('#5c3c22'), -40 + sq, -13, { hi: 0.6, lo: 0.5, lw: 1, ...L }); if (!white) { g.beginPath(); g.moveTo(22, -18.6 + sq); g.quadraticCurveTo(29, -23 + sq, 30.4, -32 + sq); stroke(g, 'rgba(255,226,180,0.55)', 0.8); }
      const dz = b.state === 'dizzy', ang = b.state === 'rollPrep' || b.state === 'leapPrep'; glow(g, 23.6, -11 + sq, ang ? 10 : 7, dz ? '#88aaff' : ang ? '#ff5a20' : '#ffb830', 0.9); ball(g, 23.6, -11 + sq, 2.7, C(dz ? '#a8c0ff' : '#ffc23a'), { hi: 0.8, lw: 0.6 }); g.fillStyle = '#2a0c04'; oval(g, 24.4, -11 + sq, 0.8, 1.9); g.fill(); g.beginPath(); g.moveTo(20, -15.4 + sq); g.lineTo(27, -13.2 + sq); stroke(g, C('#1a0e08'), 1.5);
      // 甲羅
      const sh = () => { g.beginPath(); g.moveTo(-23, -3.6); g.bezierCurveTo(-27, -21 + sq, -15, -32 + sq, -1, -32 + sq); g.bezierCurveTo(12, -32 + sq, 21, -22 + sq, 19.4, -3.6); g.quadraticCurveTo(0, 0, -23, -3.6); g.closePath(); }; sh(); body(g, C('#34755f'), -32 + sq, -1, { hi: 0.5, lo: 0.58, lw: 1.3, ...L });
      if (!white) { g.save(); sh(); g.clip(); const cg = g.createLinearGradient(-20, -32, 18, 0); cg.addColorStop(0, 'rgba(255,214,110,0.46)'); cg.addColorStop(0.36, 'rgba(120,220,160,0.1)'); cg.addColorStop(0.68, 'rgba(196,96,60,0.42)'); cg.addColorStop(1, 'rgba(60,20,70,0.42)'); g.fillStyle = cg; g.fillRect(-28, -34, 52, 36); for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(-1 + (i - 5) * 1.6, -33 + sq); g.quadraticCurveTo((i - 5) * 4.4, -16, (i - 5) * 4.9 - 1, 0); stroke(g, 'rgba(8,24,20,0.46)', 0.7); } g.beginPath(); g.moveTo(-2, -33); g.quadraticCurveTo(-7, -15, -5, 0); stroke(g, '#2c1808', 1.5); g.beginPath(); g.moveTo(-1, -33); g.quadraticCurveTo(-5.6, -15, -3.8, 0); stroke(g, 'rgba(255,222,170,0.5)', 0.6);
        g.fillStyle = 'rgba(255,238,200,0.34)'; oval(g, -10, -25 + sq, 7, 2.6, -0.5); g.fill(); for (const [x, y, r] of [[-16, -13, 4], [9, -20, 4.4], [2, -8, 3.4], [-8, -29, 4.6], [14, -9, 2.8]]) { blob(g, [x - r, y, x - r * 0.4, y - r * 0.8, x + r * 0.7, y - r * 0.6, x + r, y + r * 0.3, x, y + r * 0.7]); g.fillStyle = 'rgba(128,178,74,0.92)'; g.fill(); stroke(g, 'rgba(50,84,24,0.6)', 0.5); for (let j = 0; j < 5; j++) { g.fillStyle = 'rgba(214,240,140,0.85)'; oval(g, x + Math.cos(j * 2.4) * r * 0.55, y + Math.sin(j * 2.4) * r * 0.36, 0.55); g.fill(); } } g.restore();
        for (let i = 0; i < 9; i++) { const x = -14 + i * 2.6, y = -30.6 + sq + Math.abs(i - 5) ** 2 * 0.22, h = 3 + (i * 7 % 4), w = Math.sin(f * 0.06 + i) * 1; g.beginPath(); g.moveTo(x - 0.6, y + 1); g.quadraticCurveTo(x + w * 0.4, y - h * 0.6, x + w, y - h); g.quadraticCurveTo(x + 0.8 + w * 0.4, y - h * 0.5, x + 0.8, y + 1); g.closePath(); g.fillStyle = i % 2 ? '#9acb58' : '#6a9c38'; g.fill(); } }
      g.restore(); if (dz) for (let i = 0; i < 4; i++) { const a = f * 0.12 + i * 1.57; star(g, X + 20 + dir * 14 + Math.cos(a) * 12, Y - 4 + Math.sin(a) * 3.4, 2.2, '#ffe070'); } break;
    }
    case 'moth': {
      const x = X + b.w / 2, y = Y + b.h / 2, sw = b.state === 'swoop', pr = b.state === 'fanPrep' || b.state === 'swoopPrep'; if (b.fan && b.state === 'fanPrep') rays(g, b, b.fan, '80,170,255', '220,244,255'); if (b.dive && b.state === 'swoopPrep') rays(g, b, [Math.atan2(b.dive[1], b.dive[0])], '255,120,90', '255,224,190', 22, 190); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 50, '#58b8ff', pr ? 0.7 : 0.4); g.globalCompositeOperation = 'source-over';
      bossSprite(g, 'moth', x, y + (b.broken ? 14 : 27), 0.27, b.broken ? 0 : (b.flap || 0) * 1.6, { white, flip: dir < 0, rot: sw ? clamp(b.vx * 0.09, -0.4, 0.4) : b.broken ? 0.12 : 0, sx: pr ? 1.08 : 1, sy: pr ? 0.94 : b.broken ? 0.86 : 1 }); break;
    }
    case 'golem': {
      const arm = b.arm || 0, hot = b.state === 'breathPrep' || b.state === 'breath', cc = hot ? '#fff0a0' : '#ff8a30', pul = 0.75 + 0.25 * Math.sin(f * 0.1); if (b.state !== 'jump') shadow(g, X + 20, Y + 44, 26, 3.6, 0.5); const pose = golemPose(b), ak = Math.round(Math.max(0, Math.min(1, arm)) * 10) / 10; if (hot) glow(g, X + 20, Y + 22, 46, '#ff7a20', 0.7); void cc; golemBack(g, b, s, X, Y, f); bossSprite(g, 'golem', X + 20, Y + 45, 0.285, f, { white, flip: dir < 0, sy: b.tired ? 0.95 : pose.sy + Math.sin(f * 0.07) * 0.01, sx: b.tired ? 1.03 : pose.sx, rot: b.tired ? 0.05 : pose.rot * dir + Math.sin(f * 0.04) * 0.012, k: { arm: ak, hot, key: `${ak}${hot}` } }); golemFront(g, b, X, Y, dir, f);
      if (b.tired) for (let i = 0; i < 3; i++) { const t = ((f + i * 14) % 42) / 42; puff(g, X + 20 + Math.sin(f * 0.07 + i * 2) * 7, Y - 4 - t * 18, 4 + t * 7, '#d8d0c8', 0.7 * (1 - t), i); } break;
    }
    case 'sansho': { // 床より下は見せない（もぐるとき）
      const A = s.arena, sk = b.sink || 0, x = X + b.w / 2, fl = A ? A.floor : Y + b.h, y = Y + b.h + 1 + sk * 46, up = b.state === 'leap', mv = b.state === 'crawl' && Math.abs(b.vx) > 0.1; if (sk >= 1) break; if (!up) shadow(g, x, fl, 30 * (1 - sk), 3.4, 0.45);
      g.save(); g.beginPath(); g.rect(x - 90, fl - 200, 180, 200.5); g.clip(); g.globalCompositeOperation = 'lighter'; glow(g, x - dir * 6, y - 26, 40, '#6ad8ff', 0.4 + (b.arch || 0) * 0.5); g.globalCompositeOperation = 'source-over';
      const tg = b.tongue || 0; if (tg > 2) { const mx = x + dir * 24, my = y - 9; for (const [w, c] of [[6.6, '#6a1c30'], [4.8, '#e8607c'], [1.6, '#ffb0bc']]) { g.beginPath(); g.moveTo(mx, my); g.quadraticCurveTo(mx + dir * tg * 0.5, my - 3 + Math.sin(f * 0.6) * 1.4, mx + dir * tg, my + 1); g.lineCap = 'round'; stroke(g, c, w); } ball(g, mx + dir * tg, my + 1, 4.6, '#e8607c', { hi: 0.6 }); }
      bossSprite(g, 'sansho', x, y, 0.33, mv ? f * 1.6 : f, { white, flip: dir < 0, rot: up ? dir * clamp((b.great ? b.great.v || 0 : b.vy) * 0.05, -0.42, 0.3) : 0, sx: 1 + (b.arch || 0) * -0.08 + (b.broken ? 0.06 : 0), sy: b.broken ? 0.84 : 1 + (b.arch || 0) * 0.14, k: { v: b.broken ? 'sideko' : tg > 2 || b.state === 'lickPrep' ? 'sideopen' : 'side' } }); g.restore();
      if (b.state === 'rest' && !b.broken) for (let i = 0; i < 2; i++) { const t = ((f + i * 20) % 44) / 44; puff(g, x + dir * (26 + t * 8), y - 16 - t * 12, 2 + t * 4, '#d8f0ff', 0.7 * (1 - t), i); } break;
    }
    case 'shade': {
      const dash = b.state === 'dash', bob = b.broken ? 3 : Math.sin(f * 0.08) * 1.6, ga = g.globalAlpha, rage = b.hp <= b.maxHp / 2, x = X + b.w / 2, y = Y + b.h + 2 + bob, o = { flip: dir < 0, rot: dash ? dir * 0.42 : b.broken ? dir * 0.16 : 0, sy: b.broken ? 0.9 : 1 };
      if (b.fan && b.state === 'fanPrep') rays(g, b, b.fan, '255,90,60', '255,214,150');
      if (dash) for (let i = 4; i >= 1; i--) { g.globalAlpha = ga * 0.09 * (5 - i); bossSprite(g, 'shade', x - b.vx * i * 1.7, y, 0.22, f, o); } g.globalAlpha = ga; g.globalCompositeOperation = 'lighter'; glow(g, x, y - 20, 44, rage ? '#ff5a50' : '#e06ab0', 0.62); glow(g, x, y - 22, 34, '#ffd8e8', 0.62); glow(g, x + dir * 13, y - 14, 26, rage ? '#ff4030' : '#ff5a98', 0.9); g.globalCompositeOperation = 'source-over'; withRim(g, x, y - 20, 48, g => bossSprite(g, 'shade', x, y, 0.22, f, { ...o, white }), { color: '#ffd8ec', a: 0.85, d: 0.6 }); break;
    }
    case 'eater': {
      if (b.state === 'fadeOut' && s.arena && b.next !== undefined) { const q = eaterSpots(s.arena)[b.next], k = 1 - b.t / 22; if (q) { g.save(); g.translate(q.x, q.y); g.globalAlpha = Math.min(1, k * 1.8); glow(g, 0, 0, 40, '#a060ff', 0.85); // つぎに出る所: 闇の中で一つ目が開く
        for (let r = 0; r < 2; r++) { const a = f * 0.09 + r * 3.14; g.beginPath(); g.arc(0, 0, 24 - k * 5, a, a + 2); stroke(g, 'rgba(226,190,255,0.85)', 1.3); }
        const h = 1 + k * 8; g.beginPath(); g.moveTo(-15, 0); g.quadraticCurveTo(0, -h * 1.5, 15, 0); g.quadraticCurveTo(0, h * 1.5, -15, 0); g.closePath(); g.fillStyle = '#f4e8ff'; g.fill(); g.save(); g.clip(); ball(g, 0, 0, 7, '#8a4af0', { hi: 0.7, lw: 0.5 }); g.fillStyle = '#1c0838'; oval(g, 0, 0, 1.7, 6); g.fill(); g.restore(); stroke(g, '#3a1c70', 1.4); g.restore(); } }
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
    case 'crystal': { const k = Math.min(1, q.t / 5) * Math.min(1, q.life / 14), b = Y + h; glow(g, x, b - 12, 26, '#6ac8ff', 0.6); for (const [ox, hh, ww, r] of [[-6, 0.62, 6, -0.3], [6, 0.7, 6, 0.28], [0, 1.15, 9, 0]]) { g.save(); g.translate(x + ox, b); g.rotate(r); const H = h * hh * k; poly(g, [-ww / 2, 0, -ww / 2, -H + ww * 0.7, 0, -H, ww / 2, -H + ww, ww / 2, 0]); body(g, '#7cc8f8', -H, 0, { hi: 0.75, lo: 0.4, lw: 0.8 }); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(-ww * 0.26, -H + ww, 1, Math.max(0, H - ww - 2)); g.restore(); } break; }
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
