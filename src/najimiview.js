// najimiview.js — なじみの客の見せ方。帳面の頁・夕方の一筆・店じまいのひとこと・語りの場面
import { FOLK, FOLK_ART } from './folk.js';
import { NAJIMI, HEART, pointOf, heartOf, heartTotal, favKnown } from './najimi.js';
import { DISHES, FOODS } from './foods.js';
import { PLACE_KEYS, PLACES } from './days.js';
import { drawEvening } from './evening.js';
import { glow, shadow } from './core/art.js';

export const hearts = (sv, p) => { const n = heartOf(sv, p); return `<span class="hts">${HEART.map((h, i) => `<i class="${i < n ? 'on' : ''}">♥</i>`).join('')}</span>`; };
const favTags = (sv, p, ico) => NAJIMI[p].fav.map(id => (favKnown(sv, id) ? `<span class="tag ${sv.dishes[id] ? 'ok' : ''}">${ico('dish', id, 's')}${DISHES[id].name}</span>` : '<span class="tag no">？</span>')).join('');
const face = p => `<canvas class="face" width="150" height="150" data-face="${p}"></canvas>`;
export function visitHtml(sv, p, ico) { return `<div class="naji">${face(p)}<div><b>${FOLK[p].name}が来る</b>${hearts(sv, p)}<br><small>好物</small>${favTags(sv, p, ico)}</div></div>`; }
export function byeHtml(sv, w, ico) { // 店じまいのあと
  const F = FOLK[w.p].name, N = NAJIMI[w.p], G = Object.keys(w.gift); return `<div class="naji">${face(w.p)}<div><b>${F}</b>${hearts(sv, w.p)}${w.up ? '<b class="new2">仲が深まった</b>' : ''}<br>「${w.fav ? N.yum : w.id ? N.so : 'きょうは、ごはんにありつけなかった……。'}」${G.length ? `<br><small>手みやげ</small>${G.map(k => `<span class="tag">${ico('food', k, 's')}${FOODS[k].name} ×${w.gift[k]}</span>`).join('')}` : w.id && !w.fav ? '<br><small>好物を出すと、仲が深まる。</small>' : ''}</div></div>`;
}
let read = '';
export const setRead = k => { read = read === k ? '' : k; };
export function folkPage(sv, ico) {
  return `<p class="mlead">夜の店には、里の五人がかわるがわる顔を出す。好物を出すと仲が深まり、話を聞かせてくれる。　心 <b>${heartTotal(sv)}</b> / ${PLACE_KEYS.length * HEART.length}</p>${PLACE_KEYS.map(p => { const n = heartOf(sv, p), q = pointOf(sv, p), nx = HEART[n]; return `<div class="fk">${face(p)}<div><h4>${FOLK[p].name}<small>${PLACES[p].short}</small>${hearts(sv, p)}<small>${nx ? `つぎの心まで あと${nx - q}` : 'いちばんのなじみ'}</small></h4><div class="row">${favTags(sv, p, ico)}</div><div class="rd">${HEART.map((h, i) => `<button data-read="${p}${i}" ${i < n ? '' : 'disabled'} class="${read === p + i ? 'on' : ''}">${i < n ? ['一', '二', '三'][i] + 'の話' : '？'}</button>`).join('')}</div>${read.slice(0, -1) === p && +read.slice(-1) < n ? `<div class="tale">${NAJIMI[p].tale[+read.slice(-1)].map(l => `<p><b>${l[0]}</b>${l[1]}</p>`).join('')}</div>` : ''}</div></div>`; }).join('')}`;
}
export function paintFaces(box, f = 40) { for (const c of box.querySelectorAll('[data-face]')) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 150, 150); g.setTransform(1.05, 0, 0, 1.05, 75, 112); FOLK_ART[FOLK[c.dataset.face].id](g, f, { happy: true }); } }
// 語り: 夜の店の台をはさんで向かいあう
export function drawTale(g, f, sv, p, told) {
  drawEvening(g, f, sv, [], sv.arts); const joy = told.mood === 'joy' || told.mood === 'happy', me = told.who === 'こよみ', b = !me && f % 44 < 22 ? Math.sin(f * 0.28) * 1.4 : 0;
  g.save(); shadow(g, 336, 214, 54, 9, 0.5); g.globalCompositeOperation = 'lighter'; glow(g, 336, 130, 120, '#ffb060', me ? 0.16 : 0.34); g.restore(); g.save(); g.translate(336, 122 - b); g.scale(0.94, 0.94); FOLK_ART[FOLK[p].id](g, f, { happy: joy }); g.restore();
}
