// rig.js — 関節をもつ主の土台。主ごとの描き手は「構えの表 Q・技の時間割 want・体を描く body」だけを書く
// 絵の単位は portraits.js と同じ（足もと y = 100、右向き）。盤面では Z 倍
export const S = Math.sin, C = Math.cos, PI = Math.PI, TAU = PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); }, quick = x => 1 - Math.pow(1 - clamp(x), 3), late = x => { x = clamp(x); return x * x * x; }, lerp = (a, b, k) => a + (b - a) * k;
export const poser = BASE => o => ({ ...BASE, ...o }), mix = (a, b, k) => { const o = {}; for (const q in a) o[q] = a[q] + (b[q] - a[q]) * k; return o; };
export const run = (t, L) => { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; if (i >= L.length - 1) return L[L.length - 1][1]; return mix(L[i][1], L[i + 1][1], (L[i][2] || sm)((t - L[i][0]) / (L[i + 1][0] - L[i][0]))); }; // [時, 構え, つぎへの移り方] の並び
export const ik = (x, y, px, py, a, b, d) => { const L = clamp(Math.hypot(px - x, py - y), 6, a + b - 0.5), q = Math.atan2(py - y, px - x), k = Math.acos(clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1)) * d; return [x + C(q + k) * a, y + S(q + k) * a, x + C(q) * L, y + S(q) * L]; };
export const thin = q => (Math.abs(q) < 0.3 ? 0.3 * (q < 0 ? -1 : 1) : q);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); c.g = c.getContext('2d'); return c; }; let wht = null;
// d: { body(g, f, p, o), base, want(r, w, f) → [構え, 寄る速さ], hold: { 技: [構え か 関数, コマ] }, roar, flinch, read(e, s), opt(e, w, r), Z, SC, box: [幅, 高さ, 中心x, 中心y], foot, turn(r, w), ghost(r), after(g, r, w, f, 色々) }
export function makeRig(d) {
  const [BW, BH, OX, OY] = d.box, SC = d.SC || 1.15, FT = d.foot ?? 13, read = d.read || (e => ({ x: e.x, y: e.y - (e.z || 0), st: e.state, t: e.t, ph: e.phase, stun: e.stunT > 0, flash: e.flash, e }));
  function step(e, s, f) {
    const r = read(e, s); r.e = e; r.s = s; let w = e.rig; if (!w || w.d !== d || w.f > f + 2) w = e.rig = { d, f, x: r.x, y: r.y, ph: 0, v: 0, lead: 1, dir: s && s.p && s.p.x < r.x ? -1 : 1, face: 1, p: { ...d.base }, st: r.st, t0: f, phs: r.ph, hold: 0, hn: 1, hq: d.base, roar: 0, ghosts: [], key: -1, seed: (e.uid || 0) * 1.7 };
    if (w.f === f) return [w, r]; const n = Math.min(4, f - w.f); w.f = f; w.n = n;
    if (w.st !== r.st) { if (d.hold && d.hold[w.st] && (r.st === d.rest || !d.rest && r.st === 'idle')) { [w.hq, w.hold] = d.hold[w.st]; w.hn = w.hold; } else w.hold = 0; w.pst = w.st; w.st = r.st; w.t0 = f; if (d.enter) d.enter(r, w, s); } else if (w.hold > 0) w.hold -= n; if (w.phs !== r.ph) { if (r.ph > w.phs) w.roar = 38; w.phs = r.ph; } else if (w.roar > 0) w.roar -= n;
    const dx = r.x - w.x, dy = r.y - w.y, q = Math.min(8, Math.hypot(dx, dy)) / n; w.x = r.x; w.y = r.y; w.v += (clamp(q / (d.pace || 1)) - w.v) * 0.14; w.ph += ((d.beat ?? 0.05) + (d.stride ?? 0.12) * w.v) * n;
    const T = d.turn ? d.turn(r, w, s) : null; if (T) w.dir = T; else if (T !== 0 && !r.stun && !(w.hold > 0) && s.p && Math.abs(s.p.x - r.x) > 6) w.dir = s.p.x < r.x ? -1 : 1; w.face += (w.dir - w.face) * (1 - Math.pow(0.7, n)); if (Math.abs(w.face) > 0.97) w.face = Math.sign(w.face);
    const L = clamp(dx * w.dir / n / (d.pace || 1), -1, 1); w.lead += (L - w.lead) * 0.12;
    const g = r.stun ? [typeof d.stun === 'function' ? d.stun(r, w, f) : d.stun, 0.22] : w.roar > 0 && d.roar && !(d.busy && d.busy(r)) ? [w.roar > 30 ? d.flinch || d.stun : d.roar, 0.5] : w.hold > 0 ? [typeof w.hq === 'function' ? w.hq(w.hn - w.hold, w, r) : w.hq, 0.55] : d.want(r, w, f); w.p = mix(w.p, g[0], 1 - Math.pow(1 - g[1], n));
    if (d.ghost && d.ghost(r, w) && f % 3 === 0) w.ghosts.push({ x: r.x, y: r.y, t: f, fc: w.face, p: null }); w.ghosts = w.ghosts.filter(o => f - o.t < 14); return [w, r];
  }
  const paper = (w, r, f) => { const c = w.pad || (w.pad = mk(BW * SC, BH * SC)), key = f >> 1; if (w.key === key) return c; w.key = key; const g = c.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.setTransform(SC, 0, 0, SC, OX * SC, OY * SC); g.save(); d.body(g, f, w.p, d.opt ? d.opt(r, w, f) : {}); g.restore(); return c; };
  const put = (g, c, x, y, fx, z) => { g.save(); g.translate(x, y); g.scale(z * fx, z); g.imageSmoothingQuality = 'high'; g.drawImage(c, -OX, -OY - 100, BW, BH); g.restore(); };
  // 戦いのなかで。o: { z: 倍率, white }
  const fight = (g, e, s, f, o = {}) => {
    if (typeof document === 'undefined') return; const [w, r] = step(e, s, f), c = paper(w, r, f), al = g.globalAlpha, z = (o.z || 1) * d.Z, fl = o.white ? 6 : r.flash > 0 ? r.flash : 0; if (d.before) d.before(g, r, w, f);
    for (const q of w.ghosts) { if (Math.hypot(q.x - r.x, q.y - r.y) < 5) continue; g.globalAlpha = al * 0.2 * (1 - (f - q.t) / 14); put(g, c, q.x, q.y + FT, thin(q.fc), z); } g.globalAlpha = al;
    let q = c; if (fl) { if (!wht || wht.width < c.width || wht.height < c.height) wht = mk(Math.max(c.width, wht ? wht.width : 0), Math.max(c.height, wht ? wht.height : 0)); const h = wht.g; h.globalCompositeOperation = 'copy'; h.drawImage(c, 0, 0); h.globalCompositeOperation = 'source-atop'; h.fillStyle = `rgba(255,255,255,${0.55 * Math.min(1, fl / 6)})`; h.fillRect(0, 0, wht.width, wht.height); q = wht; }
    if (q === c) put(g, c, r.x, r.y + FT, thin(w.face), z); else { g.save(); g.translate(r.x, r.y + FT); g.scale(z * thin(w.face), z); g.imageSmoothingQuality = 'high'; g.drawImage(q, 0, 0, c.width, c.height, -OX, -OY - 100, BW, BH); g.restore(); }
    g.globalAlpha = al;
  };
  const over = (g, e, s, f) => { if (typeof document === 'undefined' || !d.after || !e.rig) return; const [w, r] = step(e, s, f); d.after(g, r, w, f); }; // 体の外へのびるもの（舌・刀の筋など）
  return { fight, over, step, d };
}
// 横から見る場所（坑道）の主: 足もと = 当たりの底、向きは b.face、大技のあいだの技の名は 'G' + 段
export const sideRig = d => makeRig({ foot: 0, read: b => ({ x: b.x + b.w / 2, y: b.y + b.h, st: b.great && b.great.k !== 'broken' ? 'G' + b.great.k : b.state, t: b.great ? b.great.t : b.t, ph: b.hp <= b.maxHp / 2 ? 2 : 1, stun: !!b.broken, flash: b.flash > 0 && b.flash % 4 < 2 ? 6 : 0 }), turn: r => r.e.face || 1, ...d });
// 見おろしの庭の主: 足もと = y + 10、技の名は構えなら e.how（なければ 'tell'）、向きは道の向き
export const niwaRig = d => makeRig({ foot: 10, rest: 'walk', pace: 0.22, read: e => ({ x: e.x, y: e.y - (e.oz || 0), st: e.act === 'tell' ? (e.how === 'leap' ? 'leapPrep' : e.how === 'cut' && e.back ? 'back' : e.how || 'tell') : e.act || 'walk', t: e.at || 0, ph: e.rage ? 2 : 1, stun: false, flash: e.flash > 0 ? 6 : 0 }), turn: (r, w) => { const c = C(r.e.ang || 0); return Math.abs(c) < 0.25 ? w.dir : c < 0 ? -1 : 1; }, busy: r => r.st !== 'walk', ...d });
