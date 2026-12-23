// sim.js — 厨房の中身（60Hz 固定・DOM 非依存）
import { crowdOn, paceAt, waitAt } from './bustle.js';
import { STOVE, STOVE_NAME, T, COLS, ROWS, K, MAP, CRATES, STATIONS, ING, PART_NAME, COOKED_BY, CHOP_TIME, COOK, BURN, RECIPES, STAGES, PATIENCE, MAX_ORDERS, BASIC } from './data.js';
import { speciesOf } from '../../kao.js';
import { isStaple, kindsOf, FEAST } from '../../foods.js';
import { mixOf, showOn, showStep, DAIKU_HEAT, taikoK, yamaK, extraOf } from './shows.js';
import { FURI_PTS, furiStep, land } from './furi.js';
import { setKawa, kawaPut, kawaStep } from './kawa.js';
import { setMeal, mealStep, juuPut, hotPtsOf } from './meals.js';
export { K };

function rnd(s) { let t = (s.seed += 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const fx = (s, t, o = {}) => { o.t = t; s.fx.push(o); };
const snd = (s, n) => s.fx.push({ t: 'snd', n });

export const partId = it => it.k + ':' + it.st;
export function itemName(it) {
  if (!it) return '';
  if (it.plate) return it.parts.length ? 'お皿（' + it.parts.map(p => PART_NAME[p]).join('・') + '）' : 'お皿';
  if (it.st === 'burn') return '焦げた' + ING[it.k].name;
  return PART_NAME[partId(it)] || ING[it.k].name;
}

import { whole, canPile, pileUp, refill, bringUp, TSURA_GAP, TSURA_PTS, TSURA_IKI } from './pile.js';
export const EFF0 = { wait: 1, chop: 1, spd: 1, heat: 1, dash: false };
// extra: menu 品書き / stock 蔵の食材（使うと減る。三膳では続けて同じものを渡す）/ hp・hpMax / offer お供えの客
export function newGame(stageIdx = 0, seed = 1, eff = EFF0, extra = {}) {
  orderSeq = (seed >>> 0) % 997; // 日ごとに、来る客の顔ぶれが変わる
  const st = STAGES[stageIdx], menu = extra.menu && extra.menu.length ? extra.menu.slice() : BASIC.slice(), kinds = kindsOf(menu);
  const s = { stage: stageIdx, st, menu, stock: extra.stock || {}, seedTag: seed, seed: seed >>> 0 || 1, f: 0, fx: [], over: false, score: 0, kao: {}, served: 0, missed: 0, streak: 0, bestStreak: 0, orders: [], nextOrder: 90, prevIn: 0, tiles: [], eff, hp: extra.hp ?? 6, hpMax: extra.hpMax ?? 6, offer: extra.offer || null, like: extra.like || {}, tsura: null, najimi: extra.najimi || null, offerAt: 0.3, ev: extra.ev || null, gifts: extra.gifts || [], show: null, dishCount: {}, used: {} };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = MAP[r][c], slot = ch >= '1' && ch <= '8' ? kinds[+ch - 1] : null;
    const t = ch === '.' ? { kind: 'floor' } : CRATES[ch] ? { kind: 'crate', ing: CRATES[ch] } : slot ? { kind: 'crate', ing: slot } : { kind: STATIONS[ch] || 'counter' };
    t.c = c; t.r = r; t.item = null; t.t = 0; // t: 切る・煮る進み
    s.tiles.push(t);
  }
  if (extra.ura) { s.ura = true; setKawa(s); }
  setMeal(s); if (s.ev === 'yoi') s.nextOrder = 30;
  s.p = { x: 8 * T, y: 2 * T + 12, fx: 0, fy: 1, hold: null, chopping: false, walk: 0, dash: 0, dashCd: 0, pile: [] };
  s.timeLeft = st.time * 60;
  // のら猫: 1日に2回ほど裏口から入ってくる
  s.catAt = st.cat ? [0.25 + rnd(s) * 0.15, 0.6 + rnd(s) * 0.15] : [];
  s.cat = null; s.catSteal = 0; s.catShoo = 0;
  // 明かりが消える: 1日1回、10秒ほど（お客さんも待ってくれるので待ち時間の減りは半分）
  s.outAt = st.outage ? 0.6 + (Math.imul(seed | 0, 2654435761) >>> 0) % 1000 / 1000 * 0.12 : 2; s.outT = 0; s.outDone = false;
  if (st.feast) for (const id of FEAST) { const pat = st.time * 60; s.orders.push({ id, left: pat, max: pat, n: ++orderSeq, vip: false, kind: 'feast' }); }
  return s;
}
export const tile = (s, c, r) => (c < 0 || r < 0 || c >= COLS || r >= ROWS) ? null : s.tiles[r * COLS + c];
const solid = (s, x, y) => { const t = tile(s, Math.floor(x / T), Math.floor(y / T)); return !t || t.kind !== 'floor'; };

// 向いている先のマス
export function facing(s) {
  const p = s.p;
  const c = Math.floor((p.x + p.fx * 16) / T), r = Math.floor((p.y + p.fy * 16) / T);
  const t = tile(s, c, r);
  return t && t.kind !== 'floor' ? t : null;
}

// ---------- 食材の数 ----------
export const left = (s, k) => (isStaple(k) || s.st.feast || s.st.bustle ? Infinity : s.stock[k] || 0);
const itemHas = (it, k) => (!it ? 0 : it.plate ? it.parts.filter(p => p.startsWith(k + ':')).length : it.k === k && it.st !== 'burn' ? 1 : 0);
export function total(s, k) { let n = left(s, k); if (n === Infinity) return n; n += itemHas(s.p.hold, k); for (const q of s.p.pile) n += itemHas(q, k); for (const t of s.tiles) n += itemHas(t.item, k); for (const q of s.flying || []) n += itemHas(q.it, k); for (const q of s.boats || []) n += itemHas(q.it, k); return n; } // 箱の中＋台所に出ているもの
const wanted = (s, k) => s.orders.reduce((a, o) => a + (RECIPES[o.id].foods.includes(k) ? 1 : 0), 0);
export const SERVE_MAX = 2; // 品書きの一品は、ひと晩（ひと膳）に 2皿まで
export const plates = (s, id) => s.st.bustle ? 9 : (s.st.night || !BASIC.includes(id) ? SERVE_MAX + extraOf(s, RECIPES[id].foods) : 99) - (s.dishCount[id] || 0) - s.orders.reduce((a, o) => a + (o.id === id ? 1 : 0), 0);
export const canOrder = (s, id, n = 1) => plates(s, id) >= n && RECIPES[id].foods.every(k => total(s, k) - wanted(s, k) >= n); // もう入っている注文のぶんを引いて、まだ作れるか
export const servable = (s, id) => plates(s, id) > 0 && RECIPES[id].foods.every(k => total(s, k) > 0);
function shortage(s) { // 焦がしたり取られたりして足りなくなった注文は、あやまって引き取ってもらう（信用は減らない）
  for (let i = s.orders.length - 1; i >= 0; i--) { const o = s.orders[i], k = RECIPES[o.id].foods.find(q => total(s, q) < wanted(s, q)); if (!k) continue; s.orders.splice(i, 1); fx(s, 'leave', { n: o.n, calm: true }); fx(s, 'msg', { text: `${ING[k].name}が切れた。「${RECIPES[o.id].name}」は売り切れ` }); snd(s, 'no'); }
}

// 歩く・疾駆。動いていれば真
export function walk(s, inp, P) {
  const p = s.p;
  let mx = ((inp & K.R) ? 1 : 0) - ((inp & K.L) ? 1 : 0), my = ((inp & K.D) ? 1 : 0) - ((inp & K.U) ? 1 : 0);
  if (p.dashCd > 0) p.dashCd--;
  if ((P & K.S) && s.eff.dash && p.dashCd <= 0) { p.dash = 9; p.dashCd = 32; snd(s, 'dash'); fx(s, 'dash'); }
  if (p.dash > 0) { p.dash--; if (!mx && !my) { mx = p.fx; my = p.fy; } }
  if (mx || my) {
    if (mx && my) { if (Math.abs(p.fx) > 0) { p.fx = 0; p.fy = my; } else { p.fx = mx; p.fy = 0; } } // 斜めは最後の向きと違う方を向く
    else { p.fx = mx; p.fy = my; }
    const sp = (p.dash > 0 ? 4.6 : 2.0 * s.eff.spd * (s.ikioi > 0 ? IKIOI_SPD : 1)) / (mx && my ? 1.41 : 1), R = 7;
    if (mx) {
      const ex = p.x + mx * sp + mx * R;
      const b1 = solid(s, ex, p.y - R + 1), b2 = solid(s, ex, p.y + R - 1);
      if (!b1 && !b2) p.x += mx * sp;
      else if (b1 !== b2 && !my) p.y += b1 ? sp : -sp; // 角に引っかかったら少しずらす
    }
    if (my) {
      const ey = p.y + my * sp + my * R;
      const b1 = solid(s, p.x - R + 1, ey), b2 = solid(s, p.x + R - 1, ey);
      if (!b1 && !b2) p.y += my * sp;
      else if (b1 !== b2 && !mx) p.x += b1 ? sp : -sp;
    }
    p.walk++;
  }
  return !!(mx || my);
}
export function step(s, inp) {
  s.fx = [];
  const P = inp & ~s.prevIn; s.prevIn = inp;
  if (s.over) return;
  s.f++;
  if (s.ikioi > 0) s.ikioi--;
  const p = s.p, st = s.st;
  // 動く
  const moved = walk(s, inp, P);
  // 持つ・置く
  if (P & K.A) { interact(s); refill(p); }
  tsuraStep(s); if (!s.kasaneHint && !s.teach && s.orders.length >= 3 && s.served >= 3 && s.f % 60 === 0) { s.kasaneHint = 1; fx(s, 'msg', { text: '注文がたまってきた。できた皿は台に置けば客が待ってくれる。三枚まで重ねて持ち、まとめて出そう' }); }
  // 投げる
  if (P & K.C) throwItem(s);
  flyStep(s);
  // 切る（押している間）
  const ft = facing(s);
  p.chopping = false;
  if ((inp & K.B) && ft && ft.kind === 'board' && ft.item && !ft.item.plate && ING[ft.item.k].chop && ft.item.st === 'raw' && !moved) {
    p.chopping = true; ft.t++; s.chopAcc = (s.chopAcc || 0) + s.eff.chop - 1; while (s.chopAcc >= 1) { s.chopAcc--; ft.t++; } if (s.ikioi > 0 && s.f % 3 === 0) ft.t++;
    // トントン切り: 押しなおすたびに TAP_ADD 進む（TAP_GAP フレームより速い連打は数えない）。続けると「トントン拍子」で1打ごとに少しずつ増える
    if ((P & K.B) && s.f - (p.tapF ?? -99) >= TAP_GAP) {
      p.tapN = s.f - (p.tapF ?? -99) <= TAP_KEEP ? (p.tapN || 0) + 1 : 1; p.tapF = s.f; s.taps = (s.taps || 0) + 1;
      const add = TAP_ADD + Math.min(TAP_MAXN, p.tapN - 1) * TAP_STEP; ft.t += add * s.eff.chop;
      snd(s, 'chop'); fx(s, 'chip', { c: ft.c, r: ft.r, k: ft.item.k }); fx(s, 'tap', { c: ft.c, r: ft.r, n: p.tapN });
    }
    if (s.f % 18 === 1) { snd(s, 'chop'); fx(s, 'chip', { c: ft.c, r: ft.r, k: ft.item.k }); }
    if (ft.t >= CHOP_TIME) { ft.item.st = 'chop'; ft.t = 0; snd(s, 'done'); fx(s, 'pop', { c: ft.c, r: ft.r }); }
  } else if ((P & K.B) && ft && ft.kind === 'board' && !ft.item) fx(s, 'msg', { text: 'まな板に切る材料をのせよう' });
  furiStep(s, !!(P & K.B), ft, markZep);
  // 火にかけたもの
  for (const t of s.tiles) {
    if (!STOVE[t.kind]) continue;
    if (t.fire) { // 火事: 手ぶらで叩いて消す。長く放っておくと隣のこんろに移る
      t.fire.t++;
      if (t.fire.t % 30 === 0) snd(s, 'fire');
      if (t.fire.t === FIRE_SPREAD) for (const u of s.tiles) if (STOVE[u.kind] && !u.fire && Math.abs(u.c - t.c) + Math.abs(u.r - t.r) <= 2) { u.fire = { hp: FIRE_HP, t: 0 }; if (u.item && !u.item.plate) u.item.st = 'burn'; s.fires = (s.fires || 0) + 1; fx(s, 'fire', { c: u.c, r: u.r }); fx(s, 'msg', { text: '火がとなりに移った！' }); }
      continue;
    }
    if (!t.item || t.item.plate || t.toss) continue; // 鍋ふりの間は焦げない
    const it = t.item;
    if (it.st === 'burn') {
      it.burnT = (it.burnT || 0) + 1;
      if (it.burnT === FIRE_AFTER - 120) fx(s, 'msg', { text: `${STOVE_NAME[t.kind]}から煙が！ 早く捨て場へ` });
      if (it.burnT >= FIRE_AFTER) { t.fire = { hp: FIRE_HP, t: 0 }; s.fires = (s.fires || 0) + 1; snd(s, 'fire'); fx(s, 'fire', { c: t.c, r: t.r }); fx(s, 'shake', { n: 8 }); fx(s, 'msg', { text: '火が出た！ 手ぶらで何度か叩いて消そう' }); }
      continue;
    }
    const t0 = t.t;
    const cared = showOn(s, 'daiku'), done0 = it.st === 'cook' || it.st === 'soup'; if (cared && done0 && t.t > 60) continue; // 棟梁が火を見ているあいだは焦げない
    t.t++; if (cared && !done0) t.t += DAIKU_HEAT - 1;
    if (t.high) { t.hacc = (t.hacc || 0) + HIGH_K - 1; while (t.hacc >= 1) { t.hacc -= 1; t.t++; } }
    const cooked = it.st === 'cook' || it.st === 'soup';
    if (!cooked) { t.acc = (t.acc || 0) + s.eff.heat - 1; while (t.acc >= 1) { t.acc--; t.t++; } }
    if (!cooked && t.t >= COOK[t.kind]) { it.st = ING[it.k].soup ? 'soup' : 'cook'; t.t = 0; snd(s, 'done'); fx(s, 'pop', { c: t.c, r: t.r }); }
    else if (cooked && t.t >= BURN[t.kind]) { it.st = 'burn'; t.t = 0; snd(s, 'burn'); fx(s, 'smoke', { c: t.c, r: t.r }); fx(s, 'shake', { n: 6 }); fx(s, 'msg', { text: `${ING[it.k].name}が焦げた！ 捨て場へ` }); }
    else if (cooked && t0 < BURN[t.kind] - 150 && t.t >= BURN[t.kind] - 150) snd(s, 'warn');
    if (t.t % 40 === 0) snd(s, t.kind === 'pot' ? 'boil' : 'sizzle');
  }
  // 明かりが消える
  const el = st.bustle ? Math.min(1, s.f / 10800) : 1 - s.timeLeft / (st.time * 60);
  if (!s.outDone && el >= s.outAt) { s.outDone = true; s.outT = OUT_T; fx(s, 'outage', { on: true }); snd(s, 'warn'); }
  if (s.outT > 0 && --s.outT === 0) { fx(s, 'outage', { on: false }); snd(s, 'done'); }
  // 注文
  showStep(s, el, { fx: (t, o) => fx(s, t, o), snd: n => snd(s, n), order: () => tabiOrder(s), crowd: (n, k) => crowd(s, el, n, k) });
  mealStep(s, el, (t, o) => fx(s, t, o), n => snd(s, n));
  if (s.ura) { if (s.f === 150 && s.stage === 0) fx(s, 'msg', { text: '今日は川床の出店。できた料理を下の川に浮かべると、客のところまで流れていく' }); kawaStep(s, it => { if (!orderFor(s, it)) return false; serve(s, { c: 14, r: 8 }, it); return true; }, text => fx(s, 'msg', { text })); }
  if (!showOn(s, 'tsukimi')) { markReady(s); for (const o of s.orders) if (!(s.outT > 0 && s.f % 2) && !(o.ready && s.f % READY_K)) o.left--; }
  for (const o of s.orders.filter(o => o.left <= 0)) { if (o.grp) (s.grpMissed || (s.grpMissed = {}))[o.grp] = true; s.missed++; if (o.kind !== 'offer' && o.kind !== 'najimi') s.hp--; if (o.kind !== 'najimi') s.score = Math.max(0, s.score - (o.vip ? 20 : 10)); s.streak = 0; snd(s, 'miss'); fx(s, 'miss', { name: RECIPES[o.id].name }); fx(s, 'shake', { n: 8 }); fx(s, 'leave', { n: o.n }); }
  s.orders = s.orders.filter(o => o.left > 0);
  if (st.feast) { if (s.missed) { s.over = s.closed = true; return; } if (!s.orders.length) { s.over = s.won = true; snd(s, 'end'); return; } if (--s.timeLeft <= 0) { s.over = s.closed = true; } return; }
  if (s.f % 30 === 0) shortage(s);
  { // 混雑時間
    const on = st.bustle ? crowdOn(s.f) : el >= RUSH[0] && el < RUSH[1];
    if (on && !s.rush) { s.rush = true; s.nextOrder = Math.min(s.nextOrder, 30); fx(s, 'rush', { on: true }); snd(s, 'rush'); }
    else if (!on && s.rush) { s.rush = false; fx(s, 'rush', { on: false }); }
  }
  if (s.offer && !s.offerDone && el >= s.offerAt && s.orders.length < MAX_ORDERS) { // お供えの客: 間に合えば実をくれる
    s.offerDone = true; const pat = Math.round(PATIENCE(RECIPES[s.offer.id].parts.length) * 0.85 * s.eff.wait); s.orders.push({ id: s.offer.id, left: pat, max: pat, n: ++orderSeq, vip: false, kind: 'offer', fr: s.offer.fr }); snd(s, 'vip'); fx(s, 'offer', { name: RECIPES[s.offer.id].name });
  }
  if (s.najimi && !s.najimi.in && el >= 0.05 && s.orders.length < MAX_ORDERS) { // なじみの客: 品書きに好物があれば、それを頼む
    const L = s.menu.filter(id => canOrder(s, id)), q = s.najimi, id = q.fav.filter(k => L.includes(k)).sort((a, b) => RECIPES[b].value - RECIPES[a].value)[0] || L[0]; if (id) { q.in = true; const pat = Math.round(PATIENCE(RECIPES[id].parts.length) * 1.25 * s.eff.wait); s.orders.push({ id, left: pat, max: pat, n: ++orderSeq, vip: false, kind: 'najimi', who: q.who }); snd(s, 'vip'); fx(s, 'najimi', { fav: q.fav.includes(id), name: RECIPES[id].name }); }
  }
  if (--s.nextOrder <= 0) {
    if (s.orders.length < MAX_ORDERS) newOrder(s, el);
    if (s.over) return;
    if (st.night && s.menu.some(id => !s.dishCount[id] && !s.orders.some(o => o.id === id) && canOrder(s, id))) s.nextOrder = FIRST_GAP; // 夜の店は、まず品書きをひと通り
    else s.nextOrder = Math.round(st.interval * 60 * (s.eff.gap || 1) * (st.bustle ? paceAt(s.f) : 1 - el * 0.25) * (s.orders.length <= 1 ? 0.5 : 1) * (s.rush ? 0.6 : 1));
  }
  updateCat(s, el);
  // 店じまい前: 残り LAST_T フレームから、出すたびに LAST_PTS のおまけ。残り10秒は1秒ごとに時計の音
  if (!s.last && s.timeLeft <= LAST_T) { s.last = true; fx(s, 'last', {}); snd(s, 'rush'); }
  if (s.last && s.timeLeft <= 600 && s.timeLeft % 60 === 0 && s.timeLeft > 0) snd(s, 'tick');
  if (s.hp <= 0) { s.hp = 0; s.over = true; s.closed = true; return; }
  if (--s.timeLeft <= 0) { s.timeLeft = 0; s.over = true; snd(s, 'end'); }
}
export const OUT_T = 600, FIRST_GAP = 60 * 7;
// ---- のら猫 ----
const CAT_SP = 1.15;
const steal = t => (t.kind === 'counter' || t.kind === 'board') && t.item && !(t.item.plate && !t.item.parts.length) && t.item.st !== 'burn';
function catPath(s, c0, r0, goal) { // 床だけを通る幅優先。goal(c, r) が真の床に着くまでの道
  const prev = new Map(), key = (c, r) => r * COLS + c, q = [[c0, r0]]; prev.set(key(c0, r0), -1);
  while (q.length) {
    const [c, r] = q.shift();
    if (goal(c, r)) { const out = []; let k = key(c, r); while (k !== -1) { out.unshift([k % COLS, Math.floor(k / COLS)]); k = prev.get(k); } return out; }
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = tile(s, c + dc, r + dr); if (t && t.kind === 'floor' && !prev.has(key(c + dc, r + dr))) { prev.set(key(c + dc, r + dr), key(c, r)); q.push([c + dc, r + dr]); } }
  }
  return null;
}
function updateCat(s, el) {
  if (!s.cat && s.catAt.length && el >= s.catAt[0]) {
    s.catAt.shift();
    // こよみからいちばん遠い床から出てくる
    let best = null, bd = -1;
    for (const t of s.tiles) if (t.kind === 'floor') { const d = Math.hypot(t.c * T + 12 - s.p.x, t.r * T + 12 - s.p.y); if (d > bd) { bd = d; best = t; } }
    if (best) { s.cat = { x: best.c * T + 12, y: best.r * T + 12, c: best.c, r: best.r, mode: 'seek', t: 0, path: null, tgt: null, face: 1, life: 60 * 22 }; fx(s, 'catIn', { x: s.cat.x, y: s.cat.y }); snd(s, 'cat'); }
  }
  const k = s.cat; if (!k) return;
  k.t++; k.life--;
  const p = s.p;
  if (k.mode !== 'run' && Math.hypot(p.x - k.x, p.y - k.y) < 16) { k.mode = 'run'; k.t = 0; k.path = null; s.catShoo++; s.score += 5; fx(s, 'catShoo', { x: k.x, y: k.y }); snd(s, 'cat'); }
  if (k.mode === 'seek') {
    if (k.tgt && !steal(k.tgt)) { k.tgt = null; k.path = null; }
    if (!k.path || k.t % 30 === 0) {
      const c = Math.floor(k.x / T), r = Math.floor(k.y / T);
      const near = (cc, rr) => { for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = tile(s, cc + dc, rr + dr); if (t && steal(t)) return t; } return null; };
      const path = catPath(s, c, r, (cc, rr) => !!near(cc, rr));
      if (path) { k.path = path; const [lc, lr] = path[path.length - 1]; k.tgt = near(lc, lr); } else { k.path = null; k.tgt = null; }
    }
    if (k.path && k.path.length) {
      const [nc, nr] = k.path[0], tx = nc * T + 12, ty = nr * T + 12, dx = tx - k.x, dy = ty - k.y, d = Math.hypot(dx, dy);
      if (d < 1.2) { k.x = tx; k.y = ty; k.path.shift(); if (!k.path.length && k.tgt) { k.mode = 'eye'; k.t = 0; fx(s, 'catEye', { x: k.x, y: k.y }); } }
      else { k.x += dx / d * CAT_SP; k.y += dy / d * CAT_SP; if (Math.abs(dx) > 0.3) k.face = Math.sign(dx); }
    }
    if (k.life <= 0) { k.mode = 'run'; k.t = 0; }
  } else if (k.mode === 'eye') { // ねらっている（ここで追い払えば間に合う）
    if (!k.tgt || !steal(k.tgt)) { k.mode = 'seek'; k.path = null; k.t = 0; }
    else if (k.t >= 75) {
      const it = k.tgt.item; k.tgt.item = null; k.tgt.t = 0; s.catSteal++;
      fx(s, 'catSteal', { x: k.tgt.c * T + 12, y: k.tgt.r * T + 12, name: itemName(it) }); snd(s, 'burn');
      k.mode = 'run'; k.t = 0; k.got = it.plate ? 'plate' : it.k;
    }
  } else if (k.mode === 'run') {
    if (k.t === 1) k.face = k.x < p.x ? -1 : 1;
    k.x += k.face * 2.2; k.y += Math.sin(k.t * 0.5) * 0.4;
    if (k.t > 40) { fx(s, 'catOut', { x: k.x, y: k.y }); s.cat = null; }
  }
}

export const LAST_T = 60 * 20, LAST_PTS = 8, SOLD_PTS = 40;
export const RUSH = [0.45, 0.65], RUSH_MUL = 1.5, VIP_P = 0.16, KID_P = 0.12, GROUP_P = 0.09, GROUP_BONUS = 30;
let orderSeq = 0;
// 食通: 火を使う料理のふつうの注文のうち TSUU_P が食通（くじは使わず注文の番号のハッシュで決める）。絶品の品を入れて出すと料理の点がもう1回ぶん、絶品でないと心づけなし
export const TSUU_P = 0.18;
export const tsuuOk = id => RECIPES[id].parts.some(p => p.endsWith(':cook') || p.endsWith(':soup'));
// 旅の夜の見せ場: 諸国の食通が、火を使う料理を頼む（ゆっくり待ってくれる）
function tabiOrder(s) {
  if (s.orders.length >= MAX_ORDERS) return false; let L = s.menu.filter(id => tsuuOk(id) && canOrder(s, id)); const zep = L.length > 0; if (!zep) L = s.menu.filter(id => canOrder(s, id)); if (!L.length) return false; // 火を使う品がなければ、待たせずに出すことを喜ぶ
  const id = L[(s.seedTag >>> 0) % L.length], pat = Math.round(PATIENCE(RECIPES[id].parts.length) * 1.3 * s.eff.wait); s.orders.push({ id, left: pat, max: pat, n: ++orderSeq, vip: false, kind: zep ? 'tsuu' : '', tabi: true }); if (zep) fx(s, 'tsuu', { name: RECIPES[id].name }); return zep ? 1 : 2;
}
// 客がまとまって来る: 注文を n 枚まで入れる（k があれば、その食材を使う品だけ）
function crowd(s, el, n, k) { while (s.orders.length < n && s.menu.some(id => canOrder(s, id) && (!k || RECIPES[id].foods.includes(k)))) newOrder(s, el, k); s.nextOrder = Math.max(s.nextOrder, 60 * 4); }
function newOrder(s, el, only) {
  const can = s.menu.filter(id => canOrder(s, id) && (!only || RECIPES[id].foods.includes(only))); let L = can.filter(id => !s.dishCount[id] && !s.orders.some(o => o.id === id)); // まだ出していない品書きの料理から先に注文が入る
  if (!L.length) L = can;
  if (!s.st.night && L.length < 2) L = L.concat(BASIC.filter(id => !L.includes(id))); // 昼の店は、いつもの品で続ける
  if (!L.length && !only && s.ev === 'matsuri' && s.soon !== 2) { const old = s.soon; s.soon = 2; if (s.menu.some(id => canOrder(s, id))) { s.early = 300; if (s.show) s.show.t = 0; fx(s, 'showSoon', { ev: s.ev, w: 2 }); snd(s, 'taiko'); crowd(s, el, 3); return; } s.soon = old; }
  if (!L.length) { if (!s.orders.length) { s.over = s.soldout = true; s.score += SOLD_PTS; snd(s, 'end'); fx(s, 'soldout', { pts: SOLD_PTS }); } return; } // 夜の店は、完売で店じまい
  const id = L[Math.floor(rnd(s) * L.length)], n = RECIPES[id].parts.length;
  const vip = el > 0.15 && !s.orders.some(o => o.vip) && rnd(s) < VIP_P;
  // お客さんの種類: 子ども=待てる時間が短いが心づけが多い / 団体=同じ料理を2つ。両方出すとまとめてお礼
  let kind = '';
  if (!vip && s.st.kinds && el > 0.1) { const r = rnd(s), X = mixOf(s), kp = X.kid ?? KID_P, gp = X.group ?? GROUP_P; if (r < kp) kind = 'kid'; else if (r < kp + gp && s.orders.length <= MAX_ORDERS - 2 && canOrder(s, id, 2)) kind = 'group'; }
  const pat = Math.round(PATIENCE(n) * (s.st.bustle ? waitAt(s.f) : 1) * (vip ? 0.7 : 1) * (kind === 'kid' ? mixOf(s).kidWait || 0.65 : kind === 'group' ? 1.15 : 1) * s.eff.wait);
  if (kind === 'group') {
    const g = ++orderSeq;
    s.orders.push({ id, left: pat, max: pat, n: g, vip: false, kind, grp: g });
    s.orders.push({ id, left: pat, max: pat, n: ++orderSeq, vip: false, kind, grp: g });
    snd(s, 'order'); fx(s, 'group', { name: RECIPES[id].name });
    return;
  }
  if (!vip && kind === '' && s.st.tsuu && el > 0.1 && tsuuOk(id) && (Math.imul(orderSeq + 1 + s.seedTag, 2654435761) >>> 0) % 1000 < (mixOf(s).tsuu ?? TSUU_P) * 1000) kind = 'tsuu';
  s.orders.push({ id, left: pat, max: pat, n: ++orderSeq, vip, kind });
  if (kind === 'tsuu') fx(s, 'tsuu', { name: RECIPES[id].name });
  if (kind === 'kid') fx(s, 'kid', { name: RECIPES[id].name });
  snd(s, vip ? 'vip' : 'order');
  if (vip) fx(s, 'vip', { name: RECIPES[id].name });
}

// 皿に部品をのせられるか
function canAddToPlate(plate, it) {
  if (!it || it.plate || it.st === 'burn') return false;
  const id = partId(it);
  if (!PART_NAME[id]) return false;
  if (plate.parts.includes(id) || plate.parts.length >= 3) return false;
  return true;
}
function addToPlate(s, plate, it) { plate.parts.push(partId(it)); plate.parts.sort(); if (it.zep) plate.zep = (plate.zep || 0) + +it.zep; if (it.furi) plate.furi = (plate.furi || 0) + FURI_PTS[it.furi]; snd(s, 'plate'); }
// 絶品: 火が通ってから ZEP_T フレームのうちに火から下ろすと、その品は「絶品」。出すとひと品ごとに ZEP_PTS。強火のままなら（短い間を逃さず下ろすので）ふたつぶん
export const ZEP_T = 100, ZEP_PTS = 10;
function markZep(s, t) {
  const it = t.item;
  if ((it.st === 'cook' || it.st === 'soup') && t.t < ZEP_T && !it.zep) { it.zep = t.high ? 2 : 1; s.zeps = (s.zeps || 0) + 1; fx(s, 'zep', { c: t.c, r: t.r, hi: !!t.high }); snd(s, 'zep'); }
}

const FIRE_AFTER = 300, FIRE_HP = 4, FIRE_SPREAD = 600;
const fits = (t, it) => !it.plate && ((ING[it.k].cook === t.kind && it.st === 'raw') || (t.kind === 'pot' && ING[it.k].soup && it.st === 'chop'));
const inSnd = k => (k === 'pot' ? 'potin' : k === 'fry' ? 'fryin' : 'panin');
// 投げる: 材料（お皿は不可）を向いている先へ。まっすぐ飛んで、最初に当たった台が受けられれば乗る
function catchOk(s, t, it) {
  if (!t || t.fire) return false;
  if (t.kind === 'trash') return true;
  if (t.kind === 'counter') return !t.item || (t.item.plate && canAddToPlate(t.item, it));
  if (t.kind === 'board') return !t.item;
  if (STOVE[t.kind]) return !t.item && fits(t, it);
  return false;
}
function throwTarget(s) {
  const p = s.p; let c = Math.floor(p.x / T), r = Math.floor(p.y / T);
  for (let i = 0; i < COLS; i++) { c += p.fx; r += p.fy; const t = tile(s, c, r); if (!t) return null; if (t.kind !== 'floor') return t; }
  return null;
}
export function throwItem(s) {
  const p = s.p, h = p.hold;
  if (!h) { // 手ぶら: 向いているこんろの火加減を切りかえる（強火は火の通りも焦げるのも HIGH_K 倍はやい）
    const ft = facing(s);
    if (ft && STOVE[ft.kind] && !ft.fire) { ft.high = !ft.high; s.highUsed = (s.highUsed || 0) + 1; snd(s, ft.high ? 'fireUp' : 'fireDown'); fx(s, 'heat', { c: ft.c, r: ft.r, high: ft.high }); fx(s, 'msg', { text: ft.high ? '強火！ 早く火が通り、焦げるのも早い。絶品なら点がふたつぶん' : '火を弱めた' }); }
    return;
  }
  if (h.plate) { fx(s, 'msg', { text: 'お皿は投げられない' }); snd(s, 'no'); return; }
  const t = throwTarget(s);
  if (!catchOk(s, t, h)) { fx(s, 'msg', { text: 'そこには投げられない' }); snd(s, 'no'); return; }
  const tx = (t.c + 0.5) * T, ty = (t.r + 0.5) * T, d = Math.hypot(tx - p.x, ty - p.y);
  (s.flying || (s.flying = [])).push({ it: h, x0: p.x, y0: p.y, c: t.c, r: t.r, t: 0, n: Math.max(6, Math.min(24, Math.round(d / 8))) });
  p.hold = null; s.thrown = (s.thrown || 0) + 1;
  snd(s, 'toss'); fx(s, 'toss', { x: p.x, y: p.y });
}
function flyStep(s) {
  if (!s.flying || !s.flying.length) return;
  for (let i = s.flying.length - 1; i >= 0; i--) {
    const q = s.flying[i]; if (++q.t < q.n) continue;
    s.flying.splice(i, 1);
    const t = tile(s, q.c, q.r), it = q.it;
    if (catchOk(s, t, it)) {
      if (t.kind === 'trash') snd(s, 'trash');
      else if (t.kind === 'counter' && t.item) { addToPlate(s, t.item, it); }
      else { t.item = it; t.t = 0; snd(s, STOVE[t.kind] ? inSnd(t.kind) : 'put'); }
      fx(s, 'catch', { c: q.c, r: q.r });
    } else if (!s.p.hold) { s.p.hold = it; fx(s, 'msg', { text: '先がふさがって、手もとに戻ってきた' }); snd(s, 'pick'); }
    else { fx(s, 'msg', { text: ING[it.k].name + 'を落としてしまった' }); snd(s, 'trash'); }
  }
}

export const HIGH_K = 1.6;
export const TAP_ADD = 9, TAP_GAP = 5, TAP_KEEP = 24, TAP_STEP = 1, TAP_MAXN = 4;
// 勢い: 5連続ごとに IKIOI_T フレーム、歩くのが IKIOI_SPD 倍・切るのが 1/3 速い
export const IKIOI_T = 60 * 12, IKIOI_SPD = 1.2;
const take = (s, k) => { if (left(s, k) !== Infinity) { s.stock[k]--; s.used[k] = (s.used[k] || 0) + 1; } };
export function interact(s) {
  const p = s.p, t = facing(s);
  if (!t) return;
  const h = p.hold;
  const say = text => fx(s, 'msg', { text });
  if (t.fire) {
    if (h) { say('火が出ている！ 手ぶらで叩いて消そう'); snd(s, 'no'); return; }
    t.fire.hp--; snd(s, 'pat'); fx(s, 'pat', { c: t.c, r: t.r });
    if (t.fire.hp <= 0) { t.fire = null; t.item = null; t.t = 0; s.firesOut = (s.firesOut || 0) + 1; snd(s, 'trash'); fx(s, 'smoke', { c: t.c, r: t.r }); fx(s, 'msg', { text: '火を消した！' }); }
    return;
  }
  switch (t.kind) {
    case 'crate':
      if (h && !h.plate && h.k === t.ing && h.st === 'raw') { p.hold = null; if (left(s, t.ing) !== Infinity) { s.stock[t.ing]++; s.used[t.ing]--; } snd(s, 'put'); return; } // 取りすぎたら箱へ戻せる
      if (left(s, t.ing) <= 0) { say(`${ING[t.ing].name}は、もうない`); snd(s, 'no'); return; }
      if (!h) { p.hold = { k: t.ing, st: 'raw' }; take(s, t.ing); snd(s, 'pick'); if (!s.tossHint && !s.thrown && s.served >= 2 && s.f < 60 * 120) { s.tossHint = 1; say('材料は {F} で、向いている先の台や鍋へ投げられる'); } }
      else if (h.plate && ING[t.ing].raw && canAddToPlate(h, { k: t.ing, st: 'raw' })) { take(s, t.ing); addToPlate(s, h, { k: t.ing, st: 'raw' }); }
      else say('手がふさがっている');
      return;
    case 'plates':
      if (!h) { p.hold = { plate: true, parts: [] }; snd(s, 'pick'); }
      else if (h.plate && !h.parts.length) { p.hold = null; snd(s, 'put'); } // 空の皿は棚へもどせる（台がふさがっていても手を空けられる）
      else if (canAddToPlate({ parts: [] }, h)) { const pl = { plate: true, parts: [] }; addToPlate(s, pl, h); p.hold = pl; }
      else say('手がふさがっている');
      return;
    case 'trash':
      if (!h) return;
      if (h.plate) { if (h.parts.length) { h.parts = []; h.zep = 0; h.furi = 0; snd(s, 'trash'); } }
      else { p.hold = null; snd(s, 'trash'); }
      return;
    case 'serve':
      if (!h || !h.plate || !h.parts.length) { say('料理をお皿にのせて出そう'); return; }
      if (s.tsura) return; bringUp(p, q => !!orderFor(s, q)); { const n0 = s.served; serve(s, t); if (s.served > n0) s.tsura = { n: 1, at: s.f + TSURA_GAP, t }; }
      return;
    case 'pot': case 'pan': case 'fry': {
      if (t.toss) land(s, t); if (t.item) markZep(s, t);
      if (!h && t.item) { p.hold = t.item; t.item = null; t.t = 0; snd(s, 'pick'); return; }
      if (h && h.plate && t.item) {
        if (canAddToPlate(h, t.item)) { addToPlate(s, h, t.item); t.item = null; t.t = 0; }
        else say(t.item.st === 'burn' ? '焦げたものはお皿にのせられない' : t.item.st === 'raw' ? 'まだ火が通っていない' : 'そのお皿にはのせられない');
        return;
      }
      if (h && !h.plate && !t.item) {
        if (fits(t, h)) { t.item = h; p.hold = null; t.t = 0; snd(s, inSnd(t.kind)); }
        else say(ING[h.k].soup && h.st === 'raw' ? `${ING[h.k].name}は切ってから鍋へ` : `${STOVE_NAME[t.kind]}には、${COOKED_BY(t.kind)}${t.kind === 'pot' ? '・切った豆腐' : ''}`);
        return;
      }
      if (h && t.item) say(`${STOVE_NAME[t.kind]}がふさがっている`);
      return;
    }
    case 'board':
      if (!h && t.item) { p.hold = t.item; t.item = null; t.t = 0; snd(s, 'pick'); return; }
      if (h && !h.plate && !t.item) { t.item = h; p.hold = null; t.t = 0; snd(s, 'put'); if (ING[h.k].chop && h.st === 'raw' && !s.teach) say('{B} を押し続けるか、連打して切る'); return; }
      if (h && h.plate && t.item) { if (canAddToPlate(h, t.item)) { addToPlate(s, h, t.item); t.item = null; t.t = 0; } else say(t.item.st === 'raw' && ING[t.item.k].chop ? 'まだ切っていない' : 'そのお皿にはのせられない'); return; }
      return;
    case 'kawa': { const no = kawaPut(s, t, n => snd(s, n)); if (no) { say(no); if (h) snd(s, 'no'); } return; }
    case 'juu': { if (!h || !h.plate || !h.parts.length) { say('皿に盛った料理を、お重へつめよう。ちがう品を三つ'); return; } const no = juuPut(s, h, (t, o) => fx(s, t, o), n => snd(s, n), id => RECIPES[id].value); if (no) { say(no); snd(s, 'no'); } else p.hold = null; return; }
    case 'irori': if (h && !h.plate && !t.item) { say('いろりには、皿に盛った料理を置こう。温まると「あつあつ」'); return; } // 皿なら台と同じ
    case 'counter':
      if (!h && t.item) { p.hold = t.item; t.item = null; snd(s, 'pick'); return; }
      if (h && !t.item) { t.item = h; p.hold = null; snd(s, 'put'); if (!s.kasaneHint && whole(h) && s.served >= 2) { s.kasaneHint = 1; say('仕上がった皿は三枚まで重ねて持てる。まとめて出すと「連ね出し」'); } return; }
      if (h && t.item) {
        if (canPile(p, t.item)) { pileUp(p, t.item); t.item = null; snd(s, 'kasane' + p.pile.length); fx(s, 'kasane', { n: p.pile.length + 1 }); return; } // 仕上がった皿どうしは重ねて持つ
        // 皿と材料を合わせる
        if (t.item.plate && !h.plate && canAddToPlate(t.item, h)) { addToPlate(s, t.item, h); p.hold = null; return; }
        if (h.plate && !t.item.plate && canAddToPlate(h, t.item)) { addToPlate(s, h, t.item); t.item = null; return; }
        if (h.plate && t.item.plate && !h.parts.length) { return; }
        say('ここはふさがっている');
      }
      return;
  }
}

// 連ね出し: 出したあとも手もとに注文の皿があれば、トン・トンと続けて出す
function tsuraStep(s) {
  const q = s.tsura, p = s.p; if (!q || s.f < q.at) return; refill(p);
  if (facing(s) !== q.t || !p.hold || !bringUp(p, h => !!h && !!h.plate && !!orderFor(s, h))) { if (q.n > 1) { s.tsuras = (s.tsuras || 0) + 1; s.tsuraBest = Math.max(s.tsuraBest || 0, q.n); } s.tsura = null; return; }
  q.n++; q.at = s.f + TSURA_GAP; const v = TSURA_PTS[Math.min(q.n, TSURA_PTS.length) - 1]; { const o = orderFor(s, p.hold); o.left = Math.max(o.left, o.max * 0.9); } serve(s, q.t); s.ikioi = Math.max(s.ikioi || 0, TSURA_IKI[Math.min(q.n, TSURA_IKI.length) - 1]); // 待たせたぶんの心付けは戻り、勢いがつく
  refill(p); s.score += v; snd(s, 'tsura' + q.n); fx(s, 'tsura', { n: q.n, v, c: q.t.c, r: q.t.r });
}
// 仕上がった皿が台や手もとにあれば、その注文の客はゆっくり待ってくれる（減りが 1/READY_K）
export const READY_K = 4;
function markReady(s) {
  const L = []; for (const q of [s.p.hold, ...s.p.pile]) if (whole(q)) L.push(q.parts.slice().sort().join('|')); for (const t of s.tiles) if (whole(t.item)) L.push(t.item.parts.slice().sort().join('|'));
  for (const o of s.orders.slice().sort((a, b) => (b.ready ? 1 : 0) - (a.ready ? 1 : 0) || a.left - b.left)) { const i = L.length ? L.indexOf(RECIPES[o.id].parts.slice().sort().join('|')) : -1; if (i >= 0) L.splice(i, 1); const on = i >= 0; if (on && !o.ready) fx(s, 'ready', { n: o.n }); o.ready = on; }
}
// いちばん待っている（残りの短い）注文から合うものを探す
function orderFor(s, plate) {
  const key = plate.parts.slice().sort().join('|');
  return s.orders.filter(o => RECIPES[o.id].parts.slice().sort().join('|') === key).sort((a, b) => a.left - b.left)[0];
}
function serve(s, t, it = null) { // it: 川を流れてきた皿
  const p = s.p, h = it || p.hold, cand = orderFor(s, h);
  if (!cand) { fx(s, 'msg', { text: 'その料理の注文は入っていない' }); snd(s, 'no'); return; }
  const rc = RECIPES[cand.id];
  const tsuu = cand.kind === 'tsuu', tsuuHit = tsuu && (h.zep || 0) > 0, tsuuPts = tsuuHit ? rc.value * (cand.tabi ? 2 : 1) : !tsuu && cand.tabi && cand.left > cand.max * 0.4 ? rc.value : 0, showPts = Math.round(rc.value * (taikoK(s) + yamaK(s, rc.foods)));
  if (tsuu) { if (tsuuHit) s.tsuuOk = (s.tsuuOk || 0) + 1; else s.tsuuNg = (s.tsuuNg || 0) + 1; }
  const tip = tsuu && !tsuuHit ? 0 : Math.round(rc.value * (cand.kind === 'kid' ? 1.1 : 0.5) * (cand.left / cand.max));
  s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
  const bonus = s.streak >= 2 ? 4 * Math.min(s.streak - 1, 5) : 0;
  const rushPts = s.rush ? Math.round(rc.value * (RUSH_MUL - 1)) : 0;
  const vipPts = cand.vip ? rc.value : 0;
  const okaPts = cand.kind === 'okawari' ? Math.round(rc.value * 0.5) : 0;
  const grpPts = cand.grp && !s.orders.some(o => o !== cand && o.grp === cand.grp) && !s.grpMissed?.[cand.grp] ? GROUP_BONUS : 0;
  const zepPts = (h.zep || 0) * ZEP_PTS, lastPts = s.last ? LAST_PTS : 0, furiPts = h.furi || 0, hotPts = h.hot ? hotPtsOf(rc.value) : 0;
  const najPts = cand.kind === 'najimi' && s.najimi.fav.includes(cand.id) ? Math.round(rc.value * 0.5) : 0; if (cand.kind === 'najimi') { s.najimi.got = cand.id; fx(s, 'najimiOk', { fav: najPts > 0 }); }
  const likePts = s.like[cand.id] ? Math.round(rc.value * (s.like[cand.id] - 1)) : 0; if (likePts) s.likes = (s.likes || 0) + 1;
  s.score += hotPts + showPts + najPts + likePts + rc.value + tip + bonus + rushPts + vipPts + grpPts + okaPts + zepPts + furiPts + lastPts + tsuuPts; s.served++; s.dishCount[cand.id] = (s.dishCount[cand.id] || 0) + 1; if (cand.kind !== 'najimi' && cand.kind !== 'feast') { const sp = speciesOf(cand.n, cand.vip ? 'vip' : cand.kind); s.kao[sp] = (s.kao[sp] || 0) + 1; } if (cand.vip) s.vips = (s.vips || 0) + 1;
  s.orders = s.orders.filter(o => o !== cand);
  if (!it) p.hold = null;
  if (s.dishCount[cand.id] === 1) fx(s, 'dish', { id: cand.id });
  if (cand.kind === 'offer') fx(s, 'fruit', { i: cand.fr, x: t.c * T + 12, y: t.r * T });
  if (s.streak > 0 && s.streak % (s.st.bustle ? 8 : 4) === 0 && s.hp < s.hpMax) { s.hp++; fx(s, 'hpUp', { c: t.c, r: t.r }); }
  // おかわり: 早く出せた品の少ないふつうの料理は、ときどき同じものをもう一皿（待てる時間は短く、点は1.5倍）。くじは使わない
  if ((cand.kind === '' || cand.kind === 'kid') && !cand.vip && rc.parts.length <= 2 && cand.left / cand.max > 0.5 && (s.served * 7 + cand.n * 3) % 5 === 0 && s.orders.length < MAX_ORDERS && canOrder(s, cand.id)) {
    const pat = Math.round(PATIENCE(rc.parts.length) * 0.6 * s.eff.wait);
    s.orders.push({ id: cand.id, left: pat, max: pat, n: ++orderSeq, vip: false, kind: 'okawari' });
    s.okawari = (s.okawari || 0) + 1; fx(s, 'okawari', { name: rc.name });
  }
  snd(s, 'serve'); if (s.streak >= 2) snd(s, 'streak'); if (s.streak >= 5 && s.streak % 5 === 0) { snd(s, 'hanjo'); s.ikioi = IKIOI_T; s.ikiois = (s.ikiois || 0) + 1; }
  fx(s, 'served', { name: rc.name, pts: rc.value, tip: tip + najPts, naj: najPts > 0, like: likePts, tsuu: tsuu ? (tsuuHit ? tsuuPts : -1) : 0, bonus, oka: okaPts, show: showPts, zep: zepPts, hot: hotPts, furi: furiPts, last: lastPts, streak: s.streak, c: t.c, r: t.r, n: cand.n, id: cand.id, rush: rushPts, vip: vipPts, grp: grpPts, kid: cand.kind === 'kid' });
  if (!s.orders.length) s.nextOrder = Math.min(s.nextOrder, 60);
}
