// akari.js — 波を守りきったとき: 社の灯から暖かい光が庭ぜんぶへ広がる。光が通ると、草に小さな花の光がひらき、番人が順に跳ねる（決まりには関わらない。場所は h2 で決まる）
import { glow, oval, h2, clamp01 } from '../../core/art.js';
import { WW, WH } from './data.js';
export const SPEED = 5.6, FAR = Math.hypot(WW, WH), LAST = Math.ceil(FAR / SPEED) + 58; // 光の縁が一こまに進む長さ
const N = 90, COL = ['#fff2b0', '#ffd0dc', '#ffffff', '#ffe28a'], KY = 0.86; // KY 見おろしの、縦のつぶれ
export function createAkari() {
  let q = null; const far = (x, y) => Math.hypot(x - q.x, (y - q.y) / KY);
  return {
    get on() { return !!q; },
    start(x, y) { q = { x, y, t: 0, hit: new Set() }; },
    // 一こま進める。光の縁が通った番人を hop へ渡す
    step(towers, hop) { if (!q) return; q.t++; for (const t of towers) if (!q.hit.has(t.uid) && far(t.x, t.y) < q.t * SPEED) { q.hit.add(t.uid); hop(t); } if (q.t > LAST) q = null; },
    draw(g, vis) {
      if (!q) return; const r = q.t * SPEED, a = clamp01(1.15 - r / FAR); g.save(); g.globalCompositeOperation = 'lighter';
      if (a > 0) { // 光の帯: 内がわへ尾を引く
        const w = 80, r0 = Math.max(0, r - w); g.save(); g.translate(q.x, q.y); g.scale(1, KY); const G = g.createRadialGradient(0, 0, r0, 0, 0, r + 6); G.addColorStop(0, 'rgba(255,190,90,0)'); G.addColorStop(0.72, `rgba(255,206,120,${0.2 * a})`); G.addColorStop(0.93, `rgba(255,240,190,${0.42 * a})`); G.addColorStop(1, 'rgba(255,240,190,0)');
        g.beginPath(); g.arc(0, 0, r + 6, 0, 6.283); if (r0 > 0) g.arc(0, 0, r0, 0, 6.283, true); g.fillStyle = G; g.fill(); g.restore();
      }
      const k = clamp01(1 - q.t / 60); if (k > 0) { glow(g, q.x, q.y - 12, 46 + 40 * (1 - k), '#ffd27a', 0.8 * k); glow(g, q.x, q.y - 14, 20, '#fff6d8', 0.9 * k); }
      g.restore();
      for (let i = 0; i < N; i++) { const x = h2(i, 41) * WW, y = h2(i, 42) * WH, u = (q.t - far(x, y) / SPEED) / 56; if (u <= 0 || u >= 1 || !vis(x, y, 12)) continue; // 草にひらく花の光: ひらいて、すこし浮いて消える
        const z = Math.sin(Math.min(1, u * 2.4) * 1.571) * (1 - u * 0.35), al = clamp01((1 - u) * 2), Y = y - u * u * 12, c = COL[i % 4]; g.save(); g.globalAlpha = al; g.translate(x, Y); g.rotate(h2(i, 43) * 6 + u); g.fillStyle = c; for (let p = 0; p < 5; p++) { g.rotate(1.2566); oval(g, 0, -2.3 * z, 1.25 * z, 1.9 * z); g.fill(); } g.fillStyle = '#ffb83a'; oval(g, 0, 0, 0.95 * z); g.fill(); g.restore(); }
    },
  };
}
