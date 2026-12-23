// mode.js — ともしび坑道を十日めぐりの一日に合わせる（段 → 坑道、共通の入力・計器、倒れてよい回数は balance.js）
import { newGame, step, applyEff, LEVELS, T } from './sim.js';
import { festLeft, GOALS } from './fest.js';
import { LAST } from './kage.js';
import { K, cx } from './core.js';
import { BOSS } from './bosses.js';
import { createRenderer } from './render.js';
import { SFX } from './sfx.js';
import { B } from '../../core/input.js';
import { bank } from '../../core/audio.js';
import { setShade } from '../../core/art.js';
import { EFF } from '../../effects.js';
import { levelOf } from '../../balance.js';
import { landmarkAt } from './landmark.js';
import { HANG } from './hang.js';
bank('koudou', SFX);

export const NATIVE = [0, 2, 3], NATIVE2 = [5, 1, 4]; // 段 → もとの坑道の番号。NATIVE2 は偶数の周（もみじの切り通し・水晶の鉱脈・夜明けの帰り道）
export function toKeys(b) {
  let k = 0; if (b & B.L) k |= K.L; if (b & B.R) k |= K.R; if (b & B.U) k |= K.U; if (b & B.D) k |= K.D;
  if (b & B.J) k |= K.J; if (b & B.A) k |= K.A; if (b & B.S) k |= K.S; if (b & (B.F | B.B)) k |= K.F; if (b & B.E) k |= K.E; return k;
}
export function create(ctx, cfg, host) {
  setShade(false);
  if (!cfg.rush && (cfg.map || (cfg.stage && cfg.alt))) cfg.goal = cfg.map ? ['もみじの切り通しの主を倒す', '水晶の鉱脈の主を倒す', '夜明けの坂の主を倒す'][cfg.stage] : cfg.stage === 1 ? '炉の奥の主を倒す' : cfg.goal;
  const NO = (cfg.map ? NATIVE2 : NATIVE)[cfg.stage], s = newGame(NO, { alt: !!cfg.alt, eff: EFF.koudou(cfg.eff), fruits: cfg.fruits, have: cfg.have, seed: cfg.seed % 997, lv: levelOf('koudou', cfg.stage, cfg.tier), noKage: cfg.first }), R = createRenderer(ctx); let lastMsg = null, lastBoss = null, deaths = 0, best = 0;
  R.resetLevel(s);
  function fx(e) {
    if (e.t === 'snd') { host.snd(e.n, e.v, e.r); return; }
    if (e.t === 'fruit') host.fruit(e.i); if (e.t === 'food') host.food?.(e);
    if (e.t === 'ring' && e.n === 1 && !api.ringSaid) { api.ringSaid = true; host.toast('狐火の輪くぐり！ 火のともった輪を、消える前に順にくぐろう'); } if (e.t === 'ringAll') host.toast(`輪を${e.n}つくぐりきった！ 体力と狐火が戻った`);
    if (e.t === 'bigboom') host.slow(0.9); if (e.t === 'great') { if (e.first && host.rage) host.rage({ id: e.id, name: e.name }); else host.toast(`大技　${e.name}`); } if (e.t === 'broken') host.slow(0.5);
    R.onFx(s, e);
  }
  function step1(bits) {
    step(s, toKeys(bits)); const q = s.fx; s.fx = []; for (const e of q) fx(e); R.tick(s);
    if (s.msg && s.msg !== lastMsg) { lastMsg = s.msg; host.toast(s.msg.text); }
    if (s.boss && s.boss !== lastBoss && s.arenaT > 68) { lastBoss = s.boss; const b = BOSS[s.boss.type]; if (host.bossIn) host.bossIn({ id: s.boss.type, at: () => (s.boss ? [s.boss.x + s.boss.w / 2 - R.cam.x, s.boss.y + s.boss.h / 2 - R.cam.y] : [240, 135]) }); else host.banner(b.sub, b.name); if (s.lv.hit > 1) host.toast('主の一撃は重い。ハートが二つ減る'); }
    if (s.bossDone && api.bossRest === undefined) { api.bossRest = s.p.hp / s.p.maxHp; host.slow(1.2); if (lastBoss) host.bossDown?.(lastBoss.type); }
    if (s.deaths > deaths) { deaths = s.deaths; if (deaths < s.lives) host.toast(`倒れた。灯籠からやり直す（あと${s.lives - deaths}回）`); }
    best = Math.max(best, s.p.x); if (NO !== NATIVE[cfg.stage] && s.f === 90) host.toast(`分かれ道の先は「${s.def.name}」。いつもと違う坑道だ`); if (s.f % 15 === 0 || s.f === undefined) { const i = landmarkAt(s.def.theme, R.cam.x, 480); if (i >= 0) host.sight?.(`${NO === NATIVE[cfg.stage] ? 'k' : 'u'}${cfg.stage}.${i}`); }
  }
  s.soft = cfg.tier !== 'oni'; s.noFest = !!cfg.rush; if (cfg.rush) { const L = s.L, w = s.w || L.w; let y = L.boss.y; while (y < s.h - 1 && !s.tiles[y * w + L.boss.x]) y++; s.p.x = (L.gateX + 2) * T; s.p.y = y * T - s.p.h - 1; s.p.vy = 0; s.p.hp = Math.max(2, Math.round(s.p.maxHp * cfg.rush.hp)); s.lives = cfg.tier === 'oni' ? 2 : 1; s.enemies.length = 0; s.musubi = cfg.rush.musubi ?? s.musubi; }
  let sign = null, signF = 0; // いま読んでいる立て札と、読みはじめたコマ
  const api = {
    s, R, place: 'koudou', step: step1, draw: () => { setShade(false); R.draw(s); }, refresh: eff => { cfg.eff = eff; applyEff(s, EFF.koudou(eff)); }, fail: () => { if (!s.over) s.over = 'quit'; },
    get over() { return s.over; }, get fest() { return !!s.fest; },
    get hint() { if (s.fest) return !s.over && s.fest.f > 80 && s.fest.f < 460 ? '{青い輪}をくぐると速くなる。{闇だまり}は {A} で斬る' : ''; const hg = s.arena && !s.bossDone && s.arenaT > 200 && !s.hangN && HANG[s.def.theme]; if (hg && s.p.hp > 1) return `{${hg.name}}を斬り落として、主に当てよう`; { if (s.nearSign && s.nearSign !== sign) { sign = s.nearSign; signF = s.f; } if (sign && !s.over && (s.nearSign === sign || s.f - signF < 60 + sign.text.length * 3.4)) return sign.text; } /* 走り抜けても、読みおわる長さは残す */ if (s.p.hp <= 1 && s.musubi > 0 && !s.p.deadT) return '{E} で{おむすび}を食べる'; const kg = s.kage; return kg && kg.st === 'idle' && kg.near && !s.over ? (kg.arm ? 'もう一度 {A} で斬ると、{自分の影}が起きる。22秒 逃げきれば、金の蛍が心をゆるす' : '{A} で斬ると目をさます、{影踏みの石像}。斬らずに通ってもよい') : ''; },
    where: () => (s.boss && s.arena && !s.bossDone ? s.boss.name : `道の${Math.floor(cx(s.p) / (s.L.gateX * T) * 10)}割`),
    hud() {
      const p = s.p, e = s.eff, b = s.boss, chips = []; for (let i = 0; i < s.lives; i++) chips.push({ t: '狐', col: i < s.lives - s.deaths ? '#ffb45a' : '#4a4048' });
      return { hp: p.hp, max: p.maxHp, hearts: true, gauge: [p.meter, 99, p.meter >= 99 ? '#ffd070' : p.meter >= 33 ? '#7cc8ff' : '#5a6a8c', p.meter >= 99 ? '下＋狐火で大輪' : ''], musubi: [s.musubi, e.musubi || 0], chips, happy: s.over === 'win' || s.bossDone, side: s.fest ? [{ t: `あと ${festLeft(s)}`, col: '#ffe28a', px: 10 }, ...(s.fest.run > 4 ? [{ t: `つづけて ${s.fest.run}`, col: '#ffd0a0', px: 7 }] : [])] : s.kage && s.kage.st === 'run' ? [{ t: `影踏み あと ${Math.ceil((LAST - s.kage.t) / 60)}`, col: '#d8b8ff', px: 9 }] : undefined, goal: s.fest ? `灯のぼり　灯 ${s.fest.n}${GOALS[s.fest.got] ? ` / ${GOALS[s.fest.got]}` : ''}` : cfg.goal, prog: s.arena ? 1 : Math.min(1, best / (s.L.gateX * T)), boss: b && !b.dead && s.arenaT > 70 ? { name: b.name, hp: b.hp, max: b.maxHp, phase: b.hp <= b.maxHp / 2 ? 2 : 1 } : null };
    },
    keys: () => s.fest ? [{ k: 'A', t: '斬る' }, { k: 'J', t: '昇る' }, ...(s.ab.dash ? [{ k: 'S', t: '疾駆', off: s.fest.dashCd > 0 }] : [])] : [{ k: 'A', t: '斬る（長押しで大回り）' }, { k: 'J', t: s.ab.djump ? '跳ぶ・空蹴り' : '跳ぶ' }, ...(s.ab.dash ? [{ k: 'S', t: '疾駆', off: !s.p.dashOk || s.p.dashCd > 0 }] : []), { k: 'F', t: '狐火', off: s.p.meter < 33 }, ...(s.eff.musubi ? [{ k: 'E', t: 'おむすび', off: !s.musubi || s.p.hp >= s.p.maxHp }] : [])],
    report: () => (s.over === 'win' ? `倒れた回数 ${s.deaths}` : `道のりの${Math.min(100, Math.floor(best / (s.L.gateX * T) * 100))}% まで進んだ`),
    area: () => LEVELS[NO].name,
  };
  return api;
}
