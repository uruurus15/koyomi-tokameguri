// flyers.js — 掘り場を漂うものたち。浅い所はこうもり、中ほどは提灯おばけ、深い所は石霊（動きはみな同じ）
import { withRim } from '../../core/rim.js';
import { glow, poly, oval, body, ball, blob, eye, stroke, lite, dark } from '../../core/art.js';
const TAU = Math.PI * 2, ln = (g, c, w, ...p) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
export const KINDS = ['bat', 'cho', 'ishi'];
function bat(g, f, angry) {
  const k = Math.sin(f * 0.4), c = angry ? '#8c3a5e' : '#5c4288', in2 = angry ? '#e07a8a' : '#a884d0';
  for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.rotate(-k * 0.5); g.beginPath(); g.moveTo(1.6, -1.4); g.quadraticCurveTo(4.4, -7, 7, -6.4); g.quadraticCurveTo(9.4, -5.8, 12.4, -3.4); g.quadraticCurveTo(10.8, -0.8, 11, 2); g.quadraticCurveTo(8.8, -0.4, 7.4, 3.4); g.quadraticCurveTo(5.4, 0.8, 3.6, 3.6); g.quadraticCurveTo(2.8, 2, 1.4, 2.2); g.closePath(); body(g, c, -7, 3.4, { hi: 0.42, lw: 0.65 }); for (const q of [[11.4, -3.2], [10.2, 0.8], [7.2, 2.2]]) ln(g, in2, 0.45, 6.6, -5.4, q[0], q[1]); ln(g, lite(c, 0.4), 0.7, 2.2, -2, 6.8, -5.8); poly(g, [6.2, -6.2, 7.2, -8.2, 7.8, -6]); body(g, '#fff0d8', -8, -6, { lw: 0.35 }); g.restore(); }
  for (const s of [-1, 1]) { blob(g, [s * 0.6, -2.6, s * 1.8, -6.8, s * 3.9, -7.4, s * 4, -3.4, s * 3, -1.2]); body(g, '#7c58a4', -7, -1, { lw: 0.5 }); blob(g, [s * 1.6, -3.2, s * 2.4, -5.6, s * 3.3, -6, s * 3.2, -3.2]); g.fillStyle = '#ffb0b4'; g.fill(); }
  ball(g, 0, 0.2, 4, '#8a64b4', { hi: 0.42, lw: 0.65 }); blob(g, [-2.4, 2, -1.2, 0.9, 0, 1.6, 1.2, 0.9, 2.4, 2, 1.5, 3.7, 0, 4.1, -1.5, 3.7]); g.fillStyle = '#e8d8f4'; g.fill();
  for (const s of [-1, 1]) { oval(g, s * 1.6, -0.7, 1.25, 1.3); g.fillStyle = angry ? '#ffcf50' : '#fff4c0'; g.fill(); stroke(g, '#2c1a48', 0.4); eye(g, s * 1.5, -0.6, 0.72); if (angry) ln(g, '#2c1a48', 0.75, s * 0.4, -1.5, s * 2.8, -2.5); poly(g, [s * 1.15, 1.7, s * 0.35, 1.7, s * 0.75, 2.8]); g.fillStyle = '#fff'; g.fill(); }
  oval(g, 0, 0.7, 0.6, 0.42); g.fillStyle = '#ff9aa4'; g.fill();
}
function cho(g, f, angry) {
  const b = Math.sin(f * 0.09), sw = Math.sin(f * 0.06) * 0.12, c = angry ? '#f05a34' : '#f4a850', op = angry ? 1 : 0.55 + b * 0.2; g.rotate(sw); ln(g, '#3a2014', 0.6, 0, -9.6, 0, -7);
  for (const [y, h] of [[-6.8, 1.6], [6, 1.5]]) { g.beginPath(); g.rect(-2.9, y - h / 2, 5.8, h); body(g, '#54301e', y - 1, y + 1, { lw: 0.5 }); }
  blob(g, [-2.9, -6, -5.6, -2.6, -5.8, 1.6, -3, 5.4, 3, 5.4, 5.8, 1.6, 5.6, -2.6, 2.9, -6]); body(g, c, -6, 5.4, { hi: 0.55, lw: 0.7 }); glow(g, 0, 1, 5.6, '#fff2b0', 0.55);
  for (const y of [-4.2, -2, 3.4]) { const w = 5.6 - Math.abs(y + 0.4) * 0.38; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 1.1, w, y); stroke(g, 'rgba(150,64,24,0.5)', 0.45); }
  oval(g, 0, -1.6, 2.5, 2.4 * (angry ? 0.86 : 1)); g.fillStyle = '#fffdf2'; g.fill(); stroke(g, '#4a2010', 0.55); eye(g, 0, -1.4, 1.25); if (angry) ln(g, '#4a2010', 0.9, -2.8, -4.4, 0, -3.5, 2.8, -4.4);
  const ty = 1.8; g.beginPath(); g.moveTo(-3.6, ty); g.quadraticCurveTo(0, ty + 1, 3.6, ty); g.quadraticCurveTo(2.6, ty + 2.6 * op + 0.6, 0, ty + 2.9 * op + 0.6); g.quadraticCurveTo(-2.6, ty + 2.6 * op + 0.6, -3.6, ty); g.closePath(); g.fillStyle = '#5a1420'; g.fill(); stroke(g, '#4a2010', 0.5);
  const l = 5 + op * 3, wx = Math.sin(f * 0.14) * 1.4; g.beginPath(); g.moveTo(-1.5, ty + 1.2); g.bezierCurveTo(-1.7, ty + l * 0.6, wx - 1.6, ty + l * 0.7, wx - 0.6, ty + l); g.bezierCurveTo(wx + 1.4, ty + l + 0.8, wx + 1.9, ty + l * 0.7, 1.5, ty + 1.2); g.closePath(); body(g, '#ff7484', ty, ty + l, { hi: 0.4, lw: 0.5 });
}
function ishi(g, f, angry) {
  const c = angry ? '#e0507a' : '#4ab4d8', b = Math.sin(f * 0.07); const shard = (x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); poly(g, [0, -r, r * 0.5, -r * 0.2, 0, r, -r * 0.5, -r * 0.2]); body(g, lite(c, 0.2), -r, r, { hi: 0.6, lw: 0.4 }); g.restore(); }, orb = front => { for (let i = 0; i < 5; i++) { const a = f * (angry ? 0.09 : 0.035) + i / 5 * TAU, z = Math.sin(a); if ((z > 0) === front) shard(Math.cos(a) * 10, z * 3 + 1, 1.9 + z * 0.4, a + 0.4); } };
  orb(false); for (const [x, y, r, a] of [[-2.6, -5, 3.4, -0.42], [0.4, -6.4, 4.4, 0.06], [3.2, -4.8, 3.1, 0.5]]) shard(x, y, r, a);
  poly(g, [-5.4, -2.4, -2.8, -5, 2.6, -5, 5.6, -1.8, 5, 3, 2, 5.6, -2.6, 5.4, -5.4, 2.4]); body(g, '#6c6680', -5, 5.6, { hi: 0.42, lw: 0.75 }); poly(g, [-5, -2.2, -2.7, -4.6, 2.4, -4.6, 0.4, -2.6, -3.4, -1.6]); g.fillStyle = 'rgba(220,214,244,0.3)'; g.fill(); ln(g, dark(c, 0.3), 0.9, -4.6, 2.6, -2.4, 3.2, -1.4, 5); ln(g, lite(c, 0.4), 0.45, -4.6, 2.6, -2.4, 3.2, -1.4, 5); ln(g, lite(c, 0.4), 0.5, 5, -0.6, 3.6, 0.8, 4.4, 2.4);
  for (const s of [-1, 1]) { oval(g, s * 2, -0.6, 1.35, angry ? 0.95 : 1.35); g.fillStyle = '#1c1830'; g.fill(); glow(g, s * 2, -0.6, 2.6, c, 0.8); oval(g, s * 2, -0.6, 0.7, angry ? 0.5 : 0.7); g.fillStyle = '#f4ffff'; g.fill(); if (angry) ln(g, '#2a2440', 0.9, s * 0.7, -1.5, s * 3.4, -2.7); }
  g.beginPath(); g.moveTo(-1.3, 2.4); if (angry) { g.lineTo(-0.5, 1.8); g.lineTo(0.3, 2.5); g.lineTo(1.3, 1.8); } else g.quadraticCurveTo(0, 3.4, 1.3, 2.4); stroke(g, '#2a2440', 0.7); orb(true);
}
const DRAW = { bat, cho, ishi }, MOYA = { bat: [13, '#ff5030', '#a070e0', 0.36], cho: [19, '#ff5a28', '#ffb050', 0.5], ishi: [18, '#ff4a78', '#5ad0ff', 0.44] }; // まわりの光の靄（ふちを付けずに先に描く）
export function drawFlyer(g, x, y, f, angry, kind = 'bat', key = null) { g.save(); g.translate(x, y + (kind === 'bat' ? 0 : Math.sin(f * 0.05) * 1.2)); const [r, c1, c0, a] = MOYA[kind]; glow(g, 0, 0, r, angry ? c1 : c0, a); withRim(g, 0, 0, 20, g => DRAW[kind](g, f, angry), { key, tag: kind + angry, f }); g.restore(); }
