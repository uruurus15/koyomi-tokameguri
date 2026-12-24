// padset.js — コントローラの操作の画面: 絵で見せて、押すと光り、役目を選んで押し直すと変わる
import { KINDS, SETS, PADACT, ACTS, assign, labelOf, nameOf, okOf } from './core/pad.js';
import { LEVELS, canShake } from './core/furue.js';
import { curKind, padMap, padList, padDown, grabPad } from './core/input.js';
const SHORT = { act: { A: '斬', B: '技', J: '跳', S: '駆', F: '火', E: '飯', Q: '替' }, shokudo: { A: '持', B: '切', S: '駆', F: '投' } };
const FACE = [[0, 188, 66], [1, 204, 50], [2, 172, 50], [3, 188, 34]], SH = [[4, 52, 15, 40], [5, 188, 15, 40], [6, 52, 4, 34], [7, 188, 4, 34]], SM = [[8, 100, 38], [9, 140, 38]], ST = [[10, 52, 46], [11, 148, 74]];
// コントローラの絵。役目の字をボタンの上に、機械の字を横に小さく
function drawPad(set) {
  const k = curKind(), m = padMap(set), role = i => { for (const a of ACTS) if (m[a] && m[a].includes(i)) return SHORT[set][a]; return ''; };
  const T = (x, y, t, c = '') => `<text x="${x}" y="${y}" class="${c}">${t}</text>`;
  let h = '<path class="bd" d="M44 20 H196 C222 20 234 58 236 92 C237 112 214 116 204 98 L190 88 H50 L36 98 C26 116 3 112 4 92 C6 58 18 20 44 20 Z"/>';
  for (const [i, x, y, w] of SH) h += `<g data-n="${i}" class="${role(i) ? 'has' : ''}"><rect x="${x - w / 2}" y="${y - 4.5}" width="${w}" height="9" rx="3.5"/>${T(x, y + 2.9, role(i) || '', 'r s')}${T(x + (x < 120 ? 1 : -1) * (w / 2 + 8), y + 2.6, labelOf(k, i), 'l')}</g>`;
  for (const [i, x, y] of FACE) h += `<g data-n="${i}" class="${role(i) ? 'has' : ''}"><circle cx="${x}" cy="${y}" r="8"/>${T(x, y + 3.6, role(i), 'r')}${T(x + (i === 1 ? 13 : i === 2 ? -13 : i === 0 ? 12 : -12), y + (i === 0 ? 8 : i === 3 ? -4 : 2.6), labelOf(k, i), 'l')}</g>`;
  for (const [i, x, y] of SM) h += `<g data-n="${i}"><circle cx="${x}" cy="${y}" r="4"/>${i === 9 ? T(x, y - 6.5, '休', 'l') : ''}</g>`;
  for (const [i, x, y] of ST) h += `<g data-n="${i}" class="${role(i) ? 'has' : ''}"><circle cx="${x}" cy="${y}" r="10"/><circle class="in" cx="${x}" cy="${y}" r="6.4"/>${T(x, y + 3, role(i) || (i === 10 ? '動' : set === 'act' ? '狙' : ''), 'r s')}</g>`;
  h += '<g class="dp"><path d="M88 66h8v8h8v8h-8v8h-8v-8h-8v-8h8z" transform="translate(0 -4)"/></g>';
  return `<svg class="padpic" viewBox="0 -2 240 114" aria-hidden="true">${h}</svg>`;
}
let wait = null; // { set, act }
export const padWaiting = () => !!wait;
export const cancelWait = () => { const w = wait; wait = null; grabPad(null); return !!w; };
export function padHTML() { // 画面の中身（ボタンは main の menu と同じ形）
  const k = curKind(), L = padList(), sec = set => `<section><h3>${SETS[set]}</h3>${drawPad(set)}<div class="menu binds" data-cols="2">${ACTS.filter(a => PADACT[set][a]).map(a => { const on = wait && wait.set === set && wait.act === a; return `<button data-bind="${set}.${a}" class="${on ? 'wait' : ''}"><span>${PADACT[set][a]}</span><kbd>${on ? '押す' : nameOf(k, padMap(set)[a])}</kbd></button>`; }).join('')}</div></section>`;
  return `<h2>コントローラの操作<small>${L.length ? KINDS[k] + 'の並び' : 'まだ見つからない。つないで、ボタンを一つ押す'}</small></h2><p class="${wait ? 'ask' : ''}">${wait ? `「${PADACT[wait.set][wait.act]}」にするボタンを押す（${labelOf(k, 9)} か Esc でやめる）` : `役目を選んでからボタンを押すと、入れかわる。左の棒と十字で動き、右の棒で狙う。${labelOf(k, 9)} でひと休み。`}</p><div class="cols">${sec('act')}${sec('shokudo')}</div>`;
}
export function startWait(set, act, opt, done) { wait = { set, act }; grabPad(i => { const w = wait; wait = null; if (w && i !== 9) { opt.pad = { ...opt.pad, [w.set]: assign(padMap(w.set), w.act, i) }; } done(i !== 9); }); }
export const kindText = o => '種類：' + (o.kind ? KINDS[o.kind] : `おまかせ（${KINDS[curKind()]}）`);
export const nextKind = o => { const K = [undefined, 'nin', 'xbox', 'ps']; return { ...o, kind: K[(K.indexOf(o.kind || undefined) + 1) % 4] }; };
export const okText = o => { const k = curKind(), i = okOf(k, o.swap); return `決定：${labelOf(k, i)}（${i ? '右' : '下'}）`; };
export const nextShake = o => ({ ...o, shake: LEVELS[(LEVELS.indexOf(o.shake || undefined) + 1) % LEVELS.length] });
export const shakeText = (o, pad) => '振動：' + (pad && !canShake(pad) ? 'この組み合わせでは使えない' : o.shake === 'low' ? '弱い' : o.shake === 'off' ? 'なし' : 'ふつう');
let shown = ''; export function padLive(box) { const D = padDown(), id = [...D].join(); if (id === shown) return; shown = id; for (const g of box.querySelectorAll('.padpic g[data-n]')) g.classList.toggle('dn', D.has(+g.dataset.n)); }
