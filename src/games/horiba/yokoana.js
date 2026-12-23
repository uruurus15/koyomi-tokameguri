// yokoana.js — 茸の横穴: 土の中をうねって横へのびる古い穴（DOM 非依存）。通りぬけると茸が順に灯り、ぜんぶ灯すと油が戻る
// くじは hash だけで引く（世界のくじ rnd の順を変えない）
import { T, W, SURF, AIR, DIRT, ROCK, ORE, GAS, LAVA, CORE, WALL, HARD, SEAL, ORES, dep } from './data.js';
export const YOKO_AT = [0.17, 0.43, 0.66], CAP_GAP = 3, OIL_BACK = 0.5;
const hash = (a, b, c) => { let h = (a * 668265263 + b * 374761393 + c * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1442695041); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function placeYoko(s, g, sub, bot, keep) {
  const top = SURF + (s.st.hard ? 9 : 6), rows = bot - top; s.yoko = [];
  const bad = j => { const v = g[j]; return keep.has(j) || v === AIR || v === WALL || v === HARD || v === SEAL || v === CORE || sub[j] >= 20; };
  YOKO_AT.forEach((k, n) => {
    for (let t = 0; t < 400; t++) {
      const len = (t < 200 ? 14 : 11) + Math.floor(hash(s.seed, n, t) * 4), c0 = 2 + Math.floor(hash(s.seed, n + 9, t) * (W - 3 - len)), r0 = top + Math.floor(rows * k + (hash(s.seed, n + 5, t) - 0.5) * (10 + t * 0.06)), R = [];
      for (let i = 0, r = r0, d = hash(s.seed, n + 21, t) < 0.5 ? 1 : -1; i < len; i++) { if (i > 1 && i < len - 1 && i % 4 === 2) { if (hash(s.seed + i, n + 23, t) < 0.3) d = -d; r += d; } R.push(r); }
      let ok = Math.min(...R) > top + 2 && Math.max(...R) < bot - 1; for (let i = -1; i <= len && ok; i++) { const r = R[Math.max(0, Math.min(len - 1, i))]; for (let y = r - 3; y <= r + 1; y++) if (bad(y * W + c0 + i)) { ok = false; break; } }
      if (!ok) continue; const best = ORES.map((o, i) => i).filter(i => ORES[i].depth <= dep(r0)).pop(), caps = [];
      R.forEach((r, i) => { const c = c0 + i, tall = i > 2 && i < len - 3 && i % 5 > 2; for (let y = r - (tall ? 2 : 1); y <= r; y++) { g[y * W + c] = AIR; sub[y * W + c] = 0; }
        const u = (r - (tall ? 3 : 2)) * W + c, b = (r + 1) * W + c; if (g[u] !== AIR && hash(s.seed + 3, c, r) < 0.2) { g[u] = ORE; sub[u] = best; } else if (g[u] === GAS || g[u] === LAVA) { g[u] = DIRT; sub[u] = 0; } if (g[b] === GAS || g[b] === LAVA) { g[b] = DIRT; sub[b] = 0; }
        if (i % CAP_GAP === 1) { g[b] = ROCK; sub[b] = 0; keep.add(b); caps.push({ c, r, x: c * T + 8, y: (r + 1) * T, lit: 0 }); } });
      const m = len >> 1; s.yoko.push({ c0, len, R, caps, n: 0, done: false, mob: { x: (c0 + m) * T + 8, y: R[m] * T - 2, d: dep(R[m]) } }); break;
    }
  });
}
export function yokoStep(s, { fx, snd, msg, maxOil }) {
  const p = s.p; for (const q of s.yoko || []) for (const a of q.caps) { if (a.lit) { a.lit++; continue; } if (Math.abs(p.x - a.x) > 13 || Math.abs(p.y - a.y + 10) > 22) continue;
    a.lit = 1; q.n++; fx(s, 'yoko', { x: a.x, y: a.y - 9, n: q.n }); snd(s, 'yoko' + Math.min(6, q.n)); if (!s.yokoSeen) { s.yokoSeen = 1; msg(s, '茸をぜんぶ灯すと、油が戻る'); }
    if (q.n >= q.caps.length) { q.done = true; const add = Math.min(maxOil(s) - p.oil, maxOil(s) * OIL_BACK); p.oil += add; fx(s, 'oil', { x: p.x, y: p.y, add: Math.round(add) }); snd(s, 'fuelup'); } }
}
