// tobiview.js — 漂う妖の技の予告と、火の玉の絵
import { glow, poly, oval, blob, stroke } from '../../core/art.js';
import { TOBI, RUSH_V } from './tobi.js';
export function tobiBack(g, s, ox, oy, f, add) { // 石霊の行く先。土の中まで見せる
  for (const m of s.mobs) { if (m.dead || m.st !== 'tell' || m.kind === 'cho') continue; const R = TOBI[m.kind], u = m.q / R.tell, L = (m.kind === 'ishi' ? RUSH_V : 2.4) * R.act * Math.min(1, u * 1.6), c = Math.cos(m.ang), n = Math.sin(m.ang), x = m.x - ox, y = m.y - oy, w = m.kind === 'ishi' ? 7 : 4, col = m.kind === 'ishi' ? '255,90,130' : '255,150,90'; poly(g, [x - n * w, y + c * w, x + c * L - n * w, y + n * L + c * w, x + c * (L + w), y + n * (L + w), x + c * L + n * w, y + n * L - c * w, x + n * w, y - c * w]); g.fillStyle = `rgba(${col},${0.2 + 0.12 * Math.sin(f * 0.5)})`; g.fill(); stroke(g, `rgba(60,10,30,0.5)`, 1.8); stroke(g, `rgba(${col},0.85)`, 0.8); void add; }
}
export function embers(g, s, ox, oy, f, add) {
  for (const e of s.embers || []) { const x = e.x - ox, y = e.y - oy, a = Math.atan2(e.vy, e.vx), c = e.mine ? ['#4a9cff', '#a8e4ff', '#ffffff'] : ['#ff5a24', '#ffb040', '#fff4c0']; add(() => glow(g, x, y, 17, c[0], 0.75)); g.save(); g.translate(x, y); g.rotate(a); for (const [k, r] of [[0, 1], [1, 0.68], [2, 0.36]]) { const w = Math.sin(f * 0.6 + k * 2) * 1.2; blob(g, [5 * r, 0, 1 * r, -4.6 * r, -6 * r, -3 * r + w * r, -12 * r, w, -6 * r, 3 * r + w * r, 1 * r, 4.6 * r]); g.fillStyle = c[k]; g.fill(); if (!k) stroke(g, 'rgba(60,14,10,0.7)', 0.7); } g.restore(); }
}
