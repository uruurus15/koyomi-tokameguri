// mode.js — 里の食堂。昼の一日（朝・昼・宵の三膳）、夜の店、満願の膳を、同じ厨房でまわす
import { CROWD, CROWD_T } from './bustle.js';
import { rankNo, nextRank } from './kurai.js';
import { newGame, step, left } from './sim.js';
import { K, HEARTS, STAGES, NIGHT, FEAST_ST, BUSTLE, ING, RECIPES } from './data.js';
import { createRenderer } from './render.js';
import { SFX } from './sfx.js';
import { facing } from './sim.js';
import { furiOk } from './furi.js';
import { B, keyName } from '../../core/input.js';
import { bank } from '../../core/audio.js';
import { teach, TEACH_N } from './teach.js';
import { setShade } from '../../core/art.js';
import { EFF } from '../../effects.js';
import { LEVEL, levelOf } from '../../balance.js';
import { MEAL } from './meals.js';
import { GRADES, gradeOf, nextOf } from './grade.js';
import { startFest, festStep, festLeft, GOALS } from './fest.js';
import { FEAST, DISHES, kindsOf, gathered } from '../../foods.js';
import { FRUITS } from '../../days.js';
bank('shokudo', SFX);

export const GOAL = LEVEL.shokudo[0].goal; // 三膳の評判の合計
export function toKeys(b) {
  let k = 0; if (b & B.L) k |= K.L; if (b & B.R) k |= K.R; if (b & B.U) k |= K.U; if (b & B.D) k |= K.D;
  if (b & (B.A | B.J)) k |= K.A; if (b & B.B) k |= K.B; if (b & B.F) k |= K.C; if (b & B.S) k |= K.S; return k;
}
// cfg: night 夜の店 / feast 満願の膳 / menu 品書き / stock 蔵の食材 / shop(eff) 店の格の効き目
const SAY = { yama: 1, kodomo: 'のら猫を追い払え！', daiku: '棟梁の火加減！ いまは焦げない', tsukimi: '満月！ 客が待ってくれる', matsuri: ['太鼓！ 点1.3倍', '中の太鼓！ 1.5倍', 'しめの太鼓！ 2倍。出せ！'], tabi: '食通が来た！ 絶品を出せ' };
// 手の皿に合う注文がなくなって、しばらくたったか
let lostT = 0; const lostDish = s => { const h = s.p.hold, lost = h && h.plate && h.parts.length && s.orders.length && !(s.juu && !s.juu.done && !s.juu.off) && !s.orders.some(o => { const L = RECIPES[o.id].parts.slice(); return h.parts.every(q => { const k = L.indexOf(q); if (k < 0) return false; L.splice(k, 1); return true; }); }); if (!lost) { lostT = 0; return false; } if (!lostT || s.f < lostT) lostT = s.f; return s.f - lostT > 100; };
export function create(ctx, cfg, host) {
  setShade(true);
  const gr = { n: -1 }, night = !!cfg.night, feast = !!cfg.feast, bustle = !!cfg.endless, one = night || feast || bustle, V = levelOf(one ? 'night' : 'shokudo', 0, cfg.tier), GOAL = V.goal, days = one ? [bustle ? BUSTLE : feast ? FEAST_ST : NIGHT] : [0, 1, 2];
  const effAt = eff => { let e = EFF.shokudo(eff); if (cfg.shop) e = cfg.shop(e); e.wait *= V.wait; e.gap = V.gap; if (cfg.event) { e.wait *= cfg.event.wait || 1; e.gap *= cfg.event.gap || 1; } return e; };
  const R = createRenderer(ctx), scores = days.map(() => 0), stock = Object.assign({}, cfg.stock), dishes = {}, kao = {}, menu = feast ? FEAST : cfg.menu && cfg.menu.length ? cfg.menu : null; const plus = {}; let meal = 0, s = null, wait = 0, over = null, streak = 0, served = 0, missed = 0, fires = 0, okawari = 0, tsuu = 0, furi = 0;
  const total = () => scores.reduce((a, b) => a + b, 0), have = cfg.have || [];
  function open(i) {
    meal = i; const st = days[i], S = STAGES[st], hp = s ? Math.min(HEARTS, s.hp + 1) : HEARTS;
    s = newGame(st, cfg.seed % 9973 + i * 131, effAt(cfg.eff), { hp, hpMax: HEARTS, menu, stock, like: cfg.like, najimi: cfg.najimi ? { who: cfg.najimi.who, fav: cfg.najimi.fav } : null, ev: !one ? MEAL[i] : night && !bustle && !feast ? cfg.ev : null, gifts: cfg.gifts, ura: !!cfg.map && !one, offer: one || have[i] ? null : { id: S.offer, fr: i } }); s.best = bustle ? cfg.best || 0 : 0; s.fruits = cfg.fruits || []; s.arts = cfg.eff.a; R.reset(); wait = 0; R.noren.lift();
    host.banner(cfg.event ? '今夜の店' : '里の食堂', cfg.event ? cfg.event.name : S.name);
  }
  open(0);
  function fx(e) {
    if (e.t === 'snd') { host.snd(e.n, e.v, e.r); return; }
    if (e.t === 'msg' && (!/\{[A-Z]\}|まとめて出/.test(e.text) || tip(e.text))) host.toast(e.text.replace(/\{([A-Z])\}/g, (_, k) => keyName(k)));
    if (e.t === 'fruit') host.fruit(e.i);
    if (e.t === 'dish') { if (host.dish && !feast && !bustle) host.dish(e.id); }
    if (e.t === 'offer') host.toast(`お供えの客に「${e.name}」を急げ！`);
    if (e.t === 'najimi') host.toast(`${cfg.najimi.name}が来た。「${e.fav ? cfg.najimi.come : `${e.name}をもらおうかな`}」`); if (e.t === 'najimiOk') host.toast(`${cfg.najimi.name}「${e.fav ? cfg.najimi.yum : cfg.najimi.so}」`);
    if (e.t === 'pop' && !furiSaid && !s.teach) { const t = s.tiles.find(t => t.c === e.c && t.r === e.r); if (furiOk(t)) { furiSaid = true; if (tip('鍋ふり')) host.toast(`火が通ったら、拍子に合わせて ${keyName('B')} を三度`); } }
    if (e.t === 'rush' && e.on) host.toast('混雑中！ 点1.5倍');
    if (e.t === 'outage' && e.on) host.toast(e.bolt ? '停電！ 狐火がたより' : '停電！ 狐火がたより');
    if (e.t === 'show' && SAY[e.ev]) host.toast(e.ev === 'yama' ? (e.k ? `差し入れ！ ${ING[e.k].name}×${'〇一二三'[e.n]}。その品は1.2倍` : `山の衆の差し入れ話で、店が沸いた。評判 +${e.pts}`) : e.ev === 'matsuri' ? SAY.matsuri[e.w] : e.haya ? '食通が来た！ 待たせず出せ' : SAY[e.ev]); if (e.t === 'showSoon') host.toast(e.w > 1 ? 'しめの太鼓は2倍！ 皿を用意' : '太鼓が来る！ 皿を用意');
    if (e.t === 'asa' && e.n) host.toast('朝市のおばあさんが、切った野菜を下の台へ届けてくれた'); if (e.t === 'juu') host.toast('下の箱にちがう料理を二皿！'); if (e.t === 'juuDone') host.toast('お重がそろった！ 出前の兄さんが、喜んで持っていった'); if (e.t === 'juuOff') host.toast('お重は、また今度');
    if (e.t === 'last') host.toast('まもなく閉める。出せるだけ出そう');
    if (e.t === 'catIn') host.toast('のら猫を追い払え！');
    if (e.t === 'soldout') host.toast('食材を使いきった。売り切れ御礼！');
  }
  const told = cfg.told || {}, now = {}, tip = t => { const k = t.slice(0, 8); if (now[k]) return false; now[k] = 1; return (told[k] = (told[k] || 0) + 1) <= 3; }; let furiSaid = false; const furiOn = () => { const t = s.over ? null : facing(s); return !!t && (!!t.toss || furiOk(t)); };
  function close() { served += s.served; missed += s.missed; fires += s.fires || 0; okawari += s.okawari || 0; tsuu += s.tsuuOk || 0; furi += s.furiAll || 0; streak = Math.max(streak, s.bestStreak); for (const k in s.kao) kao[k] = (kao[k] || 0) + s.kao[k]; for (const k in s.dishCount) dishes[k] = (dishes[k] || 0) + s.dishCount[k]; for (const it of [s.p.hold, ...s.tiles.map(t => t.item), ...(s.flying || []).map(q => q.it)]) if (it && !it.plate && it.st === 'raw' && left(s, it.k) !== Infinity) stock[it.k] = (stock[it.k] || 0) + 1; } // 手つかずの材料は蔵へ戻る
  function step1(bits) {
    if (s.ura && s.f === 300 && meal === 0) host.sight?.('us0');
    if (s.fest && !over) { s.fx = []; if (festStep(s, toKeys(bits), cfg.festGift || [])) { s.won = true; over = 'win'; } const q = s.fx.slice(); R.push(q); for (const e of q) fx(e); return; }
    if (s.over) {
      if (++wait === 1) {
        close();
        if (feast) { over = s.won ? 'win' : 'lose'; if (s.won) host.slow(0.8); }
        else if (bustle) { over = 'lose'; host.toast('のれんを下ろした。今日はここまで！'); }
        else if (night) { over = s.closed ? 'lose' : 'win'; s.won = !s.closed; if (s.closed) host.toast('客を怒らせすぎた。今夜は早じまい……'); }
        else if (s.closed) { over = 'lose'; host.toast('客を怒らせすぎた。今日は店じまい……'); }
        else if (meal === 2) { const ok = total() >= GOAL; if (ok && !cfg.noFest) { startFest(s); host.banner('おひねりの時間', '三膳、大満足！'); } else { over = ok ? 'win' : 'lose'; s.won = ok; if (ok) host.slow(0.6); } }
        else host.banner(`${s.st.name}　評判 ${scores[meal]}`, `つぎは${STAGES[days[meal + 1]].name}`);
      }
      if (!over && !s.fest) R.noren.hold(meal, wait); s.f++; if (!over && wait > 130) open(meal + 1); return;
    }
    // はじめての厨房: 通算三皿まで、つぎの一手を矢じるしと言葉で出す。最初の一皿が出るまでは、客も日暮れも待ってくれる
    const novice = cfg.teach !== undefined && cfg.teach + served + s.served < TEACH_N; if (novice && cfg.teach + served + s.served === 0 && s.f < 60 * 90) { for (const o of s.orders) o.left = o.max; s.timeLeft++; }
    const r0 = bustle ? rankNo(s.served) : 0; step(s, toKeys(bits)); if (bustle && rankNo(s.served) > r0) host.snd('star'); if (!novice || s.over) s.teach = null; else if (s.f % 5 === 0) s.teach = teach(s); scores[meal] = s.score; if (!one) for (const id in s.dishCount) if (s.dishCount[id] > 0 && !plus[id] && gathered(id)) { plus[id] = 1; host.toast(`弁当の実 +1　${FRUITS[DISHES[id].pow].name}`); } if (!one) { const g = gradeOf(V, total()); if (g > gr.n) { gr.n = g; R.kaku(g); const x = nextOf(V, total()); if (g) { host.toast(`${GRADES[g].name}！`); host.snd('hanjo', 1); } else if (x) { host.snd('hanjo', 0.8); host.toast(`クリア！　評判 ${x[0]} で${GRADES[x[1]].name}`); } } } const q = s.fx.slice(); R.push(q); for (const e of q) fx(e);
  }
  const mmss = () => { const t = Math.ceil(s.timeLeft / 60); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const api = {
    get s() { return s; }, place: 'shokudo', step: step1, draw: () => { setShade(true); R.draw(s); }, refresh: eff => { cfg.eff = eff; s.eff = effAt(eff); s.arts = eff.a; }, fail: () => { if (!over) { close(); over = 'quit'; } },
    get over() { return over; }, get fest() { return !!s.fest; }, get hint() { return s.fest ? (s.fest.f < 420 && !over ? '影の下で{じかに受けとめる}と2倍' : '') : s.teach ? (s.f < 200 && !s.p.hold && !cfg.teach ? '{注文札}の料理を右の台へ' : s.teach.say) : bustle && s.f < 480 ? '{ハートが尽きるまで}出し続けろ' : s.ev === 'yoi' && !s.hots && s.f < 720 ? '{いろり}で温め{あつあつ}を出せ' : lostDish(s) ? '余った皿は{台}か{ごみ箱}へ' : feast && s.f < 600 ? '幻の食材で{五つの膳}を作れ' : ''; }, scores, where: () => (s.closed ? `${s.st.name}で店じまい` : `評判 ${Math.floor(total() / 50) * 50}台`),
    // 店を閉めたあとに蔵へ戻すもの。main がまとめて保存する
    tally: () => ({ missed, fires, streak, okawari, tsuu, furi, score: total(), grade: one ? 0 : Math.max(0, gradeOf(V, total())) }),
    result: () => ({ najimi: s.najimi ? s.najimi.got || null : undefined, stock, dishes, kao, served, score: total(), soldout: !!s.soldout, closed: !!s.closed, won: !!s.won }),
    hud: () => s.fest ? { hp: s.hp, max: HEARTS, hearts: true, side: [{ t: `あと ${festLeft(s)}`, col: '#ffe28a', px: 10 }, ...(s.fest.run > 4 ? [{ t: `つづけて ${s.fest.run}`, col: '#ffd0a0', px: 7 }] : [])], goal: `おひねり ${s.fest.n}${GOALS[s.fest.got] ? ` / ${GOALS[s.fest.got]}` : ''}` } : ({ hp: s.hp, max: HEARTS, hearts: true, gauge: bustle ? [s.rush ? CROWD_T - (s.f % CROWD - CROWD + CROWD_T) : s.f % CROWD, s.rush ? CROWD_T : CROWD - CROWD_T, s.rush ? '#ff7a4a' : '#ffd070', s.rush ? '大入り' : '客足'] : [s.timeLeft, s.st.time * 60, s.last ? '#ff7a4a' : '#ffd070', `${feast ? '膳' : s.st.name[0]} ${mmss()}`],
      goal: bustle ? `出した皿 ${s.served}${(q => q ? ` / ${q[0]}` : '')(nextRank(s.served))}` : feast ? `満願の膳 ${FEAST.length - s.orders.length} / ${FEAST.length}` : night ? `今夜の評判 ${total()}　${s.served}皿` : (q => q ? `評判 ${total()} / ${q[0]}` : `評判 ${total()}　${GRADES[Math.max(0, gradeOf(V, total()))]?.name || 'クリア'}`)(nextOf(V, total())), prog: bustle ? undefined : feast ? 1 - s.orders.length / FEAST.length : night ? undefined : (q => q ? total() / q[0] : 1)(nextOf(V, total())), progCol: ['#ffcf60', '#8ae878', '#ff9ad0', '#ffe070'][gradeOf(V, total()) + 1], happy: over === 'win' || s.streak >= 4 }),
    keys: () => s.fest ? (s.eff.dash ? [{ k: 'S', t: '疾駆', off: s.p.dashCd > 0 }] : []) : [{ k: 'A', t: '持つ・置く・出す' }, { k: 'B', t: furiOn() ? '鍋ふり' : '切る' }, { k: 'F', t: s.p.hold ? '投げる' : '火加減' }, ...(s.eff.dash ? [{ k: 'S', t: '疾駆', off: s.p.dashCd > 0 }] : [])],
    report: () => (bustle ? `${served}皿　評判 ${total()}` : one ? `${served}皿　評判 ${total()}` : `朝 ${scores[0]}・昼 ${scores[1]}・宵 ${scores[2]}　合計 ${total()}（目あて ${GOAL}）${(g => g > 0 ? `　<b>${GRADES[g].name}</b>` : '')(gradeOf(V, total()))}　${served}皿`),
    tips: () => '',
  };
  void ING; void DISHES; void kindsOf;
  return api;
}
