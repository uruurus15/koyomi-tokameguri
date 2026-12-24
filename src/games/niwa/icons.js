// icons.js — 御札の絵。1つずつ描いて画像の文字列にしておく
import { mk, glow, blob, poly, rr, oval, body, ball, stroke, flame } from '../../core/art.js';
import { drawTower } from './guards.js';
import { drawDew } from './props.js';
import { drawGuideLamp } from '../../things.js';
const arc = (g, r, a, b, c, w) => { g.beginPath(); g.arc(0, 0, r, a, b); stroke(g, c, w); };
const blade = (g, r) => { g.beginPath(); g.arc(-3, 3, r, -1.5, 0.6); g.quadraticCurveTo(r * 0.45, -r * 0.35, -3, 3 - r); g.closePath(); body(g, '#ffb060', -r, r, { hi: 0.75, lo: 0.2, lw: 0.9 }); };
const DRAW = {
  blade(g) { glow(g, 2, -2, 14, '#ff8a40', 0.5); blade(g, 12); for (const [x, y] of [[-6, 6], [7, 7], [-2, -1]]) { poly(g, [x, y - 3, x + 0.8, y - 0.8, x + 3, y, x + 0.8, y + 0.8, x, y + 3, x - 0.8, y + 0.8, x - 3, y, x - 0.8, y - 0.8]); g.fillStyle = '#fff4c0'; g.fill(); } },
  reach(g) { arc(g, 11.5, -2.4, 1, '#7a3a10', 3.6); arc(g, 11.5, -2.4, 1, '#ffd070', 2.2); arc(g, 7.5, -2.4, 1, '#7a3a10', 3); arc(g, 7.5, -2.4, 1, '#ffe8b0', 1.7); poly(g, [6.4, 13, 11, 6.6, 3.4, 7]); body(g, '#ffb040', 6, 13, { lw: 0.8 }); ball(g, -1, 1, 2.6, '#ff8a40', { lw: 0.6 }); },
  fire(g) { glow(g, 0, 1, 15, '#3c9cff', 0.75); flame(g, -5.6, 8, 6, 10, 8, ['#2a7ae0', '#7cc8ff', '#f0fbff']); flame(g, 5.6, 8, 6, 10, 20, ['#2a7ae0', '#7cc8ff', '#f0fbff']); flame(g, 0, 10, 10, 18, 3, ['#2a7ae0', '#7cc8ff', '#f0fbff']); },
  cheer(g) { g.save(); g.rotate(-0.35); oval(g, 0, 2, 8.4, 9.2); body(g, '#e2432e', -7, 11, { hi: 0.35, lw: 0.9 }); oval(g, 0, 0.6, 6.6, 7); body(g, '#fff4dc', -6, 8, { lo: 0.15, lw: 0.6 }); for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * 2.09); g.beginPath(); g.arc(0, -2.6, 2, 0, 3.6); stroke(g, '#e2432e', 1.5); g.restore(); } g.restore(); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 12, -11); g.lineTo(q * 3.4, -2.6); stroke(g, '#5a3414', 2.4); g.beginPath(); g.moveTo(q * 12, -11); g.lineTo(q * 3.4, -2.6); stroke(g, '#e8b868', 1.4); ball(g, q * 3, -2.2, 1.7, '#fff0d0', { lw: 0.5 }); } },
  guard(g) { g.save(); g.scale(1.25, 1.25); drawTower(g, { id: 'frog', x: 0, y: 0, lv: 1, ang: 0.4, anim: 0, cd: 0, kills: 0 }, 10); g.restore(); poly(g, [8, -13, 12.6, -7, 9.6, -7, 9.6, -1.6, 6.4, -1.6, 6.4, -7, 3.4, -7]); body(g, '#ffd040', -13, -1, { hi: 0.6, lw: 0.8 }); },
  dew(g) { blob(g, [-12, 6, -4, 1, 12, -5, 8, 5, -2, 9.4]); body(g, '#5cb04c', -5, 9, { lw: 0.8 }); g.beginPath(); g.moveTo(-11, 6); g.quadraticCurveTo(0, 3, 11, -4.4); stroke(g, 'rgba(255,255,255,0.4)', 0.6); glow(g, 0, -2, 12, '#9ae4ff', 0.7); drawDew(g, 0, -1, 6.4, true); drawDew(g, -7, 3, 2.6, false); drawDew(g, 7.4, 1, 2.2, false); },
  kagura(g) { glow(g, 0, 0, 14, '#c8a0ff', 0.6); for (let i = -3; i <= 3; i++) { g.save(); g.translate(0, 9); g.rotate(i * 0.32); poly(g, [-1.4, 0, -3.1, -17, 3.1, -17, 1.4, 0]); body(g, i % 2 ? '#f0c8ff' : '#ffffff', -17, 0, { lo: 0.18, lw: 0.6 }); g.restore(); } g.beginPath(); g.arc(0, 9, 12, -2.3, -0.84); stroke(g, '#e24a6a', 1.6); ball(g, 0, 8.4, 2, '#ffcf52', { lw: 0.6 }); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 1, 9.4); g.quadraticCurveTo(q * 5, 11, q * 4, 13.4); stroke(g, '#e24a6a', 1.2); } },
  heal(g) { g.save(); g.scale(0.78, 0.78); drawGuideLamp(g, 0, 15, 1, 1, 'niwa', 5); g.restore(); rr(g, 6.4, 2, 3, 9.6, 0.6); g.fillStyle = '#ff5a6a'; g.fill(); rr(g, 3.1, 5.3, 9.6, 3, 0.6); g.fill(); },
};
export const drawFuda = (g, id) => DRAW[id](g);
const memo = {};
export const fudaImg = id => memo[id] || (memo[id] = (() => { const m = mk(34, 34, 8), g = m.g; g.save(); g.translate(17, 17); DRAW[id](g); g.restore(); return m.c.toDataURL(); })());
