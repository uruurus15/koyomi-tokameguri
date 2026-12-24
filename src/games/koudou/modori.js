// modori.js — 倒れて灯籠から戻る場面。こよみを中心に闇がすぼまり、闇の中を小さな狐火が灯籠へ飛び、灯籠の火がともって、そこから画面がひらく
// 長さは決まりの側のまま（倒れてから 90 こま）。闇のあいだにカメラを灯籠へ移すので、誰もいない場所は映らない
import { glow, flame, clamp01, smooth, h2 } from '../../core/art.js';
import { VW, VH, cx } from './core.js';
const SHUT0 = 18, SHUT = 46, HOME = 82, OPEN = 30; export const MOVE = SHUT + 2; // t = 倒れてからのこま。SHUT 闇がとじきる・MOVE カメラを移す・HOME 狐火が着く
const hole = (g, x, y, r, a = 1) => { g.beginPath(); g.rect(-4, -4, VW + 8, VH + 8); if (r > 0.5) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832, true); g.closePath(); } g.fillStyle = `rgba(6,4,10,${a})`; g.fill('evenodd'); if (r > 2) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [w, b] of [[9, 0.1], [4, 0.22], [1.4, 0.6]]) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.strokeStyle = `rgba(255,170,80,${b * a})`; g.lineWidth = w; g.stroke(); } g.restore(); } };
export function createModori() {
  let from = null, open = 0, at = null, fresh = 0;
  return {
    get opening() { return open > 0; }, clear() { from = at = null; open = 0; },
    // カメラを灯籠へ移すか（とじきって、まだ続きがあるとき）
    aim(s) { return s.p.deadT > 0 && 90 - s.p.deadT >= MOVE && s.deaths < s.lives ? s.checkpoint : null; },
    start(e) { open = OPEN; at = { x: e.x, y: e.y }; fresh = 0; }, tick() { if (open > 0) { open--; fresh++; } },
    // o = 画面の左上（坑道の座標）
    draw(g, s, ox, oy, f) {
      const p = s.p;
      if (p.deadT > 0) {
        const t = 90 - p.deadT, last = s.deaths >= s.lives; if (t < MOVE || !from) from = { x: cx(p) - ox, y: p.y + 6 - oy };
        if (t < SHUT0) return; const u = clamp01((t - SHUT0) / (SHUT - SHUT0)); hole(g, from.x, from.y, 340 * (1 - u) ** 2.2 + (u < 1 ? 13 * (1 - u) : 0));
        if (last || t < MOVE) { if (u >= 0.9) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, from.x, from.y, 12, '#6ac8ff', 0.7 * (u - 0.9) * 10); g.restore(); } return; }
        const c = s.checkpoint, dir = c.x + 5 > cx(p) ? 1 : -1, X = c.x + 5 - ox, Y = c.y - 2 - oy, pos = v => { const k = smooth(0, 1, v); return [from.x + (X - from.x) * k + dir * 64 * Math.sin(k * 3.14), from.y + (Y - from.y) * k - Math.sin(k * 3.14) * 34 + Math.sin(v * 13) * 3]; }, v = clamp01((t - MOVE) / (HOME - MOVE));
        g.save(); g.globalCompositeOperation = 'lighter'; const run = Math.sin(v * 3.14); // 道ばたの灯が、後ろへ流れていく
        if (v < 1) { for (let i = 0; i < 18; i++) { const z = 0.4 + h2(i, 31), W = VW + 120, x = (((h2(i, 32) * W - dir * (t - MOVE) * 11 * z) % W) + W) % W - 60, y = 26 + h2(i, 33) * (VH - 60), c = i % 3 ? '#ffb060' : '#7cc0ff'; for (let j = 0; j < 5; j++) glow(g, x + dir * j * 5 * z * run, y, (4.4 - j * 0.6) * z, c, 0.42 * run * z * (1 - j / 5)); } for (let i = 11; i >= 0; i--) { const w = v - i * 0.026; if (w < 0) continue; const [x, y] = pos(w); glow(g, x, y, 13 - i, '#58b8ff', 0.5 * (1 - i / 12)); } const [x, y] = pos(v); g.globalCompositeOperation = 'source-over'; flame(g, x, y + 5, 7, 12, f, ['#2f7cff', '#7cc8ff', '#eefaff']); }
        const k = clamp01((t - HOME + 4) / 10); if (k > 0) { g.globalCompositeOperation = 'lighter'; glow(g, X, Y, 46 * k, '#ffb050', 0.6 * k); glow(g, X, Y, 16 * k, '#fff0c0', 0.9 * k); }
        g.restore();
      } else { from = null; if (open > 0 && at) { const u = 1 - open / OPEN; hole(g, at.x - ox, at.y - oy, 24 + 420 * u ** 1.7, 1 - u * u * 0.5); } }
    },
    // 灯籠の火の中からこよみが現れる光（世界の座標）
    front(g, f) { if (!at || open <= 0) return; const u = fresh / OPEN; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const a = i * 0.628 + u * 2.4, r = 15 + 22 * u; glow(g, at.x + Math.cos(a) * r, at.y + 5 + Math.sin(a) * r * 0.45 - u * 10, 4.5 * (1 - u) + 1, i % 2 ? '#ffc060' : '#8cd8ff', 1 - u); } g.restore(); void f; },
  };
}
