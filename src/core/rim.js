// rim.js — 暗い体の妖が地面に沈まないよう、体のまわりに明るいふちを付けて描く。形・大きさ・色は変えない
import { SS } from './art.js';
let A = null, B = null, D = null, size = 0;
const cv = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
const clear = (c, n) => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, n, n); return x; };
// draw(g) は、ふつうに描くときと同じ座標で描く。(X, Y) はそのまん中、R はそこからはみ出さない広さ
export function withRim(g, X, Y, R, draw, { color = '#ffeccc', a = 0.7, d = 0.6 } = {}) {
  const n = Math.ceil(R * 2 * SS); if (n > size) { size = n; A = cv(n); B = cv(n); D = cv(n); }
  const p = clear(A, n), q = clear(B, n), o = clear(D, n); p.save(); p.setTransform(SS, 0, 0, SS, (R - X) * SS, (R - Y) * SS); draw(p); p.restore();
  q.drawImage(A, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, n, n);
  for (let i = 0; i < 8; i++) o.drawImage(B, 0, 0, n, n, Math.cos(i * 0.7854) * d * SS, Math.sin(i * 0.7854) * d * SS, n, n);
  const w = n / SS, al = g.globalAlpha; g.globalAlpha = al * a; g.drawImage(D, 0, 0, n, n, X - R, Y - R, w, w); g.globalAlpha = al; g.drawImage(A, 0, 0, n, n, X - R, Y - R, w, w);
}
