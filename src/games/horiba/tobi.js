// tobi.js — 漂う妖の技（DOM 非依存）。こうもり=羽をたたんで急降下、提灯おばけ=火の玉（斬ると打ち返せる）、石霊=石の槍になって土も岩もつきやぶる
import { T, W, AIR, DIRT, ROCK, ORE, GAS, TREASURE } from './data.js';
export const TOBI = { bat: { tell: 26, act: 32, rest: 44, r: 104, wait: 36, keep: 58 }, cho: { tell: 34, act: 14, rest: 60, r: 112, wait: 48, keep: 70 }, ishi: { tell: 44, act: 28, rest: 96, r: 116, wait: 52, keep: 62 } }, RUSH_V = 3.7, RUSH_DIG = 4;
const at = (s, x, y) => s.g[Math.floor(y / T) * W + Math.floor(x / T)], go = (m, st) => { m.st = st; m.q = 0; };
export function clear(s, x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (let i = 1; i < n; i++) if (at(s, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) !== AIR) return false; return true; }
// 技のあいだ true（ふだんの漂いをしない）
export function tobiStep(s, m, d, A) {
  const R = TOBI[m.kind], p = s.p;
  if (!m.st) { if (m.cd > 0 || d > R.r || s.fest) { m.wake = 0; return false; } m.wake = (m.wake || 0) + 1; if (!clear(s, m.x, m.y, p.x, p.y)) return false;
    if (m.wake < R.wait) { const k = (d - R.keep) / d * 0.05, wx = (p.x - m.x) * k, wy = (p.y - 12 - m.y) * k + Math.sin(m.t * 0.09) * 0.35, c = Math.max(1, Math.hypot(wx, wy) / 1.1); m.vx += (wx / c - m.vx) * 0.08; m.vy += (wy / c - m.vy) * 0.08; return true; } // 間合いをとって、ようすを見る
    m.wake = 0; go(m, 'tell'); m.ang = Math.atan2(p.y - m.y, p.x - m.x); A.snd(s, m.kind === 'cho' ? 'float' : 'creak'); }
  m.q++; const E = (vx, vy) => { m.vx += (vx - m.vx) * 0.2; m.vy += (vy - m.vy) * 0.2; };
  if (m.st === 'tell') { if (m.q < R.tell - 10) m.ang = Math.atan2(p.y - m.y, p.x - m.x); E(m.kind === 'bat' ? -Math.cos(m.ang) * 0.3 : 0, m.kind === 'bat' ? -0.35 : 0); if (m.q >= R.tell) { go(m, 'act'); m.dug = 0; m.hitP = false; A.snd(s, m.kind === 'cho' ? 'throw' : 'dash'); } }
  else if (m.st === 'act') {
    const u = m.q / R.act, c = Math.cos(m.ang), n = Math.sin(m.ang);
    if (m.kind === 'bat') { const v = 3.3 * (1 - u * 0.45); m.vx = c * v; m.vy = n * v * (1 - u * u) - 1.7 * u * u; }
    else if (m.kind === 'cho') { if (m.q === 3) { (s.embers = s.embers || []).push({ x: m.x + c * 8, y: m.y + n * 8, vx: c * 1.45, vy: n * 1.45, t: 0, depth: m.depth }); m.vx = -c * 1.6; m.vy = -n * 1.6; } m.vx *= 0.9; m.vy *= 0.9; }
    else { m.vx = c * RUSH_V; m.vy = n * RUSH_V; for (const [ox, oy] of [[9, 0], [6, 6], [6, -6]]) { const x = m.x + c * ox - n * oy, y = m.y + n * ox + c * oy, C = Math.floor(x / T), r = Math.floor(y / T), v = at(s, x, y); if ((v === DIRT || (v === ROCK && s.sub[r * W + C] !== 1) || v === ORE || v === TREASURE) && m.dug < RUSH_DIG && A.blastable(s, C, r)) { m.dug++; s.ishiDug = (s.ishiDug || 0) + 1; A.breakTile(s, C, r); } } if (at(s, m.x + c * 9, m.y + n * 9) !== AIR) { m.q = R.act; A.snd(s, 'thud'); } }
    if (m.q >= R.act) { go(m, 'rest'); if (m.kind === 'ishi') { m.vx = -c * 1.2; m.vy = -1; A.fx(s, 'tobiStop', { x: m.x + c * 7, y: m.y + n * 7 }); } }
  } else { if (m.kind === 'ishi') { m.vx *= 0.94; m.vy = Math.min(2.6, m.vy + 0.16); } else E(m.kind === 'bat' ? Math.sin(m.q * 0.2) * 0.7 : 0, m.kind === 'bat' ? -0.5 : Math.sin(m.q * 0.1) * 0.3); if (m.q >= R.rest) { go(m, null); m.hx = m.x; m.hy = m.y - (m.kind === 'ishi' ? 16 : 0); m.wake = -30; } }
  return true;
}
export const hitsNow = m => !m.st || m.st === 'act', hitK = m => (m.st === 'act' ? 1.5 : 1);
// 火の玉: 土で消え、ガスには火がつく。打ち返した玉は妖に当たる
export function emberStep(s, A) {
  const p = s.p, L = s.embers; if (!L || !L.length) return;
  for (const e of L) {
    e.t++; e.x += e.vx; e.y += e.vy; const v = at(s, e.x, e.y); if (e.t > 170 || v === undefined) { e.dead = true; continue; }
    if (v !== AIR) { e.dead = true; A.fx(s, 'emberOut', { x: e.x, y: e.y }); if (v === GAS) { const c = Math.floor(e.x / T), r = Math.floor(e.y / T); s.fuses = s.fuses || []; if (!s.fuses.some(q => q.c === c && q.r === r)) { s.fuses.push({ c, r, t: 11, n: 1 }); A.fx(s, 'gasLit', { c, r }); } } continue; }
    if (e.mine) { for (const m of s.mobs) if (!m.dead && Math.hypot(m.x - e.x, m.y - e.y) < 13) { e.dead = true; s.emberHit = (s.emberHit || 0) + 1; A.fx(s, 'emberOut', { x: e.x, y: e.y }); A.batDie(s, m); break; } }
    else if (Math.hypot(p.x - e.x, p.y - e.y) < 9 && p.hurt === 0 && !(p.dash > 0)) { e.dead = true; A.fx(s, 'emberOut', { x: e.x, y: e.y }); A.hurt(s, 6 + Math.round(e.depth / 50), '提灯おばけの火'); }
  }
  s.embers = L.filter(e => !e.dead);
}
export function slashEmber(s, A) { // 斬ると、吐いた提灯おばけの方へ、いなければ前へ飛ぶ
  const p = s.p; let hit = false; for (const e of s.embers || []) if (!e.mine && Math.hypot(e.x - p.x - p.face * 9, e.y - p.y) < 22) { hit = true; e.mine = true; e.t = 0; let a = p.face > 0 ? 0 : Math.PI, b = 150; for (const m of s.mobs) { const d = Math.hypot(m.x - e.x, m.y - e.y); if (!m.dead && d < b && clear(s, e.x, e.y, m.x, m.y)) { b = d; a = Math.atan2(m.y - e.y, m.x - e.x); } } e.vx = Math.cos(a) * 3.4; e.vy = Math.sin(a) * 3.4; s.emberBack = (s.emberBack || 0) + 1; A.fx(s, 'emberBack', { x: e.x, y: e.y }); A.snd(s, 'clank'); } return hit;
}
