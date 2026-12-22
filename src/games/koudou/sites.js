// sites.js — 坑道の岩の中の「見もの」を置く場所さがし（絵は buried.js）。遊びには関わらない
import { TL } from './core.js';
const BIG = [8, 5], SMALL = [5, 4], TINY = [4, 2], GAP = 11; // 要る岩の大きさ（升）と、見ものどうしの間
export function findSites(s) {
  const W = s.w, H = s.h, tiles = s.L.tiles, sol = new Int32Array((W + 1) * (H + 1)), out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) sol[(y + 1) * (W + 1) + x + 1] = (tiles[y * W + x] === TL.SOLID ? 1 : 0) + sol[y * (W + 1) + x + 1] + sol[(y + 1) * (W + 1) + x] - sol[y * (W + 1) + x];
  const full = (x, y, w, h) => x >= 0 && y >= 0 && x + w <= W && y + h <= H && sol[(y + h) * (W + 1) + x + w] - sol[y * (W + 1) + x + w] - sol[(y + h) * (W + 1) + x] + sol[y * (W + 1) + x] === w * h;
  for (const [w, h, k] of [[...BIG, 2], [...SMALL, 1], [...TINY, 0]]) for (let x = 2; x + w < W - 2; x++) for (let y = 0; y + h <= H; y++) {
    if (!full(x, y, w, h)) continue; const cx = x + w / 2, cy = y + h / 2; if (out.some(o => Math.hypot(o.cx - cx, (o.cy - cy) * 1.4) < GAP)) continue;
    out.push({ cx, cy, k, w, h, n: 0 });
  }
  out.sort((a, b) => a.cx - b.cx); const c = [0, 0, 0]; for (const o of out) o.n = c[o.k]++; return out;
}
