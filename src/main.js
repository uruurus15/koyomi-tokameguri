// main.js — 画面の切りかえ・一日の流れ・保存
import { SS } from './core/art.js';
import { B, read, readAim, onKey, bindPointer, bindTouch, clearInput, mouse, keyName, setTouchNames, usingPad, KEYNAME } from './core/input.js';
import * as audio from './core/audio.js';
import { load, store, wipe, loadOpt, storeOpt } from './core/save.js';
import { startLoop } from './core/loop.js';
import { startIntro, startCut, stepIntro, skipIntro, introOn, resetIntro, camOn, camOff, introK, drawIntro, startSeal, stepSeal, drawSeal } from './intro.js';
import { known, FOODS, DISHES, RANK, PLACE_FOOD, SECRET_HINT, FEAST, SHOP_UP, MAX_KINDS, kindsOf, servings, suggest, stockAdd, secretId, menuMax, shopEff, bentoOf, completion } from './foods.js';
import { NAJIMI, visitorOf, welcome, allHearts } from './najimi.js';
import { hearts, visitHtml, byeHtml, folkPage, paintFaces, setRead, drawTale } from './najimiview.js';
import { drawEvening, resetEvening, dishCell, bentoText, listDishes, dishPage, vowPage, lackText } from './evening.js';
import { DAYS, PLACES, PLACE_KEYS, ARTS, ART_KEYS, FRUITS, FRUIT_AT, newSave, nextStage, stageCount, missing, isFinal, fruitId, fruitCount, fruitTotal, gainFruit, endDay, inTime, litCount, allLit, daysNeeded } from './days.js';
import { effOf, FRUIT_GAIN } from './effects.js';
import { MARKS, KIND, WEARS, WEAR_KEYS, markKey, gainMarks, hasMark } from './marks.js';
import { foePage, bindFoes, drawFoe, nextFoe, paintWears, markPage, wearPage, markTags, pickAlt } from './album.js';
import { setWear } from './hero.js';
import { NIGHTS, nightOf, likes, luckyOf } from './calendar.js';
import { drawHud, drawKeys, drawBasket, resetHud, KAN } from './hud.js';
import { createVillage, SPOT } from './village.js';
import { drawTitle, drawDayCard, drawGain, drawRewind, drawEnding, iconURL, resetHeroes } from './scenes.js';
import { PROLOGUE, LOOP2, FINALE, ENDING, ENDING_FULL, FEAST_SAY, SAY } from './story.js';
import { VERSION } from './version.js';

const VW = 480, VH = 270, $ = id => document.getElementById(id), wrap = $('wrap'), canvas = $('game'); canvas.width = VW * SS; canvas.height = VH * SS;
const g = canvas.getContext('2d'); g.imageSmoothingQuality = 'high'; bindPointer(canvas, VW, VH); bindTouch($('touch'));
const LOADERS = { kairou: () => import('./games/kairou/mode.js'), koudou: () => import('./games/koudou/mode.js'), shokudo: () => import('./games/shokudo/mode.js'), horiba: () => import('./games/horiba/mode.js'), niwa: () => import('./games/niwa/mode.js') };
const pops = []; let sv = load(), opt = loadOpt(), mode = 'title', f = 0, V = null, M = null, cur = null, bot = null, vx = 700;
let card = null, gain = null, fade = 0, fadeCb = null, fadeDir = 0, keyA = 0, prevBits = 0, overT = 0, back = null, shownAt = 0, playF = 0;

// ---------- 大きさ・指 ----------
function fit() { // 縦に持ったときは絵を上に寄せ、下に紙と操作盤を大きく出す
  const k = Math.min(innerWidth / VW, innerHeight / VH), port = innerWidth < innerHeight * 0.8, R = document.documentElement.style, h = Math.floor(VH * k), top = port ? Math.round(Math.max(0, innerHeight - h) * 0.05) : 0; document.body.classList.toggle('port', port); R.setProperty('--top', top + 'px'); R.setProperty('--below', top + h + 'px'); R.setProperty('--pe', Math.max(10, innerWidth / 31) + 'px'); R.setProperty('--te', (port ? innerWidth / 28 : Math.max(10.5, k * 7)) + 'px'); wrap.style.width = Math.floor(VW * k) + 'px'; wrap.style.height = Math.floor(VH * k) + 'px'; wrap.style.setProperty('--k', k); }
addEventListener('resize', fit); fit(); const touchy = matchMedia('(pointer: coarse)').matches; wrap.classList.toggle('touch', opt.touch ?? touchy);

// ---------- 画面 ----------
const SCR = ['title', 'place', 'gain', 'result', 'pause', 'book', 'eve'];
function screen(n) { for (const s of SCR) $('scr-' + s).classList.toggle('on', s === n); shownAt = performance.now(); if (n) { const b = $('scr-' + n).querySelector('.menu button[data-first]') || $('scr-' + n).querySelector('.menu button:not([disabled])'); if (b) b.focus({ preventScroll: true }); } else if (document.activeElement) document.activeElement.blur(); }
function setMode(m) { mode = m; f = 0; wrap.classList.toggle('play', m === 'play' || m === 'village'); wrap.classList.toggle('village', m === 'village'); if (m !== 'play') hintSet(''); }
function wipeTo(cb) { if (fadeDir) return; fadeDir = 1; fade = 0; fadeCb = cb; } // 狐火の輪が閉じて、開く
// 指のボタン: その場所で使うものだけを、その場所の字で出す
const TCHAR = { A: { shokudo: '持' }, B: { kairou: '薙', niwa: '置', horiba: '掘', shokudo: '切' }, J: { kairou: '駆', niwa: '舞', horiba: '浮' }, F: { horiba: '玉', shokudo: '投' } }, TBASE = { A: '斬', B: '技', J: '跳', S: '駆', F: '火', E: '飯', Q: '替' }, tbtn = [...document.querySelectorAll('#touch [data-b]')]; let tkey = '';
function touchKeys() { const ks = M.keys(), id = cur.place + ks.map(q => q.k + (q.off ? 0 : 1)).join(''); if (id === tkey) return; tkey = id; const nm = k => (TCHAR[k] || {})[cur.place] || TBASE[k]; setTouchNames(Object.fromEntries(Object.keys(TBASE).map(k => [k, nm(k)]))); for (const b of tbtn) { const k = b.dataset.b, q = ks.find(o => o.k === k); b.style.display = q ? '' : 'none'; if (!q) continue; b.classList.toggle('off', !!q.off); b.textContent = cur.place === 'shokudo' && k === 'F' ? q.t[0] : nm(k); } }
function menu(box, items, h) { const d = document.createElement('div'); d.className = 'menu' + (h ? ' h' : ''); for (const it of items) { if (!it) continue; const b = document.createElement('button'); b.textContent = it.t; if (it.off) b.disabled = true; if (it.back) b.dataset.back = 1; if (it.first) b.dataset.first = 1; b.addEventListener('pointermove', () => { if (document.activeElement !== b) b.focus(); }); b.addEventListener('click', () => { if (performance.now() - shownAt < 260 || fadeDir) return; audio.unlock(); audio.ui(it.back ? 'back' : 'click'); it.fn(b); }); d.appendChild(b); } box.appendChild(d); return d; }
const ico = (k, id, c = '') => `<img class="ico ${c}" src="${iconURL(k, id)}" alt="">`, K = k => `<kbd>${keyName(k)}</kbd>`;

// ---------- 表紙 ----------
function title() {
  setMode('title'); resetHeroes(); const box = $('title-menu'); box.innerHTML = ''; sv = load(); const has = sv && !sv.fresh;
  const d = menu(box, [has && { t: 'つづきから', fn: () => wipeTo(resume) }, { t: has ? 'はじめから' : '暦をめくる', fn: b => { if (has && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = '記録を消して始める'; return; } wipe(); sv = newSave(); sv.salt = Math.floor(Math.random() * 1e6); vx = 700; wipeTo(() => { talkScene('title', PROLOGUE, () => wipeTo(() => dayCard(0, 1))); }); } }, { t: 'あそびかた', fn: () => book('title') }, { t: soundT(), fn: b => { audio.setOn(!audio.isOn()); b.textContent = soundT(); } }]); d.style.cssText = ''; while (d.firstChild) box.appendChild(d.firstChild); d.remove();
  $('title-info').innerHTML = has ? (sv.full ? '★★ 満願成就の里<br>' : sv.won ? '★ 朝をとり戻した里<br>' : '') + (sv.eve ? `${KAN(sv.eve.day)}日目の夕方` : isFinal(sv) ? '十一日目の夜' : `${sv.loop > 1 ? sv.loop + '周目　' : ''}${KAN(sv.day)}日目`) + `　灯 ${litCount(sv)}/5<br>満願帳 ${completion(sv).got}/${completion(sv).total}` : ''; $('ver').textContent = 'v' + VERSION; screen('title');
}
const soundT = () => '音：' + (audio.isOn() ? 'あり' : 'なし');
function resume() { setWear((WEARS[sv.wear] || WEARS.aka).c); if (sv.eve) evening(); else village(); }

// ---------- 語り ----------
let talk = null;
function say(lines, done, who) { talk = { lines, i: -1, done, who }; next(); }
function next() { if (!talk) return; if (++talk.i >= talk.lines.length) { const d = talk.done; talk = null; $('talk').classList.remove('on'); if (d) d(); return; } const [n, t] = talk.lines[talk.i]; $('talk-name').textContent = n; $('talk-text').textContent = t; $('talk').classList.add('on'); if (talk.i) audio.ui('page', 0.6); talk.at = performance.now(); }
$('talk').addEventListener('click', () => talkOk()); function talkOk() { if (talk && performance.now() - talk.at > 220) next(); }
let tscene = null; function talkScene(sc, lines, done) { setMode('talk'); tscene = sc; screen(null); say(lines, done); }

// ---------- 日めくり ----------
function dayCard(from, to, isBack) { setMode('card'); screen(null); card = { from, to, back: isBack, t: from ? 0 : 1, wait: 0 }; if (from) audio.ui('tear'); }
function village() { setWear((WEARS[sv.wear] || WEARS.aka).c); tkey = ''; setTouchNames(wrap.classList.contains('touch') ? { A: '押す' } : null); V = createVillage(sv, { x: vx, ui: audio.ui, enter: p => openPlace(p) }); setMode('village'); screen(null); store(sv); if (sv.fresh) { delete sv.fresh; } }

// ---------- 行き先の札 ----------
function openPlace(p, pst) {
  if (mode !== 'village' && mode !== 'place') return; clearInput(); const box = $('place-body'); audio.ui('page'); V.hello(); V.focus = p; setMode('place');
  if (p === 'okunoin') {
    if (!isFinal(sv)) { box.innerHTML = `<h2>奥の院</h2><p>赤い月が満ちる夜、五つの「しるべ灯」がそろえば門が開く。</p><h3>灯</h3><div class="row">${PLACE_KEYS.map(q => `<span class="tag ${sv.lit[q] ? 'ok' : 'no'}">　${PLACES[q].short} ${sv.lit[q] ? '○' : '―'}</span>`).join('')}</div>${warnText()}`; menu(box, [{ t: '里へもどる', back: 1, fn: closePlace }], 1); }
    else { box.innerHTML = `<h2>奥の院<small>最後の夜</small></h2><p>狐火回廊のいちばん奥、月下の妖狐が待っている。妖狐は力を増すたびに、五つのしるべ灯を吹き消す。灯をともし直せば、その影ははがれる。</p><div class="row">${ART_KEYS.filter(a => sv.arts[a]).map(a => ico('art', a)).join('')}</div><p>負けても、何度でも挑める。この夜は日が進まない。里のどの段も、夜の店も、好きなだけたずねられる。</p>${vowBox()}`; menu(box, [completion(sv).full && !sv.feast ? { t: '満願の膳をこしらえる', off: FEAST.some(id => servings(sv.stock, id) < 1), fn: () => talkScene('final', FEAST_SAY, () => enter('shokudo', { feast: true })) } : null, sv.won ? { t: '鬼の妖狐に挑む' + ((sv.oni || {}).final0 ? '（済）' : ''), fn: () => enter(null, { tier: 'oni' }) } : null, { t: '門をくぐる', fn: () => enter(null) }, { t: 'まだ', back: 1, fn: closePlace }], 1); }
  } else {
    const P = PLACES[p], top = nextStage(sv, p), st = pst ?? top, S = P.stages[st], mi = missing(sv, p, st), n = P.stages.length, done = sv.lit[p] || st < top, F = PLACE_FOOD[p], fin = isFinal(sv), say = SAY[p][sv.lit[p] ? SAY[p].length - 1 : st];
    box.innerHTML = `<h2>${P.name}<small>${done ? '踏破ずみ' : n > 1 ? `${KAN(st + 1)}の段（全${KAN(n)}段）` : '一日で踏破'}</small></h2><div class="npc"><canvas id="npc" width="300" height="312" data-p="${p}"></canvas><div><b>${FOLK[p].name}</b>${sv.naji && sv.naji[p] ? hearts(sv, p) : ''}<p>${say}</p></div></div><h3>${S.name}</h3><p>${S.goal}。${st === n - 1 && !done ? `越えると<b>しるべ灯</b>がともる。` : ''}</p>`
      + (S.need.length ? `<div class="row">${S.need.map(a => `<span class="tag ${sv.arts[a] ? 'ok' : 'no'}">${ico('art', a, 's' + (sv.arts[a] ? '' : ' off'))}${ARTS[a].name}${sv.arts[a] ? '' : `が要る（${PLACES[ARTS[a].from].short}）`}</span>`).join('')}</div>` : '')
      + (S.give && !sv.arts[S.give] ? `<h3>越えると覚える術</h3><div class="row">${ico('art', S.give)}<b>${ARTS[S.give].name}</b><span>${ARTS[S.give].eff.map(e => e[0]).join('・')}で役立つ</span></div>` : '') + (done ? `<h3>腕だめし</h3><div class="mks">${markTags(sv, markKey(p, st))}</div>` : '') + `<h3>隠れている実</h3><div class="row">${FRUIT_AT[p][st].map((k, i) => { const h = sv.fruits[fruitId(p, st, i)]; return `<span class="tag ${h ? 'ok' : ''}">${ico('fruit', k, 's' + (h ? '' : ''))}${FRUITS[k].name}${h ? ' ○' : ''}</span>`; }).join('')}</div>` + (F ? `<h3>採れる食材${luckyOf(sv) === p ? '　<b class="new2">今日の吉方　おまけつき</b>' : ''}</h3><div class="row">${F.common.map(k => `<span class="tag">${ico('food', k, 's')}${FOODS[k].name}<small>蔵に ${sv.stock[k] || 0}</small></span>`).join('')}<span class="tag ${sv.secrets[secretId(p, st)] ? 'ok' : ''}">${ico('food', F.rare, 's' + (sv.seen[F.rare] ? '' : ' off'))}${sv.seen[F.rare] ? FOODS[F.rare].name : '？'}${sv.secrets[secretId(p, st)] ? ' ○' : ''}</span></div>${sv.secrets[secretId(p, st)] ? '' : `<p class="hintp">うわさ：${SECRET_HINT[p].replace(/\{(.+?)\}/g, '<b>$1</b>')}。</p>`}` : '') + (done && !fin ? '<p class="warn">もう灯はともっている。行くなら、残りの実を探しに。</p>' : '');
    menu(box, [top > 0 ? { t: '別の段', fn: () => openPlace(p, (st + 1) % (top + 1)) } : null, p === 'shokudo' && fin ? { t: '夜の店をひらく', fn: () => menuScreen('roam') } : null, fin ? { t: '鬼の段' + ((sv.oni || {})[markKey(p, st)] ? '（済）' : 'で挑む'), fn: () => (p === 'shokudo' ? menuScreen('day', 'oni') : enter(p, { st, tier: 'oni' })) } : null, { t: mi.length ? 'まだ挑めない' : fin ? (p === 'shokudo' ? '三膳に挑む' : '挑む') : 'ここで一日を過ごす', off: mi.length, first: 1, fn: () => (p === 'shokudo' ? menuScreen('day') : enter(p, { st })) }, { t: 'やめておく', back: 1, fn: closePlace }], 1);
  }
  screen('place');
}
const warnText = () => !isFinal(sv) && !inTime(sv) ? `<p class="warn">この周では、もう十日に間に合わない。けれど術と実と越えた段は、つぎの周にも残る。</p>` : !isFinal(sv) ? `<p>残り ${DAYS + 1 - sv.day} 日。あと ${daysNeeded(sv)} つの段を越えれば、五つの灯がそろう。</p>` : '';
function closePlace() { V.focus = null; setMode('village'); screen(null); clearInput(); }

// ---------- 一日のはじまり ----------
const vowBox = () => { const c = completion(sv); return sv.full ? '<p><b>満願成就。</b>すべてをやり終えた里に、また赤い月が昇っている。</p>' : sv.feast ? '<p><b>満願の膳</b>を携えている。勝てば、完全踏破。</p>' : c.full ? `<p>満願帳がすべてうまった。<b>満願の膳</b>をこしらえてから挑もう。${FEAST.flatMap(id => DISHES[id].foods).filter((k, i, L) => !(sv.stock[k] > 0) && FOODS[k].from !== 'sato' && L.indexOf(k) === i).map(k => `<br><span class="warn">${FOODS[k].name}が足りない（${PLACES[FOODS[k].from].short}）</span>`).join('')}</p>` : `<p class="hintp">完全踏破まで：${lackText(sv)}</p>`; };
const clearedWears = () => WEAR_KEYS.filter(k => WEARS[k].need(sv));
function enter(p, o = {}) {
  if (V) vx = V.x; audio.ui('bell'); wipeTo(async () => {
    screen(null); setMode('loading'); fade = 1; fadeDir = 0; const final = !p, place = p || 'kairou', st = final ? 0 : o.st ?? nextStage(sv, p), shop = o.night || o.feast; audio.use(place); wrap.dataset.place = place; resetHud(); resetIntro();
    let mod; try { mod = await LOADERS[place](); } catch (e) { console.error(e); village(); toast('まだ支度ができていない'); fadeDir = -1; return; }
    cur = { place, stage: st, final, night: !!o.night, feast: !!o.feast, najimi: o.najimi || null, lucky: !final && !shop && luckyOf(sv) === p, extra: {}, day: o.night && sv.eve ? sv.eve.day : sv.day, got: [], food: {}, tier: o.tier || (sv.tier === 'nodoka' ? 'nodoka' : ''), tally: { hurts: 0, f: 0 }, marks: null, name: final ? '奥の院' : o.night ? '夜の店' : o.feast ? '満願の膳' : PLACES[p].name, t0: 0 }; pops.length = 0;
    const cfg = { stage: st, final, aid: sv.aid || 0, eff: effOf(sv), seed: (Date.now() ^ (Math.random() * 1e9)) >>> 0, have: final || shop ? [] : FRUIT_AT[p][st].map((k, i) => !!sv.fruits[fruitId(p, st, i)]), fruits: final || shop ? [] : FRUIT_AT[p][st], night: o.night, feast: o.feast, menu: o.menu, najimi: o.najimi ? { who: FOLK[o.najimi].id, name: FOLK[o.najimi].name, ...NAJIMI[o.najimi] } : null, event: o.night && o.event ? NIGHTS[o.event] : null, like: o.night && o.event ? likes(o.event, sv) : null, stock: sv.stock, shop: e => shopEff(sv, e), goal: final ? '月下の妖狐をしずめる' : PLACES[p].stages[st].goal, alt: place === 'kairou' && !final ? pickAlt(sv, st) : false, tier: cur.tier };
    M = mod.create(g, cfg, hostOf(place)); window.__ky.M = M; clearInput(); prevBits = -1; overT = 0; playF = 0; keyA = 1; setMode('play'); loop.reset(); fadeDir = -1;
  });
}
const hostOf = place => ({
  snd: (n, v, r) => { if (n === 'hurt' && cur) cur.tally.hurts++; audio.play(n, v, undefined, r); }, toast, slow: s => loop.slow(s), banner, choose,
  bossIn(o) { const q = (sv.foes ||= {})[o.id] ||= { met: 0, won: 0 }; if (!cur.met?.[o.id]) { (cur.met ||= {})[o.id] = playF; q.met++; store(sv); } if (!bot) startIntro(o, q.won > 0 || q.met > 2); },
  rage(o) { if (!bot && !introOn()) startCut(o); },
  bossDown(id) { const q = (sv.foes ||= {})[id] ||= { met: 1, won: 0 }, t = Math.round((playF - (cur.met?.[id] || playF)) / 60); if (cur.down?.[id]) return; (cur.down ||= {})[id] = t; q.won++; if (t > 0 && (!q.best || t < q.best)) q.best = t; store(sv); startSeal(id); },
  food(e) { if (cur.lucky && !e.rare) { const m = (cur.extra[e.k] || 0) + e.n; cur.extra[e.k] = m % 2; e = { ...e, n: e.n + (m >> 1) }; } const F = FOODS[e.k], first = !sv.seen[e.k] && !cur.food[e.k]; cur.food[e.k] = (cur.food[e.k] || 0) + e.n; pops.push({ k: e.k, n: e.n, t: 0 }); if (pops.length > 4) pops.shift(); if (e.rare || first) { audio.ui('fruit', 0.8); popGain(iconURL('food', e.k), F.name, e.rare ? '幻の食材。夜の品書きに、幻の味が加わる' : '新しい食材。夜の店の品書きになる'); } },
  fruit(i) { const id = fruitId(cur.place, cur.stage, i), k = FRUIT_AT[cur.place][cur.stage][i]; if (!gainFruit(sv, id)) return; store(sv); cur.got.push(k); audio.ui('fruit'); M && M.refresh && M.refresh(effOf(sv)); popGain(iconURL('fruit', k), FRUITS[k].name, `ここでは ${FRUIT_GAIN[k][place]}。どの場所でも効く`); },
});
let toastT = 0; function toast(t) { $('toast').innerHTML = t; $('toast').classList.add('on'); toastT = 130; }
function banner(a, b) { const e = $('banner'); e.innerHTML = `<small>${a}</small><b>${b}</b>`; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
function popGain(img, a, b) { const e = $('gain'); e.innerHTML = `<img src="${img}" alt=""><div><b>${a}</b><span>${b}</span></div>`; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
let hintNow = ''; function hintSet(h) { if (h === hintNow) return; hintNow = h; const e = $('hint'); if (h) e.innerHTML = h.replace(/\{([ABJSFEQ])\}/g, (_, k) => `<b>${keyName(k)}</b>`).replace(/\{(.+?)\}/g, '<em>$1</em>'); e.classList.toggle('on', !!h); }

// ---------- 札を選ぶ ----------
let ch = null;
function choose(o) { ch = Object.assign({ sel: 0, at: performance.now() }, o); $('ch-title').innerHTML = `${o.img ? `<img src="${o.img}" alt="">` : ''}<span>${o.title}</span><small>${o.sub || ''}</small>`; const box = $('ch-cards'); box.innerHTML = ''; o.cards.forEach((c, i) => { const b = document.createElement('button'); b.className = 'card' + (c.duo ? ' duo' : ''); b.style.setProperty('--c', c.color || '#ffb050'); b.style.setProperty('--r', c.rare || '#a88'); b.innerHTML = `${c.img ? `<img src="${c.img}" alt="">` : ''}<div class="hd">${c.head}</div>${c.tag ? `<div class="tg">${c.tag}</div>` : ''}<div class="tx">${c.text}</div><div class="ft">${c.foot || ''}</div>`; b.addEventListener('click', () => pick(i)); b.addEventListener('mouseenter', () => { if (ch) { ch.sel = i; mark(); } }); box.appendChild(b); }); mark(); $('choose').classList.add('on'); audio.ui('page'); }
function mark() { [...$('ch-cards').children].forEach((c, i) => c.classList.toggle('sel', i === ch.sel)); }
function pick(i, force) { if (!ch || (!force && performance.now() - ch.at < 420)) return; const c = ch; ch = null; $('choose').classList.remove('on'); audio.ui('ok'); clearInput(); prevBits = -1; c.pick(i); }

// ---------- ひと休み ----------
const tierT = () => '難しさ：' + (sv.tier === 'nodoka' ? 'のどか' : 'いつもの');
function pause() {
  if (mode !== 'play' && mode !== 'village') return; back = mode; const box = $('pause-body'); clearInput(); audio.ui('page'); const inPlay = mode === 'play'; if (inPlay && (M.over || ch)) return;
  box.innerHTML = `<h2>ひと休み${inPlay ? `<small>${cur.name}</small>` : ''}</h2>${inPlay ? `<p>${cur.final ? '月下の妖狐をしずめる' : cur.feast ? '幻の食材で、五つの膳をそろえる' : cur.night ? '今夜の品書きを、できるだけ多くの客に出す' : PLACES[cur.place].stages[cur.stage].goal}</p>` : warnText()}`;
  menu(box, [{ t: 'つづける', back: 1, fn: unpause }, { t: '帳面を見る', fn: () => book('pause') }, { t: soundT(), fn: b => { audio.setOn(!audio.isOn()); b.textContent = soundT(); } }, inPlay ? null : { t: tierT(), fn: b => { sv.tier = sv.tier === 'nodoka' ? '' : 'nodoka'; store(sv); b.textContent = tierT(); toast(sv.tier ? '受ける傷がへり、主の体力も下がる。腕だめしの印はつかない' : 'いつもの難しさにもどした'); } }, { t: wrap.classList.contains('touch') ? '画面のボタン：あり' : '画面のボタン：なし', fn: b => { opt.touch = !wrap.classList.contains('touch'); storeOpt(opt); wrap.classList.toggle('touch', opt.touch); b.textContent = '画面のボタン：' + (opt.touch ? 'あり' : 'なし'); } },
    inPlay ? { t: cur.final || cur.feast || (isFinal(sv) && !cur.night) ? '里へ引き返す' : cur.night ? 'のれんをしまう' : '引き返す（一日が終わる）', fn: b => { if (!cur.final && !cur.feast && !isFinal(sv) && !cur.night && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = '本当に引き返す（実と食材は残る）'; return; } M.fail(); unpause(); } } : { t: '表紙へもどる', fn: () => { vx = V.x; store(sv); wipeTo(title); } }]); setMode('pause'); screen('pause');
}
function unpause() { setMode(back); screen(null); clearInput(); loop.reset(); prevBits = -1; }
$('b-pause').addEventListener('click', () => { audio.unlock(); pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play' && !bot) pause(); });

// ---------- 帳面 ----------
const TABS = ['十日めぐり', '術と実', 'お品書き', '満願帳', 'もののけ帖', '里の人', '腕だめし', '操作'];
let bookFrom = 'title', tab = 0;
function book(from) { bookFrom = from; renderBook(); setMode('book'); screen('book'); }
function renderBook() {
  const box = $('book-body'), T = TABS, s = sv || newSave(), n = fruitCount(s), p = usingPad(); let h = '';
  if (tab === 0) h = `<div class="cols"><section><h3>一日に一か所</h3><p>里の五つの場所から行き先を一つ選ぶ。その日の段を越えても、しくじっても、日は暮れる。</p><h3>段と灯</h3><p>場所には段がある（食堂1・回廊2・庭2・掘り場2・坑道3。あわせて十）。最後の段を越えると「しるべ灯」がともる。五つそろえば十一日目、奥の院への門が開く。</p><h3>夕方は、店をひらく</h3><p>拾った食材は、しくじった日でも蔵に入る。夕方に品書きを選び、夜の店で料理を出す。出した料理から一つを<b>弁当</b>に詰めると、明日だけ実の力が増える。休んでもかまわない。</p></section><section><h3>術でつながる</h3><p>段を越えると術を覚える。奥の段には、ほかの場所の術がなければ入れない。どの順に回るかが腕の見せどころ。</p><h3>間に合わなくても</h3><p>十日で五つそろわなければ、暦は一日目に巻き戻る。灯は消えるが、術と実、越えた段は残り、「暦の写し」が段をもう一つ越えさせてくれる。次の周は必ず楽になる。食材と料理の記録も残る。</p><h3>完全踏破</h3><p>実三十、料理二十七、幻の食材九か所。ぜんぶそろえると<b>満願の膳</b>をこしらえられる。それを携えて妖狐に勝てば完全踏破。いまの数は「満願帳」で。</p></section></div><h3>これまで</h3><div class="row">${PLACE_KEYS.map(q => `<span class="tag ${s.lit[q] ? 'ok' : ''}">　${PLACES[q].short}　${s.lit[q] ? '灯○' : `${Math.min(s.clear[q], stageCount(q))}/${stageCount(q)}段`}</span>`).join('')}</div>`;
  if (tab === 1) h = `<div class="cols"><section><h3>術</h3>${ART_KEYS.map(a => `<div class="artrow ${s.arts[a] ? '' : 'no'}">${ico('art', a)}<div><b>${ARTS[a].name}</b>　${s.arts[a] ? ARTS[a].how : PLACES[ARTS[a].from].name + 'で覚える'}<br>${ARTS[a].eff.map(e => `${e[0]}：${e[1]}`).join('／')}</div></div>`).join('')}</section><section><h3>実（拾えば、しくじっても残る）</h3>${Object.keys(FRUITS).map(k => `<div class="artrow">${ico('fruit', k)}<div><b>${FRUITS[k].name}</b>　${n[k]} / ${FRUITS[k].max}<br>${PLACE_KEYS.map(q => `${PLACES[q].short}：${FRUIT_GAIN[k][q]}`).join('／')}</div></div>`).join('')}</section></div>`;
  if (tab === 2) h = dishPage(s, ico); if (tab === 3) h = vowPage(s, ico);
  if (tab === 4) h = foePage(s); if (tab === 5) h = folkPage(s, ico); if (tab === 6) h = markPage(s) + wearPage(s);
  if (tab === 7) { const R = [['動く', p ? '左スティック' : '矢印 / W A S D', 'どこでも'], ['斬る・持つ・置く', p ? 'X' : 'J / Z / 左クリック', '食堂では持つ・置く'], ['技', p ? 'Y' : 'K / X / 右クリック', '薙ぎ払い・包丁・番人の世話'], ['跳ぶ・浮く', p ? 'A' : 'Space', '回廊では身かわし'], ['疾駆', p ? 'B / RB' : 'L / Shift / C', '回廊で覚えると、どこでも'], ['狐火・投げる', p ? 'LB' : 'I / V', ''], ['おむすび', p ? 'RT' : 'E / H', '一日に二つ'], ['切りかえ', p ? 'LT' : 'Q / 数字', '庭の番人'], ['ひと休み', p ? 'START' : 'Esc / P', '']]; h = `<table class="keys">${R.map(r => `<tr><th>${r[0]}</th><td><kbd>${r[1]}</kbd></td><td>${r[2]}</td></tr>`).join('')}</table><p>マウスを動かすと、狙いはマウスの方へ。ゲームパッドは右スティックで狙う。</p><h3>連ねて倒す</h3><table class="keys">${CHAINS.map(r => `<tr><th>${PLACES[r[0]].short}</th><td><b>${r[1]}</b></td><td>${r[2]}</td></tr>`).join('')}</table>`; }
  box.innerHTML = `<div class="tabs">${T.map((t, i) => `<button class="${i === tab ? 'on' : ''}">${t}</button>`).join('')}</div>${h}`; [...box.querySelectorAll('.tabs button')].forEach((b, i) => b.addEventListener('click', () => { tab = i; audio.ui('page'); renderBook(); })); if (tab === 4) bindFoes(box, s, renderBook, () => audio.ui('move')); if (tab === 5) { paintFaces(box); for (const b of box.querySelectorAll('[data-read]')) b.addEventListener('click', () => { const k = b.dataset.read, y = box.scrollTop; setRead(k); audio.ui('page'); renderBook(); box.scrollTop = y; const n = box.querySelector(`[data-read="${k}"]`); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); }); } if (tab === 6) paintWears(box, s); for (const b of box.querySelectorAll('[data-wear]')) b.addEventListener('click', () => { if (!sv) return; sv.wear = b.dataset.wear; store(sv); setWear(WEARS[sv.wear].c); audio.ui('ok'); const y = box.scrollTop; renderBook(); box.scrollTop = y; }); menu(box, [{ t: 'とじる', back: 1, fn: closeBook }], 1); const b = box.querySelector('.menu button'); shownAt = performance.now() - 300; b.focus({ preventScroll: true });
}
function closeBook() { if (bookFrom === 'title') { setMode('title'); screen('title'); } else { setMode('pause'); screen('pause'); } }

// 越えた瞬間に、三つの印を押す。はじめての印は大きく朱で
function stampMarks() {
  if (cur.marks || M.over !== 'win' || cur.night || cur.feast) return; const key = markKey(cur.place, cur.stage, cur.final), had = clearedWears(); cur.marks = { key, now: [] };
  if (cur.tier === 'nodoka') return; cur.marks.now = gainMarks(sv, key, M, cur.tally); if (cur.tier === 'oni' && !(sv.oni ||= {})[key]) { sv.oni[key] = 1; cur.marks.oni = true; } cur.marks.wears = clearedWears().filter(k => !had.includes(k)); store(sv);
  const e = $('marks'), N = cur.marks.now; e.innerHTML = MARKS[key].map((m, i) => `<div class="seal ${N.includes(i) ? 'new' : hasMark(sv, key, i) ? 'got' : ''}" style="--n:${i}"><i>${KIND[m.k]}</i><span>${m.t}</span></div>`).join('') + (cur.marks.oni ? '<div class="seal new oni" style="--n:3"><i>鬼</i><span>鬼の段を越えた</span></div>' : ''); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); if (N.length || cur.marks.oni) audio.ui('art', 0.5);
}
const marksHtml = () => { const q = cur.marks; if (!q) return ''; return cur.tier === 'nodoka' ? '<p class="fnote">「のどか」では、腕だめしの印はつかない。</p>' : `<h3>腕だめし${q.now.length ? `　<b class="new2">印が ${q.now.length} つ</b>` : ''}</h3><div class="mks">${markTags(sv, q.key)}</div>${(q.wears || []).map(k => `<p class="new2">「${WEARS[k].name}」がひらいた。帳面の「腕だめし」で着がえられる。</p>`).join('')}`; };
const easeHint = () => (cur.tier === '' ? '<p class="fnote">むずかしいときは、里で「ひと休み」をひらき、難しさを「のどか」にできる。</p>' : '');
// ---------- 一日の終わり ----------
function finish() {
  $('marks').classList.remove('go');
  const win = M.over === 'win'; setMode('result'); audio.ui(win ? 'art' : 'lose', 0.8); const box = $('result-body');
  if (cur.night) return shopEnd(); if (cur.feast) { if (win) { sv.feast = true; for (const id of FEAST) for (const k of DISHES[id].foods) if (sv.stock[k]) sv.stock[k]--; store(sv); } box.innerHTML = win ? `<h2>満願の膳がそろった<small>五つの膳</small></h2><div class="row big">${FEAST.map(id => ico('dish', id, 'l')).join('')}</div><p>${FEAST.map(id => DISHES[id].name).join('・')}。里じゅうの味が、ひとつの重箱におさまった。これを携えて、奥の院へ。</p>` : '<h2>膳がそろわなかった……</h2><p>食材は蔵に残っている。もう一度こしらえよう。</p>'; menu(box, [win ? null : { t: 'もう一度', fn: () => enter('shokudo', { feast: true }) }, { t: '里へもどる', back: 1, fn: () => wipeTo(village) }], 1); screen('result'); return; }
  if (cur.final) { if (win && sv.won && (!sv.feast || sv.full)) { sv.aid = 0; store(sv); const t = Math.round(cur.tally.f / 60); box.innerHTML = `<h2>${cur.tier === 'oni' ? '鬼の妖狐をしずめた！' : '月下の妖狐をしずめた！'}<small>奥の院</small></h2><p>かかった時間 ${Math.floor(t / 60)}分${String(t % 60).padStart(2, '0')}秒　受けた傷 ${cur.tally.hurts}</p>${marksHtml()}`; const T = cur.tier; menu(box, [{ t: 'もう一度挑む', fn: () => enter(null, { tier: T }) }, { t: '里へもどる', back: 1, first: 1, fn: () => wipeTo(village) }], 1); screen('result'); return; }
    if (win) { const full = sv.feast; sv.won = true; if (full) sv.full = true; sv.aid = 0; store(sv); M = null; screen(null); wipeTo(() => { talkScene('ending', full ? ENDING_FULL : ENDING, () => credits()); }); return; } const q = M.over === 'quit'; if (!q) { sv.aid = Math.min(4, (sv.aid || 0) + 1); store(sv); } const aid = sv.aid || 0, oni = cur.tier === 'oni' ? 'oni' : undefined;
    box.innerHTML = `<h2>${q ? '引き返した' : '力尽きた……'}</h2><p>${q ? '' : 'しるべ灯が、こよみを里まで連れもどした。'}夜はまだ明けない。支度をして、もう一度。</p>${aid ? `<p class="aid">しるべ灯の加護 ${'◆'.repeat(aid)}${'◇'.repeat(4 - aid)}　受ける傷が減り、旅立ちのお守りと銭が増える。</p>` : ''}${M.tips ? `<p>${M.tips()}</p>` : '<p>灯が消えたら、妖狐より先に灯を。五つともれば影がはがれ、大きな隙ができる。</p>'}`; menu(box, [{ t: 'もう一度挑む', fn: () => enter(null, { tier: oni }) }, { t: '里へもどる', back: 1, fn: () => wipeTo(village) }], 1); screen('result'); return; }
  const day = sv.day, P = PLACES[cur.place], S = P.stages[cur.stage], shopDay = cur.place === 'shokudo', shopRes = shopDay ? commitShop(M.result()) : null, inb = stockAdd(sv, cur.food); let newSecret = false; for (const k in cur.food) if (FOODS[k].rare) { const id = secretId(cur.place, cur.stage); if (!sv.secrets[id]) newSecret = true; sv.secrets[id] = 1; }
  const r = endDay(sv, cur.place, win, cur.stage); if (!r.roam) sv.eve = { r: { final: r.final, rewind: r.rewind, gift: r.gift }, day, shop: shopDay ? shopRes.served : null }; store(sv); const m = Math.floor(playF / 3600), s = Math.floor(playF / 60) % 60, all = FRUIT_AT[cur.place][cur.stage];
  box.innerHTML = `<h2>${win ? `${S.name}を越えた！` : '日が暮れた……'}<small>${KAN(day)}日目　${P.name}</small></h2>${M.report ? `<p>${M.report()}　かかった時間 ${m}分${String(s).padStart(2, '0')}秒</p>` : `<p>かかった時間 ${m}分${String(s).padStart(2, '0')}秒</p>`}${win ? marksHtml() : easeHint()}<h3>この段の実</h3><div class="row">${all.map((k, i) => { const h = sv.fruits[fruitId(cur.place, cur.stage, i)]; return `<span class="tag ${h ? 'ok' : 'no'}">${ico('fruit', k, 's' + (h ? '' : ' off'))}${h ? FRUITS[k].name : 'まだ見つけていない'}</span>`; }).join('')}</div>`
    + (shopDay ? shopHtml(shopRes) : `<h3>持ち帰った食材</h3><div class="row">${Object.keys(cur.food).length ? Object.keys(cur.food).map(k => `<span class="tag ${FOODS[k].rare ? 'rare' : ''}">${ico('food', k, 's')}${FOODS[k].name} ×${cur.food[k]}${(inb[k] || 0) < cur.food[k] ? '（蔵がいっぱい）' : ''}</span>`).join('') : '<span>今日は手ぶらで帰った。</span>'}${newSecret ? '<b class="new2">この段の幻の食材を見つけた！</b>' : ''}</div>`)
    + (r.roam ? '' : win ? '' : r.rewind ? '' : r.final ? '' : `<p class="${inTime(sv) ? '' : 'warn'}">${inTime(sv) ? 'まだ間に合う。明日も同じ段から挑める。' : 'この周では、もう十日に間に合わない。けれど術と実と越えた段は、つぎの周にも残る。いまのうちに集めておこう。'}</p>`);
  const oniT = cur.tier === 'oni' ? 'oni' : undefined, pl = cur.place, nx = () => (r.roam ? wipeTo(village) : shopDay ? bentoScreen(shopRes.served) : wipeTo(evening)), go = () => { if (r.art) return gainArt(r.art, pl, nx); if (r.lit) return gainLamp(pl, nx); nx(); }; menu(box, [r.roam ? { t: 'もう一度', fn: () => (shopDay ? menuScreen('day', oniT) : enter(pl, { st: cur.stage, tier: oniT })) } : null, { t: 'つぎへ', first: 1, fn: go }], 1); screen('result');
}
// ---------- 夕方と夜の店 ----------
let sel = [], kind = 'eve', dayTier, event = null, visitor = null;
const CHAINS = [['koudou', 'はじき飛ばし', '横に斬って倒した敵は飛んでいき、うしろの敵を巻きこむ'], ['kairou', 'なぎ倒し', '竹や墓石を三度斬ると、斬った向きへ倒れて妖をつぶす'], ['niwa', '殻ころがし', 'カタツムリを倒すか、丸まったダンゴムシを斬ると、殻が列をはねていく'], ['horiba', '鉱脈くずし', 'つながった同じ鉱石は、一つ掘れば順にはじける'], ['shokudo', '出しつづけ', '間をあけずに出すほど、評判のおまけが増える']];
const em = t => t.replace(/\{(.+?)\}/g, '<b>$1</b>');
function evening() { if (sv.eve && sv.eve.shop) bentoScreen(sv.eve.shop); else menuScreen('eve'); }
// kind: eve 夜の店 / roam 十一日目の夜の店 / day 三膳の一日
function menuScreen(k, tier) {
  kind = k; dayTier = tier; const ev = k === 'day' ? null : nightOf(sv), lk = ev ? likes(ev, sv) : {}; event = ev; visitor = k === 'day' ? null : visitorOf(sv); const fav = visitor ? NAJIMI[visitor].fav : [], max = menuMax(sv, k === 'day'); if (V && mode === 'place') vx = V.x; if (mode !== 'eve') resetEvening(); sel = suggest(sv, max, { ...lk, ...Object.fromEntries(fav.filter(id => known(sv, id) && servings(sv.stock, id) > 0).sort((a, b) => DISHES[b].rank - DISHES[a].rank).slice(0, 1).map(id => [id, 9])) }); setMode('eve'); audio.ui('page');
  const box = $('eve-body'), first = !Object.keys(sv.dishes).length, L = listDishes(sv), day = sv.eve ? sv.eve.day : sv.day;
  box.innerHTML = `<h2>${k === 'day' ? (dayTier ? '鬼の三膳の品書き' : '三膳の品書き') : '今夜の品書き'}<small>${k === 'eve' ? KAN(day) + '日目の夕方' : k === 'day' ? '朝・昼・宵' : '十一日目の夜'}</small></h2><p class="lead">${k === 'day' ? '三つの膳で出す料理を選ぶ。蔵の食材は、使った分だけ減る。' : first ? 'よその場所で採れた食材が、夜の店の料理になる。出した料理から一つを弁当に詰めれば、<b>明日だけの力</b>がつく。' : '店に出す料理を選ぶ。蔵の食材は、使った分だけ減る。'}<b id="eve-n"></b></p>${ev && ev !== 'shizuka' ? `<div class="night"><b>${NIGHTS[ev].name}</b><span>${em(NIGHTS[ev].say)}<small>　評判 ${NIGHTS[ev].k}倍</small></span></div>` : ''}${visitor ? visitHtml(sv, visitor, ico) : ''}`; paintFaces(box);
  const cells = L.map(id => ({ html: dishCell(id, sv, ico, ev === 'matsuri' ? null : lk, fav), off: servings(sv.stock, id) < 1, id, fn: () => { const i = sel.indexOf(id); if (i >= 0) sel.splice(i, 1); else if (sel.length >= max) { toast(`品書きは ${max}品まで`); return; } else if (kindsOf([...sel, id]).length > MAX_KINDS) { toast('台所に並べきれない'); return; } else sel.push(id); markSel(); } }));
  const grid = gridMenu(box, cells, 3); const markSel = () => { [...grid.children].forEach((b, i) => { const on = sel.includes(cells[i].id); b.classList.toggle('on', on); }); $('eve-n').textContent = ` ${sel.length} / ${max}品`; };
  const unk = Object.keys(DISHES).length - L.length; if (unk) { const p = document.createElement('p'); p.className = 'hintp'; p.textContent = `まだ知らない料理 ${unk}品。新しい食材を手にすると、作り方がわかる。`; box.append(p); }
  menu(box, [k === 'eve' ? { t: '今夜は休む', fn: b => { if (!b.dataset.sure && sv.eve && sel.some(id => !sv.dishes[id])) { b.dataset.sure = 1; b.textContent = '本当に休む'; return; } sv.bento = null; eveDone(); } } : { t: 'やめておく', back: 1, fn: () => wipeTo(village) }, { t: k === 'day' ? 'この品書きで始める' : 'のれんを出す', first: 1, fn: () => { if (!sel.length) { toast('品書きを選んでから'); return; } enter('shokudo', k === 'day' ? { menu: sel.slice(), tier: dayTier } : { night: true, menu: sel.slice(), event: ev && ev !== 'shizuka' ? ev : null, najimi: visitor }); } }], 1); markSel(); screen('eve');
}
function gridMenu(box, cells, cols) { const d = document.createElement('div'); d.className = 'menu grid'; d.dataset.cols = cols; d.style.setProperty('--c', cols); for (const c of cells) { const b = document.createElement('button'); b.innerHTML = c.html; if (c.off) b.disabled = true; b.addEventListener('click', () => { if (performance.now() - shownAt < 260 || fadeDir) return; audio.unlock(); audio.ui('move'); c.fn(); }); d.append(b); } box.append(d); return d; }
function commitShop(q) { const o = sv.rep || 0, news = []; for (const k in q.stock) q.stock[k] = Math.min(q.stock[k], FOODS[k].rare ? 6 : 20); sv.stock = q.stock; for (const id in q.dishes) { if (!sv.dishes[id]) news.push(id); sv.dishes[id] = (sv.dishes[id] || 0) + q.dishes[id]; } sv.rep = o + Math.max(0, q.score); return { news, served: q.dishes, n: q.served, score: q.score, soldout: q.soldout, up: SHOP_UP.filter(u => u.need > o && u.need <= sv.rep) }; }
const shopHtml = q => `<h3>出した料理</h3><div class="row">${Object.keys(q.served).length ? Object.keys(q.served).map(id => `<span class="tag ${DISHES[id].rank === 4 ? 'rare' : ''}">${ico('dish', id, 's')}${DISHES[id].name} ×${q.served[id]}${q.news.includes(id) ? '<b class="new2">初</b>' : ''}</span>`).join('') : '<span>ひと皿も出せなかった。</span>'}</div>${q.up.map(u => `<p><b class="new2">店の格が上がった！</b> ${u.name}（${u.text}）</p>`).join('')}`;
function shopEnd() {
  const box = $('result-body'), q = commitShop(M.result()), roam = !sv.eve, full0 = allHearts(sv), w = cur.najimi ? welcome(sv, cur.najimi, M.result().najimi) : null, wear = !full0 && allHearts(sv), tale = cb => (w && w.up ? wipeTo(() => { taleP = w.p; talkScene('najimi', NAJIMI[w.p].tale[w.up - 1], () => wipeTo(cb)); }) : cb()); if (sv.eve) sv.eve.shop = q.served; store(sv);
  box.innerHTML = `<h2>${q.soldout ? '売り切れ御礼！' : M.over === 'win' ? '今夜の店じまい' : '早じまい……'}<small>${KAN(cur.day)}日目の夜</small></h2><p>${q.n}皿　評判 +${Math.max(0, q.score)}（ぜんぶで ${sv.rep}）　お品書き ${completion(sv).dishes.join(' / ')}</p>${w ? byeHtml(sv, w, ico) : ''}${wear ? '<p class="new2">「湯気の衣」がひらいた。帳面の「腕だめし」で着がえられる。</p>' : ''}${shopHtml(q)}`; paintFaces(box);
  menu(box, [{ t: w && w.up ? '話を聞く' : 'つぎへ', first: 1, fn: () => tale(() => (Object.keys(q.served).length ? bentoScreen(q.served) : roam ? (w && w.up ? village() : wipeTo(village)) : eveDone())) }], 1); screen('result');
}
function bentoScreen(served) { // 出した料理から一つ
  const box = $('result-body'), L = Object.keys(served).sort((a, b) => DISHES[b].rank - DISHES[a].rank); if (!L.length) return eveDone(); setMode('eve'); sel = L.slice(0, 5);
  const done = id => { sv.bento = bentoOf(id); audio.ui('ok'); if (sv.eve) eveDone(); else { store(sv); wipeTo(village); } };
  box.innerHTML = '<h2>明日の弁当<small>ひとつ詰める</small></h2><p>食べた料理の力が、明日の一日だけつく。</p>'; gridMenu(box, L.map(id => ({ html: `${ico('dish', id, 'm')}<span class="nm">${DISHES[id].name}</span><small>${ico('fruit', DISHES[id].pow, 'xs')} ${bentoText(id)}</small>`, fn: () => done(id) })), Math.min(3, L.length)); screen('result');
}
function eveDone() { const e = sv.eve; if (!e) { wipeTo(village); return; } sv.eve = null; store(sv); after(e.r, e.day); }

function gainArt(a, place, cb) { const A = ARTS[a]; wipeTo(() => { gain = { art: a, place }; setMode('gain'); audio.ui('art'); const box = $('gain-body'); box.innerHTML = `<h2>${A.name}<small>新しい術</small></h2><p>${A.how.replace(/\bE\b/, K('E')).replace('Space', K('J')).replace('L / Shift / C', `${K('S')}（または Shift・C）で駆ける`)}</p><h3>どこで役に立つ？</h3><div class="eff">${A.eff.map(e => `<b>${e[0]}</b><span>${e[1]}</span>`).join('')}</div>${opens(a)}`; menu(box, [{ t: '身につけた', fn: cb }], 1); screen('gain'); }); }
const opens = a => { const o = []; for (const p of PLACE_KEYS) if (!sv.lit[p] && sv.arts[a]) { const S = PLACES[p].stages[nextStage(sv, p)]; if (S.need.includes(a)) o.push(`${PLACES[p].short}「${S.name}」${missing(sv, p).length ? `（あと ${missing(sv, p).map(x => ARTS[x].name).join('・')}）` : 'に挑めるようになった！'}`); } return o.length ? `<h3>道がひらく</h3><p>${o.join('<br>')}</p>` : ''; };
function gainLamp(place, cb) { wipeTo(() => { gain = { art: null, place }; setMode('gain'); audio.ui('lamp'); const box = $('gain-body'), n = allLit(sv) ? 5 : litCount(sv); box.innerHTML = `<h2>${PLACES[place].lamp}<small>踏破</small></h2><p>${PLACES[place].name}に、しるべ灯がともった。</p><div class="row">${PLACE_KEYS.map(q => `<span class="tag ${sv.lit[q] ? 'ok' : 'no'}">　${PLACES[q].short} ${sv.lit[q] ? '○' : '―'}</span>`).join('')}</div><p>${n >= 5 ? '<b>五つの灯がすべてそろった！</b>' : `あと ${5 - n} つ。`}</p>`; menu(box, [{ t: 'つぎへ', fn: cb }], 1); screen('gain'); }); }
function after(r, day) {
  if (r.final) return wipeTo(() => dayCard(day, 11)); if (r.rewind) return wipeTo(() => { audio.ui('rewind'); talkScene('rewind', LOOP2(sv.loop), () => wipeTo(() => { if (r.gift) giftScene(r.gift, () => wipeTo(() => { vx = 700; dayCard(10, 1, true); })); else { vx = 700; dayCard(10, 1, true); } })); });
  wipeTo(() => dayCard(day, sv.day));
}
function giftScene(gf, cb) { gain = { art: gf.art, place: gf.place }; setMode('gain'); audio.ui('art'); const box = $('gain-body'), S = PLACES[gf.place].stages[gf.stage]; box.innerHTML = `<h2>暦の写し<small>巻き戻りの贈りもの</small></h2><p>破れた暦の一枚が、手の中に残っていた。<br>${PLACES[gf.place].name}「<b>${S.name}</b>」は、もう越えたことになっている。</p>${gf.art ? `<div class="row">${ico('art', gf.art)}<b>${ARTS[gf.art].name}</b><span>を覚えた。${ARTS[gf.art].how}</span></div>` : ''}<h3>つぎの周に残るもの</h3><p>術 ${ART_KEYS.filter(a => sv.arts[a]).length}/${ART_KEYS.length}・実 ${Object.keys(sv.fruits).length}/${fruitTotal()}・越えた段。五つの灯まで、最短であと <b>${daysNeeded(sv)}日</b>。</p>`; menu(box, [{ t: '一日目へ', fn: cb }], 1); screen('gain'); }
function credits() { setMode('credits'); const box = $('result-body'); box.innerHTML = `<h2>朝が来た<small>${sv.full ? '完全踏破' : '結び'}</small></h2><p>${sv.full ? '満願成就。灯も、実も、味も、ひとつ残らずめぐり終えた。小狐こよみの十日めぐり、これにておしまい。' : `小狐こよみの十日めぐり、ひとまずの結び。けれど暦には、まだ白いところが残っている。<br><b>完全踏破まで：${completion(sv).full ? '満願の膳をこしらえて、もう一度奥の院へ' : lackText(sv)}</b>`}</p><div class="row">${ART_KEYS.map(a => ico('art', a, sv.arts[a] ? '' : 'off')).join('')}</div><p>${sv.loop}周目で踏破　／　実 ${completion(sv).fruits.join('/')}　料理 ${completion(sv).dishes.join('/')}　幻の食材 ${completion(sv).secrets.join('/')}　夜の店の評判 ${sv.rep || 0}</p><p>里にもどれば、奥の院にはいつでもまた挑める。</p>`; menu(box, [{ t: '表紙へ', fn: () => wipeTo(title) }], 1); screen('result'); $('scr-result').classList.remove('dim'); }

// ---------- 入力（画面） ----------
onKey((c, e) => {
  audio.unlock(); if (fadeDir > 0) return; const ok = c === 'KeyJ' || c === 'KeyZ' || c === 'Space' || c === 'PadOk' || c === 'Enter', bk = c === 'Escape' || c === 'KeyX' || c === 'PadBack', L = c === 'ArrowLeft' || c === 'KeyA' || c === 'PadLeft', R = c === 'ArrowRight' || c === 'KeyD' || c === 'PadRight', U = c === 'ArrowUp' || c === 'KeyW' || c === 'PadUp', D = c === 'ArrowDown' || c === 'KeyS' || c === 'PadDown';
  if (ch) { const n = ch.cards.length; if (L) { ch.sel = (ch.sel + n - 1) % n; mark(); audio.ui('move'); } else if (R) { ch.sel = (ch.sel + 1) % n; mark(); audio.ui('move'); } else if (ok) { if (e) e.preventDefault(); pick(ch.sel); } else if (/^Digit[1-4]$/.test(c) && ch.cards[+c[5] - 1]) pick(+c[5] - 1); return; }
  if (talk) { if (ok || c === 'Mouse0') { if (e && c === 'Enter') e.preventDefault(); talkOk(); } return; }
  if (mode === 'card') { if (ok || c === 'Mouse0') card.skip = true; return; }
  if (mode === 'play' || mode === 'village') { if (c === 'Escape' || c === 'KeyP' || c === 'Pause') { pause(); return; } if (mode === 'village') { if (c === 'Enter' && V.near) openPlace(V.near); if (c === 'Mouse0') V.click(mouse.x, mouse.y); if (/^Digit[1-6]$/.test(c)) V.go(['shokudo', 'niwa', 'okunoin', 'kairou', 'horiba', 'koudou'][+c[5] - 1]); } return; }
  const scr = document.querySelector('.scr.on'); if (!scr) return; const bs = [...scr.querySelectorAll('.menu button:not([disabled])')], i = bs.indexOf(document.activeElement);
  if (mode === 'book' && (L || R)) { tab = (tab + (R ? 1 : TABS.length - 1)) % TABS.length; audio.ui('page'); renderBook(); return; }
  if (mode === 'book' && (U || D)) { const box = $('book-body'); if (tab === 4) { nextFoe(D ? 1 : -1); audio.ui('move'); renderBook(); return; } const W = [...box.querySelectorAll('[data-wear]:not([disabled]), [data-read]:not([disabled])'), bs[0]], a = W.indexOf(document.activeElement), end = box.scrollTop + box.clientHeight >= box.scrollHeight - 4; if (W.length > 1 && (D ? end : a > 0 && a < W.length - 1)) { W[D ? (a + 1) % W.length : a - 1].focus({ preventScroll: true }); audio.ui('move'); } else box.scrollTop += D ? 90 : -90; return; }
  if (mode === 'book' && ok && c !== 'Enter' && (document.activeElement.dataset.wear || document.activeElement.dataset.read)) { document.activeElement.click(); return; }
  { const par = i >= 0 && bs[i].parentElement, cols = par ? +par.dataset.cols : 0; if (cols && (U || D)) { const cs = [...par.children].filter(b => !b.disabled), at = cs.indexOf(bs[i]), to = at + (D ? cols : -cols), b = cs[to] || (D ? bs[bs.indexOf(cs[cs.length - 1]) + 1] : cs[0]); if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); } audio.ui('move'); return; } }
  if (D || R) { const b = bs[(i + 1) % bs.length]; if (b) b.focus(); audio.ui('move'); } else if (U || L) { const b = bs[(i - 1 + bs.length) % bs.length]; if (b) b.focus(); audio.ui('move'); } else if (ok && c !== 'Enter') { if (i >= 0) bs[i].click(); else if (bs[0]) bs[0].focus(); } else if (c === 'Enter' && i < 0 && bs[0]) bs[0].focus(); else if (bk || c === 'Pause') { const b = scr.querySelector('[data-back]'); if (b) b.click(); }
});

// ---------- ループ ----------
function step() {
  f++; if (toastT > 0 && --toastT === 0) $('toast').classList.remove('on');
  if (fadeDir > 0) { fade += 1 / 22; if (fade >= 1) { fade = 1; fadeDir = -1; const cb = fadeCb; fadeCb = null; cb && cb(); } } else if (fadeDir < 0) { fade -= 1 / 24; if (fade <= 0) { fade = 0; fadeDir = 0; } }
  if (mode === 'village') { const b = fadeDir > 0 ? 0 : read(true), tap = prevBits < 0 ? 0 : b & ~prevBits; prevBits = b; V.step(b, tap); }
  else if (mode === 'place') { read(); V.step(0, 0); }
  else if (mode === 'play') {
    if (ch) { read(); return; } const b0 = read(), b = prevBits < 0 ? (prevBits = b0, 0) : (prevBits = prevBits & b0, b0 & ~prevBits); if (fade > 0.6 && fadeDir < 0) return;
    if (introOn()) { if (b & ~introB) skipIntro(); introB = b; const n = stepIntro(); if (n === 'end') { clearInput(); prevBits = -1; audio.ui('roar', 0.8); } else if (n) audio.ui(n); return; } introB = b; { const n = stepSeal(); if (n) audio.ui(n); } playF++;
    if (bot) { const o = bot(M); M.step(o.b, () => o.aim ?? null); } else M.step(b, readAim); if (!M.over) cur.tally.f++; else if (!overT) stampMarks(); hintSet(M.hint || ''); keyA += ((playF < 1500 || (M.keysOn && M.keysOn()) ? 1 : 0.42) - keyA) * 0.03; if (M.over && ++overT === (M.over === 'win' ? 120 : 84)) finish();
  } else { read(); if (mode === 'card') { if (card.t < 1) { card.t += card.back ? 1 / 90 : 1 / 62; if (card.t >= 1) audio.ui('bell', 0.5); } else if (++card.wait > (card.skip ? 6 : 80) && !fadeDir) { const to = card.to; wipeTo(() => { if (to > 10) talkScene('final', FINALE, () => wipeTo(village)); else { village(); if (to === 1 && sv.loop === 1) toast(wrap.classList.contains('touch') ? '行きたい場所を押すと、そこまで歩く。まずは一か所えらぼう' : '← → で歩き、札の前で <b>J</b>（↑）。まずは一か所えらぼう'); else { const q = luckyOf(sv); if (q) toast(`今日の吉方は <b>${PLACES[q].short}</b>。食材がおまけで採れる`); } } }); card.wait = -999; } if (card && card.skip && card.t < 1) card.t = Math.min(1, card.t + 0.05); } }
}
function draw() {
  g.setTransform(SS, 0, 0, SS, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const m = mode === 'place' ? 'village' : mode === 'pause' ? back : mode === 'book' ? (bookFrom === 'title' ? 'title' : back) : mode;
  if (mode === 'place' && f % 2 === 0) drawNpc(); if (mode === 'book' && tab === 4 && f % 2 === 0) drawFoe(sv || newSave(), f); if (m === 'title') drawTitle(g, f0++, mode !== 'title'); else if (m === 'village') { V.draw(g); topbar(); } else if (m === 'card') drawDayCard(g, f, card.t, card.from, card.to, card.back); else if (m === 'eve') drawEvening(g, f, sv, sel, sv.arts); else if (m === 'gain') drawGain(g, f, gain.art, gain.place, sv.arts); else if (m === 'credits') drawEnding(g, 900 + f, sv.arts);
  else if (m === 'talk') { const ln = talk && talk.lines[talk.i]; if (ln) told = { mood: ln[2] || '', talk: ln[0] === 'こよみ' && performance.now() - talk.at < 300 + ln[1].length * 70 }; if (tscene === 'title') drawTitle(g, f0++, true, told); else if (tscene === 'rewind') drawRewind(g, f, told); else if (tscene === 'najimi') drawTale(g, f, sv, taleP, { ...told, who: ln && ln[0] }); else if (tscene === 'ending') drawEnding(g, f, sv.arts, told); else drawDayCard(g, f, 1, 10, 11, false, told); } else if ((m === 'play' || m === 'result') && M) { const cam = camOn(g); M.cine = introK(); M.draw(); if (cam) camOff(g); g.setTransform(SS, 0, 0, SS, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (introOn()) { hintSet(''); drawIntro(g); } else if (!M.noHud) { const h = M.hud(); const tch = wrap.classList.contains('touch'); if (tch) touchKeys(); else if (tkey) { tkey = ''; setTouchNames(null); } wrap.classList.toggle('boss', !!(h.boss && h.boss.hp > 0)); drawHud(g, h, f0, cur.final ? '最後の夜' : `${KAN(cur.day)}日目${cur.night ? 'の夜' : ''}`, cur.name); if (!tch) drawKeys(g, M.keys(), f0, keyA); if (!cur.final && !cur.night && !cur.feast) drawBasket(g, cur.food, pops, f0, tch); drawSeal(g); } f0++; } else { g.fillStyle = '#0a0610'; g.fillRect(0, 0, VW, VH); }
  if (fade > 0) iris(fade);
}
let taleP = 'shokudo', introB = 0, f0 = 0, told = { mood: '', talk: false };
function iris(k) { const r = (1 - k * k) * 292; g.save(); g.setTransform(SS, 0, 0, SS, 0, 0); g.beginPath(); g.rect(0, 0, VW, VH); g.arc(240, 135, Math.max(0.01, r), 0, 6.2832, true); g.fillStyle = '#0c0612'; g.fill('evenodd'); if (r > 1) { g.globalCompositeOperation = 'lighter'; for (const [w, a] of [[9, 0.16], [4, 0.35], [1.4, 0.9]]) { g.beginPath(); g.arc(240, 135, r, 0, 6.2832); g.strokeStyle = `rgba(110,190,255,${a})`; g.lineWidth = w; g.stroke(); } } g.restore(); }
import { label, onigiri, SERIF } from './hud.js';
import { rr, stroke, body, glow } from './core/art.js';
import { paintDish } from './games/shokudo/food.js';
import { FOLK, FOLK_ART } from './folk.js';
function drawNpc() { const c = document.getElementById('npc'); if (!c) return; const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(1.36, 0, 0, 1.36, 142, 168); q.fillStyle = 'rgba(90,40,30,0.22)'; q.beginPath(); q.ellipse(0, 98, 52, 8, 0, 0, 6.2832); q.fill(); FOLK_ART[FOLK[c.dataset.p].id](q, f, { happy: f % 330 > 290 }); }
function topbar() { // 里での暦の帯: 十日ぶんの丸と、覚えた術
  const fin = isFinal(sv); rr(g, 8, 7, 178, 27, 4); const q = g.createLinearGradient(0, 7, 0, 34); q.addColorStop(0, 'rgba(48,18,30,0.9)'); q.addColorStop(1, 'rgba(20,8,18,0.9)'); g.fillStyle = q; g.fill(); stroke(g, 'rgba(226,180,96,0.85)', 0.7); label(g, fin ? '最後の夜' : `${KAN(sv.day)}日目`, 15, 21.6, 11.5, fin ? '#ff9a80' : '#ffe6b0'); if (sv.loop > 1) label(g, `${sv.loop}周目`, 15, 30.4, 6, '#d8b8a0'); else label(g, `灯 ${litCount(sv)} / 5`, 15, 30.4, 6, '#d8b8a0');
  for (let i = 1; i <= 10; i++) { const x = 66 + i * 10.8 - 5, y = 18, L = sv.log.find(l => l.d === i); g.beginPath(); g.arc(x, y, 4.2, 0, 6.2832); g.fillStyle = L ? (L.win ? '#d8452c' : '#4a4058') : i === sv.day && !fin ? '#ffe6a0' : 'rgba(255,240,210,0.14)'; g.fill(); stroke(g, i === sv.day && !fin ? '#fff6d8' : 'rgba(226,180,96,0.6)', 0.6); label(g, L ? { shokudo: '食', kairou: '廊', koudou: '坑', niwa: '庭', horiba: '掘' }[L.p] : String(i), x, y + 2.1, 5.4, L ? '#fff6e4' : i === sv.day && !fin ? '#5a2a18' : '#d8c4a8', L ? '#30080c' : 'rgba(0,0,0,0)', 'center'); if (L && L.win) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 7, '#ff7a40', 0.4); g.restore(); } }
  const n = Object.keys(sv.fruits).length; label(g, `術 ${ART_KEYS.filter(a => sv.arts[a]).length}/6　実 ${n}/${fruitTotal()}`, 66, 30.4, 6, '#f0dcc0'); void body; void onigiri; void SERIF;
  if (sv.bento) { const D = DISHES[sv.bento.id], t = `弁当　${D.name}`; g.font = `bold 6.6px ${SERIF}`; const w = Math.max(92, g.measureText(t).width + 40); rr(g, 8, 37, w, 17, 4); g.fillStyle = 'rgba(32,12,22,0.86)'; g.fill(); stroke(g, 'rgba(226,180,96,0.7)', 0.6); g.save(); g.translate(18, 45.4); g.scale(0.78, 0.78); paintDish(g, sv.bento.id); g.restore(); label(g, t, 29, 43.8, 6.6, '#ffe6b0'); label(g, `きょうだけ ${FRUITS[sv.bento.k].name} ${sv.bento.n}つ分`, 29, 51.2, 5.8, '#c8f0b0'); }
  const near = V.near; hintSet(mode === 'village' && near ? `{A} ${near === 'okunoin' ? '奥の院' : PLACES[near].name}をたずねる` : '');
}
const loop = startLoop({ step, draw });
window.__ky = { get sv() { return sv; }, set sv(v) { sv = v; }, get mode() { return mode; }, get V() { return V; }, M: null, enter, village, title, dayCard, openPlace, finish, pick: i => pick(i, true), set bot(b) { bot = b; }, frame: loop.frame, step, draw, gainArt, gainLamp, talkScene, giftScene, after, credits, book, store: () => store(sv), get f() { return f; }, stories: { LOOP2, ENDING, FINALE }, get fade() { return fade; }, skipFade() { while (fadeDir) step(); } };
title(); void SPOT; void KEYNAME;
