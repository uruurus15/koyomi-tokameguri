// rim.js — 暗い体の妖が地面に沈まないよう、体のうしろに明るいふちを敷いて描く。形・大きさ・色は変えない。
// 体は一度だけ描いて写し、ふちは半分の細かさで毎コマ作る（取っておいて使い回すと、羽や脚でふちだけ遅れて二重に見える）。
// 重さは写す回数で決まる（1回およそ0.03ms）ので、色を敷いて型で抜き、本画面へ4方向にずらして直に写す
import { SS } from './art.js';
const cv = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; }, DIR = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
let A = null, B = null, size = 0;
export const probe = { fn: null, off: false }; // 確かめ用: 描いた直後のキャンバスを受けとる／ふちを切る
// draw(g) は、ふつうに描くときと同じ座標で描く。(X, Y) はそのまん中、R はそこからはみ出さない広さ
export function withRim(g, X, Y, R, draw, { color = '#ffeccc', a = 0.5, d = 0.45 } = {}) {
  if (probe.off) return draw(g);
  const h = Math.ceil(R * SS), n = h * 2; if (n > size) { size = n; A = cv(n); B = cv(h); }
  const p = A.getContext('2d'), q = B.getContext('2d'); p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, n + 2, n + 2); p.save(); p.beginPath(); p.rect(0, 0, n, n); p.clip(); /* 半分に縮めるとき、となりに残った絵を拾わないように */ p.setTransform(SS, 0, 0, SS, (R - X) * SS, (R - Y) * SS); draw(p); p.restore(); if (probe.fn) probe.fn(A, n);
  q.globalCompositeOperation = 'source-over'; q.fillStyle = color; q.fillRect(0, 0, h, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(A, 0, 0, n, n, 0, 0, h, h); q.drawImage(A, 0, 0, n, n, 0, 0, h, h); // 2回重ねて、うすい光の靄を型から消す
  const w = n / SS, x = X - R, y = Y - R, al = g.globalAlpha; g.globalAlpha = al * a; for (const [i, j] of DIR) g.drawImage(B, 0, 0, h, h, x + i * d, y + j * d, w, w); g.globalAlpha = al; g.drawImage(A, 0, 0, n, n, x, y, w, w);
}
