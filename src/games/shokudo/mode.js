// mode.js — まかない食堂を十日めぐりの一日に合わせる（朝・昼・宵の三膳を続けて出し、評判の合計で決まる）
import { newGame, step } from './sim.js';
import { K, MEALS, HEARTS, STAGES } from './data.js';
import { createRenderer } from './render.js';
import { SFX } from './sfx.js';
import { B, keyName } from '../../core/input.js';
import { bank } from '../../core/audio.js';
import { setShade } from '../../core/art.js';
import { EFF } from '../../effects.js';
import { LEVEL } from '../../balance.js';
bank('shokudo', SFX);

const LV = LEVEL.shokudo[0], effAt = eff => { const e = EFF.shokudo(eff); e.wait *= LV.wait; e.gap = LV.gap; return e; };
export const GOAL = LV.goal; // 三膳の評判の合計
export function toKeys(b) {
  let k = 0; if (b & B.L) k |= K.L; if (b & B.R) k |= K.R; if (b & B.U) k |= K.U; if (b & B.D) k |= K.D;
  if (b & (B.A | B.J)) k |= K.A; if (b & B.B) k |= K.B; if (b & B.F) k |= K.C; if (b & B.S) k |= K.S; return k;
}
export function create(ctx, cfg, host) {
  setShade(true);
  const R = createRenderer(ctx), scores = [0, 0, 0]; let meal = 0, s = null, wait = 0, over = null, streak = 0, served = 0;
  const total = () => scores.reduce((a, b) => a + b, 0);
  function open(i) {
    meal = i; const m = MEALS[i], hp = s ? Math.min(HEARTS, s.hp + 1) : HEARTS;
    s = newGame(m.stage, cfg.seed % 9973 + i * 131, effAt(cfg.eff), { hp, hpMax: HEARTS, offer: cfg.have[i] ? null : { id: m.offer, fr: i } }); s.fruits = cfg.fruits; s.arts = cfg.eff.a; R.reset(); wait = 0;
    host.banner(STAGES[m.stage].name, m.name);
  }
  open(0);
  function fx(e) {
    if (e.t === 'snd') { host.snd(e.n, e.v); return; }
    if (e.t === 'msg') host.toast(e.text.replace(/\{([A-Z])\}/g, (_, k) => keyName(k)));
    if (e.t === 'fruit') host.fruit(e.i);
    if (e.t === 'offer') host.toast(`お供えの客が来た！ 待たせず「${e.name}」を出すと、実をくれる`);
    if (e.t === 'rush' && e.on) host.toast('混んできた！ いまは点が1.5倍');
    if (e.t === 'outage' && e.on) host.toast('ふっと明かりが消えた。狐火だけがたより');
    if (e.t === 'last') host.toast('まもなく閉める。出せるだけ出そう');
    if (e.t === 'catIn') host.toast('のら猫が入ってきた！ 近づいて追い払おう');
  }
  function step1(bits) {
    if (s.over) {
      if (++wait === 1) {
        served += s.served; streak = Math.max(streak, s.bestStreak);
        if (s.closed) { over = 'lose'; host.toast('客を怒らせすぎた。今日は店じまい……'); }
        else if (meal === 2) { over = total() >= GOAL ? 'win' : 'lose'; s.won = over === 'win'; if (s.won) host.slow(0.6); }
        else host.banner(`${MEALS[meal].name}　評判 ${scores[meal]}`, `つぎは${MEALS[meal + 1].name}`);
      }
      s.f++; if (!over && wait > 130) open(meal + 1); return;
    }
    step(s, toKeys(bits)); scores[meal] = s.score; const q = s.fx.slice(); R.push(q); for (const e of q) fx(e);
  }
  const mmss = () => { const t = Math.ceil(s.timeLeft / 60); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const api = {
    get s() { return s; }, place: 'shokudo', step: step1, draw: () => { setShade(true); R.draw(s); }, refresh: eff => { cfg.eff = eff; s.eff = effAt(eff); s.arts = eff.a; }, fail: () => { if (!over) over = 'quit'; },
    get over() { return over; }, get hint() { return ''; }, scores, where: () => (s.closed ? `${MEALS[meal].name}で店じまい` : `評判 ${Math.floor(total() / 50) * 50}台`),
    hud: () => ({ hp: s.hp, max: HEARTS, hearts: true, gauge: [s.timeLeft, STAGES[s.stage].time * 60, s.last ? '#ff7a4a' : '#ffd070', `${MEALS[meal].name[0]} ${mmss()}`], goal: `評判 ${total()} / ${GOAL}`, prog: total() / GOAL, progCol: total() >= GOAL ? '#8ae878' : '#ffcf60', happy: over === 'win' || s.streak >= 4 }),
    keys: () => [{ k: 'A', t: '持つ・置く・出す' }, { k: 'B', t: '切る' }, { k: 'F', t: s.p.hold ? '投げる' : '火加減' }, ...(s.eff.dash ? [{ k: 'S', t: '疾駆', off: s.p.dashCd > 0 }] : [])],
    report: () => `朝 ${scores[0]}・昼 ${scores[1]}・宵 ${scores[2]}　合計 ${total()}（目あて ${GOAL}）　${served}皿`,
    tips: () => '',
  };
  return api;
}
