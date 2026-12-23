// album.js — もののけ帖（主の絵と見きわめ）と、腕だめしの頁
import { RUSH, mmss } from './rush.js';
import { rankOf as nightRank } from './games/niwa/endless.js';
import { rankOf as foodRank } from './games/shokudo/bustle.js';
import { BOSSES, BOSS_KEYS } from './foes.js';
import { FOE_WORDS, WORD_KIND } from './foewords.js';
import { kinCount } from './kinin.js';
import { BOSS_ART } from './portraits2.js';
import { PLACES, PLACE_KEYS } from './days.js';
import { MARKS, MARK_KEYS, MARK_TOTAL, KIND, markKey, markCount, ougiCount, hasMark, oniCount, WEARS, WEAR_KEYS } from './marks.js';
import { SIGHTS, URA, uraCount, sightOf, SIGHT_N, hasSight, sightCount, sightPic } from './sights.js';
import { keyName } from './core/input.js';
import { newHero, drawHero, setWear } from './hero.js';

const PAIR = { komori: 'mukade', mino: 'slug', sansho: 'golem', worm: 'yado', yado: 'worm', kama: 'queen', moth: 'beetle', shade: 'eater', tengu: 'gama', gama: 'tengu', gasha: 'kage', kage: 'gasha' };
// 記録がつく前の保存では、越えた段の主（一人だけの段）をしずめたことにして読む
export function foeOf(sv, id) {
  const q = (sv.foes || {})[id], b = BOSSES[id]; if (q && q.won) return q; const past = b.place === 'final' ? sv.won : !PAIR[id] && (sv.clear[b.place] > b.st || sv.lit[b.place]);
  return past ? { met: 1, won: 1, ...(q && q.met ? { met: q.met } : {}), ...(q && q.heard ? { heard: q.heard } : {}) } : q || { met: 0, won: 0 };
}
export const foeCount = sv => BOSS_KEYS.filter(id => foeOf(sv, id).won).length;
// 二人のどちらかが出る段で、まだしずめていない方を先に。どちらも同じなら半々
export function pickAlt(sv, st, place = 'kairou', map = 0) { if (place === 'koudou' && st === 1 && map && foeOf(sv, 'golem').won) return true; if (place !== 'kairou') { const q = { niwa0: ['slug', 'mino'], niwa1: ['queen', 'kama'], koudou0: ['beetle', 'moth'], koudou1: ['golem', 'sansho'], koudou2: ['eater', 'shade'], horiba0: ['worm', 'yado'], horiba1: ['mukade', 'komori'] }[place + st]; return !!(q && foeOf(sv, q[0]).won && (!foeOf(sv, q[1]).won || Math.random() < 0.5)); } const [a, b] = st === 0 ? ['tengu', 'gama'] : ['gasha', 'kage'], A = foeOf(sv, a).won, B = foeOf(sv, b).won; return !A === !B ? Math.random() < 0.5 : !!A; }

let sel = 'beetle';
const placeName = b => (b.place === 'final' ? '奥の院' : `${PLACES[b.place].short}　${PLACES[b.place].stages[b.st].name}`);
const heardList = (q, id) => { const h = Object.keys(WORD_KIND).filter(k => q.heard && q.heard[k]); return h.length ? `<ul class="heard">${h.map(k => `<li><i>${WORD_KIND[k]}</i>${FOE_WORDS[id][k]}</li>`).join('')}</ul>` : ''; };
export function foePage(sv) {
  const b = BOSSES[sel], q = foeOf(sv, sel), met = q.met > 0;
  return `<p class="fnote top">しずめた主　<b>${foeCount(sv)} / ${BOSS_KEYS.length}</b>　<b class="kin">金の印 ${kinCount(sv)}</b>（傷ひとつなくしずめた主）　主がふたりいる間もある。</p><div class="foes"><div class="fgrid">${BOSS_KEYS.map(id => { const o = foeOf(sv, id); return `<button class="fc ${id === sel ? 'on' : ''} ${o.won ? 'won' : o.met ? 'met' : 'un'}" data-foe="${id}" style="--c:${BOSSES[id].c}"><canvas width="170" height="150"></canvas><b>${o.met ? BOSSES[id].name : '？？？'}</b>${o.won ? `<i${o.kin ? ' class="kin"' : ''}>鎮</i>` : ''}</button>`; }).join('')}</div>
    <div class="fbig" style="--c:${b.c};--d:${b.d}"><canvas id="foe-big" width="560" height="470"></canvas><div><small>${met ? b.sub : placeName(b)}</small><h3>${met ? b.name : '？？？'}</h3>${met ? `<p class="fsay">${b.say}。</p><p><b>見きわめ</b>　${b.tip}。</p>${heardList(q, sel)}<p class="frec">${placeName(b)}　出会い ${q.met}　しずめた ${q.won}${q.best ? `　最も早く ${q.best}秒` : ''}${q.kin ? `　<b class="kin">無傷で ${q.kin}</b>` : ''}</p>` : '<p>まだ出会っていない。</p>'}</div></div></div>`;
}
const paint = (c, id, f, s, dark) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const k = c.width / 300 * s; g.setTransform(k, 0, 0, k, c.width / 2, c.height * (s > 1.05 ? 0.55 : 0.52)); g.save(); BOSS_ART[id](g, f, {}); g.restore(); if (dark) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#2a1826'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; } };
export function foePic(id) { const c = document.createElement('canvas'); c.width = 170; c.height = 150; paint(c, id, 30, 1.02, false); return c.toDataURL(); }
export function bindFoes(box, sv, again, tick) { for (const b of box.querySelectorAll('[data-foe]')) { paint(b.querySelector('canvas'), b.dataset.foe, 30, 1.02, !foeOf(sv, b.dataset.foe).met); b.addEventListener('click', () => { sel = b.dataset.foe; tick && tick(); again(); }); } drawFoe(sv, 0); }
export function nextFoe(d) { sel = BOSS_KEYS[(BOSS_KEYS.indexOf(sel) + d + BOSS_KEYS.length) % BOSS_KEYS.length]; }
export function drawFoe(sv, f) { const c = document.getElementById('foe-big'); if (c) paint(c, sel, f, 1.06, !foeOf(sv, sel).met); }

// ---------- 腕だめし ----------
const how = t => t.replace(/\{([A-Z])\}/g, (_, k) => `<kbd>${keyName(k)}</kbd>`);
export const markTags = (sv, key) => MARKS[key].map((m, i) => `<span class="mk ${m.k} ${hasMark(sv, key, i) ? 'got' : ''}" title="${m.t}"><i>${KIND[m.k]}</i>${m.t}</span>`).join('');
export function markPage(sv) {
  const rows = [...PLACE_KEYS.flatMap(p => PLACES[p].stages.map((S, st) => [markKey(p, st), PLACES[p].short, S.name])), ['final0', '奥の院', '月下の妖狐']];
  return `<p class="mlead">段を越えるとき、三つの印と、奥義の印を狙える。十日めぐりの進み具合には関わらない。</p><div class="mgrid">${rows.map(([k, a, b]) => `<div class="mrow"><b>${a}<small>${b}</small></b><div>${markTags(sv, k)}${MARKS[k].slice(2).map(m => (m.how ? `<p>${how(m.how)}</p>` : '')).join('')}</div><em class="${(sv.oni || {})[k] ? 'got' : ''}" title="鬼の段">鬼</em></div>`).join('')}<div class="msum"><p>印　<b>${markCount(sv)}</b> / ${MARK_TOTAL}</p><p>奥義　<b>${ougiCount(sv)}</b> / ${MARK_KEYS.length}</p><p>鬼の段　<b>${oniCount(sv)}</b> / ${MARK_KEYS.length}</p><p>しずめた主　<b>${foeCount(sv)}</b> / ${BOSS_KEYS.length}</p><small>鬼の段は、十一日目に、越えた段の札から挑める。集めた数で、下の衣がひらく。</small></div></div>`;
}
// 衣ごとのこよみ。描くあいだだけ色を替え、終わったら今の衣へもどす
export function paintWears(box, sv) { for (const b of box.querySelectorAll('[data-wear]')) { const W = WEARS[b.dataset.wear], c = b.querySelector('canvas'), g = c.getContext('2d'); setWear(W.c); const H = newHero(); g.setTransform(3, 0, 0, 3, 96, 184); for (let i = 0; i < 24; i++) { g.clearRect(-60, -80, 120, 120); drawHero(g, H, { x: 0, y: 0, scale: 1.85, f: i, cx: 0.2, sy: 1, staff: false, happy: true }); } if (!W.need(sv)) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#4a3440'; g.fillRect(0, 0, 190, 200); g.globalCompositeOperation = 'source-over'; } } setWear((WEARS[sv.wear] || WEARS.aka).c); }
// 長く遊ぶ三つの記録
export function recordPage(sv) { const E = sv.endless || {}, R = sv.rush || {}, run = q => (q ? (q.t ? mmss(q.t) : `${q.n} / ${RUSH.length}`) : 'まだ'), row = (n, a, b, w) => `<div class="mrow"><b>${n}<small>${w}</small></b><div><p>${a}</p>${b ? `<p>${b}</p>` : ''}</div></div>`; return `<h3>腕くらべ</h3><div class="mgrid">${row('主めぐり', `記録　<b>${run(R.std)}</b>`, R.oni ? `鬼　<b>${run(R.oni)}</b>` : '', '奥の院を越えると')}${row('終わらない夜', E.niwa ? `<b>${E.niwa}</b>の波` : 'まだ', E.niwa ? nightRank(E.niwa) : '', '五つの灯がそろうと')}${row('大繁盛の日', E.shokudo ? `<b>${E.shokudo}</b>皿` : 'まだ', E.shokudo ? foodRank(E.shokudo) : '', '五つの灯がそろうと')}</div>`; }
export function wearPage(sv) { const w = sv.wear || 'aka'; return `<h3>衣</h3><div class="wears">${WEAR_KEYS.map(k => { const W = WEARS[k], ok = W.need(sv); return `<button class="wear ${w === k ? 'on' : ''}" data-wear="${k}" ${ok ? '' : 'disabled'}><canvas width="190" height="200"></canvas><b>${ok ? W.name : '？？？'}</b><small>${ok ? (w === k ? '着ている' : '着がえる') : W.how}</small></button>`; }).join('')}</div>`; }

// ---------- 名所帖 ----------
export function sightPage(sv) {
  return `<p class="mlead">道中で見つけた景色を書きとめる。二十四景がそろうと、旅路の衣がひらく。　<b>${sightCount(sv)}</b> / ${SIGHT_N}</p>${[SIGHTS, URA].map((L, i) => `${i ? `<h3 class="ura">裏十六景<small>二周目から、偶数の周だけ通れる道の景色。八つで翡翠の衣がひらく。　<b>${uraCount(sv)}</b> / ${URA.length}</small></h3>` : ''}<div class="sgrid">${L.map(q => { const ok = hasSight(sv, q); return `<figure class="${ok ? '' : 'un'}"><canvas data-sight="${q.id}" width="256" height="144"></canvas><figcaption><b>${ok ? q.name : '？？？'}</b><small>${ok ? q.say : `${PLACES[q.place].short}　${q.st === 9 ? '' : PLACES[q.place].stages[q.st].name + '。'}${q.how}`}</small></figcaption></figure>`; }).join('')}</div>`).join('')}`;
}
export function paintSights(box, sv) { for (const c of box.querySelectorAll('[data-sight]')) { const q = sightOf(c.dataset.sight), g = c.getContext('2d'); if (!hasSight(sv, q)) { g.fillStyle = '#cdb68c'; g.fillRect(0, 0, 256, 144); g.fillStyle = 'rgba(110,70,40,0.35)'; g.font = 'bold 64px "Shippori Mincho","Yu Mincho",serif'; g.textAlign = 'center'; g.fillText('景', 128, 95); continue; } g.drawImage(sightPic(q), 0, 0); } }
