// foefall.js — しずめた相手の姿（回廊・坑道・庭・掘り場で共用）。はじかれて回りながら縮み、
// 荒ぶる気がぬけると、ほほえむ小さな火の玉になって空へ帰る。絵だけのもので、当たりはない
import { glow } from './core/art.js';
import { onibi } from './onibi.js';
const FALL = 24, SOUL = 62, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const PALE = ['#b8a890', '#f0e6d2', '#fff8ea', '#ffffff']; // 敵の鬼火（青・紫・青緑・赤）のどれとも違う、色のない火
export function createFalls(max = 12) {
  let L = [];
  return {
    // draw(g, flash) は (x,y) を中心にした本来の絵。dir はじかれる向き、soul 火の玉を出すか、h はね上がる高さ
    add(x, y, dir, draw, { soul = true, h = 13, z = 1, spin = 2.6 } = {}) { if (L.length >= max) L.shift(); L.push({ x, y, dir: dir || 1, draw, soul, h, z, spin, t: 0, u: Math.random() * 60 }); },
    clear() { L = []; },
    tick() { for (const q of L) q.t++; if (L.length && L[0].t > SOUL) L = L.filter(q => q.t <= (q.soul ? SOUL : FALL)); },
    get n() { return L.length; },
    draw(g, f) {
      for (const q of L) {
        if (q.t <= FALL) {
          const k = q.t / FALL, e = 1 - (1 - k) * (1 - k), sc = (1 - Math.max(0, k - 0.35) * 1.15) * q.z, hit = q.t < 4 ? 1 + (4 - q.t) * 0.05 : 1;
          g.save(); g.globalAlpha *= clamp((1 - k) * 2.6, 0, 1); g.translate(q.x + q.dir * 24 * e, q.y - Math.sin(k * Math.PI) * q.h); g.rotate(q.dir * q.spin * e); g.scale(sc * hit, sc / hit); q.draw(g, q.t < 4 ? 1 : 0); g.restore();
        }
        if (q.soul && q.t > FALL - 8 && q.t <= SOUL) {
          const k = (q.t - FALL + 8) / (SOUL - FALL + 8), a = clamp(k * 5, 0, 1) * clamp((1 - k) * 2.4, 0, 1), x = q.x + q.dir * 23 + Math.sin(q.t * 0.13 + q.u) * 3, y = q.y - 4 - k * k * 40 - k * 6;
          g.save(); g.globalAlpha *= a * 0.72; g.globalCompositeOperation = 'lighter'; glow(g, x, y - 4, 10, '#fff0d8', 0.3); g.globalCompositeOperation = 'source-over'; g.translate(x, y); onibi(g, 3.6 - k * 0.7, f + q.u, PALE, { mood: 'glad', hands: false }); g.restore();
        }
      }
    },
  };
}
