// beads.js — 露の首飾り: 波のあいだ、庭に露の玉がひとつながりに光る。つぎの波までに全部拾うと、ごほうびの露（DOM 非依存）
import { T, COLS, ROWS, OX, OY } from './data.js';
export const GAP = 23, ALL = 6, NEAR = 15; // 玉の間 / 全部そろえたごほうび / 手の届くところ
const h = (a, b, c) => { let x = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); x = Math.imul(x ^ (x >>> 13), 1103515245); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const open = (s, x, y) => { for (const [a, b] of [[0, 0], [-5, 0], [5, 0], [0, -4], [0, 4]]) { const c = Math.floor((x + a - OX) / T), r = Math.floor((y + b - OY) / T); if (x < OX + 14 || y < OY + 16 || x > OX + COLS * T - 14 || y > OY + ROWS * T - 12 || s.grid[r][c] === 2 || s.grid[r][c] === 3) return false; } return true; };
// こよみの近くから、曲がりながら伸びる一本の道をさがす。いちばん長いものを使う
export function layBeads(s, n) {
  const p = s.p; let best = []; const sd = s.rs0 ^ (s.wave * 97 + (s.nBead || 0) * 31);
  for (let k = 0; k < 24 && best.length < n; k++) {
    let a = h(sd, k, 1) * 6.283, x = p.x + Math.cos(a) * 34, y = p.y + Math.sin(a) * 34; const L = [], turn = (h(sd, k, 2) - 0.5) * 0.9;
    for (let i = 0; i < n; i++) { let ok = false; for (const d of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const b = a + turn * Math.cos(i * 0.7) + d, X = L.length ? x + Math.cos(b) * GAP : x, Y = L.length ? y + Math.sin(b) * GAP : y; if (open(s, X, Y) && L.every(q => Math.hypot(q.x - X, q.y - Y) > GAP * 0.86)) { x = X; y = Y; a = L.length ? b : a; ok = true; break; } } if (!ok) break; L.push({ x, y, i, got: false }); }
    if (L.length > best.length) best = L;
  }
  s.nBead = (s.nBead || 0) + 1; s.beads = best.length >= 5 ? { L: best, n: 0, f: 0 } : null;
}
export function beadStep(s, A) { // A: { gain, fx, snd }
  const B = s.beads, p = s.p; if (!B) { if (s.calm && !s.over && s.wave < s.st.waves.length && s.cd > (s.wave ? 60 * 6 : 60 * 5) && s.beadAt !== undefined && s.f >= s.beadAt) { s.beadAt = undefined; layBeads(s, s.wave ? 9 : 8); } return; }
  B.f++; if (!s.calm) { for (const q of B.L) if (!q.got) A.fx('beadGone', { x: q.x, y: q.y }); s.beads = null; return; }
  for (const q of B.L) if (!q.got && B.f > 8 + q.i * 3 && Math.hypot(q.x - p.x, q.y - 3 - p.y) < NEAR) { q.got = true; B.n++; A.gain(1); A.snd('tama' + Math.min(8, B.n - 1)); A.fx('bead', { x: q.x, y: q.y, n: B.n }); }
  if (B.n === B.L.length) { const v = A.gain(ALL); s.necks = (s.necks || 0) + 1; A.snd('neck'); A.fx('neck', { x: p.x, y: p.y, v, L: B.L }); s.beads = null; if (!s.wave) s.beadAt = s.f + 80; }
}
