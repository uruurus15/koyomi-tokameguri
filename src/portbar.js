// portbar.js — 縦に持って遊ぶとき、絵と操作盤のあいだに目標と数字を大きく出す。食堂では注文の札も拡大して並べる
import { SS } from './core/art.js';
let key = '', cw = 0, chh = 0;
export const cardBox = (n, i) => { const w = n > 4 ? 47 : 60; return [135 + i * (w + 1.4) - 0.7, 1.6, w + 1.4, 35.4]; }; // shokudo/render.js の tickets と同じ並び
export function portBar(el, on, h, orders, src, top, bottom) {
  if (!on) { if (key) { key = ''; el.classList.remove('on'); } return; }
  const esc = t => String(t).replace(/[&<>]/g, ''), hp = h.max ? `<u class="${h.hp / h.max <= 0.34 ? 'low' : ''}">${h.hearts ? `♥ ${Math.max(0, Math.ceil(h.hp))}/${h.max}` : `${h.hpName || '体力'} ${Math.max(0, Math.ceil(h.hp))}`}</u>` : '', txt = `${hp}<b>${esc(h.goal || '')}</b>${(h.side || []).map(q => `<i style="color:${q.col}">${esc(q.t)}</i>`).join('')}${h.say ? `<q><s>${esc(h.say[0])}</s>${esc(h.say[1])}</q>` : ''}`, tx = el.firstElementChild, c = el.lastElementChild;
  if (txt !== key) { key = txt; tx.innerHTML = txt; el.classList.add('on'); }
  const n = orders ? orders.length : 0; c.style.display = n ? '' : 'none'; if (!n) return;
  // 一段に三枚。操作盤にかかるときは一段につめる
  const W = el.clientWidth, [, , bw, bh] = cardBox(n, 0), room = bottom - top - tx.offsetHeight - 10; let per = Math.min(3, n), k = Math.min(2.1, W / (Math.max(3, per) * bw)); if (Math.ceil(n / per) * bh * k > room) { per = n; k = Math.min(W / (n * bw), room / bh); }
  const d = Math.min(3, window.devicePixelRatio || 1), rows = Math.ceil(n / per), w = Math.round(per * bw * k * d), hh = Math.round(rows * bh * k * d); if (k <= 0) return;
  if (w !== cw || hh !== chh || c.width !== w) { c.width = cw = w; c.height = chh = hh; c.style.width = w / d + 'px'; c.style.height = hh / d + 'px'; }
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; for (let i = 0; i < n; i++) { const [x, y, a, b] = cardBox(n, i); g.drawImage(src, x * SS, y * SS, a * SS, b * SS, (i % per) * bw * k * d, Math.floor(i / per) * bh * k * d, a * k * d, b * k * d); }
}
