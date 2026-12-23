// rim.js — 暗い体の妖が地面に沈まないよう、体のうしろに明るいふちを敷いて描く。形・大きさ・色は変えない
import { SS } from './art.js';
const cv = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; }, memo = new WeakMap(), EVERY = 5;
let A = null, B = null, size = 0;
const clear = (c, n) => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, n, n); return x; };
export const probe = { fn: null, off: false }; // 確かめ用: 描いた直後のキャンバスを受けとる／ふちを切る
// draw(g) は、ふつうに描くときと同じ座標で描く。(X, Y) はそのまん中、R はそこからはみ出さない広さ。
// key: 妖そのもの。ふちだけを取っておき、f が EVERY コマ進むか、tag（構え・向き）が変わったら描き直す
export function withRim(g, X, Y, R, draw, { key = null, tag = '', f = 0, color = '#ffeccc', a = 0.7, d = 0.6 } = {}) {
  if (probe.off) return draw(g);
  let m = key && memo.get(key); const n = Math.ceil(R * 2 * SS);
  if (!m || m.tag !== tag || f < m.f || f >= m.f + EVERY || probe.fn) {
    if (n > size) { size = n; A = cv(n); B = cv(n); } if (!m) { m = { c: cv(n) }; if (key) memo.set(key, m); } m.tag = tag; m.f = f;
    const p = clear(A, n), q = clear(B, n), o = clear(m.c, n); p.save(); p.setTransform(SS, 0, 0, SS, (R - X) * SS, (R - Y) * SS); draw(p); p.restore(); if (probe.fn) probe.fn(A, n);
    q.drawImage(A, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(A, 0, 0); q.drawImage(A, 0, 0); // うすい光の靄は、かげから消える
    q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, n, n);
    for (let i = 0; i < 8; i++) o.drawImage(B, 0, 0, n, n, Math.cos(i * 0.7854) * d * SS, Math.sin(i * 0.7854) * d * SS, n, n);
  }
  const al = g.globalAlpha; g.globalAlpha = al * a; g.drawImage(m.c, X - R, Y - R, n / SS, n / SS); g.globalAlpha = al; draw(g);
}
