// gamabody.js — 沼の大ガマ。後ろ脚・前足・のど・ほお・口・目・頭の蓮を別々に動かす（土台は rig.js）
import { glow, oval, blob, rr, stroke, ball } from './core/art.js';
import { form, Bf as B, Of as O, limb, line, add, both } from './portraits.js';
import { S, C, PI, clamp, sm, late, quick, lerp, poser, run, makeRig } from './rig.js';
// x y sx sy r: 全身 / lg: 後ろ脚ののび 0〜1 ls: ひらき / ax ay ah: 前足（向いている側）bx by bh: 前足（奥） / m: 口 ck: ほお th: のど / ey: まぶた eu: 目の上下 / hx: 顔の横ずれ / tg: 舌を出す / lo: 蓮のはね
const BASE = { x: 0, y: 0, sx: 1, sy: 1, r: 0, lg: 0, ls: 0, ax: 56, ay: 90, ah: 0, bx: 56, by: 90, bh: 0, m: 0, ck: 0, th: 0, ey: 0, eu: 0, hx: 7, tg: 0, lo: 0 }, P = poser(BASE);
const Q = {
  sit: P({}),
  squat: P({ y: 5, sx: 1.12, sy: 0.8, ax: 66, ay: 96, bx: 66, by: 96, eu: -1, lo: -0.5 }),
  kick: P({ y: -14, sx: 0.88, sy: 1.18, lg: 1, ls: -0.3, ax: 74, ay: 74, ah: 0.7, bx: 74, by: 74, bh: 0.7, eu: -1, lo: -1 }),
  soar: P({ y: -10, sx: 0.94, sy: 1.08, lg: 0.8, ls: 0.1, ax: 96, ay: 2, ah: -1, bx: 100, by: 10, bh: -0.9, m: 0.25, lo: 0.5 }),
  flop: P({ y: 0, sx: 1.12, sy: 0.9, lg: 0.62, ls: 1, ax: 112, ay: 30, ah: -0.3, bx: 112, by: 34, bh: -0.3, m: 0.8, eu: 1, lo: 1 }),
  splat: P({ y: 10, sx: 1.24, sy: 0.68, lg: 0.12, ls: 1, ax: 98, ay: 98, bx: 98, by: 98, m: 0.3, ey: 0.6, ck: 0.4, lo: -1 }),
  // 舌: 息をすって身をそらす → 顔ごと突きだす
  suck: P({ y: 2, sx: 1.05, sy: 0.93, r: -0.13, ck: 1, ey: 0.45, hx: -5, ax: 50, ay: 86, bx: 62, by: 96, lo: -0.6 }),
  shoot: P({ y: -2, sx: 0.95, sy: 1.04, r: 0.17, m: 1, eu: 0.4, hx: 17, ax: 74, ay: 96, bx: 50, by: 84, lo: 0.9 }),
  // なめ回し: 首をひいて、横へ大きくふる
  cock: P({ r: -0.2, hx: -16, ck: 0.7, sy: 0.95, ax: 44, ay: 72, ah: -0.5, bx: 72, by: 96 }),
  sweep: P({ r: 0.22, hx: 20, m: 0.9, sx: 1.04, ax: 84, ay: 90, bx: 40, by: 76, bh: -0.4, lo: 0.8 }),
  // 泡: ほおをふくらませ、ぷっと吹く
  puff: P({ sx: 1.02, sy: 0.97, r: -0.07, ck: 1.25, th: 0.35, ey: 0.3, hx: 4, ax: 38, ay: 60, ah: -0.9, bx: 40, by: 62, bh: -0.9 }),
  blow: P({ sx: 0.97, sy: 1.02, r: 0.12, m: 0.42, ck: 0.1, hx: 15, ax: 88, ay: 62, ah: -0.5, bx: 84, by: 70, bh: -0.4, lo: 0.5 }),
  // 雨よび: 後ろ脚で立ちあがり、のどをいっぱいにふくらませて空へ鳴く
  call: P({ y: -34, sx: 0.96, sy: 1.02, lg: 0.5, ls: 0.4, ax: 104, ay: -22, ah: -1.4, bx: 104, by: -22, bh: -1.4, th: 1.15, ey: 1, eu: -1, hx: 0 }),
  croak: P({ y: -40, sx: 1.04, sy: 0.98, lg: 0.56, ls: 0.4, ax: 112, ay: -34, ah: -1.5, bx: 112, by: -34, bh: -1.5, th: 0.35, m: 0.95, ey: 1, hx: 0, lo: 1 }),
  roar: P({ y: -12, sx: 1.06, lg: 0.25, ls: 0.5, ax: 98, ay: 52, ah: -0.7, bx: 98, by: 52, bh: -0.7, th: 0.6, m: 1, lo: 1 }),
  flinch: P({ y: 4, r: -0.18, sy: 0.92, ey: 1, m: 0.4, ax: 80, ay: 70, ah: -0.6, bx: 60, by: 96 }),
  down: P({ y: 14, sx: 1.2, sy: 0.72, lg: 0.1, ls: 1, ax: 104, ay: 99, bx: 100, by: 99, ey: 1, m: 0.35, tg: 1, r: 0.05, lo: -0.8 }),
};
function want(r, w, f) {
  const t = r.t;
  switch (r.st) {
    case 'air': return [run(t, [[0, Q.squat], [4, Q.squat, quick], [9, Q.kick], [20, Q.soar], [30, Q.soar], [38, Q.flop], [46, Q.flop]]), 0.72];
    case 'tongueAim': { const L = r.e.ang2 != null ? [[0, Q.sit], [18, Q.suck], [36, Q.suck, late], [40, Q.shoot], [50, Q.shoot], [57, Q.suck, late], [61, Q.shoot], [72, Q.shoot], [79, Q.sit]] : [[0, Q.sit], [18, Q.suck], [36, Q.suck, late], [40, Q.shoot], [52, Q.shoot], [59, Q.sit]], q = run(t, L); return [t > 20 && t < 37 ? { ...q, x: S(f * 2) * 1.6, ck: 1 + S(f * 0.7) * 0.12 } : q, 0.7]; }
    case 'lick': return [run(t, [[0, Q.sit], [14, Q.cock], [25, Q.cock, late], [32, Q.sweep], [38, Q.sweep]]), 0.66];
    case 'spit': { const u = t - 20; if (u < 0) return [run(t, [[0, Q.sit], [12, Q.puff], [20, Q.puff]]), 0.5]; return [run(u % 16, [[0, Q.puff, quick], [2, Q.blow], [6, Q.blow], [13, Q.puff], [16, Q.puff]]), 0.8]; }
    case 'rain': { if (t < 14) return [run(t, [[0, Q.sit], [6, Q.squat], [14, Q.call]]), 0.5]; const u = (t - 14) % 30, k = u < 18 ? S(u / 18 * 3.1) : 0; return [run(u, [[0, Q.call], [16, { ...Q.call, th: 1.5 }, late], [20, Q.croak], [26, Q.croak], [30, Q.call]]), 0.62 + k * 0.01]; }
  }
  // のっしのっしと歩く: 前足を交ごに出し、腹をゆすり、ときどき目をとじてのどを鳴らす
  const v = w.v, a = S(w.ph), b = C(w.ph), up = q => Math.max(0, q) * 13 * v, gulp = v < 0.3 ? Math.max(0, S(f * 0.05)) * 0.35 : 0.1; return [P({ r: a * 0.07 * v, y: -Math.abs(b) * 3.4 * v, sx: 1 + S(f * 0.1) * 0.012 + b * b * 0.02 * v, sy: 1 - S(f * 0.1) * 0.018, ax: 56 + b * 11 * v, ay: 90 - up(a), bx: 56 - b * 11 * v, by: 90 - up(-a), lg: 0.05 * v * (1 + a), th: gulp, ey: f % 190 < 9 ? 1 : 0, lo: a * 0.3 * v }), 0.4];
}
const leg = (g, k, ls, c) => { // 後ろ脚。たたむと腹のわき、のばすと足先まで一本に
  const kx = lerp(100, 82 + ls * 26, k), ky = lerp(46, 104 - ls * 20, k), fx = lerp(92, 78 + ls * 48, k), fy = lerp(90, 152 - ls * 26, k); limb(g, c, [50, 56, (50 + kx) / 2 + 6, (56 + ky) / 2 - 7 * (1 - k), kx, ky], 26 - k * 5, 18 - k * 5, { hi: 0.4, lw: 2.4, rw: 3.6 }); limb(g, c, [kx - 2, ky, (kx + fx) / 2 + 3, (ky + fy) / 2, fx, fy], 17 - k * 5, 9, { hi: 0.4, lw: 2.2, rw: 3 });
  for (const [x, y, r] of [[84, 44, 5], [97, 60, 4], [74, 62, 4.6]]) O(g, '#7cae50', lerp(x, (50 + kx) / 2 + (x - 84), k), lerp(y, (56 + ky) / 2 + (y - 52), k), r, r * 0.9, 0, { lw: 1.2 }); toes(g, fx, fy + 4, k * (1.1 - ls * 0.5), 1);
};
const toes = (g, x, y, a, z) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); g.fillStyle = '#4b7f34'; blob(g, [-12, -5, 6, -8, 26, -1, 27, 5, 4, 7, -12, 5]); g.fill(); for (let i = 0; i < 4; i++) O(g, i % 2 ? '#6aa648' : '#5f9b40', -7 + i * 10.5, 2 + Math.abs(i - 1.5) * 1.2, 8, 5.2, 0.1, { lw: 1.7 }); g.restore(); };
export function gamaBody(g, f, p, o) {
  const red = o.red, c = red ? '#93842e' : '#5a9440', D = red ? '#7a6a22' : '#467a34', L = red ? '#b8a044' : '#86b454', hx = p.hx, m = clamp(p.m), eye = red ? '#ff9a3a' : '#ffd840';
  g.lineJoin = 'round'; g.translate(p.x, p.y + 100); g.rotate(p.r); g.scale(p.sx, p.sy); g.translate(0, -100); both(g, () => leg(g, p.lg, p.ls, D));
  const w = p.ck * 5 + p.th * 5; form(g, () => { g.beginPath(); g.moveTo(hx, -59); g.bezierCurveTo(52 + hx, -62, 86 + w, -14, 82 + w, 34); g.bezierCurveTo(82, 74, 56, 98, 0, 99); g.bezierCurveTo(-56, 98, -82, 74, -82 - w, 34); g.bezierCurveTo(-86 - w, -14, -52 + hx, -62, hx, -59); g.closePath(); }, c, [-84, -60, 84, 99], { hi: 0.46, lo: 0.56, lw: 2.6, rw: 4.4, tex: () => { for (let i = 0; i < 20; i++) { g.fillStyle = red ? 'rgba(80,50,10,0.3)' : 'rgba(34,72,24,0.3)'; const x = S(i * 4.3) * 74, y = C(i * 2.9) * 50; blob(g, [x - 9, y - 6, x + 3, y - 10, x + 11, y + 1, x, y + 8]); g.fill(); } } });
  form(g, () => { g.beginPath(); g.moveTo(-58 + hx, 20); g.bezierCurveTo(-68, 50, -48, 92, 0, 94); g.bezierCurveTo(48, 92, 68, 50, 58 + hx, 20); g.quadraticCurveTo(hx, 42, -58 + hx, 20); g.closePath(); }, '#efe2ac', [-62, 16, 62, 94], { hi: 0.55, lo: 0.4, lw: 1.8, rw: 3.4, tex: () => { for (let i = 0; i < 5; i++) line(g, 'rgba(150,126,60,0.35)', 1.8, -56 + i * 3, 48 + i * 11, 0, 60 + i * 11, 56 - i * 3, 48 + i * 11); } });
  if (p.th > 0.05) { const R = 18 + p.th * 34; form(g, () => oval(g, hx, 30 + R * 0.62, R * 1.3, R), '#f8f0c4', [hx - R * 1.3, 30 - R * 0.4, hx + R * 1.3, 30 + R * 1.6], { hi: 0.75, lo: 0.3, lw: 2.2, rw: 4, tex: () => { for (let i = -2; i <= 2; i++) line(g, 'rgba(190,120,80,0.28)', 1.6, hx + i * R * 0.4, 30 - R * 0.3, hx + i * R * 0.62, 30 + R * 0.6, hx + i * R * 0.36, 30 + R * 1.6); } }); g.fillStyle = 'rgba(255,255,255,0.75)'; oval(g, hx - R * 0.55, 30 + R * 0.24, R * 0.2, R * 0.12, -0.6); g.fill(); }
  const dn = p.th * 30, by = lerp(26, 22, p.th); for (let i = 0; i < 15; i++) { const t = i / 14, x = hx * 0.6 - 58 + t * 116, y = by + S(t * PI) * (30 + dn); O(g, i === 7 ? '#d8a030' : '#7a2c24', x, y, i === 7 ? 9 : 6, i === 7 ? 9 : 6, 0, { hi: 0.6, lw: 1.6 }); }
  g.font = 'bold 10px "Yu Mincho",serif'; g.textAlign = 'center'; g.fillStyle = '#5a1808'; g.fillText('沼', hx * 0.6, by + 33.6 + dn);
  // いぼ
  for (const [x, y, r] of [[-58, -6, 7], [62, -2, 6.4], [-72, 18, 5], [71, 22, 5.4], [-34, -40, 5.4], [36, -42, 4.6], [-20, -30, 3.4], [20, -28, 3.6]]) { const u = x + hx * (y < -20 ? 1 : 0.5); O(g, L, u, y, r, r * 0.86, 0, { hi: 0.6, lw: 1.4 }); g.fillStyle = 'rgba(255,255,220,0.6)'; oval(g, u - r * 0.3, y - r * 0.4, r * 0.28); g.fill(); }
  if (p.ck > 0.06) both(g, q => { const x = 58 + hx * q, R = 13 + p.ck * 15; O(g, L, x, 8, R, R * 0.92, 0, { hi: 0.7, lw: 2, rw: 3 }); g.fillStyle = 'rgba(255,255,255,0.55)'; oval(g, x - R * 0.35, 8 - R * 0.4, R * 0.24, R * 0.16, -0.5); g.fill(); });
  // 口: とじれば一本の線、ひらけば大きな洞
  const mw = 66 - p.ck * 14, my = 34 + m * 40; if (m > 0.06) { form(g, () => { g.beginPath(); g.moveTo(-mw + hx, 1); g.quadraticCurveTo(hx, 30 - m * 44, mw + hx, 1); g.quadraticCurveTo(hx + 44, my, hx, my); g.quadraticCurveTo(hx - 44, my, -mw + hx, 1); g.closePath(); }, '#4a0c1c', [-mw + hx, -10, mw + hx, my], { hi: 0.12, lo: 0.5, lw: 3, rim: 0 }); g.save(); g.beginPath(); g.moveTo(-mw + hx, 1); g.quadraticCurveTo(hx, 30 - m * 44, mw + hx, 1); g.quadraticCurveTo(hx + 44, my, hx, my); g.quadraticCurveTo(hx - 44, my, -mw + hx, 1); g.clip(); O(g, '#ea5a78', hx, my - 2, 34, 13 * m + 4, 0, { lw: 1.6 }); g.restore(); line(g, 'rgba(210,240,150,0.4)', 1.6, -mw + hx + 6, 9, hx - 38, my + 3, hx, my + 4); }
  else { line(g, '#1c3012', 4.6, -mw + hx, 2, hx, 34, mw + hx, 2); line(g, 'rgba(210,240,150,0.45)', 1.6, -mw + 4 + hx, 7, hx, 38, mw - 4 + hx, 7); } for (const q of [-1, 1]) { line(g, '#1c3012', 3, hx + q * mw, 2, hx + q * (mw + 6), -3, hx + q * (mw + 7), -9); g.fillStyle = '#1c3012'; oval(g, hx * 1.3 + q * 7, -14 - m * 5, 2, 3, q * 0.4); g.fill(); }
  if (p.tg > 0.3) { form(g, () => { g.beginPath(); g.moveTo(hx + 4, 22); g.quadraticCurveTo(hx + 28, 50, hx + 24, 84); g.quadraticCurveTo(hx + 42, 98, hx + 56, 82); g.quadraticCurveTo(hx + 54, 44, hx + 34, 16); g.closePath(); }, '#ea5a78', [hx, 16, hx + 58, 96], { hi: 0.5, lw: 2, rw: 2.6 }); line(g, 'rgba(150,20,50,0.5)', 1.4, hx + 22, 26, hx + 42, 50, hx + 42, 82); }
  // 前足
  for (const [q, x, y, a] of [[-1, p.bx, p.by, p.bh], [1, p.ax, p.ay, p.ah]]) { g.save(); g.scale(q, 1); const ex = (58 + x) / 2 + (y > 60 ? 8 : 12), ey = (42 + y) / 2 + (y < 40 ? 12 : 2); limb(g, red ? '#857528' : '#4f8638', [56, 40, ex, ey, x, y], 14, 10, { lw: 2.2, rw: 3 }); toes(g, x + (a ? 0 : -4), y + 5, a, 0.92); g.restore(); }
  // 目
  for (const q of [-1, 1]) { const x = q * 38 + hx * 1.1, y = -50, sh = p.ey; O(g, red ? '#9a8a34' : '#5f9a44', x, y, 22, 21, 0, { hi: 0.46, lw: 2.4, rw: 3.4 }); if (sh < 0.75) { O(g, eye, x + q, y, 15, 14 * (1 - sh * 0.6), 0, { hi: 0.7, lo: 0.36, lw: 2, rim: 0 }); const ex = x + q + p.hx * 0.22, ey = y + p.eu * 4; form(g, () => rr(g, ex - 10, ey - 3.4, 20, 7, 3.4), '#14160a', [ex - 10, ey - 4, ex + 10, ey + 4], { rim: 0, lw: 0 }); g.fillStyle = '#fff'; oval(g, ex - 6, ey - 5, 3.4, 2.3, -0.4); g.fill(); } else line(g, '#1c3012', 3, x - 14, y + 2, x, y + 9, x + 14, y + 2);
    const b = sh < 0.75 ? 6 + sh * 9 : 2; g.save(); g.translate(x, y); g.scale(q, 1); form(g, () => { g.beginPath(); g.moveTo(-20, -7); g.quadraticCurveTo(-2, -25, 21, -5 + (sh < 0.75 ? 0 : 4)); g.quadraticCurveTo(2, -18 + b, -20, -7); g.closePath(); }, D, [-20, -22, 21, -4], { lw: 1.8 }); g.restore(); }
  // 頭の蓮
  g.save(); g.translate(hx, -58 - Math.max(0, -p.lo) * 7); g.rotate(p.hx * 0.012 + S(f * 0.03) * 0.05); B(g, '#3c8a4c', [-30, 0, -22, -8, 0, -10, 24, -7, 31, 1, 12, 6, -12, 6], { lw: 1.8 }); const op = 1 + p.lo * 0.35; for (const [a, r, cc] of [[-1.1, 20, '#f49ac0'], [1.1, 20, '#f49ac0'], [-0.6, 25, '#f8b4d0'], [0.6, 25, '#f8b4d0'], [0, 29, '#ffd0e2']]) { g.save(); g.translate(0, -6); g.rotate(a * op); form(g, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-9, -r * 0.6, 0, -r); g.quadraticCurveTo(9, -r * 0.6, 0, 0); g.closePath(); }, cc, [-7, -r, 7, 0], { hi: 0.6, lo: 0.3, lw: 1.5 }); g.restore(); } O(g, '#ffd24a', 0, -9, 5, 4, 0, { lw: 1.2 }); g.restore();
}
// 舌: 口からまっすぐのびて、先でぺたりとはりつき、するりと戻る
function after(g, r, w, f) {
  const e = r.e, mx = r.x + w.face * 5 * 1, my = r.y - 14; const rope = (pts, tip) => { for (const [lw, q] of [[6.6, '#6a1428'], [4.8, '#f0607c'], [1.4, '#ffb0c0']]) { g.beginPath(); g.moveTo(mx, my); g.quadraticCurveTo(pts[0], pts[1], pts[2], pts[3]); g.lineCap = 'round'; stroke(g, q, lw); } ball(g, pts[2], pts[3], tip, '#ff7a90'); };
  if (r.st === 'tongueAim') for (const [ang, t0] of [[e.ang, 38], [e.ang2, 60]]) { const u = r.t - t0; if (ang == null || u <= 0 || u > 20) continue; const k = u < 4 ? u / 4 : u > 12 ? 1 - sm((u - 12) / 8) : 1, x = e.x + C(ang) * 190 * k, y = r.y + S(ang) * 190 * k, sg = u > 8 ? S(u * 1.3) * 6 * k : 0; rope([(mx + x) / 2 - S(ang) * sg, (my + y) / 2 + C(ang) * sg, x, y], 5 + (u > 3 && u < 9 ? 1.6 : 0)); }
  if (r.st === 'lick') { const u = r.t - 26; if (r.t < 4) w.la = Math.atan2(r.s.p.y - r.y, r.s.p.x - r.x); if (u > 0 && u < 12 && w.la != null) { const dir = C(w.la) < 0 ? -1 : 1, a = w.la + dir * lerp(-1, 1, sm(u / 9)), k = u > 9 ? 1 - (u - 9) / 3 : clamp(u / 3), R = 46 * k; add(g, () => { g.beginPath(); g.arc(r.x, r.y, 42, Math.min(w.la - dir, a), Math.max(w.la - dir, a)); stroke(g, `rgba(255,170,190,${0.35 * k})`, 9); }); rope([mx + C(a - dir * 0.5) * R * 0.6, my + S(a - dir * 0.5) * R * 0.6, r.x + C(a) * R, r.y + S(a) * R], 5); } }
}
export const gama = makeRig({ base: Q.sit, body: gamaBody, want, box: [420, 420, 210, 232], Z: 0.31, foot: 15, stun: (r, w, f) => ({ ...Q.down, r: 0.05 + S(f * 0.07) * 0.03 }), roar: Q.roar, flinch: Q.flinch, hold: { air: [Q.splat, 9], lick: [Q.sweep, 5] }, busy: r => r.st === 'air', stride: 0.13, opt: r => ({ red: r.ph === 3 }), after });
export const POSES = Q; void glow; void clamp;
