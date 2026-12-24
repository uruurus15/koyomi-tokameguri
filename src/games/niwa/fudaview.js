// fudaview.js — 庭の二つの合図。決まりには関わらない（場所のくじは h2）
//  createFuda: 選んだ御札が頭の上に現れ、帯へおさまり、札ごとのしるしが庭に出る
//  createIri : 波の始まりに、虫の入り口から道ぞいに草がざわめき、土ぼこりが灯へ向かって走る
import { mk, glow, oval, poly, rr, body, stroke, flame, puff, h2, css, clamp01 } from '../../core/art.js';
import { drawFuda } from './icons.js';
import { drawDew } from './props.js';
import { FUDA } from './data.js';
const S = Math.sin, C = Math.cos, TAU = 6.2832, KY = 0.62, SHOW = 20, FLY = 36, MON = 64; export const LAST = FLY + MON;
const pics = {}, pic = id => pics[id] || (pics[id] = (() => { const m = mk(40, 52, 6), g = m.g; g.translate(20, 26); poly(g, [-14, -22, 14, -22, 14, 20, 9, 23, 5, 20, 0, 23, -5, 20, -9, 23, -14, 20]); body(g, '#fff6e0', -22, 23, { lo: 0.12, lw: 1.1 }); rr(g, -11.6, -19.6, 23.2, 36.5, 1); stroke(g, FUDA[id].col, 1.3); g.save(); g.translate(0, -3); g.scale(0.82, 0.82); drawFuda(g, id); g.restore(); oval(g, 0, -20.4, 1.6); g.fillStyle = '#c8402c'; g.fill(); return m.c; })());
export function createFuda() {
  let q = null; // 草が明るいので、足し算の光でなく色をのせる（濃い色の下地 → 明るい芯）
  const ring = (g, x, y, r, c, a, w = 1.6) => { g.save(); g.translate(x, y); g.scale(1, KY); for (const [k, z, o] of [[c, w * 2.4, 0.4], [c, w * 1.3, 0.9], ['#ffffff', w * 0.45, 0.9]]) { g.beginPath(); g.arc(0, 0, Math.max(0.1, r), 0, TAU); g.strokeStyle = css(k, a * o); g.lineWidth = z; g.stroke(); } g.restore(); };
  const MONS = {
    blade(g, x, y, u, a) { for (let i = 0; i < 3; i++) { const w = u * 9 + i * 2.094, r = 24 + u * 12; g.save(); g.translate(x, y); g.scale(1, KY); g.rotate(w); for (const [lw, c] of [[9, `rgba(255,96,40,${0.4 * a})`], [5, `rgba(255,140,70,${0.9 * a})`], [1.8, `rgba(255,246,220,${a})`]]) { g.beginPath(); g.arc(0, 0, r, 0, 1.25); g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); } g.restore(); } },
    reach(g, x, y, u, a) { const r = 18 + 40 * (1 - (1 - u) ** 3), w = -2.6 + u * 6; g.save(); g.translate(x, y); g.scale(1, KY); for (const [c, z] of [['255,150,30', 1.5], ['255,214,90', 1], ['255,252,230', 0.35]]) for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(0, 0, r, w - i * 0.17, w - i * 0.17 + 0.19); g.strokeStyle = `rgba(${c},${a * (1 - i / 12) * (z > 1 ? 0.5 : 0.95)})`; g.lineWidth = (6.4 - i * 0.45) * z; g.stroke(); } g.restore(); },
    fire(g, x, y, u, a, f) { g.save(); g.globalAlpha = a; for (let i = 0; i < 5; i++) { const w = i * TAU / 5 + u * 5, r = 30 - 6 * u; glow(g, x + C(w) * r, y + S(w) * r * KY - 4, 12, '#5ab4ff', 0.5); flame(g, x + C(w) * r, y + S(w) * r * KY + 2, 8, 15, f + i * 11, ['#2a7ae0', '#7cc8ff', '#f0fbff']); } g.restore(); },
    cheer(g, x, y, u, a) { for (let i = 0; i < 3; i++) { const v = clamp01(u * 1.7 - i * 0.24); if (v > 0 && v < 1) ring(g, x, y, 14 + 70 * v, i & 1 ? '#fff0c0' : '#ff9ac0', (1 - v) * 0.8, 3 - v * 2); } for (let i = 0; i < 12; i++) { const w = i * 0.5236 + 0.2, d = 16 + 44 * (1 - (1 - u) ** 2), X = x + C(w) * d, Y = y + S(w) * d * KY - S(u * 3.14) * 12; g.save(); g.globalAlpha = a; g.translate(X, Y); g.rotate(w + u * 4); oval(g, 0, 0, 2.7, 1.6); g.fillStyle = i & 1 ? '#ffb0cc' : '#ffe0ea'; g.fill(); g.restore(); } },
    guard(g, x, y, u, a, f, s) { g.save(); g.globalCompositeOperation = 'lighter'; for (const t of s.towers) { const v = clamp01((u - 0.05) * 2.4 - Math.hypot(t.x - x, t.y - y) / 420), k = S(v * 3.14); if (k <= 0) continue; const G = g.createLinearGradient(0, t.y - 38, 0, t.y + 6); G.addColorStop(0, 'rgba(150,230,110,0)'); G.addColorStop(1, `rgba(190,255,140,${0.55 * k})`); g.fillStyle = G; g.fillRect(t.x - 9, t.y - 38, 18, 44); glow(g, t.x, t.y, 20, '#a8f070', 0.6 * k); } g.restore(); if (!s.towers.length) MONS.reach(g, x, y, u, a); else ring(g, x, y, 14 + 26 * u, '#a8f070', a * 0.8); },
    dew(g, x, y, u, a, f) { for (let i = 0; i < 16; i++) { const w = h2(i, 91) * TAU, d = 12 + h2(i, 92) * 40, v = clamp01(u * 1.8 - h2(i, 93) * 0.7), X = x + C(w) * d, Y = y + S(w) * d * KY; if (v <= 0) continue; if (v < 0.6) { g.save(); g.globalAlpha = clamp01(v * 6); g.translate(X, Y - 54 * (1 - v / 0.6)); g.scale(1.25, 1.25); drawDew(g, 0, 0, 1, f); g.restore(); } else if (v < 1) ring(g, X, Y, 2 + 9 * (v - 0.6) / 0.4, '#a8ecff', (1 - v) * 2.4, 1.2); } },
    kagura(g, x, y, u, a, f) { g.save(); for (let k = 0; k < 2; k++) for (let j = 0; j < 22; j++) { const v = j / 22, w = u * 7 - v * 4.4 + k * 3.14, r = 30 + 5 * S(v * 6); const X = x + C(w) * r, Y = y + S(w) * r * KY - 6 - v * 8, z = 3.6 * (1 - v) + 0.6; oval(g, X, Y, z + 1); g.fillStyle = css(k ? '#e060b8' : '#8a50e0', a * (1 - v) * 0.5); g.fill(); oval(g, X, Y, z * 0.8); g.fillStyle = css(k ? '#ffd0f0' : '#e4d0ff', a * (1 - v)); g.fill(); } g.restore(); void f; },
    heal(g, x, y, u, a, f, s) { const X = s.goalP.x, Y = s.goalP.y - 14; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const v = clamp01(u * 1.9 - i * 0.045); if (v <= 0 || v >= 1) continue; glow(g, x + (X - x) * v, y - 8 + (Y - y + 8) * v - S(v * 3.14) * 34, 7 - i * 0.24, i & 1 ? '#ff9aa4' : '#ffe0a0', 0.9 * (1 - i / 18)); } const k = clamp01(u * 1.9 - 0.8); if (k > 0) { glow(g, X, Y, 60 * k, '#ffb060', 0.5 * a); } g.restore(); if (k > 0) ring(g, X, Y + 12, 10 + 34 * k, '#ffc0a0', a * 0.8, 2.2); ring(g, x, y, 10 + 20 * u, '#ff9aa4', a * 0.6); },
  };
  return {
    get on() { return !!q; }, get up() { return !!q && q.t < FLY + 16; }, clear() { q = null; }, start(id) { if (FUDA[id]) q = { id, t: 0 }; }, step() { if (q && ++q.t > LAST) q = null; },
    floor(g, s, f) { if (!q || q.t < FLY) return; const u = (q.t - FLY) / MON, a = clamp01(u * 9) * clamp01((1 - u) * 2.4), p = s.p; if (q.id !== 'heal') { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, p.x, p.y + 4, 38, FUDA[q.id].col, 0.35 * a, 24); g.restore(); } g.save(); MONS[q.id](g, p.x, p.y + 4, u, a, f, s); g.restore(); },
    front(g, s) { if (!q || q.t >= FLY) return; const t = q.t, p = s.p, m = clamp01(t / 9), e = 1 - (1 - m) ** 3, k = clamp01((t - SHOW) / (FLY - SHOW)), x = p.x + S(k * 3.14) * 19 + k * 5, y = p.y - 54 + 50 * k * k, z = (0.8 - 0.56 * k) * e, sp = t < SHOW ? C(Math.min(1, t / 12) * TAU) : 1; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 30 * e * (1 - k * 0.5), FUDA[q.id].col, 0.6); g.restore(); g.save(); g.translate(x, y); g.rotate(k * 0.5); g.scale(z * (Math.abs(sp) * 0.96 + 0.04), z); g.drawImage(pic(q.id), -20, -26, 40, 52); g.restore(); },
  };
}
const RUNV = 7.2, STEP = 13;
export function createIri(posAt) {
  let Q = []; return {
    get on() { return Q.length > 0; }, clear() { Q = []; },
    start(s, e) { const L = [...new Set(s.spawnQ.map(q => q.path))].map(i => s.paths[i]).filter(Boolean); Q = (L.length ? L : s.paths.slice(0, 1)).map(path => ({ path, t: 0, big: !!e.boss, dark: !!(e.boss || e.horde), hit: new Set() })); },
    // ざわめきが通った番人を alert へ渡す
    step(towers, alert) { for (const q of Q) { q.t++; const d = q.t * RUNV; if (d < q.path.total) { const p = posAt(q.path, d); for (const t of towers) if (!q.hit.has(t.uid) && Math.hypot(t.x - p.x, t.y - p.y) < 58) { q.hit.add(t.uid); alert(t); } } } Q = Q.filter(q => q.t * RUNV < q.path.total + 60 * RUNV); },
    draw(g, vis) {
      for (const q of Q) { const col = q.dark ? '#a880d8' : '#fff0cc', n = Math.floor(q.path.total / STEP);
        for (let i = 0; i <= n; i++) { const d = i * STEP, a0 = q.t - d / RUNV; if (a0 <= 0 || a0 >= 42) continue; const p = posAt(q.path, d); if (!vis(p.x, p.y, 20)) continue; const u = a0 / 42, nx = -S(p.ang), ny = C(p.ang), fade = 1 - 0.55 * d / q.path.total;
          for (let j = 0; j < 2; j++) puff(g, p.x + (h2(i, 5 + j) - 0.5) * 18, p.y + 3 - u * 11, (q.big ? 19 : 14) * (0.55 + u), col, 0.75 * (1 - u) * fade, (i + j) % 4);
          for (const sd of [-1, 1]) { const sh = S(a0 * 0.75 + i) * (1 - u) * 0.6, X = p.x + nx * sd * 13, Y = p.y + ny * sd * 13 + 3; for (let j = -1; j < 2; j++) { g.save(); g.translate(X + j * 2.6, Y); g.rotate(sh + j * 0.35); g.globalAlpha = clamp01((1 - u) * 2) * clamp01(a0 / 3); poly(g, [-1.5, 0, 0.2, -11 - h2(i, j + 9) * 5, 1.7, 0]); g.fillStyle = j ? '#5a9c3c' : '#b8f07c'; g.fill(); stroke(g, 'rgba(30,70,20,0.45)', 0.4); g.restore(); }
            if ((i + (sd > 0 ? 1 : 0)) % 2 === 0) { const w = i * 1.7 + sd; g.save(); g.globalAlpha = 1 - u; g.translate(X + C(w) * 12 * u, Y - S(u * 3.14) * 15); g.rotate(a0 * 0.3 + i); oval(g, 0, 0, 2.6, 1.2); g.fillStyle = '#94cc54'; g.fill(); g.restore(); } } }
        const hd = q.t * RUNV; if (hd < q.path.total) { const p = posAt(q.path, hd); if (vis(p.x, p.y, 30)) for (let i = 0; i < 7; i++) { const w = p.ang + 3.14 + (i - 3) * 0.42, r = 6 + (i % 3) * 7; puff(g, p.x + C(w) * r, p.y + S(w) * r * 0.8 - 4, q.big ? 21 : 15, i % 2 ? col : q.dark ? '#5c3a80' : '#d8b684', 0.8, (i + (q.t >> 2)) % 4); } }
        const p0 = posAt(q.path, 4), k = clamp01(1 - q.t / 46); if (k > 0) { if (q.dark) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, p0.x, p0.y, 60, q.big ? '#d03050' : '#9050d0', 0.55 * k); g.restore(); } for (let i = 0; i < 6; i++) { const w = i * 1.047, r = 8 + 26 * (1 - k); puff(g, p0.x + C(w) * r, p0.y + S(w) * r * KY, 14, col, 0.6 * k, i % 4); } } }
    },
  };
}
