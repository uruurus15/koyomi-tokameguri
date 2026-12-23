// mukadeview.js — 鈴鳴り百足を盤面に描く。登場の絵（portraits2.js の mukade）と同じ甲・金の帯・鈴緒・触角
// 節ごとに近い面（壁・天井・床）をさがし、足はその面をつかむ。宙では両がわへひらく
// 技ごとの動き: 落ちる前 = 身を縮めてあごを鳴らす / 落下 = 足をうしろへたたみ、体を伸ばす / 着地 = 足をひろげてつぶれる / 走り = 足の波が速まり、触角をうしろへ流す / 火の玉 = 頭を狙いへ向け、のけぞっては吐き出す / 巻きつき = 足を鐘へ食いこませて締める / ひるみ = 足を丸めてばたつく
import { beat, arrows } from './tellview.js';
import { ball, body, dark, glow, lite, oval, poly, stroke } from '../../core/art.js';
import { box, FLY } from './mukade.js';
const S = Math.sin, C = Math.cos, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = (a, b, k) => a + Math.atan2(S(b - a), C(b - a)) * k, ln = (g, c, w, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.lineCap = 'round'; stroke(g, c, w); };
function bell(g, x, y, r) { oval(g, x, y, r + 0.7, r + 0.7); g.fillStyle = '#6a3e0c'; g.fill(); oval(g, x, y, r, r); g.fillStyle = '#ffc93c'; g.fill(); oval(g, x - r * 0.3, y - r * 0.35, r * 0.34, r * 0.26); g.fillStyle = '#fff6c8'; g.fill(); ln(g, '#7a4a10', 0.6, x - r * 0.7, y + r * 0.2, x + r * 0.7, y + r * 0.2); }
const poly2 = (g, p) => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
// 甲: 前がまるく、うしろのかどがとがった盾の形。うしろのふちに金の帯
function plate(g, r, odd, hot, f, i) {
  const c = odd ? '#1c6a62' : '#2a8f80'; g.beginPath(); g.moveTo(5.6, 0); g.bezierCurveTo(5.6, -r * 0.7, 2.6, -r, -1.4, -r); g.quadraticCurveTo(-4.4, -r * 1.02, -6.2, -r * 1.12); g.quadraticCurveTo(-4.2, 0, -6.2, r * 1.12); g.quadraticCurveTo(-4.4, r * 1.02, -1.4, r); g.bezierCurveTo(2.6, r, 5.6, r * 0.7, 5.6, 0); g.closePath();
  stroke(g, hot ? 'rgb(226,140,84)' : 'rgb(140,206,190)', 2.9); const h = g.createLinearGradient(0, -r, 0, r); h.addColorStop(0, lite(c, 0.55)); h.addColorStop(0.36, c); h.addColorStop(1, dark(c, 0.55)); g.fillStyle = h; g.fill(); stroke(g, '#08302c', 1);
  g.beginPath(); g.moveTo(-5, -r * 0.94); g.quadraticCurveTo(-3, 0, -5, r * 0.94); stroke(g, '#7a4a10', 1.9); g.beginPath(); g.moveTo(-5, -r * 0.94); g.quadraticCurveTo(-3, 0, -5, r * 0.94); stroke(g, '#f0c050', 1.1);
  oval(g, 0.6, -r * 0.56, 2.7, r * 0.15); g.fillStyle = 'rgba(200,255,236,0.6)'; g.fill(); oval(g, 0.6, 0.4, 1.7, 2); g.fillStyle = hot ? `rgb(255,${150 + 60 * S(f * 0.25 + i) | 0},70)` : '#ffc450'; g.fill(); stroke(g, '#5a3408', 0.5);
}
// 足: つけ根 → ひざ → つま先。奥の列は暗く
function leg(g, d, x0, y0, x1, y1, x2, y2, far, w) { ln(g, far ? '#3a1208' : '#5a200e', w + 1.3, x0, y0, x1, y1, x2, y2); ln(g, far ? '#a04a1c' : '#f0742c', w, x0, y0, x1, y1, x2, y2); if (!far) ln(g, '#ffc080', 0.5, x0, y0, x1, y1); poly(g, [x2 - 0.9, y2 - d * 0.6, x2 + 1.6, y2 + d * 1.9, x2 + 0.7, y2 - d * 0.6]); g.fillStyle = far ? '#6a3014' : '#ffe0b0'; g.fill(); }
export function createMukade() {
  const hug = [], side = [], ph = { v: 0 }; let va = null, last = -1, o = 0, rec = 0, sw = 0, px = 0;
  function crawl(g, s, ox, oy, f, add, q) {
    const b = s.boss, n = b.segs.length, tick = last !== f; last = f; if (b.x < -90) { va = null; return; }
    const st = b.st, mad = st === 'rush' || st === 'tell', hot = s.shell < s.shellMax / 2, flee = st === 'flee', coil = st === 'coil' && b.on, fall = st === 'rush' && b.kind === 'drop' && !b.slip, land = st === 'rush' && b.hold > 0, run = st === 'rush' && b.kind === 'low' && !land, aim = st === 'spit' || (st === 'tell' && b.kind === 'spit'), T0 = Math.max(20, s.st.worm.tell), pre = st === 'tell' ? clamp(1 - b.t / T0, 0, 1) : 0;
    const want = aim ? Math.atan2(q.F - b.y, (st === 'spit' ? b.px : s.p.x) - b.x) : Math.atan2(b.dir[1], b.dir[0]); if (va === null) { va = want; px = b.x; }
    if (tick) { va = turn(va, want, aim ? 0.16 : fall ? 0.5 : 0.28); ph.v += run ? 0.62 : fall ? 0.05 : flee ? 0.9 : coil ? 0.1 : b.run ? 0.42 : land ? 0.02 : 0.05; const op = aim ? 0.35 + 0.65 * pre : mad ? (run ? 0.55 + 0.45 * S(f * 0.5) : st === 'tell' ? 0.5 + 0.5 * S(f * (0.3 + pre * 0.6)) : 1) : flee ? 0.7 : 0.15; o += (op - o) * 0.35; const k = st === 'spit' ? b.t % 12 : -1; rec += ((k > 4 ? -3.4 * (1 - (k - 4) / 8) - 0.6 : k >= 0 ? 4.4 * k / 4 : st === 'tell' && b.kind === 'drop' ? -3 * pre : 0) - rec) * 0.6; sw += (clamp((b.x - px) * 0.16, -0.7, 0.7) - sw) * 0.12; px = b.x; }
    const jx = b.jolt > 0 ? S(f * 2.4) * 1.8 * b.jolt / 14 : 0, Z = [{ x: b.x, y: b.y }, ...b.segs], bells = [];
    // いちばん近い面: 足をかける向き
    const cx = s.coreAt.c * 16 + 8, cy = s.coreAt.r * 16 - 5, near = z => { if (coil) return null; const D = [[z.x - q.L, Math.PI], [q.R - z.x, 0], [z.y - q.C, -Math.PI / 2], [q.F - z.y, Math.PI / 2]].reduce((a, c) => c[0] < a[0] ? c : a); return D[0] < 5 && !flee ? D[1] : null; };
    const P = Z.map((z, i) => { const p = Z[Math.max(0, i - 1)], m = Z[Math.min(n, i + 1)], a = p.x === m.x && p.y === m.y ? va : Math.atan2(p.y - m.y, p.x - m.x), e = near(z), sd = e === null ? 0 : S(e - a) > 0 ? 1 : -1, w = coil ? 0 : flee ? S(f * 0.6 - i * 0.7) * 2.4 : e === null ? S(ph.v * 0.5 - i * 0.55) * 1.2 : 0; if (hug[i] === undefined) { hug[i] = 0; side[i] = 1; } if (tick) { hug[i] += ((e === null || Math.abs(S(e - a)) < 0.5 ? 0 : 1) - hug[i]) * 0.2; if (sd) side[i] = sd; } return { x: z.x - ox - S(a) * w + jx * (i % 2 ? 1 : -1), y: z.y - oy + C(a) * w, a, h: hug[i], sd: side[i] }; });
    for (let i = n; i >= 1; i--) {
      const z = P[i], gr = coil ? 1 + 0.07 * S(f * 0.22 - i * 0.3) : land ? 1.12 : 1, r = (8.2 - Math.max(0, i - 8) * 0.52) * gr, L = 1 - Math.max(0, i - 10) * 0.07; g.save(); if (coil && z.y + oy < cy) { g.beginPath(); g.rect(z.x - 60, z.y - 60, 120, 120); const X = cx - ox, F = q.F + 9 - oy; poly2(g, [X - 27, F, X - 21, F - 28, X - 17, F - 60, X + 17, F - 60, X + 21, F - 28, X + 27, F]); g.clip('evenodd'); } // 鐘のむこう側
      g.translate(z.x, z.y); g.rotate(z.a); const up = C(z.a) < -0.01 ? -1 : 1;
      for (const row of [1, 0]) for (const d of [-1, 1]) { // row 1 = 面にかけた足の奥の列
        const on = d === z.sd, k = z.h; if (row && (!on || k < 0.35)) continue; const len = on ? 1 : 1 - k * 0.92; if (len < 0.3) continue; const w = S(ph.v - i * 0.95 + (d > 0 ? 1.6 : 0) + row * 2.6), lift = Math.max(0, C(ph.v - i * 0.95 + (d > 0 ? 1.6 : 0) + row * 2.6));
        if (on && k > 0.35) { const foot = 8.6 - lift * (b.run || run ? 2.6 : 0.5), sp = land ? (i < 5 ? 3 : 1.5) : 0; leg(g, d, 1 - row * 3, d * 1, 4 + w * 1.6 - row * 3 + sp, d * (foot - 4.4 - lift), 0.6 + w * 3.8 - row * 3 + sp, d * foot, row, 2.2 * L); continue; }
        if (coil) { const cl = 0.6 + 0.4 * S(f * 0.22 - i * 0.3); leg(g, d, 0, d * r * 0.7, 2.6, d * (r + 2.6) * L, 0.6 - cl, d * (r + 4.4 + (b.jolt > 0 ? 3 : 0)) * L, 0, 2 * L); }
        else if (fall) leg(g, d, 0, d * r * 0.7, -1.6, d * (r + 4) * L, -9.4 + w * 0.7, d * (r + 6) * L, 0, 2.3 * L);
        else if (flee) leg(g, d, 0, d * r * 0.7, 3 + w * 2, d * (r + 6) * L, 7 + w * 3, d * (r + 1.6 + w * 2) * L, 0, 2.3 * L);
        else leg(g, d, 0, d * r * 0.7, 2.2 + w * 1.6, d * (r + 4.6) * L * len, -1.6 + w * 3.6, d * (r + 9.6) * L * len, 0, 2.3 * L);
        if (i % 5 === 2 && d > 0) bells.push([z.x + C(z.a) * -1 - S(z.a) * (r + 6) * L * len, z.y + S(z.a) * -1 + C(z.a) * (r + 6) * L * len, 2.7]);
      }
      if (i === n) for (const d of [-1, 1]) { const w = S(ph.v * 0.6 + d) * 1.6; ln(g, '#5a200e', 2.8, -3, d * 2, -10, d * 5 + w, -17, d * 4 + w * 2); ln(g, '#f0742c', 1.6, -3, d * 2, -10, d * 5 + w, -17, d * 4 + w * 2); }
      g.translate(0, -z.sd * z.h * 3.2); g.scale(land ? 0.94 : fall ? 1.1 : 1, up * (1 - z.h * 0.16)); plate(g, r, i % 2, hot, f, i); g.restore();
      if (i % 5 === 2 && z.h > 0.35) bells.push([z.x + S(z.a) * z.sd * (r + 0.5), z.y - C(z.a) * z.sd * (r + 0.5), 2.7]);
    }
    for (const [x, y, r] of bells) { g.save(); g.translate(x, y); g.rotate(clamp(-sw + S(f * 0.16 + x * 0.1) * (b.run || mad ? 0.5 : 0.16), -1.1, 1.1)); ln(g, '#e0402c', 1.1, 0, 0, 0, 2.4); bell(g, 0, 2.2 + r, r); oval(g, 0, 3 + r * 1.5, 0.7, 0.6); g.fillStyle = '#5a3408'; g.fill(); g.restore(); }
    // 頭
    const h0 = P[0], up = C(va) < -0.01 ? -1 : 1, hv = h0.h * h0.sd * 2.4; h0.x += S(h0.a) * hv; h0.y -= C(h0.a) * hv; const sh = flee ? S(f * 1.5) * 1.2 : st === 'tell' ? S(f * 1.7) * 0.6 * pre : 0, bob = run ? S(f * 0.62) * 0.9 : 0; g.save(); g.translate(h0.x + C(va) * rec, h0.y + S(va) * rec + sh + bob); g.rotate(va); g.scale(1, up); const lean = -h0.sd * up * h0.h;
    for (const d of [-1, 1]) { const w = S(f * (mad ? 0.34 : 0.13) + d * 1.3) * 2.4, [ax, ay, bx, by] = run || fall ? [6, d * 15, -9, d * 15 + w] : flee ? [15, d * 9, 13 + w, d * 19] : aim ? [15, d * 12, 12, d * 20 + w] : [17, d * 8, 21 + w * 0.4, d * 16 + w]; for (const [k, c] of [[2.7, '#5a200e'], [1.4, '#ff8436']]) { g.beginPath(); g.moveTo(6, d * 5.6); g.quadraticCurveTo(ax, ay, bx, by); g.lineCap = 'round'; stroke(g, c, k); } ball(g, bx, by, 1.9, '#ffd060', { hi: 0.6, lw: 0.7 }); }
    for (const d of [-1, 1]) { g.save(); g.translate(7, d * 5); g.rotate(d * (0.55 * o - 0.12)); g.beginPath(); g.moveTo(-1.6, d * 1.6); g.bezierCurveTo(4, d * 3.8, 10, d * 1.6, 10.6, -d * 4.4); g.bezierCurveTo(7, -d * 0.9, 3.4, -d * 1.4, -1, -d * 2); g.closePath(); body(g, '#ee6a2c', -5, 5, { hi: 0.5, lo: 0.4, lw: 1 }); g.restore(); }
    if (o > 0.25) { oval(g, 9, 0, 2.6 * o, 4.2 * o); g.fillStyle = '#4a0c14'; g.fill(); if (aim) { oval(g, 9.4, 0, 2 * o, 3 * o); g.fillStyle = '#ffb040'; g.fill(); } }
    g.beginPath(); g.moveTo(11, 0); g.bezierCurveTo(11, -7, 6, -11.6, -1.6, -11.8); g.quadraticCurveTo(-7, -11.8, -10, -8.6); g.quadraticCurveTo(-7.6, 0, -10, 8.6); g.quadraticCurveTo(-7, 11.8, -1.6, 11.8); g.bezierCurveTo(6, 11.6, 11, 7, 11, 0); g.closePath(); stroke(g, hot ? 'rgb(226,140,84)' : 'rgb(140,206,190)', 3.4); const gd = g.createLinearGradient(0, -12, 0, 12); gd.addColorStop(0, '#7ad8c0'); gd.addColorStop(0.36, '#248474'); gd.addColorStop(1, '#0c3a34'); g.fillStyle = gd; g.fill(); stroke(g, '#08302c', 1.3);
    g.beginPath(); g.moveTo(-5.4, -10.6); g.quadraticCurveTo(-1.6, 0, -5.4, 10.6); stroke(g, '#f0c050', 1.5); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, -1.4, lean, 7, '#ff7a30', 0.4 + 0.3 * o); g.restore(); poly(g, [1.6, lean, -1.4, lean - 2.4, -4.6, lean, -1.4, lean + 2.4]); body(g, '#ff8a3c', -3, 3, { hi: 0.7, lw: 0.7 }); oval(g, 0, -8.6, 3.4, 1.2); g.fillStyle = 'rgba(214,255,240,0.6)'; g.fill();
    for (const d of [-1, 1]) { const y = d * 5.6 + lean * 1.4; if (flee) { ln(g, '#fff6e0', 1.7, 2, y - 2.4, 6.4, y + 2.4); ln(g, '#fff6e0', 1.7, 6.4, y - 2.4, 2, y + 2.4); continue; } oval(g, 4.4, y, 3.7, 3.5); g.fillStyle = '#fff6e0'; g.fill(); stroke(g, '#0a2a26', 1); oval(g, 5.6, y - d * 0.4, 1.9, 2); g.fillStyle = mad || aim ? '#e8301a' : '#c8401c'; g.fill(); oval(g, 6, y - d * 0.4, 0.8, 1.3); g.fillStyle = '#1c0a08'; g.fill(); oval(g, 4.9, y - 1.1, 0.7, 0.7); g.fillStyle = '#fff'; g.fill(); ln(g, '#0a2a26', 2, 0.8, y + d * 3.5, 4.6, y + d * (mad || aim ? 2.6 : 3.6), 8.2, y + d * (mad || aim ? 0.4 : 2.4)); }
    // 首の鈴緒
    for (let i = -3; i <= 3; i++) ball(g, -10.4 + Math.abs(i) * 0.35, i * 2.9, 1.9, i % 2 ? '#f8f0e4' : '#e0402c', { hi: 0.4, lw: 0.7 }); g.restore();
    const hx = h0.x + C(va) * (9 + rec), hy = h0.y + S(va) * (9 + rec); if (mad || aim) add(() => glow(g, hx, hy, aim ? 12 + 10 * o : 16, aim ? '#ff9a30' : '#ff4a28', 0.45 + 0.25 * S(f * 0.5)));
    if (fall && b.vy > 2) for (let i = 0; i < 4; i++) { const x = h0.x - 12 + i * 8, l = 14 + (f * 7 + i * 13) % 16; ln(g, 'rgba(220,255,244,0.5)', 0.9, x, h0.y - 26 - l, x, h0.y - 22); }
    if (run) for (let i = 0; i < 6; i++) { const k = (f * 0.06 + i / 6) % 1; g.save(); g.globalAlpha = 0.75 * (1 - k); oval(g, h0.x - b.dir[0] * (i * 9 + k * 12), q.F + 8 - oy - S(k * 3.14) * 7, 1.9 - k, 1.6 - k); g.fillStyle = '#c8b8d8'; g.fill(); g.restore(); }
    if (coil && b.jolt > 0) for (let i = 0; i < 5; i++) { const a = i * 1.257 + b.jolt * 0.1, d = 16 + (14 - b.jolt) * 1.4; ln(g, 'rgba(255,240,190,0.9)', 1.2, h0.x + C(a) * d, h0.y + S(a) * d, h0.x + C(a) * (d + 5), h0.y + S(a) * (d + 5)); }
  }
  return function draw(g, s, ox, oy, f, add) {
    const b = s.boss, q = box(s); g.save(); g.beginPath(); g.rect(q.L - ox - 12, q.C - oy - 12, q.w + 24, q.h + 23); g.clip();
    // 残り火と火の玉の落ちる所
    for (const z of b.pools) { const k = Math.min(1, z.t / 20), x = z.x - ox, y = q.F + 8 + (z.dy || 0) - oy; add(() => { glow(g, x, y - 1, 15, '#ff5a20', 0.55 * k); }); for (let i = 0; i < 5; i++) { const h = (5 + 3.4 * S(f * 0.3 + i * 2 + z.x)) * k, fx = x - 8 + i * 4; poly(g, [fx - 2.4, y + 1, fx - 1, y - h * 0.6, fx + S(f * 0.2 + i) * 1.4, y - h, fx + 1.4, y - h * 0.5, fx + 2.4, y + 1]); g.fillStyle = i % 2 ? '#ff8a2c' : '#ffd35a'; g.globalAlpha = k; g.fill(); g.globalAlpha = 1; } }
    for (const z of b.shots) { const k = z.t / FLY, y = q.F + 7 + (z.dy || 0) - oy; g.save(); g.globalAlpha = 0.76 + 0.2 * S(f * 0.5); oval(g, z.x1 - ox, y, 13 - k * 4, 3.2); stroke(g, '#ff6a30', 1.4); g.restore(); }
    crawl(g, s, ox, oy, f, add, q);
    for (const z of b.shots) { const k = z.t / FLY, X = z.x0 + (z.x1 - z.x0) * k - ox, Y = z.y0 + (q.F + 6 + (z.dy || 0) - z.y0) * k * k - S(k * Math.PI) * 14 - oy; add(() => glow(g, X, Y, 15, '#ff7a28', 0.8)); ball(g, X, Y, 5, '#ff8a2c', { hi: 0.8, lo: 0.3, lw: 0.8 }); oval(g, X, Y, 2.4, 2.4); g.fillStyle = '#fff2b0'; g.fill(); }
    // 巻きついているとき: 残りの手ごたえ
    if (b.st === 'coil' && b.on) for (let i = 0; i < 3; i++) bell(g, s.coreAt.c * 16 + 8 - ox - 12 + i * 12, s.coreAt.r * 16 - oy - 42 + S(f * 0.1 + i) * 1.2 + (i < b.grip ? 0 : 400), 4);
    g.restore();
  };
}
// 予告
export function mukadeTell(g, s, ox, oy, f, add, label) {
  const b = s.boss, q = box(s), a = beat(f); if (b.st !== 'tell') return; const x = b.tx - ox;
  if (b.kind === 'drop') { const y0 = q.C - 8 - oy, y1 = q.F + (b.bell ? -24 : 8) - oy; add(() => { const h = g.createLinearGradient(0, y0, 0, y1); h.addColorStop(0, `rgba(255,80,40,${a * 0.55})`); h.addColorStop(1, `rgba(255,80,40,${a * 0.12})`); g.fillStyle = h; g.fillRect(x - 13, y0, 26, y1 - y0); glow(g, x, y1, 20, '#ff5a30', a); }); label('!', x, y1 - 14, 12, '#ffd060'); }
  else if (b.kind === 'low') { const y = b.ty - oy, d = b.dir2[0]; add(() => { const h = g.createLinearGradient(x, 0, x + d * 170, 0); h.addColorStop(0, `rgba(255,80,40,${a * 0.55})`); h.addColorStop(1, 'rgba(255,80,40,0)'); g.fillStyle = h; g.fillRect(Math.min(x, x + d * 170), y - 10, 170, 20); glow(g, x, y, 24, '#ff5a30', a); }); arrows(g, x + d * 14, y - 3, d, a, f); label('!', x + d * 48, y - 18, 12, '#ffd060'); }
  else label('!', b.x - ox, b.y - oy + 24, 12, '#ffd060');
}
