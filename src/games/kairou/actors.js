// actors.js — 狐の巫女・妖・主・弾・お守りの印（すべて手続き描画。中心は当たり判定の円に合わせる）
import { SPIRITS } from './data.js';
import { snap, css, lite, dark, mix, glow, shadow, puff, blob, poly, rr, oval, body, ball, eye, stroke, flame, h2 } from '../../core/art.js';
import { paperLantern } from './scene.js';
import { foeArt, rokuBody, rokuHead, lunge, swing } from './foeart.js';
import { foeArt2 } from './foeart2.js';
import { yokoFight, yokoMirror } from '../../yokobody.js';
import { yamiFight, yamiMirror } from '../../yamibody.js';
import { henFox, kagegi } from './oyokoview.js';
import { tenguFight } from '../../tengubody.js';
import { gama } from '../../gamabody.js';
import { gasha } from '../../gashabody.js';
import { kage } from '../../kagebody.js';
import { guji } from '../../gujibody.js';
import { POND } from './okunoin.js';
import { onibi, halo } from '../../onibi.js';
import { withRim } from '../../core/rim.js';

const TAU = 6.2832;
export const ELEM_COL = { fire: '#ff8a3a', thunder: '#ffe066', frost: '#9fe8ff', guard: '#e8c890', moon: '#d8c8ff', wind: '#a8f0c8' };
export function crescent(g, x, y, r, a0, a1, w, k, c, sq = 1) { const n = 16; g.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r * sq); } for (let i = n; i >= 0; i--) { const t = i / n, a = a0 + (a1 - a0) * t, q = r - w * Math.sin(Math.pow(t, 0.8) * Math.PI); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * sq); } g.closePath(); g.fillStyle = css(c, k); g.fill(); }
// 尾: 根もと (x,y) から角度 a へ。白い先っぽ
export function tail(g, x, y, a, L, w, c, tip, f, sd = 0) {
  const s = Math.sin(f * 0.11 + sd) * 0.25, x1 = x + Math.cos(a - 0.5 + s) * L * 0.55, y1 = y + Math.sin(a - 0.5 + s) * L * 0.55, x2 = x + Math.cos(a + s * 1.3) * L, y2 = y + Math.sin(a + s * 1.3) * L, nx = -Math.sin(a), ny = Math.cos(a);
  g.beginPath(); g.moveTo(x + nx * w * 0.25, y + ny * w * 0.25); g.bezierCurveTo(x1 + nx * w, y1 + ny * w, x2 + nx * w * 0.9, y2 + ny * w * 0.9, x2 + Math.cos(a + s) * w * 0.8, y2 + Math.sin(a + s) * w * 0.8); g.bezierCurveTo(x2 - nx * w * 0.8, y2 - ny * w * 0.8, x1 - nx * w, y1 - ny * w, x - nx * w * 0.25, y - ny * w * 0.25); g.closePath(); body(g, c, Math.min(y, y2) - w, Math.max(y, y2) + w, { hi: 0.4, lo: 0.3, lw: 0.6 });
  g.save(); g.clip(); glow(g, x2, y2, w * 1.9, tip, 1); g.restore();
}
// 水鏡にうつる妖狐
export function mirrorYoko(g, e, s, f) { if (!e || e.id !== 'yoko' || e.dead || e.spawnT > 0) return; g.save(); oval(g, POND[0], POND[1], POND[2], POND[3]); g.clip(); if (e.form === 2) yamiMirror(g, e, s, f); else yokoMirror(g, e, s, f); g.restore(); } // 水鏡にうつる姿
// ---------- 妖 ----------
const DUST = 'rgba(200,190,170,0.7)';
export function drawFoe(g, e, s, f, P) {
  const X = snap(e.x), Y = snap(e.y), white = e.flash > 0 && e.flash % 3 < 2, C = c => (white ? '#ffffff' : c), L = white ? { line: 0.1 } : {}, face = Math.atan2(s.p.y - e.y, s.p.x - e.x), held = e.ang != null && !e.isBoss && ((e.id === 'boar' || e.id === 'kama' || e.id === 'samurai') && (e.state === 'aim' || e.state === 'rush' || e.state === 'wind' || e.state === 'rest' && e.t < 34)), d = Math.cos(held ? e.ang : face) >= 0 ? 1 : -1, u = e.uid || 0; // 技のあいだは、ねらった向きのまま
  const dir = fn => { g.save(); g.translate(X, Y); g.scale(d, 1); fn(); g.restore(); }, aimLine = (a, len, k) => { g.save(); g.translate(X, Y); g.rotate(a); const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, `rgba(255,70,50,${k})`); gr.addColorStop(1, 'rgba(255,70,50,0)'); g.fillStyle = gr; g.fillRect(0, -2.4, len, 4.8); g.fillStyle = `rgba(255,210,180,${k})`; g.fillRect(0, -0.4, len, 0.8); g.restore(); };
  // 体つき: 休みは肩で息をして沈み、構えは身を引いてふるえ、突進は前へのめる
  const rest = e.state === 'rest', rush = e.state === 'rush', aimed = e.state === 'aim' || e.state === 'wind', ka = aimed ? Math.min(1, e.t / 18) : 0;
  const own = e.id === 'boar' || e.id === 'kama', cut = e.id === 'samurai' ? lunge(e) : 0; const [bx, sk, by] = own ? [1, 0, 1] : cut > 0 ? [1 + cut * 0.05, 0.3 * cut - (aimed ? 0.16 * (1 - cut) : 0), 1 - cut * 0.06] : rest ? [1.05, 0.1, 0.9 + Math.sin(f * 0.22 + u) * 0.035] : rush ? [1.12, 0.26, 0.9] : aimed ? [1 + ka * 0.06, -0.16 * ka, 1 - ka * 0.08] : [1, 0, 1];
  const posed = fn => { if (bx === 1 && by === 1) return fn(); g.save(); g.translate(X + (aimed ? Math.sin(f * 1.9) * 0.45 * ka : 0), Y + 8); g.transform(bx, 0, -d * sk, by, 0, 0); g.translate(-X, -Y - 8); fn(); g.restore(); };
  const tired = (top = 15) => { if (!rest || white) return; for (let i = 0; i < 2; i++) { const t = ((f + i * 17 + u * 7) % 34) / 34, q = i ? 1 : -1; g.save(); g.globalAlpha *= 1 - t; g.translate(X + q * (7 + t * 6), Y - top + 2 - Math.sin(t * 2.4) * 5 + t * 6); g.rotate(q * 0.5); g.beginPath(); g.moveTo(0, -2.6); g.quadraticCurveTo(2, 0.4, 0, 1.5); g.quadraticCurveTo(-2, 0.4, 0, -2.6); g.closePath(); g.fillStyle = '#c8f0ff'; g.fill(); stroke(g, '#3a78a8', 0.5); g.restore(); } const t = (f % 30) / 30; g.save(); g.globalAlpha *= 1 - t; glow(g, X + d * (12 + t * 7), Y - 1 - t * 3, 3 + t * 4, '#ffffff', 0.8); g.restore(); };
  const art = () => { if (rush && !white) { const a = e.ang || 0; g.save(); g.translate(X, Y); g.rotate(a); for (const [y, l, w] of [[-7, 20, 1.2], [-1, 28, 1.6], [6, 18, 1.1]]) { const o = 10 + (f * 3 + y * 5) % 7; g.beginPath(); g.moveTo(-o, y); g.lineTo(-o - l, y); stroke(g, 'rgba(255,244,226,0.55)', w); } g.restore(); } let r; posed(() => { r = foeArt(g, e, f, X, Y, d, white, C, L, face); }); tired(); return r; };
  switch (e.id) {
    case 'wisp': { halo(g, X, Y - 3, 25, '#4aa0ff', 0.6); g.save(); g.translate(X, Y + 6); g.rotate(-Math.cos(face) * 0.2); onibi(g, 5.6, f + u * 9, ['#2a58d8', '#3c86f4', '#8ed6ff', '#e4f8ff'], { look: Math.cos(face), white }); g.restore(); break; }
    case 'wari': { const w = Math.sin(f * 0.15 + u) * 1.4; halo(g, X, Y - 2, 33, '#8a50ff', 0.65); for (const q of [-1, 1]) { g.save(); g.translate(X + q * (4.8 + w * 0.4), Y + 7.4); g.rotate(q * 0.16); onibi(g, q > 0 ? 5.4 : 4.9, f + u * 5 + q * 30, q > 0 ? ['#5a28c8', '#8450f4', '#c4a4ff', '#f4ecff'] : ['#8a28b0', '#c050e8', '#f0a8ff', '#fff0ff'], { look: Math.cos(face), white, hands: false, mood: q > 0 ? 'angry' : 'sad' }); g.restore(); } g.beginPath(); g.moveTo(X + 0.6, Y - 9); g.lineTo(X - 1, Y - 4.6); g.lineTo(X + 1, Y - 0.6); g.lineTo(X - 0.4, Y + 5); stroke(g, 'rgba(255,255,255,0.85)', 0.8); break; }
    case 'boar': if (e.state === 'aim') aimLine(e.ang, 125, 0.4 + 0.25 * Math.sin(f * 0.5)); art(); break;
    case 'wanyudo': if (e.state === 'rev') aimLine(e.ang, 40 + 60 * e.t / 40, 0.25 + 0.4 * e.t / 40); // foeart2.js
    case 'kasa': case 'lantern': case 'nuri': foeArt2(g, e, f, X, Y, d, white, C, L, face); break;
    case 'samurai': { const wind = e.state === 'wind', side = d > 0 ? 0 : Math.PI, aimK = wind ? Math.min(1, e.t / 8) : e.state === 'rest' ? Math.max(0, Math.min(1, (34 - e.t) / 12)) : 0, at = side + (aimK > 0 ? Math.atan2(Math.sin(e.ang - side), Math.cos(e.ang - side)) * aimK : 0), off = swing(e), sa = at + off * d, lx = Math.cos(at) * 5 * cut, ly = Math.sin(at) * 2.4 * cut, rz = Math.max(0, -Math.sin(sa)), hx = X + lx + d * 1.4 + Math.cos(sa) * 6 + d * rz * 3, hy = Y - 1.8 + ly + Math.sin(sa) * 5 - rz * rz * 13; if (cut > 0) { g.save(); g.translate(lx, ly); }
      // 両の手で柄をにぎる。ふり上げは兜の上、ひじは外へ張る
      const arm = q => { const x0 = X + lx + q * 5.6, y0 = Y - 3.6 + ly, mx = (x0 + hx) / 2 + q * (1.6 + rz * 10), my = (y0 + hy) / 2 + 1.8 - rz; for (const [w, c] of [[3.3, '#14101f'], [2.3, '#3c4166']]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, hx, hy); stroke(g, C(c), w); } g.beginPath(); g.moveTo(mx * 0.5 + (x0 + hx) * 0.25, my * 0.5 + (y0 + hy) * 0.25); g.lineTo(hx, hy); stroke(g, C('#b03a34'), 1.1); ball(g, hx - Math.cos(sa) * (q === d ? 0 : 2.4), hy - Math.sin(sa) * (q === d ? 0 : 2.4), 1.6, C('#4c3a30'), { lw: 0.4, ...L }); };
      const blade = () => { if (cut > 0) { g.save(); g.translate(-lx, -ly); } if (wind && e.t > 21 || e.state === 'rest' && e.t < 9) { const k = wind ? 0.5 : 1 - e.t / 9, a0 = at - 2.1 * d; crescent(g, hx - Math.cos(sa) * 5, hy - Math.sin(sa) * 4, 20, d > 0 ? a0 : sa, d > 0 ? sa : a0, 5.5, 0.5 * k, '#ffe8e0'); } arm(-d); drawSword(); arm(d); if (cut > 0) g.restore(); };
      const drawSword = () => { g.save(); g.translate(hx, hy); g.rotate(sa); if (d < 0) g.scale(1, -1); if (wind) glow(g, 9, 0, 15, '#ff7058', 0.7); g.beginPath(); g.moveTo(1, -0.9); g.quadraticCurveTo(9, -2, 16, 0.6); g.quadraticCurveTo(8, 0.9, 1, 0.9); g.closePath(); body(g, C('#eaf0ff'), -2, 1.4, { lo: 0.25, lw: 0.5 }); rr(g, -4, -0.8, 5, 1.6, 0.5); g.fillStyle = '#7a2430'; g.fill(); g.beginPath(); g.moveTo(1, -2); g.lineTo(1, 2); stroke(g, '#f0c04c', 1); g.restore(); };
      art(); blade(); if (cut > 0) g.restore(); break; }
    case 'bomber': case 'summoner': art(); break;
    case 'kagegi': if (e.state === 'aim') aimLine(e.ang, 90, 0.4); kagegi(g, e, f, X, Y, face); if (white) glow(g, X, Y - 2, 15, '#ffffff', 0.6); break; // 影の狐
    case 'kama': if (e.state === 'aim') { e.fx0 = X; e.fy0 = Y; } else if (e.state === 'rest' && e.t < 10 && e.fx0 != null && !white) for (let i = 1; i < 5; i++) { const k = i / 5, a = (1 - e.t / 10) * (0.12 + k * 0.4); g.save(); g.globalAlpha *= a; g.translate((e.fx0 - X) * (1 - k), (e.fy0 - Y) * (1 - k)); foeArt(g, { ...e, t: 2 + i }, f - (5 - i) * 2, X, Y, d, white, C, L, face); g.restore(); } // 斬り抜けた道に、走る姿がのこる
      art(); if (e.state === 'aim') { aimLine(e.ang, 90, 0.35); if (f % 3 === 0) P({ x: X + (Math.random() - 0.5) * 10, y: Y + 4, vx: (Math.random() - 0.5) * 0.6, vy: -0.3, life: 16, color: '#c8f0e0', size: 1 }); } break;
    case 'rokuro': { const aim = e.state === 'aim', out = e.state === 'neck', k = out ? Math.min(1, e.t / 4) * (e.t > 30 ? (40 - e.t) / 10 : 1) : 0, hx = X + ((e.tx || X) - X) * k, up = aim ? Math.min(1, e.t / 24) * 7 : rest ? -1.6 : 0, hy = Y - 9 - up * (1 - k) + ((e.ty || Y) - (Y - 9)) * k;
      withRim(g, X, Y, 28, g => rokuBody(g, X, Y, f, u, C, L, white));
      if (k > 0) { const mx = (X + hx) / 2 + Math.sin(f * 0.5) * 6, my = (Y + hy) / 2 - 9; for (const [w, c] of [[4.8, '#6a3a3c'], [3.5, '#ffe6d4'], [1, '#ffffff']]) { g.beginPath(); g.moveTo(X, Y - 5); g.quadraticCurveTo(mx, my, hx, hy + 2); stroke(g, C(c), w); } } else { rr(g, X - 1.6, Y - 7.4 - Math.max(0, up), 3.2, 3.4 + Math.max(0, up), 1); body(g, C('#ffe6d4'), Y - 8, Y - 4, { lw: 0.4, ...L }); }
      rokuHead(g, hx + (aim ? Math.sin(f * 1.7) * 0.5 : 0), hy, f, u, C, L, white, d, aim || out); tired(20); if (aim && f % 4 === 0) P({ x: X + (Math.random() - 0.5) * 8, y: Y - 8, vx: 0, vy: -0.4, life: 14, color: '#f0c8d8', size: 1 }); break; }
    case 'tengu': { const aim = e.state === 'swoopAim' || e.wind > 0; if (aim) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, X, Y - 4, 40, '#e8f4ff', 0.5 + 0.2 * Math.sin(f * 0.6)); g.restore(); }
      tenguFight(g, e, s, f); break; } // tengubody.js
    case 'kage': case 'kagebun': { const real = e.id === 'kage'; withRim(g, X, Y - 12, 66, g => kage.fight(g, e, s, f, { z: real ? 1 : 0.9, white }), { a: 0.35 }); kage.over(g, e, s, f); break; } // kagebody.js
    case 'gama': if (e.state === 'air') g.globalAlpha = Math.min(1, g.globalAlpha * 1.75); withRim(g, X, Y - (e.z || 0) - 8, 66, g => gama.fight(g, e, s, f, { white }), { a: 0.6, d: 0.55 }); gama.over(g, e, s, f); break; // gamabody.js
    case 'gasha': gasha.fight(g, e, s, f, { white }); gasha.over(g, e, s, f); break; // gashabody.js
    case 'yoko': { const p = s.p, z = e.z || 0, hide = z < 6 && Math.abs(p.x - e.x) < 58 && p.y < e.y - 2 && p.y > e.y - 74; e.veil = (e.veil || 0) + ((hide ? 1 : 0) - (e.veil || 0)) * 0.14; g.globalAlpha *= 1 - 0.5 * e.veil; /* 後ろのこよみが見えるように透かす */ if (e.form === 2) yamiFight(g, e, s, f); else if (s.hen) henFox(g, e, s, f); else yokoFight(g, e, s, f); break; } // yokobody.js
    case 'priest': { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, X, Y - 8, 46, e.phase >= 2 ? '#a030d0' : '#5a38c0', 0.5); g.restore(); guji.fight(g, e, s, f, { white }); guji.over(g, e, s, f); break; } // gujibody.js
  }
  void DUST;
}

// ---------- お守り・宝の印 ----------
export function spiritPic(g, id, x, y, r, f = 0) { // 精霊の顔（円の中）
  const S = SPIRITS[id], c = S.color; g.save(); oval(g, x, y, r); const q = g.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r); q.addColorStop(0, lite(c, 0.55)); q.addColorStop(0.6, dark(c, 0.3)); q.addColorStop(1, dark(c, 0.78)); g.fillStyle = q; g.fill(); g.save(); g.clip(); g.translate(x, y); g.scale(r / 10, r / 10); glow(g, 0, 0, 11, lite(c, 0.4), 0.7);
  if (id === 'onibi') { flame(g, 0, 8.4, 12, 16, f + 5); for (const e of [-2, 2]) eye(g, e, 2.6, 1.2, '#5a1404'); g.beginPath(); g.arc(0, 4.6, 1.5, 0.1, 3); stroke(g, '#5a1404', 0.8); }
  else if (id === 'raicho') { blob(g, [-4, 7, -5, 0, -1, -5.4, 4, -3, 5, 4, 2, 8]); body(g, '#ffd84a', -6, 8); poly(g, [-1, -4.4, -4, -9.6, 0.4, -6.6, 1.6, -10, 2.8, -4]); body(g, '#ff9a30', -10, -4, { lw: 0.5 }); poly(g, [4, -1.8, 9, 0, 4.2, 1.4]); body(g, '#ff7a20', -2, 2, { lw: 0.5 }); eye(g, 1.8, -1.2, 1.2); poly(g, [-3, 1, -9, -2.4, -6, 2, -9.6, 3.4, -3.4, 5.4]); body(g, '#fff0a0', -2, 6, { lw: 0.6 }); }
  else if (id === 'yuki') { blob(g, [-6.4, 9, -6.6, -2, -3.6, -7.6, 3.6, -7.6, 6.6, -2, 6.4, 9]); body(g, '#dcefff', -8, 9, { line: 0.5 }); oval(g, 0, 0.4, 4, 4.8); g.fillStyle = '#fffaf8'; g.fill(); g.beginPath(); g.moveTo(-4.4, -0.6); g.quadraticCurveTo(-2, -5, 0, -4.8); g.quadraticCurveTo(2, -5, 4.4, -0.6); g.quadraticCurveTo(2, -3, 0, -2.6); g.quadraticCurveTo(-2, -3, -4.4, -0.6); g.fillStyle = '#c4e0fa'; g.fill(); for (const e of [-1.7, 1.7]) { g.beginPath(); g.arc(e, 0.6, 1, 0.2, 2.9); stroke(g, '#3a6a9a', 0.6); } g.fillStyle = '#e05a78'; oval(g, 0, 3.2, 0.8, 0.5); g.fill(); }
  else if (id === 'koma') { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ball(g, Math.cos(a) * 5.8, Math.sin(a) * 5.6, 2.6, '#b8864a', { lw: 0.5 }); } ball(g, 0, 0.4, 5.6, '#f4dca8', {}); for (const e of [-2.4, 2.4]) eye(g, e, -0.8, 1.2, '#3a2010'); oval(g, 0, 1.4, 1.4, 1); g.fillStyle = '#5a3018'; g.fill(); g.beginPath(); g.moveTo(-2.6, 3.2); g.quadraticCurveTo(0, 5, 2.6, 3.2); stroke(g, '#5a3018', 0.8); poly(g, [-2, 3.6, -1.4, 5.4, -0.8, 3.9]); g.fillStyle = '#fff'; g.fill(); }
  else if (id === 'tsuki') { oval(g, 3.6, -4, 4.4); g.fillStyle = '#fff6c8'; g.fill(); for (const e of [-1, 1]) { g.save(); g.translate(e * 2.4, -2); g.rotate(e * 0.2); oval(g, 0, -4.4, 1.7, 4.8); body(g, '#fffafc', -9, 0, { lw: 0.6, line: 0.5 }); oval(g, 0, -4, 0.8, 3.2); g.fillStyle = '#ffb0c8'; g.fill(); g.restore(); } ball(g, 0, 2.6, 5, '#fffafc', { hi: 0.4, lo: 0.2, line: 0.5 }); for (const e of [-1.9, 1.9]) eye(g, e, 2.2, 1, '#c02848'); g.fillStyle = '#ff90a8'; oval(g, 0, 3.8, 0.7, 0.5); g.fill(); }
  else { crescent(g, 0, 0, 9, -0.6, 2.4, 4, 0.9, '#f0fff8'); poly(g, [-4, -3, -5.4, -7.4, -1.6, -5]); body(g, '#74c8a0', -7, -3, { lw: 0.5 }); poly(g, [2, -4.6, 4.6, -7.4, 4.6, -2.6]); body(g, '#74c8a0', -7, -3, { lw: 0.5 }); ball(g, 0, 0.6, 5.2, '#8ad8b4', {}); oval(g, 0.6, 2.8, 2.6, 1.9); g.fillStyle = '#f2fff8'; g.fill(); g.fillStyle = '#183028'; oval(g, 0.8, 1.8, 0.8, 0.6); g.fill(); for (const e of [-2.2, 2.6]) eye(g, e, -0.8, 1.1); }
  g.restore(); oval(g, x, y, r); stroke(g, dark(c, 0.55), r * 0.16); oval(g, x, y, r * 1.02); stroke(g, lite(c, 0.45), r * 0.07); g.restore();
}
export function coin(g, x, y, r, f = 0) { const k = Math.abs(Math.cos(f * 0.07)) * 0.75 + 0.25; oval(g, x, y, r * k, r); body(g, '#f0b83c', y - r, y + r, { hi: 0.65, lo: 0.35, lw: r * 0.16 }); if (k > 0.5) { oval(g, x, y, r * k * 0.72, r * 0.72); stroke(g, '#9a6410', r * 0.1); g.fillStyle = '#5a360a'; g.fillRect(x - r * 0.22 * k, y - r * 0.22, r * 0.44 * k, r * 0.44); } g.fillStyle = 'rgba(255,255,255,0.75)'; oval(g, x - r * 0.4 * k, y - r * 0.45, r * 0.2 * k, r * 0.14, -0.6); g.fill(); }
export function rewardIcon(g, X, Y, d, f, R = 7.5) {
  const k = d.kind === 'shop' ? 'shop' : d.kind === 'boss' ? 'boss' : d.kind === 'home' ? 'home' : d.reward; if (k === 'boon') return spiritPic(g, d.spirit, X, Y, R, f);
  g.save(); g.translate(X, Y); g.scale(R / 7.5, R / 7.5); oval(g, 0, 0, 7.5); const q = g.createRadialGradient(0, -2, 1, 0, 0, 7.5); q.addColorStop(0, '#5a3a34'); q.addColorStop(1, '#180c14'); g.fillStyle = q; g.fill(); stroke(g, '#e4b45c', 0.9);
  if (k === 'gold' || k === 'shop') { coin(g, -1.8, 1.4, 3.1); coin(g, 1.9, 1.9, 3.1); coin(g, 0.2, -1.8, 3.1); }
  else if (k === 'heal') { g.beginPath(); g.moveTo(-5.4, 3.4); g.lineTo(5.4, -3.4); stroke(g, '#c89a5c', 0.9); for (const [t, c] of [[-0.56, '#8ed07a'], [0, '#fffaf0'], [0.56, '#ffa8c0']]) ball(g, t * 5.4, -t * 3.4, 2.3, c, { hi: 0.7, lo: 0.2, lw: 0.45, line: 0.55 }); }
  else if (k === 'hpUp') { rr(g, -3, -5.2, 6, 10.4, 0.6); body(g, '#fff6dc', -5, 5, { lo: 0.2, lw: 0.5 }); rr(g, -2.2, -4.4, 4.4, 8.8, 0.4); stroke(g, '#d83020', 0.5); g.beginPath(); g.moveTo(0, -3.4); g.lineTo(0, 3.4); g.moveTo(-1.6, -1.6); g.lineTo(1.6, -1.6); g.moveTo(-1.3, 1); g.lineTo(1.3, 1); stroke(g, '#d83020', 0.9); }
  else if (k === 'stone') { glow(g, 0, 0, 8, '#c070ff', 0.8); poly(g, [0, -5.2, 3.8, -1.4, 2.4, 4.4, -2.4, 4.4, -3.8, -1.4]); body(g, '#a850f0', -5, 5, { hi: 0.55, lw: 0.6 }); poly(g, [0, -5.2, 0.8, -0.8, -2.4, 4.4, -3.8, -1.4]); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill(); }
  else if (k === 'tsuzura') { rr(g, -5, -1.6, 10, 6, 0.8); body(g, '#b07c3c', -2, 5, { lw: 0.6 }); rr(g, -5.6, -4.2, 11.2, 3.2, 1); body(g, '#d8a458', -4, -1, { lw: 0.6 }); g.beginPath(); for (const x of [-3.4, -1.7, 1.7, 3.4]) { g.moveTo(x, -1); g.lineTo(x, 4.2); } g.moveTo(-5, 1.6); g.lineTo(5, 1.6); stroke(g, 'rgba(80,46,14,0.6)', 0.45); g.beginPath(); g.moveTo(0, -4.2); g.lineTo(0, 4.4); stroke(g, '#e0402c', 1.4); }
  else if (k === 'bells') { ball(g, 0, 0.4, 4, '#ffd048', { hi: 0.75 }); g.beginPath(); g.moveTo(-3.8, 1); g.lineTo(3.8, 1); g.moveTo(0, 1.6); g.lineTo(0, 4); stroke(g, '#6a4208', 0.8); g.beginPath(); g.arc(0, -4, 1.2, 0, TAU); stroke(g, '#e0402c', 0.9); }
  else if (k === 'boss') { glow(g, 0, 0, 8, '#ff2030', 0.8); poly(g, [-3.8, -1.8, -5.4, -6.2, -1.6, -3.8]); body(g, '#f0d8b0', -6, -2, { lw: 0.5 }); poly(g, [3.8, -1.8, 5.4, -6.2, 1.6, -3.8]); body(g, '#f0d8b0', -6, -2, { lw: 0.5 }); ball(g, 0, 0.4, 4.4, '#d82c24'); for (const e of [-1.7, 1.7]) eye(g, e, -0.2, 0.95, '#ffe860', false); g.beginPath(); g.moveTo(-3.2, -2.2); g.lineTo(-0.8, -1.2); g.moveTo(3.2, -2.2); g.lineTo(0.8, -1.2); stroke(g, '#2a0808', 0.8); poly(g, [-2, 2.4, -1.2, 0.9, -0.5, 2.4]); g.fillStyle = '#fff'; g.fill(); poly(g, [2, 2.4, 1.2, 0.9, 0.5, 2.4]); g.fill(); }
  else if (k === 'home') paperLantern(g, 0, 0.6, 0.72);
  g.restore();
}
