// mode.js — 狐火回廊を十日めぐりの一日に合わせる（段 → 部屋の並び、共通の入力・計器）
import { yami } from './oyoko.js';
import { HOLD } from './ake.js';
import { getFloor } from './scene.js';
import { newRun, step, chooseBoon, applyOpt, AREAS, KAMAE, canToss, URA_TH } from './sim.js';
import { festOn, GOALS } from './fest.js';
import { K } from './core.js';
import { SPIRITS, SLOT_NAME, RARITY, BOSSES, DUOS, boonText } from './data.js';
import { createRenderer } from './render.js';
import { SFX } from './sfx.js';
import { TAILS } from './nine.js';
import { B } from '../../core/input.js';
import { bank } from '../../core/audio.js';
import { setShade } from '../../core/art.js';
import { EFF } from '../../effects.js';
import { levelOf } from '../../balance.js';
import { dressOf } from './ground.js';
import { TIP } from './bosswork.js';
import { roomSight } from '../../sights.js';
bank('kairou', SFX);

const c = (a, n, fr) => ({ a, n, k: 'combat', fr }), shop = a => ({ a, n: 5, k: 'shop' }), boss = (a, fr) => ({ a, n: 6, k: 'boss', fr });
// 段ごとの道すじ。n は元の部屋の番号（妖の数の予算）
export const PLANS = [
  { plan: [c(0, 0), c(0, 1, 0), c(0, 2), c(0, 3, 1), c(0, 4), shop(0), boss(0, 2)], picks: 0, gold: 0, food: true, toroNeed: 3 },
  { plan: [c(1, 0), c(1, 2, 0), boss(1), shop(2), c(2, 0), c(2, 2, 1), boss(2, 2)], picks: 3, gold: 60, food: true, toroNeed: 2 },
];
export const FINAL = { plan: [c(3, 0), c(3, 1), c(3, 2), shop(3), boss(3)], picks: 2, gold: 60 };
export const AID_MAX = 4, MID = { from: 3, picks: 2, gold: 130 }; // MID = 最終夜に旅の店まで着いたことがあるときの「店の前から」。飛ばした三間ぶんのお守りと銭（ふつうに来ると、お守り2.2・銭190・体力9割で着く）
export function optOf(cfg) {
  const e = EFF.kairou(cfg.eff), P0 = cfg.final ? FINAL : PLANS[cfg.stage], P = cfg.rush || cfg.open ? { ...P0, plan: P0.plan.filter(q => q.k === 'boss').map(q => boss(q.a)), picks: cfg.open ? 0 : 3, gold: 0, food: false } : P0, V = levelOf(cfg.final ? 'final' : 'kairou', cfg.stage, cfg.tier), aid = cfg.final ? Math.min(AID_MAX, cfg.aid || 0) : 0, mid = cfg.final && cfg.mid ? MID : { from: 0, picks: 0, gold: 0 }; // aid = 最終夜に負けた数。しるべ灯の加護
  return Object.assign({}, e, { oni: cfg.tier === 'oni', open: !!cfg.open, plan: P.plan, food: !!P.food, toroNeed: P.toroNeed || 0, from: mid.from, picks: P.picks + aid + mid.picks, gold: P.gold + aid * 40 + mid.gold, have: (cfg.have || []).slice(), fruits: cfg.fruits || [], alt: cfg.alt || false, ura: !!cfg.map, arts: cfg.eff.a, hpK: V.hp, numK: V.num, bossK: V.boss, altK: V.alt, hurtK: V.hurt * (1 - aid * 0.14) });
}
export function toKeys(b) {
  let k = 0; if (b & B.L) k |= K.L; if (b & B.R) k |= K.R; if (b & B.U) k |= K.U; if (b & B.D) k |= K.D;
  if (b & B.A) k |= K.ATK; if (b & B.B) k |= K.SP; if (b & (B.S | B.J)) k |= K.DASH; if (b & B.F) k |= K.CAST; if (b & B.E) k |= K.EAT; if (b & B.Q) k |= K.NINE; return k;
}
const CNUM = '一二三四五六七八九';

export function create(ctx, cfg, host) {
  setShade(false);
  const s = newRun(optOf(cfg), cfg.seed), R = createRenderer(ctx); for (const n of new Set(s.plan.map(q => AREAS[q.a].theme))) getFloor((s.opt.ura && URA_TH[n]) || n); /* 途中で変わる場所の床も、始まる前に描いておく（一枚で0.25秒かかる） */ if (cfg.rush) { s.p.hp = Math.max(1, s.p.maxHp * cfg.rush.hp); s.musubi = cfg.rush.musubi ?? s.musubi; } s.noFest = !!(cfg.rush || cfg.open); let lastRoom = null, lastBanner = null, lastBoss = null, shown = null, hint = '';
  R.resetRoom(s);
  function fx(e) {
    if (e.t === 'snd') { host.snd(e.n, e.v, e.r); if (e.n === 'cast') s.castT = s.timeF; if (e.n === 'eat') s.eatT = s.timeF; return; }
    if (e.t === 'toast') { host.toast(e.text); return; }
    if (e.t === 'fruit') { host.fruit(e.i); } if (e.t === 'food') host.food?.(e);
    if (e.t === 'great') host.rage?.({ id: e.id }); if (e.t === 'saigo') host.rage?.({ id: e.id, name: e.name, v: 'ikari', c: '#ff6a88', d: '#4a0a28' }); if (e.t === 'bossdie') { host.slow(1.25); api.bossRest = s.p.hp / s.p.maxHp; if (lastBoss) host.bossDown?.(lastBoss.id); } if (e.t === 'roomFin') host.slow(0.5);
    R.onFx(s, e);
  }
  // くじとつづらは、場面が進んでから結果の音と知らせを出す（選ぶ画面もそのあと）
  let late = 0; const lateQ = [], drain = () => { const q = s.fx; s.fx = []; let hold = false; for (const e of q) { if (hold && (e.t === 'toast' || e.t === 'snd')) { lateQ.push(e); continue; } if (e.t === 'kuji' || e.t === 'tsuzura') { hold = true; late = e.t === 'kuji' ? HOLD : 20; } fx(e); } };
  function choose() {
    const pend = s.pend, sp = SPIRITS[pend.spirit]; shown = pend;
    host.choose({ title: `<span style="color:${sp.color}">${sp.name}</span>のお守り`, sub: pend.start ? '旅立ちのお守りを選ぶ' : sp.word, img: R.spiritImg(pend.spirit),
      cards: pend.opts.map(o => { const rar = RARITY[o.rar], duo = o.slot === 'duo' ? DUOS[o.duo] : null, cur = o.slot !== 'pas' && !duo && s.boons[o.slot];
        return { color: sp.color, rare: rar.color, kiwa: o.rar === 2 && !duo, pic: duo ? { elems: duo.elems, slot: 'duo' } : { elem: SPIRITS[o.spirit].elem, slot: o.slot }, head: duo ? duo.name : slotName(o.slot, s), tag: duo ? slotName(o.slot, s) : rar.name, duo: !!duo, text: (duo ? duo.text : boonText(o.spirit, o.slot, rar.k)).replace(/ダッシュ/g, dashName(s)).replace(/ダメージ/g, '傷').replace(/術/g, '狐火'), foot: cur ? `今の${SPIRITS[cur.spirit].name}の${slotName(o.slot, s)}（${RARITY[cur.rar].name}）と入れ替え` : o.slot === 'pas' ? '加護は重ねがけできる' : '' }; }),
      pick: i => { chooseBoon(s, i); drain(); shown = null; } });
  }
  let nagiT = 0; // 薙ぎ返しの手引き: 構えは一瞬なので、一度出たら4秒は読めるように残す
  function step1(bits, aim) {
    step(s, toKeys(bits), aim(s.p.x, s.p.y)); drain(); R.tick(s); if (late > 0 && --late === 0) for (const e of lateQ.splice(0)) fx(e);
    if (s.pend && s.pend !== shown && !late) choose();
    if (s.banner && s.banner !== lastBanner) { lastBanner = s.banner; const b = s.banner; host.banner(b.area, b.kind === 'shop' ? '旅の店' : b.kind === 'boss' ? '主の間' : `${CNUM[b.room]}の間`); }
    if (s.room && s.room !== lastRoom && s.room.theme) { lastRoom = s.room; const q = roomSight(s.room.theme, dressOf(s.room, s.roomNo)); if (q) host.sight?.(q.id); }
    if (s.boss && s.boss !== lastBoss && s.boss.spawnT <= 0) { lastBoss = s.boss; const q = BOSSES[s.boss.id]; if (host.bossIn) host.bossIn({ id: s.boss.id, at: () => (s.boss ? [s.boss.x, s.boss.y - 6] : [240, 135]) }); else host.banner(q.sub, q.name); }
    hint = festOn(s) && s.fest.f > 90 && s.fest.f < 480 ? '{A} 提灯を斬る。{B} 薙ぎ' : ''; if (hint) return; const r = s.room; if (!s.kekkaiN && r.kind === 'combat' && !r.open && r.t > 60 && r.t < 360 && s.props.some(o => o.kekkai && !o.dead)) { hint = '紫の{結界柱}を割れ'; return; } if (s.clash) { hint = '{A} 押し返せ！'; return; } if (s.hen) return;
    if (cfg.first && r.kind === 'combat' && !r.open && s.step < 2) { hint = s.step === 0 ? (r.t < 260 ? '{A} 連打で三段斬り' : '{B} 大薙ぎ。まとめて祓う') : r.t < 240 ? '{A} 弾を斬って返せ' : '{F} 狐火。遠くに届く'; if (r.t < 520) return; hint = ''; }
    if (nagiT > 0) nagiT--; else if (!(s.tossN > 1) && s.step > 0 && r.kind === 'combat' && !r.open && s.p.spCd === 0 && s.enemies.some(e => KAMAE.has(e.state) && canToss(e) && Math.hypot(e.x - s.p.x, e.y - s.p.y) < 80)) nagiT = 240; if (r.open || r.kind !== 'combat') nagiT = 0;
    if (nagiT > 0) { hint = '構えた妖は {B} で{薙ぐ}！'; return; }
    if (r.kind === 'shop') { for (const it of r.shop) { if (it.sold || Math.hypot(s.p.x - it.x, s.p.y - it.y) > 20) continue; const nm = it.item === 'heal' ? '回復の団子（体力を半分）' : it.item === 'stone' ? '力の石（与える傷 +10%）' : it.item === 'hpUp' ? '長寿の札（最大体力 +12）' : it.item === 'kuji' ? `おみくじ（大吉ならお守り。あと ${3 - it.n} 回）` : `${SPIRITS[it.spirit].name}のお守り`; hint = `{A} で買う： ${nm}　${it.price}銭`; } if (!hint && r.t < 600) hint = '品の前で買う。奥が主の間'; }
    else if ((s.tails || 0) >= TAILS && s.enemies.some(e => !e.dead) && (s.nines || 0) < 3) hint = '{Q} 九尾の舞！（無敵）'; else if (s.wish && !s.wishes && !s.eclipse && s.boss && !s.boss.dead) hint = '光る{灯}を斬れ！ 仲間が来る'; else if (s.eclipse) hint = '{五つの灯}を斬るか {F} でともせ'; else if (r.open && r.rewardTaken && s.step === 0 && !cfg.final) hint = '鳥居で次の間へ。印はほうび'; else if (r.kind === 'boss' && s.boss && !s.boss.dead && TIP[r.bossId] && r.bossT > 110 && r.bossT < 900 && !s.workN) hint = TIP[r.bossId];
  }
  const api = {
    reached: () => s.step, where: () => (s.boss && !s.boss.dead ? BOSSES[s.boss.id].name : `${s.step + 1}の間`), s, place: 'kairou', step: step1, draw: () => { setShade(false); R.draw(s); }, refresh: eff => { cfg.eff = eff; applyOpt(s, optOf(cfg)); }, get over() { return s.over; }, get fest() { return festOn(s); }, get hint() { return hint; }, get modal() { return !!s.pend; },
    fail: () => { if (!s.over) s.over = 'quit'; },
    hud() {
      const p = s.p, chips = []; for (const slot of ['atk', 'sp', 'dash', 'cast']) { const b = s.boons[slot]; if (b) chips.push({ t: { atk: '斬', sp: '技', dash: '駆', cast: '火' }[slot], col: SPIRITS[b.spirit].color }); } for (const [el, v] of Object.entries(s.pas)) if (v) chips.push({ t: '護', n: v > 1 ? v : 0, col: Object.values(SPIRITS).find(x => x.elem === el).color }); for (let i = 0; i < Object.keys(s.duo).length; i++) chips.push({ t: '組', col: '#c890ff' }); if (p.stones) chips.push({ t: '石', n: p.stones, col: '#c070ff' });
      return { hp: p.hp, max: p.maxHp, flames: [p.castN, p.castMax], steps: [p.dashN, p.dashMax], tails: [s.tails || 0, TAILS], musubi: [s.musubi, s.opt.musubi], chips: festOn(s) ? [] : chips, chipK: p.x < 44 + chips.length * 13 && p.y < 82 ? 0.3 : 1, happy: s.over === 'win', goal: s.fest ? `提灯まつり　${s.fest.n}${GOALS[s.fest.got] ? ` / ${GOALS[s.fest.got]}` : ''}` : cfg.goal, prog: s.step / (s.plan.length - 1), side: festOn(s) ? [{ t: `あと ${Math.ceil(s.fest.left / 60)}`, col: '#ffe28a', px: 10 }, ...(s.fest.run > 4 ? [{ t: `つづけて ${s.fest.run}`, col: '#ffd0a0', px: 7 }] : [])] : [{ t: `銭 ${s.gold}`, col: '#ffdf80' }], boss: s.boss && !s.boss.dead && s.boss.spawnT <= 0 ? { name: BOSSES[s.boss.id].name, hp: s.boss.hp, max: s.boss.maxHp, phase: s.boss.phase, form: s.boss.form, yami: yami(s) } : null };
    },
    scene: () => !!(s.clash || (s.clashWon && s.boss && s.boss.dead)), // 押し合いのあいだは計器をしまう
    keys: () => [{ k: 'A', t: '斬る' }, { k: 'B', t: '薙ぐ', off: s.p.spCd > 0 }, { k: 'J', t: dashName(s), off: s.p.dashN < 1 }, { k: 'F', t: '狐火', off: s.p.castN < 1 }, ...(s.opt.musubi ? [{ k: 'E', t: 'おむすび', off: !s.musubi }] : []), { k: 'Q', t: '九尾の舞', off: (s.tails || 0) < TAILS }],
    area: () => (s.room && { fuji: '藤波の渡り', nagisa: '月の渚' }[s.room.theme]) || AREAS[s.area].name,
  };
  return api;
}
const dashName = s => (s.opt.dashFull ? '疾駆' : '身かわし'); // 術をおぼえる前は、画面の操作の名前と同じ「身かわし」
const slotName = (k, s) => ({ atk: '斬り', sp: '薙ぎ', dash: dashName(s), cast: '狐火', pas: '加護', duo: '組み合わせ' })[k] || SLOT_NAME[k];
