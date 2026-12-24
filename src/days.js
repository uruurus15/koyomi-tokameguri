// days.js — 日程・段・術・実の規則（DOM 非依存・純粋）
export const DAYS = 10;

export const PLACES = {
  shokudo: { name: 'まかない食堂', short: '食堂', lamp: '湯気のしるべ灯', stages: [
    { name: '朝・昼・宵の三膳', give: 'musubi', need: [], goal: '三つの膳を出しきり、里の評判を集める' } ] },
  kairou: { name: '狐火回廊', short: '回廊', lamp: '朱のしるべ灯', stages: [
    { name: '竹林の参道', give: 'dash', need: [], goal: '参道の主をしずめる' },
    { name: '夜の墓所と宵闇の本殿', give: null, need: ['frog', 'musubi'], goal: '本殿の宮司をしずめる' } ] },
  koudou: { name: 'ともしび坑道', short: '坑道', lamp: '底のしるべ灯', stages: [
    { name: '苔むす入口', give: 'djump', need: [], goal: '坑道の奥の主を倒す' },
    { name: '溶鉱の炉', give: 'lamp', need: ['dash', 'djump'], goal: '炉の番人を倒す' },
    { name: '深淵の灯台', give: null, need: ['claw', 'lamp'], goal: '灯台に巣くうものを倒す' } ] },
  niwa: { name: '庭守の庭', short: '庭', lamp: '若葉のしるべ灯', stages: [
    { name: '朝露の庭', give: 'frog', need: [], goal: '虫の群れから社の灯を守りきる' },
    { name: '月夜の大群', give: null, need: ['lamp'], goal: '夜の大群と親玉を追い払う' } ] },
  horiba: { name: 'もぐら掘り場', short: '掘り場', lamp: '土のしるべ灯', stages: [
    { name: '浅い層と小鐘', give: 'claw', need: [], goal: '日暮れまでに小鐘を掘り当てる' },
    { name: '深い闇と眠り鐘', give: null, need: ['lamp', 'djump'], goal: '日暮れまでに眠り鐘を掘り当てる' } ] },
};
export const PLACE_KEYS = Object.keys(PLACES);

export const ARTS = {
  musubi: { name: 'おむすび', from: 'shokudo', how: 'E で食べる（1日2回）', eff: [['坑道・回廊・掘り場', '体力を回復'], ['庭', '里の守りを回復']] },
  dash:   { name: '疾駆', from: 'kairou', how: 'L / Shift / C', eff: [['坑道・庭・食堂', '駆け抜けられるようになる'], ['回廊', '身かわしが長く、2回続けて'], ['掘り場', '土を3マス突き抜ける。そのあいだ無敵']] },
  djump:  { name: '空蹴り', from: 'koudou', how: '空中でもう一度 Space', eff: [['坑道', '二段ジャンプ'], ['掘り場', '浮く力が強くなる']] },
  frog:   { name: 'お供の蛙', from: 'niwa', how: 'いつもついて来る', eff: [['坑道・回廊', '近くの敵を舌で打つ'], ['掘り場', '近くの鉱石を運ぶ'], ['庭', '最初から番人が1体いる']] },
  claw:   { name: '鉄の爪', from: 'horiba', how: 'いつも効く。壁に向かって Space で壁キック', eff: [['坑道', '壁キック'], ['掘り場', 'かたい岩が掘れる'], ['回廊・庭', '斬りが強くなる'], ['食堂', '切るのが速い']] },
  lamp:   { name: '大灯', from: 'koudou', how: 'いつも効く', eff: [['坑道・掘り場', '深い闇が晴れる'], ['回廊', '狐火が1つ増える'], ['庭', '夜の庭が遠くまで見える'], ['食堂', '火の通りが速い']] },
};
export const ART_KEYS = Object.keys(ARTS);

// 実: 場所の段ごとに3つ隠れている。拾えばしくじっても残る
export const FRUITS = {
  inochi: { name: '命の実', color: '#ff6a7a', max: 8, eff: '坑道のハート・回廊と掘り場の体力・庭の守り・食堂の客の気長さ' },
  chikara: { name: '力の実', color: '#ffa040', max: 8, eff: '回廊と庭の斬り・坑道の溜め・掘る力・包丁さばき' },
  ashi: { name: '足の実', color: '#6ad8a0', max: 7, eff: 'どこでも足が速くなる' },
  ki: { name: '気の実', color: '#7ab8ff', max: 7, eff: '坑道と回廊の狐火・掘り場の油・庭の露・火の通り' },
};
export const FRUIT_AT = {
  shokudo: [['ashi', 'inochi', 'ki']],
  kairou: [['chikara', 'inochi', 'ashi'], ['inochi', 'chikara', 'ki']],
  koudou: [['inochi', 'ashi', 'chikara'], ['chikara', 'inochi', 'ashi'], ['ki', 'ashi', 'inochi']],
  niwa: [['ki', 'chikara', 'ashi'], ['inochi', 'ki', 'chikara']],
  horiba: [['chikara', 'ki', 'inochi'], ['ashi', 'chikara', 'ki']],
};

// ---------- 状態 ----------
export function newSave() {
  const clear = {}; for (const k of PLACE_KEYS) clear[k] = 0; // その場所で越えた段の数（周をまたいで残る。最後の段は数えない）
  // stock 蔵の食材 / seen 手にしたことのある食材 / dishes 出した料理 / secrets 段ごとの幻の食材 / rep 店の評判 / bento 明日だけの力 / eve 夜の店を待っている / feast 満願の膳ができた / full 完全踏破
  return { v: 1, loop: 1, day: 1, clear, lit: {}, arts: {}, fruits: {}, log: [], gift: null, won: false, failed: false, stock: {}, seen: {}, dishes: {}, secrets: {}, rep: 0, bento: null, eve: null, feast: false, full: false, foes: {}, marks: {}, oni: {}, wear: 'aka', tier: '', salt: 0, naji: {} };
}
export const stageCount = p => PLACES[p].stages.length;
// 次に挑む段。灯がともった場所は最後の段をもう一度（実を拾いに行ける）
export const nextStage = (sv, p) => Math.min(sv.clear[p], stageCount(p) - 1);
export const missing = (sv, p, st = nextStage(sv, p)) => PLACES[p].stages[st].need.filter(a => !sv.arts[a]);
export const isOpen = (sv, p, st) => st <= nextStage(sv, p); // 越えた段へは、いつでもまた行ける（実と食材の取り残しをなくす）
export const canEnter = (sv, p, st = nextStage(sv, p)) => isOpen(sv, p, st) && missing(sv, p, st).length === 0; // 十一日目は時が止まっていて、何度でも行ける
export const litCount = sv => PLACE_KEYS.filter(p => sv.lit[p]).length;
export const allLit = sv => litCount(sv) === PLACE_KEYS.length;
export const isFinal = sv => sv.day > DAYS;
export const fruitId = (p, st, i) => `${p}${st}.${i}`;
export function fruitCount(sv) {
  const n = { inochi: 0, chikara: 0, ashi: 0, ki: 0 };
  for (const p of PLACE_KEYS) FRUIT_AT[p].forEach((a, st) => a.forEach((k, i) => { if (sv.fruits[fruitId(p, st, i)]) n[k]++; }));
  return n;
}
export const fruitTotal = () => PLACE_KEYS.reduce((a, p) => a + FRUIT_AT[p].flat().length, 0);

// その周の残りの日で五つともせるか（しくじりなしで要る日数。関門の順番は必ず組めることを tests で確かめている）
export const daysNeeded = sv => PLACE_KEYS.reduce((a, p) => a + (sv.lit[p] ? 0 : stageCount(p) - Math.min(sv.clear[p], stageCount(p) - 1)), 0);
export const inTime = sv => daysNeeded(sv) <= DAYS + 1 - sv.day;

export function gainFruit(sv, id) { if (sv.fruits[id]) return false; sv.fruits[id] = 1; return true; }

// 1日を終える。win ならその段を越える。越えた段をもう一度訪ねたときは、日が過ぎるだけ。返り値: { art, lit, rewind, final, roam }
export function endDay(sv, p, win, st = nextStage(sv, p)) {
  const S = PLACES[p].stages[st], out = { place: p, stage: st, win, art: null, lit: false, rewind: false, final: false, roam: false, gift: null };
  if (isFinal(sv)) { out.roam = true; return out; } // 十一日目は日が進まない
  sv.bento = null; // 弁当は一日かぎり
  if (win && st === nextStage(sv, p)) {
    if (S.give && !sv.arts[S.give]) { sv.arts[S.give] = 1; out.art = S.give; }
    if (st === stageCount(p) - 1) { if (!sv.lit[p]) { sv.lit[p] = 1; out.lit = true; } } else sv.clear[p] = st + 1;
  }
  sv.log.push({ d: sv.day, p, st, win: win ? 1 : 0 });
  if (allLit(sv)) { sv.day = DAYS + 1; out.final = true; return out; }
  sv.day++;
  if (sv.day > DAYS) { out.rewind = true; out.lits = { ...sv.lit }; out.gift = rewind(sv); }
  return out;
}
// 暦が巻き戻る
export const GIFT_ORDER = ['koudou', 'kairou', 'horiba', 'niwa'];
export function rewind(sv) {
  sv.loop++; sv.day = 1; sv.lit = {}; sv.log = [];
  // 暦の写し: まだ越えていない段（最後の段は除く）を一つ、越えたことにする
  let g = null;
  const open = GIFT_ORDER.filter(p => sv.clear[p] < stageCount(p) - 1);
  if (open.length) {
    const p = open.find(q => PLACES[q].stages[sv.clear[q]].need.every(a => sv.arts[a])) || open[0], st = sv.clear[p], a = PLACES[p].stages[st].give;
    sv.clear[p]++; if (a) sv.arts[a] = 1;
    g = { place: p, stage: st, art: a };
  }
  sv.gift = g;
  return g;
}
