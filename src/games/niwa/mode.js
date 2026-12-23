// mode.js — 庭守の庭を十日めぐりの一日に合わせる
import { newGame, step, applyEff, chooseFuda, kaguraNeed, maxFire, spotCost, canGrow, select, nextWave, K } from './sim.js';
import { FUDA, STAGES, ENEMIES, TOWERS, TOWER_KEYS, upCost } from './data.js';
import { createRenderer } from './render.js';
import { fudaImg } from './icons.js';
import { festLeft, GOALS } from './fest.js';
import { SFX } from './sfx.js';
import { canLight } from './sasoi.js';
import { doneOf, nextRank } from './yoru.js';
import { B, digits, taps } from '../../core/input.js';
import { bank } from '../../core/audio.js';
import { setShade } from '../../core/art.js';
import { EFF } from '../../effects.js';
import { levelOf } from '../../balance.js';
bank('niwa', SFX);
const MAP = [[B.L, K.L], [B.R, K.R], [B.U, K.U], [B.D, K.D], [B.A, K.A], [B.B, K.B], [B.J, K.J], [B.S, K.S], [B.F, K.F], [B.E, K.E], [B.Q, K.Q]];
const toKeys = b => { let k = 0; for (const [a, q] of MAP) if (b & a) k |= q; return k; };

export function create(ctx, cfg, host) {
  const seenTip = {}, tip = (k, t, n = 540) => { const c = seenTip[k] ||= [0, -1]; if (c[0] >= n) return ''; if (c[1] !== s.f) { c[1] = s.f; c[0]++; } return t; }; // 同じ手引きは、合わせて9秒まで。出しつづけると、ほかの手引きが隠れる
  let bossId = '', bossSoon = false, onBar = false; // 札を押した指やボタンを離すまで、斬らない
  setShade(true); const st = STAGES[cfg.stage], s = newGame(cfg.stage, { endless: !!cfg.endless, alt: !!cfg.alt, map: cfg.map ? 1 : 0, eff: EFF.niwa(cfg.eff), seed: cfg.seed, have: cfg.have, lv: levelOf('niwa', cfg.stage, cfg.tier) }), R = createRenderer(ctx, cfg.fruits); let shown = null;
  const NUM = '一二三四五六七八九十';
  function fx(e) {
    if (e.t === 'snd') { host.snd(e.n); return; }
    if (e.t === 'msg') { host.toast(e.text); return; } if (e.t === 'stun' || e.t === 'leak') host.hit?.();
    if (e.t === 'fruit') host.fruit(e.i); if (e.t === 'food') host.food?.(e);
    if (e.t === 'rage' && s.boss) host.rage?.({ id: s.boss.id }); if (e.t === 'bossIn') { bossId = e.id; bossSoon = true; }
    if (e.t === 'bossEnd') { host.slow(1); if (bossId) host.bossDown?.(bossId); }
    if (e.t === 'win') { host.slow(1.6); if (bossId) host.bossDown?.(bossId); }
    R.onFx(s, e);
  }
  function drain() { const q = s.fx; s.fx = []; for (const e of q) fx(e); }
  function choose() { const p = s.pend; shown = p; host.choose({ title: '社の御札', sub: '一枚選んで帯にはさむ（この日だけ効く）', cards: p.cards.map(k => { const q = FUDA[k], n = s.lv[k] || 0; return { head: q.name, text: q.text, img: fudaImg(k), color: q.col, tag: k === 'heal' ? '' : `${NUM[n]}枚目`, foot: '' }; }), pick: i => { chooseFuda(s, i); drain(); shown = null; } }); }
  const calling = () => s.calm && s.wave < st.waves.length;
  const api = {
    s, R, place: 'niwa',
    step(bits, aim) { if (s.map && s.f === 420) host.sight?.('un' + cfg.stage); if (s.pend) { if (s.pend !== shown) choose(); return; } const [px, py] = R.toScreen(s.p.x, s.p.y - 6), tap = taps.reduce((a, [x, y]) => R.slotAt(x, y) || a, 0), d = digits.length ? digits[digits.length - 1] : tap; digits.length = 0; if (tap) onBar = true; if (onBar) { if (bits & B.A) bits &= ~B.A; else onBar = false; } step(s, toKeys(bits), aim ? aim(px, py) : null, d); drain(); R.tick(s); if (R.rankUp(s)) host.snd('bloom'); if (bossSoon && s.boss && s.boss.d > 34) { bossSoon = false; if (host.bossIn) host.bossIn({ id: bossId, at: () => (s.boss ? R.toScreen(s.boss.x, s.boss.y - 10) : [240, 135]) }); else host.banner('灯をかじるもの', ENEMIES[bossId].name); } if (s.over === 'win' && api.bossRest === undefined) api.bossRest = s.rest; if (s.pend && s.pend !== shown) choose(); },
    draw() { setShade(true); R.draw(s, api.cine || 0); },
    refresh(eff) { cfg.eff = eff; applyEff(s, EFF.niwa(eff)); }, fail() { if (!s.over) s.over = 'quit'; },
    get over() { return s.over; }, get fest() { return !!s.fest; },
    get hint() {
      if (s.over) return ''; if (s.fest) return s.fest.f > 90 && s.fest.f < 460 ? (s.eff.dash ? '光を{たどる}。{S} でまとめて' : '光を{たどる}。{A} でも集まる') : ''; if (s.lives <= s.maxLives * 0.4 && s.musubi > 0) return '{E} {おむすび}で守り回復';
      if (s.wave === 0) return s.towers.length < 1 + (s.eff.frog ? 1 : 0) ? '道のそばで {B}：{番人}を置く（{Q}か数字で切替）' : (s.beads && !s.necks ? '{露の玉}を全部拾え' : '{J} で虫を呼ぶ。早いほど露が増える');
      if (s.towers.some(t => t.web > 0) && !(s.boss && s.boss.act === 'tell')) return '巻かれた{番人}は {A}'; if (s.boss && s.boss.id === 'mino' && s.boss.act !== 'tell' && s.boss.coat > 0) return '{蓑}は {A} ではがせ'; if (s.boss && s.boss.id === 'mino' && s.boss.act === 'tell') return s.boss.how === 'ito' ? '足もとの{輪}から出ろ' : '{輪の外}へ';
      if (s.boss && (s.boss.act === 'curl' || s.boss.act === 'slide')) return '{A} で三度{斬って}止めろ'; if (s.boss && s.boss.act === 'topple') return '{いまのうち}に斬れ！';
      if (s.boss && s.boss.act === 'tell') return s.boss.id === 'kama' ? (s.boss.how === 'leap' ? '落ちる{輪の外}へ' : '鎌の{うしろ}へ') : s.boss.id === 'slug' ? '立ち上がったら輪の{外}へ' : '{横}へよけろ';
      if (s.uri && s.uri.mark && !s.uri.got && (s.calm ? s.kagura < kaguraNeed(s) && s.f % 900 < 420 : s.kagura >= kaguraNeed(s))) return s.calm ? '舞がたまったら{しるしの花}へ' : '{しるしの花}のそばで {J} {舞}';
      let q = ''; if (!s.calm && s.kagura >= kaguraNeed(s) && (q = tip('mai', '{J} {舞}で虫を一掃', 720))) return q; if (!s.calm && s.wave > 1 && !s.downs && s.enemies.some(e => e.fly && !e.boss && ENEMIES[e.id].fly)) return '飛ぶ虫は{三段目}か狐火で落とせ'; if (s.calm && s.wave > 0 && s.towers.filter(t => TOWERS[t.id].air).length < 3 && (nextWave(s) || []).some(q => q.fly)) return '次は{飛ぶ虫}。かかし・キノコは無効'; if (s.calm && s.wave > 0 && s.wave < 5 && s.towers.some(t => !t.pal) && !s.towers.some(t => !t.pal && t.lv > 1) && (q = tip('grow', '番人のそばで{B}：{育つ}', 900))) return q; if (s.wave === 1) return '{A} 斬る。{そば}の番人は速くなる'; if (s.shi && s.shi.w >= 1 && !s.shi.n && !s.calm && !s.boss && (q = tip('shi', '{ししおどし}を斬れ！'))) return q; if (s.sui && s.sui.w >= 1 && !s.sui.n && !s.calm && !s.boss && (q = tip('sui', '川上の{水門}を斬れ！橋の虫を流す'))) return q; if (s.bridges && !s.fell && !s.calm && s.wave > 1) return '{橋の上}の虫は三段目で川へ'; if (s.saso && s.saso.lit) return '次は{大群れ}。全部止めれば食材'; if (canLight(s) && s.wave > 2 && !s.saso.n && (q = tip('saso', '{紫のしるし}の灯籠で{大群れ}に挑戦'))) return q; if (s.calm && !s.blooms && s.spot && s.spot.t && s.spot.t.lv === 3 && canGrow(s, s.spot.t)) return `{B} {咲かせる}→${TOWERS[s.spot.t.id].bloom.name}（一種に一体）`; return '';
    },
    where: () => `波${s.wave}/${st.waves.length}`,
    hud() {
      const nuke = !cfg.endless && s.wave > 0 && s.wave <= s.st.pure + 1 && !s.have[2] ? (s.leaks ? `・通した ${s.leaks}` : '・通した 0') : ''; // 五つ目の波まで一匹も通さなければ実がこぼれる。もう破ったかどうかを見せる
      const full = s.kagura >= kaguraNeed(s), side = s.fest ? [{ t: `あと ${festLeft(s)}`, col: '#ffe28a', px: 10 }, ...(s.fest.run > 4 ? [{ t: `つづけて ${s.fest.run}`, col: '#d8ff9a', px: 7 }] : [])] : [{ t: `露 ${Math.floor(s.dew)}`, col: '#b8f0ff', px: 10 }, calling() ? { t: s.wave ? `次の波まで ${Math.ceil(s.cd / 60)}${nuke}` : `虫が来るまで ${Math.ceil(s.cd / 60)}`, col: s.cd < 180 ? '#ffd0a0' : '#ffe9c0', px: 7 } : { t: `${s.saso && s.saso.hot ? '大群れ　' : ''}残り ${s.enemies.length + s.spawnQ.length}匹${nuke}`, col: s.saso && s.saso.hot ? '#ecc8ff' : '#ffe9c0', px: 7 }];
      return { hp: s.lives, max: s.maxLives, gauge: [s.kagura, kaguraNeed(s), full ? '#e8b0ff' : '#b890e8', '舞'], musubi: [s.musubi, s.eff.musubi], chips: [{ t: '火', col: s.fire ? '#7ac8ff' : '#5a4a58', n: s.fire }], side, happy: s.over === 'win' || !!s.fest, goal: s.fest ? `蛍の宴　光 ${s.fest.n}${GOALS[s.fest.got] ? ` / ${GOALS[s.fest.got]}` : ''}` : cfg.endless ? `${st.name}　波 ${s.wave}${(q => q ? ` / ${q[0]}` : '')(nextRank(s))}` : `${st.name}　波 ${s.wave}/${st.waves.length}`, prog: cfg.endless ? (q => q ? Math.min(1, doneOf(s) / q[0]) : 1)(nextRank(s)) : s.wave / st.waves.length, boss: s.boss && !s.over ? { name: ENEMIES[s.boss.id].name, hp: s.boss.hp, max: s.boss.maxHp, phase: s.boss.rage ? 2 : 1 } : null };
    },
    keys: () => { if (s.fest) return [{ k: 'A', t: '斬る' }, ...(s.eff.dash ? [{ k: 'S', t: '疾駆', off: s.p.dashCd > 0 }] : [])]; const q = s.spot, c = spotCost(s); return [{ k: 'A', t: '斬る' }, { k: 'B', t: q && q.t ? (!canGrow(s, q.t) ? '育ちきった' : q.t.lv === 3 ? `咲かせる ${c}` : `育てる ${c}`) : `${TOWERS[TOWER_KEYS[s.sel]].name} ${TOWERS[TOWER_KEYS[s.sel]].cost}`, off: !q || s.dew < c || (q.t && !canGrow(s, q.t)) }, { k: 'Q', t: '切りかえ' }, ...(s.eff.dash ? [{ k: 'S', t: '疾駆', off: s.p.dashCd > 0 }] : []), { k: 'F', t: '狐火', off: !s.fire }, { k: 'J', t: calling() ? '虫を呼ぶ' : '舞', off: !calling() && s.kagura < kaguraNeed(s) }, ...(s.eff.musubi ? [{ k: 'E', t: 'おむすび', off: !s.musubi || s.lives >= s.maxLives }] : [])]; },
    report: () => (s.over === 'win' ? `守り ${s.lives}/${s.maxLives}　追い払った虫 ${s.kills}（うち自分で ${s.myKills}）` : `波 ${s.wave}/${st.waves.length}　追い払った虫 ${s.kills}`),
  };
  void upCost; void maxFire; void select; return api;
}
