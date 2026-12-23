// 掘り場の予告の共通の絵。明滅しても谷で消えない濃さにする
import { poly, stroke } from '../../core/art.js';
export const beat = f => 0.66 + 0.2 * Math.sin(f * 0.45);
// 走ってくる向きの矢じり
export function arrows(g, x, y, d, a, f, n = 4) {
  for (let i = 0; i < n; i++) { const X = x + d * (22 + i * 15 + (f * 0.6) % 15); poly(g, [X, y - 6.5, X + d * 7, y, X, y + 6.5, X + d * 2.6, y]); g.fillStyle = `rgba(255,222,120,${Math.min(1, a + 0.3) * (1 - i * 0.2)})`; g.fill(); stroke(g, `rgba(70,20,10,${a * (0.7 - i * 0.14)})`, 0.8); }
}
