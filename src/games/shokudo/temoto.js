// temoto.js — 食堂の手もと: 取る・置く・切る・盛るの手ごたえ。台と手のうつり変わりを絵の側で見つけるだけで、店の計算には触らない
import { T, OX, OY, CHOP_TIME } from './data.js';
import { glow, oval, stroke } from '../../core/art.js';
import { drawItem } from './food.js';
import { whole } from './pile.js';

const FLY = 7, LAND = 13, POP = 12; // 手へ飛ぶ・台に落ちる・皿がはずむ コマ数
export function createTemoto(g, { add, chips, steam, floats, chipCol }) {
  let last = -1, hold = null, holdN = 0, items = new Map(), done = new WeakSet(), hand = { at: -99 }, pop = { at: -99 }; const land = new Map(), bump = new Map(), nParts = new Map();
  const mid = t => [OX + t.c * T + 12, OY + t.r * T + 7], keyOf = t => t.c + ',' + t.r, col = it => (it && !it.plate && chipCol[it.k]) || '#fff4d8';
  const spray = (x, y, n, c, v = 1) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * 0.5; chips.push({ x: x + Math.cos(a) * 5, y: y + Math.sin(a) * 2 + 2, vx: Math.cos(a) * v, vy: -0.5 - Math.random() * 0.7 * v, life: 14 + Math.random() * 6, col: c }); } };
  const finish = (it, x, y, py) => { if (!whole(it) || done.has(it)) return; done.add(it); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; chips.push({ x: x + Math.cos(a) * 7, y: y + Math.sin(a) * 4, vx: Math.cos(a) * 1.5, vy: Math.sin(a) * 1.1 - 0.9, life: 24, col: i % 2 ? '#ffe27a' : '#fff8dc' }); } floats.push({ x: x + 14, y: py < y ? y + 38 : y - 14, text: 'できあがり', col: '#ffeaa0', life: 34, big: 0, ok: 1 }); }; // 字は、こよみの顔と反対の側へ
  function track(s) {
    const f = s.f; if (f === last) return; if (f < last || f > last + 30) { items.clear(); land.clear(); bump.clear(); nParts.clear(); hold = s.p.hold; holdN = hold && hold.plate ? hold.parts.length : 0; hand.at = pop.at = -99; for (const t of s.tiles) { items.set(keyOf(t), t.item || null); if (t.item) done.add(t.item); } last = f; return; } last = f;
    const h = s.p.hold, near = { x: OX + s.p.x + s.p.fx * 16, y: OY + s.p.y + s.p.fy * 14 }; let from = null;
    for (const t of s.tiles) { if (t.kind === 'floor') continue; const k = keyOf(t), was = items.get(k) || null, it = t.item || null, [x, y] = mid(t);
      if (it !== was) { items.set(k, it); nParts.set(k, it && it.plate ? it.parts.length : 0); if (it) { land.set(k, f); if (t.kind === 'pot' || t.kind === 'pan' || t.kind === 'fry') { spray(x, y - 1, 8, t.kind === 'fry' ? '#ffe48a' : '#dff2ff', 1.2); for (let i = 0; i < 5; i++) steam.push({ x: x - 6 + Math.random() * 12, y: y - 4, vy: -0.7, life: 30, col: '255,255,255' }); } else if (f > 2) spray(x, y + 3, 5, 'rgba(255,246,220,0.8)', 0.9); } else if (was && (was === h || h && h.plate)) from = [x, y]; }
      else if (it && it.plate && it.parts.length > (nParts.get(k) || 0)) { nParts.set(k, it.parts.length); bump.set(k, f); spray(x, y, 6, col(null)); }
      if (it && it.plate) finish(it, x, y, OY + s.p.y); }
    const n = h && h.plate ? h.parts.length : 0; if (h && h !== hold) hand = { at: f, from: from || [near.x, near.y] }; else if (h && h === hold && n > holdN) { pop = { at: f }; spray(OX + s.p.x + s.p.fx * 9, OY + s.p.y, 6, '#fff4d8'); }
    if (h && h.plate) finish(h, OX + s.p.x, OY + s.p.y, OY + s.p.y - 9); hold = h; holdN = n;
  }
  const squash = (a, n) => { if (a < 0 || a >= n) return [1, 1, 0]; if (a < 4) return [0.94, 1.08, -(4 - a) * 2.1]; const k = (a - 4) / (n - 4), w = Math.cos(k * 7) * (1 - k); return [1 + 0.2 * w, 1 - 0.24 * w, 0.8 * w]; };
  const with_ = (x, y, sx, sy, fn) => { g.save(); g.translate(x, y + 8); g.scale(sx, sy); g.translate(-x, -y - 8); fn(); g.restore(); };
  // 台の上のもの（まな板・台・皿）
  function onTile(s, t, it, cx, cy, sc) {
    const f = s.f, k = keyOf(t), a = f - (land.get(k) ?? -99), b = f - (bump.get(k) ?? -99); let [sx, sy, dy] = squash(a, LAND); if (b < POP) { const w = Math.cos(b / POP * 7) * (1 - b / POP); sx *= 1 + 0.16 * w; sy *= 1 + 0.2 * w; }
    if (t.kind === 'board' && !it.plate && it.st === 'raw' && t.t > 0) { cut(s, t, it, cx, cy, sc); return; }
    if (sx === 1 && sy === 1 && !dy) drawItem(g, it, cx, cy, sc); else with_(cx, cy + dy, sx, sy, () => drawItem(g, it, cx, cy + dy, sc));
  }
  // 切りすすむ: 右はしから刻まれて、切り口が左へ動く
  const strike = s => { const p = s.p, a = s.f - (p.tapF ?? -99), b = (s.f + 17) % 18; return Math.min(a >= 0 ? a : 99, b); }; // 包丁が当たってからのコマ
  const cutX = (t, cx) => cx + 9.5 - 19 * Math.min(1, t.t / CHOP_TIME);
  function cut(s, t, it, cx, cy, sc) {
    const x = cutX(t, cx), on = s.p.chopping, a = on ? strike(s) : 99, hit = a < 5 ? 1 - a / 5 : 0, W = 30;
    with_(cx, cy, 1 + 0.07 * hit, 1 - 0.13 * hit, () => { g.save(); g.beginPath(); g.rect(cx - W, cy - W, x - 0.5 - (cx - W), W * 2); g.clip(); drawItem(g, it, cx, cy, sc); g.restore(); g.save(); g.beginPath(); g.rect(x + 0.5, cy - W, W, W * 2); g.clip(); drawItem(g, { ...it, st: 'chop' }, cx + 0.8, cy + 0.4, sc); g.restore(); });
    if (hit > 0) add(() => { glow(g, x, cy, 9, '#fff2c0', 0.7 * hit); g.beginPath(); g.moveTo(x + 1, cy - 11 * hit - 3); g.lineTo(x, cy + 7); stroke(g, `rgba(255,255,255,${hit})`, 1.5); });
    const p = s.p, ago = s.f - (p.tapF ?? -99), r = on ? Math.min(1, ((p.tapN || 0) - 2) / 6) * Math.max(0, 1 - ago / 22) : 0; if (r <= 0) return; // 拍子よく刻みつづけると、包丁の残像がふえて金色になる
    const n = 1 + Math.round(r * 3), hot = r > 0.5; for (let i = n - 1; i >= 0; i--) { const X = x + 3 + i * 3.4, h = 15 - i * 1.5; g.beginPath(); g.moveTo(X - 1, cy + 7); g.quadraticCurveTo(X + 6.5, cy - h * 0.3, X + 1.5, cy - h); g.quadraticCurveTo(X + 2.4, cy - h * 0.25, X - 1, cy + 7); g.closePath(); g.fillStyle = hot ? `rgba(255,${170 + i * 22},${40 + i * 30},${(0.95 - i * 0.16) * r})` : `rgba(120,160,200,${(0.7 - i * 0.14) * r})`; g.fill(); }
    for (let i = 0; i < n + 1; i++) { const k = ((ago + i * 5) % 16) / 16, X = x + 3 + i * 4.4 + k * 4, Y = cy - 1 - Math.sin(k * 3.14) * (8 + i * 1.5), v0 = 2.6 * (1 - k * 0.6); g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * 0.785, v = j % 2 ? v0 * 0.36 : v0; g.lineTo(X + Math.cos(a) * v, Y + Math.sin(a) * v); } g.closePath(); g.fillStyle = hot ? `rgba(240,120,20,${r * (1 - k)})` : `rgba(110,140,180,${r * (1 - k)})`; g.fill(); }
  }
  // 包丁の位置: [x, y, 傾き]
  const blade = (s, t) => { const a = strike(s), up = a < 2 ? 0 : Math.min(1, (a - 2) / 6), [cx, cy] = mid(t); const p = s.p, turn = p.fx ? 0.95 * Math.sign(p.fx) : p.fy > 0 ? 3.1416 : 0; return [cutX(t, cx) + 1, cy - 4 - up * 8, turn + 0.1 + up * 0.22]; }; // turn: 柄が、いつもこよみの手のほうを向く
  // 手に持ったもの: 台から弧を描いて手へ。盛ると、皿がはずむ
  function inHand(s, it, x, y, sc) {
    const a = s.f - hand.at, b = s.f - pop.at; if (a >= 0 && a < FLY && hand.from) { const k = 1 - (1 - a / FLY) ** 2, [fx, fy] = hand.from; drawItem(g, it, fx + (x - fx) * k, fy + (y - fy) * k - Math.sin(k * Math.PI) * 7, sc * (1.16 - 0.16 * k)); return; }
    const c = a - FLY, w = c >= 0 && c < 8 ? Math.cos(c / 8 * 6) * (1 - c / 8) * 0.12 : b >= 0 && b < POP ? Math.cos(b / POP * 7) * (1 - b / POP) * 0.2 : 0; if (!w) drawItem(g, it, x, y, sc); else with_(x, y, 1 + w, 1 - w, () => drawItem(g, it, x, y, sc));
    if (b >= 0 && b < POP) add(() => { const k = b / POP; oval(g, x, y, 6 + k * 10, 4 + k * 6); stroke(g, `rgba(255,236,160,${1 - k})`, 1.6 * (1 - k)); });
  }
  return { track, onTile, blade, inHand, reset() { last = -1; items.clear(); land.clear(); bump.clear(); nParts.clear(); hold = null; hand.at = pop.at = -99; } };
}
