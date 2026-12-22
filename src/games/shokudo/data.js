// data.js — 里の食堂の厨房・時の移り変わりの定数（食材と料理は src/foods.js）
import { FOODS, DISHES, STAPLES } from '../../foods.js';
export const T = 24, COLS = 16, ROWS = 9, OX = 48, OY = 42, VW = 480, VH = 270;
export const K = { L: 1, R: 2, U: 4, D: 8, A: 16, B: 32, C: 64, S: 128 }; // A=持つ・置く  B=切る  C=投げる

// 店は一軒。R N T G E は里の食材の箱、1〜8 はその日の品書きに要る食材を並べる箱
export const MAP = [
  '#RNTGE#12345678#',
  '#..............S',
  '#..............S',
  '#..BPP#YYQQ#B..D',
  '#..............D',
  '#..............X',
  '#..####..####..#',
  '#..............#',
  '================',
];
export const CRATES = { R: 'rice', N: 'nori', T: 'tofu', G: 'onion', E: 'egg' };
export const STATIONS = { '#': 'counter', B: 'board', P: 'pot', Y: 'pan', D: 'plates', S: 'serve', X: 'trash', Q: 'fry', '=': 'shelf' };
export const STOVE = { pot: true, pan: true, fry: true };
export const STOVE_NAME = { pot: '鍋', pan: '網', fry: '揚げ鍋' };
export const ING = FOODS, RECIPES = DISHES;
// 部品の名前（材料:状態）。皿にのせられるのはここにあるものだけ
export const PART_NAME = { 'tofu:soup': '味噌汁' };
for (const k in FOODS) { const q = FOODS[k]; if (q.cook) PART_NAME[k + ':cook'] = { pot: '煮た', pan: '焼いた', fry: '揚げた' }[q.cook] + q.name; if (q.chop) PART_NAME[k + ':chop'] = '切った' + q.name; if (q.raw) PART_NAME[k + ':raw'] = q.name; }
Object.assign(PART_NAME, { 'rice:cook': 'ご飯', 'egg:cook': '卵焼き', 'yamaimo:chop': 'とろろ', 'sansai:cook': '山菜天', 'iwana:cook': '焼き魚' });
export const COOKED_BY = kind => Object.values(FOODS).filter(q => q.cook === kind).map(q => q.name).join('・');

export const CHOP_TIME = 150;           // 切るのにかかるフレーム
export const COOK = { pot: 330, pan: 300, fry: 270 }; // 火が通るまで
export const BURN = { pot: 840, pan: 600, fry: 560 }; // 火が通ってから焦げるまで

// 朝・昼・宵（三膳の一日）と、夜の店、満願の膳。cat のら猫が来る / outage 明かりが消える / kinds いろいろな客 / tsuu 食通
export const STAGES = [
  { name: '朝の膳', time: 80, interval: 17, offer: 'onigiri' },
  { name: '昼の膳', time: 95, interval: 16, offer: 'yakko', cat: true, kinds: true },
  { name: '宵の膳', time: 110, interval: 15, offer: 'miso', cat: true, kinds: true, outage: true, tsuu: true },
  { name: '夜の店', time: 120, interval: 13, kinds: true, tsuu: true, night: true },
  { name: '満願の膳', time: 300, interval: 99, night: true, feast: true },
  { name: '大繁盛の日', time: 1800, interval: 13, kinds: true, tsuu: true, night: true, bustle: true },
];
export const NIGHT = 3, FEAST_ST = 4, BUSTLE = 5;
export const BASIC = ['onigiri', 'yakko', 'miso']; // 品書きの食材が切れたときの、いつもの品
export const HEARTS = 6;
export const PATIENCE = n => 2700 + n * 900; // フレーム（部品が多いほど長く待ってくれる）
export const MAX_ORDERS = 4;
void STAPLES;
