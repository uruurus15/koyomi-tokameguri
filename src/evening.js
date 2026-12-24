// evening.js — 夕方の蔵の一枚絵と、品書き・弁当・満願帳の紙（HTML の中身）。流れは main.js、決まりは foods.js
import { SS, mk, h2, css, lite, dark, glow, shadow, rr, poly, oval, body, stroke, vignette, blob } from './core/art.js';
import { newHero, drawHero } from './hero.js';
import { label } from './hud.js';
import { lantern } from './games/shokudo/scene.js';
import { drawItem, paintDish } from './games/shokudo/food.js';
import { drawFood } from './things.js';
import { PLACES, PLACE_KEYS, FRUIT_AT, FRUITS, fruitId, stageCount } from './days.js';
import { FOODS, GATHER, DISHES, DISH_KEYS, RANK, PLACE_FOOD, SHOP_UP, SECRET_HINT, fruitLeft, isStaple, known, servings, secretId, completion, bentoOf, gathered } from './foods.js';
const VW = 480, VH = 270, sin = Math.sin; let H = newHero(), room = null, vig = null;
export const resetEvening = () => { H = newHero(); };

// ---------- 蔵 ----------
const COL = 4, X0 = 14, DX = 49, Y0 = 64, DY = 44, at = i => [X0 + (i % COL) * DX + 22, Y0 + Math.floor(i / COL) * DY + 22];
function bake() {
  const m = mk(VW, VH, SS), g = m.g; let q = g.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, '#2a1624'); q.addColorStop(0.7, '#5a3226'); q.addColorStop(1, '#3a1e1c'); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
  // 板の壁
  for (let i = 0; i < 22; i++) { const x = i * 22, c = dark('#7a4a30', 0.12 + h2(i, 1, 3) * 0.2); g.fillStyle = css(c); g.fillRect(x, 0, 21.4, 206); g.fillStyle = 'rgba(255,214,160,0.09)'; g.fillRect(x + 0.6, 0, 0.8, 206); g.fillStyle = 'rgba(20,6,10,0.55)'; g.fillRect(x + 21.4, 0, 0.7, 206); for (let k = 0; k < 7; k++) { g.beginPath(); const y = h2(i, k, 5) * 200, w = 3 + h2(i, k, 6) * 15; g.moveTo(x + 2 + h2(i, k, 7) * 12, y); g.quadraticCurveTo(x + 10, y + 7, x + 6 + h2(i, k, 8) * 10, y + w + 8); stroke(g, 'rgba(30,10,10,0.22)', 0.5); } if (i % 3 === 1) { oval(g, x + 11, 30 + h2(i, 9) * 150, 1.8, 2.8); g.fillStyle = 'rgba(40,14,12,0.4)'; g.fill(); } }
  // 梁と柱
  for (const [x, y, w, h] of [[0, 12, VW, 12], [0, 0, 9, 212], [206, 0, 9, 212]]) { rr(g, x, y, w, h, 0.6); body(g, '#6a3c26', y - 20, y + h, { hi: 0.25, lw: 0.9 }); }
  // 棚
  for (let r = 0; r < 3; r++) { const y = Y0 + r * DY + 37; g.fillStyle = 'rgba(16,4,10,0.35)'; g.fillRect(9, y + 4, 197, 5); rr(g, 9, y, 197, 4.6, 0.5); body(g, '#a06c40', y, y + 5, { hi: 0.4, lw: 0.7 }); for (const x of [24, 108, 190]) { poly(g, [x, y + 4.6, x + 5, y + 4.6, x, y + 10]); body(g, '#7a4a2c', y + 4, y + 10, { lw: 0.5 }); } }
  // 籠
  GATHER.forEach((k, i) => { const [x, y] = at(i), rare = FOODS[k].rare; shadow(g, x, y + 15, 21, 3.4, 0.5);
    if (rare) { rr(g, x - 17, y + 2, 34, 13, 2); body(g, '#2c1c30', y, y + 15, { hi: 0.35, lw: 0.8 }); rr(g, x - 15.4, y + 3.6, 30.8, 9.8, 1.4); stroke(g, '#d8a848', 0.7); oval(g, x, y + 2.4, 15, 3); g.fillStyle = '#7a2034'; g.fill(); stroke(g, '#d8a848', 0.5); }
    else { poly(g, [x - 19, y + 1, x + 19, y + 1, x + 15.6, y + 15, x - 15.6, y + 15]); body(g, '#c8965a', y, y + 15, { hi: 0.4, lw: 0.8 }); for (let a = -4; a <= 4; a++) { g.beginPath(); g.moveTo(x + a * 4.2, y + 2); g.lineTo(x + a * 3.5, y + 14.6); stroke(g, a % 2 ? 'rgba(90,46,20,0.55)' : 'rgba(255,226,170,0.4)', 0.8); } for (const b of [5, 9.5]) { g.beginPath(); g.moveTo(x - 18 + b * 0.2, y + b); g.lineTo(x + 18 - b * 0.2, y + b); stroke(g, 'rgba(90,46,20,0.5)', 0.8); } oval(g, x, y + 1.4, 19, 3.4); g.fillStyle = '#5c3018'; g.fill(); stroke(g, '#e8c080', 0.9); } });
  // 土間と台
  q = g.createLinearGradient(0, 206, 0, VH); q.addColorStop(0, '#6a4838'); q.addColorStop(1, '#2c1818'); g.fillStyle = q; g.fillRect(0, 206, VW, 64); for (let i = 0; i < 60; i++) { oval(g, h2(i, 1, 21) * 480, 210 + h2(i, 2, 21) * 60, 3 + h2(i, 3, 21) * 6, 0.8 + h2(i, 4, 21)); g.fillStyle = h2(i, 5, 21) < 0.5 ? 'rgba(255,220,180,0.06)' : 'rgba(10,2,8,0.16)'; g.fill(); }
  // 干した大根と唐辛子
  for (let i = 0; i < 5; i++) { const x = 20 + i * 8; g.beginPath(); g.moveTo(x, 22); g.lineTo(x, 30); stroke(g, '#d8b070', 0.7); blob(g, [x - 2, 30, x + 2, 30, x + 1.6, 40, x, 48, x - 1.6, 40]); body(g, '#f0e4c0', 30, 48, { lw: 0.5 }); } for (let i = 0; i < 9; i++) { const x = 76 + (i % 3) * 3, y = 26 + i * 2.2; blob(g, [x, y, x + 2.4, y + 2, x + 1, y + 7, x - 1, y + 3]); body(g, '#d8342c', y, y + 7, { lw: 0.4 }); }
  return m;
}
export function drawEvening(g, f, sv, menu, arts) {
  room = room || bake(); vig = vig || vignette(VW, VH, '#0a0414', 0.78); g.drawImage(room.c, 0, 0, VW, VH);
  lantern(g, 176, 42, 9, '#ff8a4a', '食堂', f); lantern(g, 108, 40, 7, '#ffb060', '', f + 40);
  GATHER.forEach((k, i) => { const [x, y] = at(i), n = (sv.stock && sv.stock[k]) || 0, use = menu.some(id => DISHES[id].foods.includes(k)), F = FOODS[k];
    if (use) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 25, '#ffd070', 0.5 + 0.15 * sin(f * 0.09)); g.restore(); }
    if (F.rare) { if (n) drawFood(g, x, y - 7, 8.4, k, f); else label(g, sv.seen[k] ? '―' : '？', x, y + 0.6, 8, '#b89a80', '#1c0a14', 'center'); }
    else for (let j = Math.min(3, Math.ceil(n / 2)) - 1; j >= 0; j--) drawItem(g, { k, st: 'raw' }, x + (j === 2 ? 0 : j ? 7 : -7), y - (j === 2 ? 7 : 2.6), 0.94);
    if (n || sv.seen[k]) label(g, String(n), x + 17, y + 13.6, 8.4, n ? '#fff4d8' : '#c8a090', '#1c0a14', 'right'); });
  shadow(g, 60, 262, 34, 6, 0.55); drawHero(g, H, { x: 58, y: 262, scale: 2.15, f, cx: 0.3, sy: 1, staff: false, arts, happy: menu.length > 0 });
  // 手前の台に、選んだ料理
  rr(g, 100, 238, 112, 32, 2); body(g, '#b07a48', 236, 272, { hi: 0.45, lw: 0.9 }); rr(g, 98, 235, 116, 5, 1.4); body(g, '#d8a468', 234, 240, { hi: 0.5, lw: 0.8 });
  menu.forEach((id, i) => { const w = 100 / Math.max(3, menu.length), x = 156 + (i - (menu.length - 1) / 2) * w; g.save(); g.translate(x, 228 - Math.abs(sin(f * 0.03 + i * 1.3)) * 0.8); g.scale(1.25, 1.25); paintDish(g, id); g.restore(); });
  g.drawImage(vig.c, 0, 0, VW, VH);
}

// ---------- 紙の中身 ----------
const part = (ico, sv) => k => `<i class="pt${isStaple(k) || (sv.stock[k] || 0) > 0 ? '' : ' no'}">${ico('food', k, 'xs')}</i>`;
// 品書きの升目。cells は { id, ok 作れる皿数, isNew }
export function dishCell(id, sv, ico, like, fav = [], hiru = false) { const D = DISHES[id], n = servings(sv.stock, id); return `${ico('dish', id, 'm')}<span class="nm">${D.name}</span><span class="pts">${D.foods.map(part(ico, sv)).join('')}</span>${sv.dishes[id] ? '' : '<em class="new">初</em>'}${like && like[id] ? '<em class="like">好</em>' : ''}${fav.includes(id) ? '<em class="fav">♥</em>' : ''}<small>${n === Infinity ? '里の味' : n > 0 ? `${Math.min(n, 9)}皿ぶん` : '食材が足りない'}</small>${hiru && n > 0 && gathered(id) ? `<em class="plus">${ico('fruit', D.pow, 'xs')}+1</em>` : ''}`; }
export function bentoText(id) { const b = bentoOf(id); return `${FRUITS[b.k].name} ${b.n}つ分`; }
export function listDishes(sv) { const K = DISH_KEYS.filter(id => known(sv, id)), v = id => (servings(sv.stock, id) > 0 ? 0 : 1000) + (sv.dishes[id] ? 100 : 0) - DISHES[id].rank * 10; return K.sort((a, b) => v(a) - v(b)); }

// 満願帳
const hintHtml = t => t.replace(/\{(.+?)\}/g, '<b>$1</b>');
export function dishPage(sv, ico) {
  const c = completion(sv), next = SHOP_UP.find(q => (sv.rep || 0) < q.need);
  return `<h3>お品書き　${c.dishes[0]} / ${c.dishes[1]}</h3><div class="dgrid">${DISH_KEYS.map(id => { const D = DISHES[id], k = known(sv, id), s = sv.dishes[id]; return `<div class="dc ${s ? 'got' : k ? '' : 'un'}" title="${RANK[D.rank]}">${ico('dish', id, s ? '' : 'off')}<b>${k ? D.name : '？？？'}</b><span>${k ? D.foods.map(q => FOODS[q].name).join('・') : D.places.map(p => PLACES[p].short).join('と') + 'の味'}</span></div>`; }).join('')}</div>`
    + `<h3>店の格　評判 ${sv.rep || 0}</h3><div class="row">${SHOP_UP.map(q => `<span class="tag ${(sv.rep || 0) >= q.need ? 'ok' : 'no'}">　${q.name}（${q.text}）</span>`).join('')}</div>${next ? `<p>あと ${next.need - (sv.rep || 0)} で「${next.name}」。</p>` : ''}`;
}
export function vowPage(sv, ico) {
  const c = completion(sv), bar = (n, [a, b]) => `<div class="vow ${a >= b ? 'done' : ''}"><b>${n}</b><i><u style="width:${a / b * 100}%"></u></i><span>${a} / ${b}</span></div>`;
  const rows = PLACE_KEYS.map(p => PLACES[p].stages.map((S, st) => { const F = PLACE_FOOD[p], fr = FRUIT_AT[p][st].map((k, i) => ico('fruit', k, 's' + (sv.fruits[fruitId(p, st, i)] ? '' : ' off'))).join(''), sec = F && sv.secrets[secretId(p, st)]; return `<tr><th>${PLACES[p].short}</th><td>${S.name}</td><td class="fr">${fr}</td><td class="fr">${F ? `${ico('food', F.rare, 's' + (sec ? '' : ' off'))}${sec ? FOODS[F.rare].name : '？'}` : '―'}</td></tr>`; }).join('')).join('');
  return `<div class="cols"><section><h3>満願まで</h3>${bar('実', c.fruits)}${bar('料理', c.dishes)}${bar('幻の食材', c.secrets)}<p>${sv.full ? '<b>満願成就。</b>すべての味と灯が、朝をささえている。' : sv.feast ? '<b>満願の膳ができた。</b>奥の院で妖狐に勝てば、完全踏破。' : c.full ? '<b>すべてそろった。</b>十一日目の夜、奥の院の前で<b>満願の膳</b>をこしらえよう。' : 'すべてそろえて<b>満願の膳</b>をこしらえ、それを携えて奥の院で妖狐に勝つと<b>完全踏破</b>。'}</p>
    <h3>幻の食材のうわさ</h3>${Object.keys(SECRET_HINT).map(p => `<p class="hintp"><span class="tag ${sv.seen[PLACE_FOOD[p].rare] ? 'ok' : ''}">${ico('food', PLACE_FOOD[p].rare, 's' + (sv.seen[PLACE_FOOD[p].rare] ? '' : ' off'))}${PLACES[p].short}</span>${hintHtml(SECRET_HINT[p])}。</p>`).join('')}</section><section><h3>段ごとの実と幻の食材</h3><table class="keys vows">${rows}</table>${(L => L.length ? `<h3>取り残した実のうわさ</h3>${L.slice(0, 4).map(([p, st, q]) => `<p class="hintp"><span class="tag">${ico('fruit', q.k, 's')}${PLACES[p].short}${stageCount(p) > 1 ? '一二三'[st] : ''}</span>${hintHtml(q.say)}。</p>`).join('')}${L.length > 4 ? `<p class="hintp">ほかにも ${L.length - 4}つ残っている。</p>` : ''}` : '')(PLACE_KEYS.flatMap(p => PLACES[p].stages.flatMap((S, st) => (sv.lit[p] || st < sv.clear[p] ? fruitLeft(sv, p, st).map(q => [p, st, q]) : []))))}</section></div>`;
}
export const lackText = sv => { const c = completion(sv), L = []; for (const [n, k] of [['実', 'fruits'], ['料理', 'dishes'], ['幻の食材', 'secrets']]) if (c[k][0] < c[k][1]) L.push(`${n} あと${c[k][1] - c[k][0]}`); return L.join('・'); };
void lite;
