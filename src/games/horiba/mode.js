// mode.js — もぐら掘り場を十日めぐりの一日に合わせる（三つの鈴 → 封 → 鐘と大ミミズ、日暮れまで）
import { newGame, step, offer, applyEff, choosePol, maxOil, target, playerRow, K, ZEN_MAX, ZEN_T } from './sim.js';
import { keyName } from '../../core/input.js';
import { cartNear } from './cart.js';
import { festLeft, GOALS } from './fest.js';
import { POL, need, depthM, STAGES, H, SURF, T, Z } from './data.js';
import { createRenderer } from './render.js';
import { polImg } from './icons.js';
import { SFX } from './sfx.js';
import { canDial, dialCost } from './hidokei.js';
import { B } from '../../core/input.js';
import { bank } from '../../core/audio.js';
import { setShade } from '../../core/art.js';
import { EFF } from '../../effects.js';
import { levelOf } from '../../balance.js';
import { sightOf } from '../../sights.js';
bank('horiba', SFX);

const MAP = [[B.L, K.L], [B.R, K.R], [B.D, K.D], [B.J | B.U, K.FLY], [B.A, K.A], [B.B, K.B], [B.S, K.S], [B.F, K.F], [B.E, K.E]];
export const toKeys = b => { let k = 0; for (const [a, q] of MAP) if (b & a) k |= q; return k; };
const mmss = f => { const t = Math.max(0, Math.ceil(f / 60)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

export function create(ctx, cfg, host) {
  setShade(true); const st = STAGES[cfg.stage], s = newGame(cfg.stage, { eff: EFF.horiba(cfg.eff), seed: cfg.seed, fruits: cfg.fruits, have: cfg.have, lv: levelOf('horiba', cfg.stage, cfg.tier), alt: cfg.alt, ura: !!cfg.map }), R = createRenderer(ctx); let raged = false, shown = null, lastMsg = '';
  const NUM = '一二三四五';
  s.noFest = !!cfg.rush; if (cfg.rush) { s.dial = null; const q = s.hall; for (const b of s.suzu) b.got = true; s.bells = 3; s.open = true; s.mobs.length = 0; s.rushPol = 3; s.p.x = (q.c0 + 4) * T; s.p.y = q.r1 * T + 8; s.p.hp = Math.max(1, s.p.maxHp * cfg.rush.hp); s.musubi = cfg.rush.musubi ?? s.musubi; }
  function fx(e) {
    if (e.t === 'snd') { host.snd(e.n, e.v, e.r); return; }
    if (e.t === 'msg') { if (e.text !== lastMsg || s.f > (fx.t || 0) + 120) { host.toast(e.text); lastMsg = e.text; fx.t = s.f; } return; }
    if (e.t === 'coil' && e.first) host.toast('百足が鐘に巻きついた！ 殻が削れない。{A} で三度斬ってはがす'.replace('{A}', keyName('A')));
    if (e.t === 'fruit') host.fruit(e.i); if (e.t === 'food') host.food?.(e);
    if (e.t === 'dugout') { const id = s.ura && !e.k ? 'uh' + s.stage : `h${s.stage}.${e.k}`; host.sight?.(id); host.toast(`${sightOf(id).name}を掘り出した！ 油が満ち、体力が戻った`); }
    if (e.t === 'boss') { if (host.bossIn) host.bossIn({ id: s.st.lord, at: () => [(s.coreAt.c * T - R.cam.x) * Z, (s.coreAt.r * T - R.cam.y) * Z] }); else host.banner('鐘の間', '主があらわれた'); }
    if (e.t === 'win') { host.slow(1.6); host.bossDown?.(s.st.lord); }
    R.onFx(s, e);
  }
  function choose() {
    const p = s.pend; shown = p;
    host.choose({ title: cfg.rush ? '鐘の間の支度' : p.free ? '休み処の石みがき' : '石がたまった', sub: '磨きをひとつ選ぶ（この日だけ効く）', cards: p.cards.map(k => { const q = POL[k], n = s.lv[k] || 0; return { head: q.name, text: q.text, img: polImg(k), color: q.col, tag: q.max < 9 ? `${NUM[n]}の磨き` : '', foot: '' }; }), pick: i => { choosePol(s, i); drain(); shown = null; } });
  }
  function drain() { const q = s.fx; s.fx = []; for (const e of q) fx(e); }
  const api = {
    s, R, place: 'horiba',
    step(bits) { if (s.boss && !raged && s.shell < s.shellMax / 2 && !s.over) { raged = true; host.rage?.({ id: s.st.lord }); } if (!s.pend && s.rushPol > 0) { s.rushPol--; offer(s, true); } if (s.pend) { if (s.pend !== shown) choose(); return; } step(s, toKeys(bits)); drain(); R.tick(s); if (s.over === 'win' && api.bossRest === undefined) api.bossRest = s.p.hp / s.p.maxHp; if (s.pend && s.pend !== shown) choose(); },
    draw() { setShade(true); R.draw(s); },
    refresh(eff) { cfg.eff = eff; applyEff(s, EFF.horiba(eff)); }, fail() { if (!s.over) s.over = 'quit'; },
    get over() { return s.over; }, get fest() { return !!s.fest; },
    get hint() {
      const p = s.p; if (s.over) return ''; if (s.fest) return s.fest.f > 60 && s.fest.f < 420 ? '石は{つながったまま}はじける。横にも下にも掘りまくろう' : ''; if (p.cart) return p.cart.t < 120 ? '{J} で{上}、{↓} で{下}へ曲がる' : ''; if (cartNear(s)) return '{A} で{トロッコ}に乗る。土も岩もつきやぶる'; if (p.hp < p.maxHp * 0.35 && s.musubi > 0) return '{E} で{おむすび}を食べる'; if (p.heat >= ZEN_MAX && !p.zen) return '{B} で{狐掘り}。しばらく一気に掘れる';
      if (s.boss && s.boss.st === 'coil') return '鐘に巻きついた百足を{斬ってはがす}。三度でほどける'; if (s.boss && s.boss.lord === 'komori' && !s.echoed && (s.boss.wav.length || s.boss.st === 'sing')) return '{こだま}が来たら {A} で斬る。{打ち返す}と蝙蝠が落ちてくる'; if (s.boss && s.boss.lord === 'komori' && s.boss.st === 'dizzy') return '蝙蝠が{目を回した}。今のうちに斬る'; if (s.boss && !s.weakN && s.weak && s.weak.age > 0 && s.f % 600 < 360) return s.nBomb > 0 && s.f % 1200 >= 600 ? '{F} の花火玉を{光る割れ目}に当てると、いっぺんに割れる' : s.weak.side ? '殻の{光る割れ目}へ回りこんで掘る。早く割れる' : '{J} で浮いて、上の{光る割れ目}を下へ掘る'; if (s.boss) return s.boss.n < 3 && s.f % 900 < 600 ? '鐘に向かって{掘り続ける}。土煙の立った所から来るので{J}で浮くか離れる' : '';
      if (s.dial && s.dial.t) return '光る土を掘ると{食材}。ぜんぶ掘ればおまけつき。消える前に'; if (canDial(s) && Math.hypot(p.x - s.dial.x, p.y - s.dial.y) < 70) return s.dial.arm ? `もう一度{A}で回す。日暮れまで ${mmss(s.limit - s.f)} が {${mmss(s.limit - s.f - dialCost(s) * 60)}} になる` : `{A} で日時計に触れる。日暮れを{${dialCost(s)}秒}早めて、まわりに{夕映えの食材}`; if (s.f < 420) return '横は{←→}、下は{↓}で掘る。{J} を押すあいだ浮く'; if (s.f < 900 && !s.bells) return '矢じるしの先に{鈴}がある。三つそろうと底の封が解ける'; return '';
    },
    where: () => (s.boss ? '鐘の間' : `鈴${s.bells} ${depthM(playerRow(s))}m`) + (s.over === 'dusk' ? '・日暮れ' : ''),
    hud() {
      const p = s.p, left = s.limit - s.f, low = left < 45 * 60, chips = []; for (let i = 0; i < 3; i++) chips.push({ t: '鈴', col: i < s.bells ? '#ffd45a' : '#5a4a48' }); chips.push({ t: '玉', col: s.nBomb ? '#ff9a5a' : '#5a4a48', n: s.nBomb }); chips.push({ t: '狐', col: p.zen > 0 || p.heat >= ZEN_MAX ? '#ffb45a' : '#6a5a58', n: p.zen > 0 ? '' : p.heat < ZEN_MAX ? `${Math.floor(p.heat / ZEN_MAX * 100)}` : '' });
      const t = target(s), side = s.fest ? [{ t: `あと ${festLeft(s)}`, col: '#ffe28a', px: 10 }] : [{ t: `日暮れまで ${mmss(left)}`, col: low ? (s.f % 40 < 20 ? '#ff8a70' : '#ffd0c0') : '#ffe9c0', px: 8 }, s.dial && s.dial.t ? { t: `夕映え ${s.dial.got}/${s.dial.L.length}　あと ${Math.ceil(s.dial.t / 60)}`, col: '#ffd070', px: 7 } : { t: `石 ${Math.floor(Math.min(1, s.xp / need(s.nPol)) * 100)}%`, col: '#d8e8ff', px: 7 }];
      void t; void ZEN_T;
      return { hp: p.hp, max: p.maxHp, gauge: [p.oil, maxOil(s), '#ffb648', '油'], musubi: [s.musubi, s.eff.musubi], chips, side, happy: s.over === 'win' || !!s.fest, goal: s.fest ? `鐘の余韻　石 ${s.fest.n}${GOALS[s.fest.got] ? ` / ${GOALS[s.fest.got]}` : ''}` : !cfg.rush && s.bells < 3 ? `鈴 ${s.bells}/3　深さ ${depthM(playerRow(s))}m` : cfg.rush ? cfg.goal : s.boss ? `${st.bell}の殻　あと${Math.ceil(s.shell / s.shellMax * 100)}%` : `底の${st.bell}へ　深さ ${depthM(playerRow(s))}m`, prog: Math.min(1, (playerRow(s) - SURF) / (H - 6 - SURF)), boss: s.boss && !s.over ? { name: `${st.bell}の殻`, hp: s.shell, max: s.shellMax, phase: s.shell < s.shellMax / 2 ? 2 : 1 } : null };
    },
    keys: () => (s.p.cart ? [{ k: 'J', t: '上へ曲がる' }] : [{ k: 'A', t: cartNear(s) ? 'トロッコに乗る' : '斬る・掘る' }, { k: 'J', t: '浮く', off: s.p.oil <= 0 }, ...(s.eff.dash ? [{ k: 'S', t: '疾駆', off: s.p.dashCd > 0 }] : []), { k: 'F', t: '花火玉', off: !s.nBomb }, { k: 'B', t: '狐掘り', off: s.p.heat < ZEN_MAX || s.p.zen > 0 }, ...(s.eff.musubi ? [{ k: 'E', t: 'おむすび', off: !s.musubi || s.p.hp >= s.p.maxHp }] : [])]),
    report: () => (s.over === 'win' ? `掘ったます ${s.dug}　残り ${mmss(s.limit - s.f)}` : `${s.over === 'dusk' ? '日が暮れた。' : ''}深さ ${depthM(s.maxRow)}m・鈴 ${s.bells}/3 まで`),
  };
  void T; return api;
}
