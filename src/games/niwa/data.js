// data.js — 庭守の庭の数値。番人（塔）・虫・段・御札
export const T = 16, COLS = 26, ROWS = 16, OX = 32, OY = 32; // OX, OY = 庭のまわりの生け垣の幅
export const WW = OX * 2 + COLS * T, WH = OY * 2 + ROWS * T;   // 庭の全体
export const Z = 4 / 3, CW = 360, CH = 202.5, TOP = 24;                  // 画面に映る広さ（庭の単位）
export const VW = WW, VH = WH;                                // garden.js が焼く広さ

export const TOWERS = {
  frog:  { name: 'カエル', desc: '舌で一匹ずつ。飛ぶ虫にも届く', cost: 50, range: 52, rate: 34, dmg: 9, air: true, kind: 'single', color: '#6ab04c', bloom: { name: '大ガマ', desc: '舌が三匹へ届き、弱った虫は丸のみ' } },
  scare: { name: 'かかし', desc: 'まわりの地の虫を遅くする', cost: 45, range: 42, slow: 0.42, air: false, kind: 'aura', color: '#c89a5a', bloom: { name: '見張り大将', desc: '鳴子を鳴らし、虫を立ちすくませる' } },
  hive:  { name: 'ハチの巣', desc: 'まわりごと刺す。飛ぶ虫にも', cost: 80, range: 60, rate: 62, dmg: 12, splash: 22, air: true, kind: 'splash', color: '#f0b030', bloom: { name: '女王の巣', desc: '三つの群れが、いちどに飛ぶ' } },
  mush:  { name: '毒キノコ', desc: '胞子で地の虫を毒に。殻を通す', cost: 85, range: 44, rate: 70, dps: 14, dur: 150, air: false, kind: 'poison', color: '#b060d0', bloom: { name: '月夜茸', desc: '毒で倒れた虫から、毒がうつる' } },
  lens:  { name: 'ひまわり', desc: 'ためた日の光で遠くを焼く', cost: 130, range: 108, rate: 88, dmg: 68, air: true, kind: 'beam', pierce: true, color: '#ffd84a', bloom: { name: '日輪草', desc: '光が虫をつらぬいて、列ごと焼く' } },
};
export const TOWER_KEYS = ['frog', 'scare', 'hive', 'mush', 'lens'];
// となり効果: who の となりに need がいると強くなる
export const BUDDIES = [
  { who: 'hive', need: 'lens', name: '花のそばのハチ', text: '20%早く飛ぶ', rate: 0.8 },
  { who: 'scare', need: 'mush', name: 'くさいかかし', text: '範囲 +25%', range: 1.25 },
  { who: 'lens', need: 'frog', name: 'カエルの見張り', text: '範囲 +12%', range: 1.12 },
  { who: 'frog', need: 'scare', name: 'かかしの友', text: '威力 +20%', dmg: 1.2 },
];
export const LV = { dmg: [1, 1.7, 2.7, 3.2], range: [1, 1.12, 1.25, 1.35], rate: [1, 0.88, 0.76, 0.72], slow: [0.42, 0.52, 0.62, 0.66] };
export function upCost(id, lv) { const c = TOWERS[id].cost; return lv === 1 ? Math.round(c * 0.8) : lv === 2 ? Math.round(c * 1.4) : lv === 3 ? Math.round(c * 1.2) : 0; } // 三段目から先は「開花」。一種につき一体だけ

export const ENEMIES = {
  aphid:  { name: 'アブラムシ', hp: 16, spd: 0.55, dew: 4, r: 4 },
  ant:    { name: 'アリ', hp: 20, spd: 0.9, dew: 4, r: 4 },
  snail:  { name: 'カタツムリ', hp: 62, spd: 0.34, armor: 3, dew: 9, r: 6 },
  cater:  { name: 'イモムシ', hp: 56, spd: 0.44, dew: 7, r: 6, split: 'aphid' },
  moth:   { name: 'ガ', hp: 28, spd: 0.72, fly: true, dew: 6, r: 5 },
  pill:   { name: 'ダンゴムシ', hp: 58, spd: 0.5, armor: 1, dew: 8, r: 5, curl: true },
  beetle: { name: 'カブトムシ', hp: 190, spd: 0.32, armor: 6, dew: 20, r: 7, leak: 3, bump: true },
  kera:   { name: 'ケラ', hp: 32, spd: 0.6, dew: 6, r: 5, burrow: true },
  batta:  { name: 'バッタ', hp: 46, spd: 0.42, dew: 6, r: 5, hop: true },
  kame:   { name: 'カメムシ', hp: 40, spd: 0.54, dew: 8, r: 5, stink: true },
  tento:  { name: 'テントウムシ', hp: 42, spd: 0.5, dew: 7, r: 5, heal: true },
  hachi:  { name: 'ハチ', hp: 24, spd: 0.98, fly: true, dew: 4, r: 4, bump: true },
  gold:   { name: '金色のチョウ', hp: 46, spd: 0.95, fly: true, dew: 30, r: 5, leak: 0, bonusBug: true },
  slug:   { name: 'なめくじ親分', hp: 1500, spd: 0.2, armor: 3, dew: 60, r: 11, boss: true },
  mino:   { name: '蓑かぶりの浪人虫', hp: 1500, spd: 0.21, armor: 3, dew: 60, r: 11, boss: true, mino: true },
  kama:   { name: '鎌入道', hp: 2200, spd: 0.2, armor: 3, dew: 60, r: 11, boss: true, kama: true },
  queen:  { name: '女王バチ', hp: 2100, spd: 0.19, fly: true, dew: 60, r: 11, boss: true, summon: 'hachi' },
};

// 段。path はマス座標の折れ線（外から入り、最後の点が社の灯）。waves は [虫, 数, 間, 遅れ, 道]
export const STAGES = [
  {
    id: 1, name: '朝露の庭', theme: 'day', dew: 110, hp: 2, grow: 0.26, bossK: 1.9, spd: 1.3, gap: 0.65, dewK: 0.7, prep: 60 * 16, boss: 'slug',
    paths: [[[-3, 3], [6, 3], [6, 11], [13, 11], [13, 4], [20, 4], [20, 12], [23, 12]]],
    waves: [
      [['aphid', 7, 42, 0]],
      [['aphid', 6, 34, 0], ['ant', 5, 30, 200]],
      [['ant', 7, 26, 0], ['snail', 3, 80, 90]],
      [['aphid', 10, 24, 0], ['moth', 4, 50, 160]],
      [['cater', 5, 62, 0], ['ant', 7, 26, 240]],
      [['snail', 5, 60, 0], ['moth', 6, 40, 120]],
      [['aphid', 12, 18, 0], ['cater', 5, 56, 120], ['ant', 8, 22, 330]],
      [['slug', 1, 0, 0], ['aphid', 10, 70, 300], ['moth', 5, 110, 420]],
    ],
    gold: 3, pure: 4, bush: [23, 2], frogAt: [12, 7], start: [17, 9], shishi: [10, 9], sasoi: [12, 1],
    deco: [[2, 8, 'rock'], [9, 6, 'pond'], [16, 1, 'tree'], [23, 7, 'tree'], [3, 14, 'flower'], [16, 14, 'flower'], [0, 0, 'tree'], [25, 15, 'tree'], [20, 1, 'sakura'], [1, 11, 'sakura'], [25, 10, 'toro'], [8, 15, 'toro'], [12, 1, 'toro'], [20, 15, 'momiji']],
    view: { sand: [[10.4, 2.1, 2.6, 1.15]], step: [[[14.6, 11.6], [16.4, 9.6], [18, 8.6], [22.6, 10.8]], [[1.4, 6.6], [4.6, 8], [4.8, 10.2]], [[9, 13.4], [12, 13.8], [19, 14.4], [22.8, 13.8]]] },
    // 裏の道すじ: 二周目からは、周ごとに入れかわる
    ura: {
      name: '朝露の庭・裏の道', k: 1, paths: [[[22, -3], [22, 4], [15, 4], [15, 8], [8, 8], [8, 3], [4, 3], [4, 12], [12, 12]]], bush: [1, 6], frogAt: [10, 6], start: [10, 10], shishi: [11, 10], sasoi: [15, 12],
      deco: [[1, 9, 'rock'], [11, 5, 'pond'], [2, 1, 'sakura'], [17, 0, 'tree'], [0, 13, 'tree'], [24, 7, 'tree'], [19, 14, 'momiji'], [24, 12, 'sakura'], [10, 1, 'toro'], [15, 12, 'toro'], [24, 3, 'toro'], [6, 10, 'flower'], [18, 8, 'flower'], [0, 0, 'tree'], [12, 0, 'sakura'], [25, 15, 'tree'], [8, 15, 'toro']],
      view: { sand: [[19.6, 11.2, 2.6, 1.15]], step: [[[17, 6.6], [18.4, 9], [16.4, 10.6], [14.4, 12.6]], [[6, 5], [6.2, 8], [6.6, 10.4]], [[1.2, 7.4], [1.8, 11], [1.6, 14.2], [6, 14.4], [10.4, 14.2]]] },
    },
  },
  {
    id: 5, name: '月夜の大群', theme: 'night', dew: 160, hp: 2.9, grow: 0.33, bossK: 1.7, spd: 1.5, gap: 0.55, dewK: 0.68, prep: 60 * 16, boss: 'queen',
    paths: [
      [[-3, 2], [5, 2], [5, 7], [11, 7], [11, 3], [18, 3], [18, 10], [13, 10], [13, 13], [23, 13]],
      [[4, 18], [4, 12], [8, 12], [8, 7], [11, 7], [11, 3], [18, 3], [18, 10], [13, 10], [13, 13], [23, 13]],
    ],
    waves: [
      [['ant', 9, 28, 0]],
      [['aphid', 10, 24, 0], ['moth', 5, 44, 140]],
      [['kera', 6, 44, 0], ['pill', 6, 50, 60], ['cater', 4, 56, 200]],
      [['hachi', 9, 28, 0], ['snail', 5, 56, 100]],
      [['batta', 7, 42, 0], ['tento', 3, 90, 80], ['pill', 4, 54, 260]],

      [['moth', 9, 30, 0], ['cater', 6, 50, 80], ['kame', 3, 80, 260]],
      [['beetle', 4, 110, 0], ['hachi', 8, 30, 140], ['batta', 5, 44, 340]],
      [['queen', 1, 0, 0], ['ant', 12, 60, 260], ['kera', 6, 110, 400]],
    ],
    gold: 3, pure: 4, bush: [24, 1], frogAt: [10, 5], start: [13, 6], sasoi: [9, 1], river: [[16.4, -4], [15.8, 0.6], [15.1, 3], [14.5, 5.6], [15.3, 8.2], [16.1, 10], [15.9, 13], [17.2, 19]],
    deco: [[1, 5, 'pond'], [21, 7, 'rock'], [13, 0, 'tree'], [1, 14, 'pot'], [24, 9, 'tree'], [9, 14, 'flower'], [21, 1, 'flower'], [0, 0, 'tree'], [24, 4, 'sakura'], [0, 10, 'momiji'], [24, 11, 'toro'], [9, 1, 'toro'], [20, 15, 'ajisai'], [6, 15, 'toro']],
    view: { sand: [[21.6, 10.6, 1.9, 1]], step: [[[12.4, 5.4], [14.4, 6.4], [16.6, 8.6]], [[19.6, 5], [21, 6.4], [23.4, 8.2]], [[9.4, 9.6], [11.6, 11.4], [11.4, 14.4], [16, 15]]] },
    ura: {
      name: '月夜の大群・裏の道', k: 0.83, paths: [
        [[-3, 12], [4, 12], [4, 6], [10, 6], [10, 11], [16, 11], [16, 4], [22, 4], [22, 12]],
        [[16, -3], [16, 1], [8, 1], [8, 3], [4, 3], [4, 6], [10, 6], [10, 11], [16, 11], [16, 4], [22, 4], [22, 12]],
      ], bush: [1, 2], frogAt: [12, 10], start: [14, 6], sasoi: [19, 1], river: [[6.2, -4], [6.4, 0.6], [7, 3], [7.1, 6], [6.4, 8.6], [7.2, 11], [7, 14], [6, 19]],
      deco: [[12, 7, 'pond'], [19, 7, 'rock'], [12, 0, 'tree'], [1, 9, 'pot'], [0, 0, 'tree'], [24, 1, 'sakura'], [19, 9, 'flower'], [2, 14, 'flower'], [0, 6, 'momiji'], [24, 9, 'toro'], [9, 14, 'toro'], [19, 1, 'toro'], [13, 14, 'ajisai'], [25, 15, 'tree'], [18, 14, 'sakura'], [4, 14, 'toro']],
      view: { sand: [[19.2, 7.2, 1.9, 1]], step: [[[11, 13], [14, 13.2], [17.6, 12.8], [20, 12.2]], [[1.2, 3.6], [1.6, 7], [2, 10.4]], [[11.6, 3.4], [13.4, 5.4], [14, 8.6]]] },
    },
  },
];

// 御札: 波のあいだに一つ選ぶ（この日だけ）
export const FUDA = {
  blade: { name: '刃の札', text: '斬りの強さ +30%', max: 4, col: '#ff8a5a' },
  reach: { name: '大振りの札', text: '斬りの広さ +18%\n虫を遠くへ押し返す', max: 2, col: '#ffc05a' },
  fire:  { name: '狐火の札', text: '狐火の強さ +50%\n持てる数 +1', max: 3, col: '#7ac8ff' },
  cheer: { name: '囃子の札', text: '応援の輪 +25%\n番人の手がもっと早く', max: 3, col: '#ff9ac0' },
  guard: { name: '番人の札', text: '番人の強さ +22%', max: 4, col: '#8ad060' },
  dew:   { name: '朝露の札', text: '拾う露 +25%\nいま 露 +40', max: 3, col: '#8ae0ff' },
  kagura: { name: '神楽の札', text: '舞が早くたまる\n夕立の強さ +40%', max: 2, col: '#c8a0ff' },
  heal:  { name: '守りの札', text: '社の守り +3', max: 9, col: '#ff7a8a' },
};
export const FUDA_AT = [1, 3, 5, 7]; // この波を片づけたら札
// 舞のたまり
export const KAGURA = 34;
