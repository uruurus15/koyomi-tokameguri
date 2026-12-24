// sim.js — 1回の挑戦（ラン）の進行。60Hz 固定・DOM 非依存
import { RX0, RX1, RY0, RY1, K, rnd, rint, pick, shuffle, clamp, dist, angTo, angDiff, collideRoom, blocked, circleRect, sight, fx, snd } from './core.js';
import { ENEMIES, BOSSES, AREAS, ROOMS_PER_AREA, SPIRITS, RARITY, BASE_AREAS, DUOS, DUO_P, guardSec, CHAIN_BACK, FOX_BURN, DASH } from './data.js';

import { bag } from '../../foods.js';
import { lordK } from '../../balance.js';
import { startFest, festStep, festSwing } from './fest.js';

import { startClash, clashStep } from './clash.js';
import { startHen, henStep, lamp2, oyokoAI, isForm2, yami, YAMI_DEF, YAMI_ATK } from './oyoko.js';
import { gain, giveBack, startNine, nineStep, steer } from './nine.js';
import { grantWish, wishReady, callWish, wishStep } from './wish.js';
import { setBossRoom, workHit, workStep } from './bosswork.js';
import { madori } from './madori.js';
import { placeKekkai, kekkaiHit, kekkaiDone, inRing, KK } from './kekkai.js';
export { K };

const DOOR_X2 = [168, 312];

// ---------------- 開始 ----------------
// opt: { plan: [{ a: 場所, n: 部屋の番号, k: 'combat'|'shop'|'boss', fr: 実の番号 }], hp, dmg, spd, cast, castK, dash, dashFull, frog, musubi, have: [実を持っているか], alt, picks: 初めに選ぶお守りの数, boons, gold, hpK 妖の体力, numK 妖の数, bossK 主の体力, altK もう一方の主の体力, hurtK 受ける傷 }
export function newRun(opt, seed = 1) {
  const lv = () => 0, meta = {}, maxHp = opt.hp;
  const s = {
    seed: seed >>> 0 || 1, fx: [], f: 0, timeF: 0, prevIn: 0, hitstop: 0, shake: 0,
    opt, plan: opt.plan, step: opt.from || 0, area: 0, roomNo: 0, meta: Object.assign({}, meta), vows: Object.assign({}, meta.vows || {}),
    p: {
      x: 240, y: 232, r: 6, face: -Math.PI / 2, hp: maxHp, maxHp, inv: 0, hurtT: 0, kx: 0, ky: 0,
      dashT: 0, dashAng: 0, dashN: opt.dash, dashMax: opt.dash, dashCd: 0,
      atkT: 0, atkLen: 0, combo: 0, queued: false, swingId: 0, atkAng: 0,
      spT: 0, spCd: 0, spId: 0, castN: opt.cast, castMax: opt.cast, castCd: 0,
      shield: false, revive: lv('revive'), dmgMul: opt.dmg, stones: 0, moving: false,
    },
    boons: { atk: null, sp: null, dash: null, cast: null }, pas: { fire: 0, thunder: 0, frost: 0, guard: 0, moon: 0, wind: 0 }, boonLog: [], duo: {},
    gold: 0, bells: 0, kills: 0, roomsCleared: 0, basket: {},
    enemies: [], bullets: [], shots: [], zones: [], warns: [], picks: [], nums: [], later: [],
    room: null, pend: null, over: null, uid: 1, banner: null, musubi: opt.musubi, picksLeft: opt.picks || 0, eclipse: 0,
    frog: opt.frog ? { x: 226, y: 240, t: 0, face: 1, hop: 0, tg: null } : null,
  };
  s.gold = opt.gold || 0;
  s.area = s.plan[s.step].a; s.roomNo = s.plan[s.step].n;
  enterRoom(s, { kind: s.plan[s.step].k, reward: 'boon', spirit: pickSpirit(s) });
  if (s.picksLeft > 0) { s.picksLeft--; s.pend = offerBoons(s, pickSpirit(s)); s.pend.start = true; }
  return s;
}
// 実を拾って強くなったとき、その場で値を直す
export function applyOpt(s, o) {
  const p = s.p, d = o.hp - s.opt.hp; p.maxHp += d; if (d > 0) p.hp += d; p.dmgMul = o.dmg; p.dashMax = o.dash; const c = o.cast - p.castMax; p.castMax = o.cast; if (c > 0) p.castN += c;
  Object.assign(s.opt, { hp: o.hp, dmg: o.dmg, spd: o.spd, cast: o.cast, castK: o.castK });
}
export function eat(s) {
  const p = s.p; if (s.over || s.pend) return false; if (s.musubi <= 0) { snd(s, 'no'); return false; } if (p.hp >= p.maxHp) { fx(s, 'toast', { text: 'おなかはいっぱい' }); return false; }
  s.musubi--; const h = Math.round(p.maxHp * 0.4); p.hp = Math.min(p.maxHp, p.hp + h); s.nums.push({ x: p.x, y: p.y - 14, v: '+' + h, t: 0, c: '#b8ffc8' }); snd(s, 'eat'); fx(s, 'eat', { x: p.x, y: p.y }); return true;
}

const TRIAL_P = 0.3;
function pickSpirit(s) { return pick(s, Object.keys(SPIRITS)); }

// ---------------- 部屋 ----------------
// 壺: 戦いの部屋に2〜4個。斬るか術の弾で割れて、ときどき銭や体力が出る
function hsh(n) { n = (n ^ 61) ^ (n >>> 16); n = Math.imul(n, 9); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; }
function placeJars(s) {
  const base = (s.seed * 31 + s.area * 7919 + s.roomNo * 104729 + (s.kills || 0) * 613) | 0, out = [];
  const n = 2 + Math.floor(hsh(base) * 3);
  for (let i = 0, k = 1; out.length < n && k < 80; k++) {
    // 壁ぎわに寄せる（まん中は戦う場所）
    const side = Math.floor(hsh(base + k * 17) * 4), u = hsh(base + k * 29);
    const x = side === 0 ? RX0 + 16 : side === 1 ? RX1 - 16 : RX0 + 30 + u * (RX1 - RX0 - 60);
    const y = side === 2 ? RY0 + 16 : side === 3 ? RY1 - 18 : RY0 + 30 + u * (RY1 - RY0 - 60);
    if (blocked(s, x, y, 10) || Math.hypot(x - 240, y - 232) < 50 || out.some(o => Math.hypot(o.x - x, o.y - y) < 26)) continue;
    const roll = hsh(base + k * 53), fire = hsh(base + k * 131) < 0.2;
    out.push({ x, y, r: 7, fire, drop: fire ? null : roll < 0.5 ? 'coin' : roll < 0.62 ? 'heal' : null, n: 1 + Math.floor(hsh(base + k * 71) * 3), v: Math.floor(hsh(base + k * 97) * 3) });
    i++;
  }
  // 腕だめし「火の壺を2つ」が、出ない日のないように: 二部屋目からは、そこまでに（部屋の数−1）個そろっていなければ、壺のひとつを火の壺にする
  s.fireSeen = (s.fireSeen || 0) + out.filter(o => o.fire).length; s.jarRooms = (s.jarRooms || 0) + 1;
  if (s.fireSeen < s.jarRooms - 1 && out.length) { out[0].fire = true; out[0].drop = null; s.fireSeen++; }
  return out;
}
export const FIRE_JAR_R = 46;
// 石灯籠: 斬るか術を当てると火が入り、その部屋のあいだ TORO_CD ごとに近くの妖へ狐火を飛ばす（主人公の味方）
export const TORO_CD = 75, TORO_R = 150;
export const toroDmg = s => 9 + s.area * 5;
function placeToro(s) {
  const base = (s.seed * 17 + s.area * 6151 + s.roomNo * 92821 + (s.kills || 0) * 389) | 0;
  const n = 1 + (hsh(base) < 0.4 ? 1 : 0);
  const spots = [[150, 120], [330, 120], [150, 220], [330, 220], [240, 100], [100, 170], [380, 170]];
  for (let k = 0, got = 0; got < n && k < 20; k++) {
    const [x, y] = spots[Math.floor(hsh(base + k * 37) * spots.length)];
    if (blocked(s, x, y, 12) || s.props.some(o => Math.hypot(o.x - x, o.y - y) < 40) || Math.hypot(x - 240, y - 232) < 60) continue;
    s.props.push({ x, y, r: 8, toro: true, lit: false, t: 0 }); got++;
  }
}
// 針の床: 3部屋目から戦いの部屋に1〜2枚（場所と位相は hsh）。SPK_P フレームのうち SPK_WARN からきらめき、SPK_UP から針が立つ。
// 立っているあいだ、上にいる主人公に傷（ダッシュ中は平気）、浮かない妖にも大きな傷（針が立つ1回につき1度、ボスは別）
export const SPK_P = 200, SPK_WARN = 110, SPK_UP = 150, SPK_H = 15;
export const spkDmg = s => 6 + s.area * 2, spkEDmg = s => 26 + s.area * 9;
const SPK_FLOAT = { wisp: 1, wari: 1, lantern: 1, kagebun: 1 };
function placeSpikes(s) {
  const base = (s.seed * 23 + s.area * 7307 + s.roomNo * 81233 + (s.kills || 0) * 211) | 0, out = [];
  const n = 1 + (hsh(base) < 0.5 ? 1 : 0);
  const spots = [[110, 95], [370, 95], [110, 205], [370, 205], [240, 120], [175, 160], [305, 160], [240, 80]];
  for (let k = 0; out.length < n && k < 24; k++) {
    const [x, y] = spots[Math.floor(hsh(base + k * 41) * spots.length)];
    if (blocked(s, x, y, SPK_H + 2) || blocked(s, x - SPK_H, y - SPK_H, 2) || blocked(s, x + SPK_H, y + SPK_H, 2) || blocked(s, x - SPK_H, y + SPK_H, 2) || blocked(s, x + SPK_H, y - SPK_H, 2)) continue;
    if (out.some(o => Math.hypot(o.x - x, o.y - y) < 60) || s.props.some(o => Math.abs(o.x - x) < SPK_H + 10 && Math.abs(o.y - y) < SPK_H + 10) || Math.hypot(x - 240, y - 232) < 70) continue;
    out.push({ x, y, ph: Math.floor(hsh(base + k * 59) * SPK_P), id: 0 });
  }
  return out;
}
export const spkPhase = (s, o) => (s.room.t + o.ph) % SPK_P;
const onSpk = (o, x, y, r) => Math.abs(x - o.x) < SPK_H + r * 0.4 && Math.abs(y - o.y) < SPK_H + r * 0.4;
function spikeStep(s) {
  const p = s.p;
  for (const o of s.spikes) {
    const ph = spkPhase(s, o);
    if (ph === SPK_UP) { o.id++; fx(s, 'spikeUp', { x: o.x, y: o.y }); if (Math.hypot(p.x - o.x, p.y - o.y) < 220) snd(s, 'spike'); }
    if (ph < SPK_UP) continue;
    if (onSpk(o, p.x, p.y, 4) && hurtPlayer(s, spkDmg(s), o.x, o.y)) { s.spkHurt = (s.spkHurt || 0) + 1; s.why = 'spike'; }
    for (const e of s.enemies) {
      if (e.dead || e.isBoss || e.spawnT > 0 || SPK_FLOAT[e.id] || e.spk === o.id + o.x * 1000 || !onSpk(o, e.x, e.y, e.r)) continue;
      e.spk = o.id + o.x * 1000; s.spkHits = (s.spkHits || 0) + 1; fx(s, 'spikeHit', { x: e.x, y: e.y });
      hit(s, e, spkEDmg(s), 'spike', 0);
    }
  }
}
function lightToro(s, o) {
  if (o.lit) return;
  o.lit = true; o.t = TORO_CD - 20; s.toros = (s.toros || 0) + 1;
  const need = s.opt.toroNeed; // 隠し: 段のあいだに石灯籠を決まった数ともすと、天狗ぐるみがはぜる
  if (need && s.room.kind === 'combat' && s.toros <= need) { if (s.toros < need) fx(s, 'toast', { text: `石灯籠 ${s.toros}/${need}` }); else { s.picks.push({ kind: 'food', k: 'kurumi', n: 1, x: o.x, y: o.y + 14, r: 9, t: 0 }); fx(s, 'toast', { text: '灯籠の火に、天狗ぐるみがはぜて落ちた' }); snd(s, 'orb'); } }
  fx(s, 'toroLit', { x: o.x, y: o.y }); snd(s, 'cast');
}
function toroStep(s) {
  for (const o of s.props) {
    if (!o.toro || !o.lit) continue;
    if (++o.t < TORO_CD) continue;
    let best = null, bd = TORO_R;
    for (const e of s.enemies) { if (e.dead || e.spawnT > 0) continue; const d = Math.hypot(e.x - o.x, e.y - o.y) - e.r; if (d < bd) { bd = d; best = e; } }
    if (!best) continue;
    o.t = 0; s.toroHits = (s.toroHits || 0) + 1;
    fx(s, 'toroBolt', { x1: o.x, y1: o.y - 10, x2: best.x, y2: best.y });
    hit(s, best, toroDmg(s), 'toro', 1.2);
  }
}
function breakJar(s, o) {
  if (o.kekkai) { kekkaiHit(s, o, unwind); return; }
  if (o.lamp !== undefined && o.lit) { if (wishReady(s, o)) callWish(s, o, hit); return; }
  if (o.shade || o.drum) { workHit(s, o, hit); return; } if (o.home && (!s.boss || s.boss.dead)) return; if (o.home) s.workN = (s.workN || 0) + 1;
  if (o.toro) { lightToro(s, o); return; }
  o.dead = true; s.jars = (s.jars || 0) + 1;
  fx(s, 'jar', { x: o.x, y: o.y, fire: o.fire }); snd(s, 'jar');
  if (o.fire) { // 火の壺: 爆ぜて、まわりの妖に傷と火（主人公には当たらない）。近くの壺もつられて割れる
    s.fireJars = (s.fireJars || 0) + 1;
    fx(s, 'blast', { x: o.x, y: o.y, el: 'fire', r: FIRE_JAR_R }); snd(s, 'boom'); s.shake = Math.max(s.shake, 8); s.hitstop = Math.max(s.hitstop, 4);
    for (const e of s.enemies) if (!e.dead && e.spawnT <= 0 && Math.hypot(e.x - o.x, e.y - o.y) < FIRE_JAR_R + e.r) { hit(s, e, 30 + s.area * 8, 'blast', 3.5); if (!e.dead) burn(e, 4); }
    for (const q of s.props) if (!q.dead && !(q.toro && q.lit) && Math.hypot(q.x - o.x, q.y - o.y) < FIRE_JAR_R) breakJar(s, q);
  }
  if (o.drop === 'coin') for (let i = 0; i < o.n; i++) { const a = i / o.n * 6.28 + o.x; s.picks.push({ kind: 'coin', x: o.x, y: o.y, r: 4, t: 0, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6 }); }
  else if (o.drop === 'heal') s.picks.push({ kind: 'heal', small: true, x: o.x, y: o.y, r: 7, t: 0 });
}

export const LAMPS = [[240, 66], [98, 122], [382, 122], [150, 218], [330, 218]];
export const URA_TH = { bamboo: 'fuji', grave: 'nagisa' }; // 裏の参道（偶数の周）
function enterRoom(s, door) {
  const A = AREAS[s.area];
  const lay = door.kind === 'combat' ? madori(s, rnd(s)) : [];
  s.room = {
    kind: door.kind, reward: door.reward, spirit: door.spirit, theme: (s.opt.ura && URA_TH[A.theme]) || A.theme, trial: !!door.trial, horde: !!door.horde,
    obs: lay.map(([x, y, w, h]) => ({ x, y, w, h, kind: pick(s, [0, 1, 2]) })),
    waves: [], wave: 0, waveT: 0, cleared: false, doors: [], open: false, rewardTaken: false, t: 0, shop: [],
  };
  s.enemies = []; s.bullets = []; s.shots = []; s.zones = []; s.warns = []; s.picks = []; s.later = []; s.boss = null;
  s.props = door.kind === 'combat' ? placeJars(s) : [];
  if (door.kind === 'combat' && s.roomNo >= 1) placeToro(s);
  if (door.kind === 'combat') placeKekkai(s, hsh);
  s.spikes = door.kind === 'combat' && s.roomNo >= 2 ? placeSpikes(s) : [];
  const p = s.p;
  p.x = 240; p.y = 232; p.dashT = 0; p.atkT = 0; p.spT = 0; p.kx = p.ky = 0; p.inv = Math.max(p.inv, 30);
  if (door.kind === 'combat') {
    const budget = A.budget[s.roomNo] * (s.opt.numK || 1) * (1 + 0.04 * s.roomNo) * (door.trial ? 1.45 : 1);
    if (door.trial) fx(s, 'toast', { text: '試しの鳥居：勝てば上等のお守り' });
    s.room.waves = door.horde ? planHorde(s) : planWaves(s, budget);
    if (door.horde) { s.hordes = (s.hordes || 0) + 1; fx(s, 'toast', { text: '百鬼夜行：祓って銭を稼げ' }); }
  } else if (door.kind === 'shop') {
    s.room.shop = [
      { x: 150, y: 132, item: 'heal', price: 40, sold: false },
      { x: 210, y: 132, item: 'boon', price: 110, sold: false, spirit: pickSpirit(s) },
      { x: 270, y: 132, item: 'stone', price: 85, sold: false },
      { x: 330, y: 132, item: 'hpUp', price: 75, sold: false },
      { x: 390, y: 132, item: 'kuji', price: 25, sold: false, n: 0 },
    ];
    s.room.cleared = true; s.room.rewardTaken = true; openDoors(s);
  } else if (door.kind === 'boss') {
    s.room.bossT = 0;
    { let id = A.boss; if (A.alt) { const L = s.alts || (s.alts = {}); if (L[s.area] == null) L[s.area] = !!s.opt.alt; if (L[s.area]) id = A.alt; } setBossRoom(s, id); }
    if (A.boss === 'yoko') s.props = LAMPS.map(([x, y], i) => ({ x, y, r: 8, toro: true, lit: !s.opt.open, lamp: i, t: i * 15 }));
  }
  s.banner = { area: A.name, room: s.step, kind: door.kind, t: 120 };
  if (s.frog) { s.frog.x = p.x - 14; s.frog.y = p.y + 8; s.frog.tg = null; }
}

// 百鬼夜行: 弱い妖の群れが4波、1波に9〜11匹（次の波は残り3匹で来る）
function planHorde(s) {
  const A = AREAS[s.area], weak = A.enemies.filter(id => ENEMIES[id].cost <= 1.5), mid = A.enemies.filter(id => ENEMIES[id].cost === 2);
  const waves = [];
  for (let w = 0; w < 4; w++) {
    const list = []; const n = 9 + Math.floor(rnd(s) * 3) + Math.min(2, s.area);
    for (let i = 0; i < n; i++) list.push(pick(s, weak.length ? weak : A.enemies));
    if (mid.length && w >= 1) list.push(pick(s, mid));
    waves.push(list);
  }
  return waves;
}
function planWaves(s, budget) {
  const A = AREAS[s.area];
  const nW = budget >= 12 ? 3 : 2, waves = [];
  for (let w = 0; w < nW; w++) {
    let b = budget / nW * (w === nW - 1 ? 1.25 : 0.9);
    const list = [];
    while (b > 0.9 && list.length < 7) {
      const ok = A.enemies.filter(id => ENEMIES[id].cost <= b + 0.5);
      if (!ok.length) break;
      const id = pick(s, ok);
      list.push(id); b -= ENEMIES[id].cost;
    }
    waves.push(list);
  }
  return waves;
}

function freeSpot(s, r, far, tries = 60) {
  for (let i = 0; i < tries; i++) {
    const x = RX0 + 20 + rnd(s) * (RX1 - RX0 - 40), y = RY0 + 20 + rnd(s) * (RY1 - RY0 - 60);
    if (blocked(s, x, y, r + 4)) continue;
    if (far && Math.hypot(x - s.p.x, y - s.p.y) < far) continue;
    return { x, y };
  }
  return { x: 240, y: 110 };
}

function spawnEnemy(s, id, at, delay = 50) {
  const d = ENEMIES[id], A = AREAS[s.area];
  const pos = at || freeSpot(s, d.r, 95);
  const vh = (s.vows.tough ? 1.35 : 1) * (s.opt.hpK || 1), vd = 1, vs = s.vows.swift ? 1.2 : 1;
  const e = {
    uid: s.uid++, id, x: pos.x, y: pos.y, r: d.r, hp: Math.round(d.hp * A.hpMul * vh), maxHp: Math.round(d.hp * A.hpMul * vh), spd: d.speed * vs, dmg: Math.round(d.dmg * A.dmgMul * vd),
    ai: d.ai, t: rint(s, 0, 60), state: 'idle', spawnT: delay, flash: 0, kx: 0, ky: 0, burn: 0, burnDps: 0, burnAcc: 0, frost: 0, frostK: 0, hitSwing: -1, hitSp: -1, heavy: !!d.heavy, gold: d.gold,
  };
  // 金色の妖: 部屋にひとりまで。体力が多く、倒すと銭・鈴・団子を落とす
  if (!at && s.room && s.room.kind === 'combat' && !s.room.elite && (s.room.trial || rnd(s) < 0.1 + 0.05 * s.area)) {
    s.room.elite = true; e.elite = true;
    e.hp = e.maxHp = Math.round(e.maxHp * 2.3); e.dmg = Math.round(e.dmg * 1.15); e.spd *= 1.1; e.gold = e.gold * 4 + 2;
  }
  s.enemies.push(e);
  return e;
}

function spawnBoss(s) {
  const A = AREAS[s.area];
  let id = A.boss;
  if (A.alt) { const alts = s.alts || (s.alts = {}); if (alts[s.area] == null) alts[s.area] = !!s.opt.alt; if (alts[s.area]) id = A.alt; }
  const d = BOSSES[id], bk = (id === A.alt && s.opt.altK) || s.opt.bossK || 1, hp = Math.round(d.hp * bk * lordK(id, 'hp'));
  const e = {
    uid: s.uid++, id, isBoss: true, x: 240, y: 100, r: d.r, hp, maxHp: hp, spd: 0, dmg: d.dmg, ai: id, t: 60, state: 'idle', spawnT: 60, flash: 0, kx: 0, ky: 0,
    burn: 0, burnDps: 0, burnAcc: 0, frost: 0, frostK: 0, hitSwing: -1, hitSp: -1, heavy: true, gold: 0, alpha: 1, phase: 1,
  };
  s.enemies.push(e);
  s.boss = e;
  snd(s, 'roar'); s.shake = 14;
}

function openDoors(s) {
  const r = s.room;
  r.open = true;
  const nx = s.plan[s.step + 1];
  if (!nx) r.doors = [{ x: 240, kind: 'home' }];
  else if (nx.k === 'combat') {
    const pool = ['boon', 'boon', 'boon', 'gold', 'heal', 'stone'].concat(s.step >= 1 ? ['tsuzura'] : []);
    const a = pick(s, pool);
    let b = pick(s, pool); let guard = 0;
    while (b === a && a !== 'boon' && guard++ < 10) b = pick(s, pool);
    const sa = pickSpirit(s); let sb = pickSpirit(s); guard = 0;
    while (a === 'boon' && b === 'boon' && sb === sa && guard++ < 10) sb = pickSpirit(s);
    r.doors = [{ x: DOOR_X2[0], kind: 'combat', reward: a, spirit: sa }, { x: DOOR_X2[1], kind: 'combat', reward: b, spirit: sb }];
    // 百鬼夜行: 3部屋目から、ときどき試しでない方の鳥居が群れの部屋になる
    if (s.step >= 2 && rnd(s) < 0.2) { const d = r.doors[rnd(s) < 0.5 ? 0 : 1]; d.horde = true; }
    // 試しの鳥居: ときどき片方がお守りの試しになる
    if (s.step >= 1 && rnd(s) < TRIAL_P) { const d = r.doors[rnd(s) < 0.5 ? 0 : 1]; d.reward = 'boon'; d.trial = true; if (d.spirit === r.doors[0].spirit && d === r.doors[1] && r.doors[0].reward === 'boon') d.spirit = pickSpirit(s); }
    for (const d of r.doors) if (d.trial) d.horde = false;
  } else r.doors = [{ x: 240, kind: nx.k }];
  snd(s, 'door');
}

// ---------------- 毎フレーム ----------------
const FIO = s => ({ fx: (t, o) => fx(s, t, o), snd: n => snd(s, n) });
export function step(s, input, aim) {
  s.fx = [];
  const P = input & ~s.prevIn; s.prevIn = input;
  if (s.over || s.pend) return;
  if (s.hitstop > 0) { s.hitstop--; return; }
  s.f++; s.timeF++;
  if (s.shake > 0) s.shake--;
  if (s.banner && --s.banner.t <= 0) s.banner = null;
  for (let i = s.later.length - 1; i >= 0; i--) { const l = s.later[i]; if (--l.t <= 0) { s.later.splice(i, 1); l.f(); } }
  const r = s.room; r.t++; if (s.clash) { clashStep(s, input, P); return; } if (s.hen) { henStep(s); return; }
  if (P & K.EAT) eat(s); if (P & K.NINE && startNine(s)) return;
  if (s.p.nine > 0) { nineStep(s); updatePlayer(s, input & (K.L | K.R | K.U | K.D), 0, aim); } else updatePlayer(s, input, P, aim);
  if (s.frog) frogStep(s); if (s.fest && !s.fest.end) festStep(s, FIO(s));
  if (r.kind === 'boss' && !r.cleared) { if (r.bossId === 'yoko') lampStep(s); else workStep(s); }
  // 波
  if (r.kind === 'combat' && !r.cleared) {
    toroStep(s); if (s.spikes && s.spikes.length) spikeStep(s);
    r.waveT++;
    const alive = s.enemies.filter(e => !e.dead).length;
    if (r.wave < r.waves.length && (r.wave === 0 && r.t > 30 || alive <= (r.horde ? 3 : 1) || r.waveT > 60 * (r.horde ? 14 : 22))) {
      for (const id of r.waves[r.wave]) { const e = spawnEnemy(s, id); if (r.horde && e) { e.gold = e.gold * 2 + 1; e.hp = e.maxHp = Math.round(e.maxHp * 0.8); } }
      if (r.horde && r.wave > 0) { fx(s, 'toast', { text: `百鬼夜行 ${r.wave + 1} / ${r.waves.length}` }); s.shake = Math.max(s.shake, 5); }
      r.wave++; r.waveT = 0; snd(s, 'spawn');
    }
    if (r.wave >= r.waves.length && alive === 0 && r.t > 60) roomCleared(s);
  }
  if (r.kind === 'boss' && !r.cleared) {
    r.bossT++;
    if (r.bossT === 50) spawnBoss(s);
    if (s.boss && s.boss.dead && !r.bossDead) { r.bossDead = true; r.deadT = 0; }
    if (r.bossDead && ++r.deadT === (r.bossId === 'yoko' ? 226 : 90)) roomCleared(s); // 妖狐のあとは、月が白くもどるまで見せる
  }
  for (const e of s.enemies) if (!e.dead && !(e.stunT > 0 && e.id === 'yoko') && !(e.isBoss && e.bindT > 0)) updateEnemy(s, e); else if (e.flash > 0) e.flash--;
  separate(s);
  updateShots(s);
  updateBullets(s);
  updateZones(s);
  updateWarns(s);
  updatePicks(s, P);
  s.enemies = s.enemies.filter(e => !e.gone);
  for (const n of s.nums) n.t++;
  s.nums = s.nums.filter(n => n.t < 40);
  // 扉
  if (r.open && r.rewardTaken) {
    for (const d of r.doors) {
      if (Math.abs(s.p.x - d.x) < 14 && s.p.y < RY0 + 12) { goDoor(s, d); break; }
    }
  }
}

// お供の蛙: 少し後ろをついて跳ね、FROG_CD ごとに近くの妖を舌で打つ
export const FROG_CD = 80, FROG_R = 84;
function frogStep(s) {
  const q = s.frog, p = s.p, tx = p.x - Math.cos(p.face) * 17, ty = p.y - Math.sin(p.face) * 12 + 5, d = Math.hypot(tx - q.x, ty - q.y);
  if (d > 160) { q.x = tx; q.y = ty; } else if (d > 7) { const v = Math.min(2.6, 0.5 + d * 0.045); q.x += (tx - q.x) / d * v; q.y += (ty - q.y) / d * v; q.hop = (q.hop + 1) % 22; if (Math.abs(tx - q.x) > 2) q.face = Math.sign(tx - q.x); } else if (q.hop) q.hop = (q.hop + 1) % 22;
  if (q.tg && ++q.tg.t > 12) q.tg = null;
  if (++q.t < FROG_CD) return;
  let best = null, bd = FROG_R; for (const e of s.enemies) { if (e.dead || e.spawnT > 0 || e.alpha < 0.5) continue; const k = Math.hypot(e.x - q.x, e.y - q.y) - e.r; if (k < bd) { bd = k; best = e; } }
  if (!best) { q.t = FROG_CD; return; }
  q.t = 0; q.tg = { x: best.x, y: best.y, t: 0 }; q.face = Math.sign(best.x - q.x) || 1; s.frogHits = (s.frogHits || 0) + 1; snd(s, 'tongue'); hit(s, best, 9 + 4 * s.area, 'frog', 1);
}
// 妖狐の間: 妖狐が力を増すたびに、五つのしるべ灯を吹き消す。消えているあいだ妖狐は月の影をまとい、傷がほとんど通らない。
// 灯を斬るか術を当ててともし直す。五つともともると影がはがれて、しばらく動けない
export const ECL_K = 0.22, ECL_STUN = 150;
function lampStep(s) {
  const b = s.boss; if (!b || b.dead) return; if (isForm2(b)) { lamp2(s, b); if (!s.eclipse) toroStep(s); wishStep(s, hit); if (b.stunT > 0) b.stunT--; return; }
  if (b.phase > (s.lampPh || 1)) { s.lampPh = b.phase; s.eclipse = 1; for (const o of s.props) { o.lit = false; fx(s, 'lampOut', { x: o.x, y: o.y }); } snd(s, 'fade'); fx(s, 'eclipse', {}); fx(s, 'toast', { text: '灯をともし直せ！' }); }
  if (s.eclipse && s.props.every(o => o.lit)) { s.eclipse = 0; b.stunT = ECL_STUN; b.state = 'idle'; b.t = 0; b.z = 0; s.warns = []; s.bullets = []; s.shake = 18; fx(s, 'lampAll', { x: b.x, y: b.y }); snd(s, 'revive'); hit(s, b, 90, 'toro', 0); if (!s.wish) { grantWish(s); fx(s, 'toast', { text: '灯を斬れ！ 助太刀が来る' }); } }
  if (!s.eclipse) toroStep(s); wishStep(s, hit);
  if (b.stunT > 0) b.stunT--;
}

function goDoor(s, d) {
  if (d.kind === 'home') { for (const k of s.picks) if ((k.kind === 'fruit' || k.kind === 'food') && !k.got) collect(s, k); s.over = 'win'; snd(s, 'win'); return; }
  for (const k of s.picks) if (k.kind === 'food' && !k.got) collect(s, k);
  s.roomsCleared++;
  s.step++; s.area = s.plan[s.step].a; s.roomNo = s.plan[s.step].n;
  enterRoom(s, d);
  snd(s, 'step');
}

function roomCleared(s) {
  const r = s.room;
  r.cleared = true; kekkaiDone(s);
  s.bullets = []; s.warns = [];
  if (s.duo.tsukimamori && !s.p.shield) { s.p.shield = true; fx(s, 'shield', { x: s.p.x, y: s.p.y }); }
  if (s.pas.moon && s.p.hp < s.p.maxHp) { const h = Math.round(8 * s.pas.moon); s.p.hp = Math.min(s.p.maxHp, s.p.hp + h); s.nums.push({ x: s.p.x, y: s.p.y - 14, v: '+' + h, t: 0, c: '#b8ffc8' }); fx(s, 'moonUp', { x: s.p.x, y: s.p.y }); }
  if (r.kind === 'combat') {
    // 部屋の最後の一体: 朱印「祓」と光の輪（main で少しのあいだゆっくり）
    const at = s.lastKillAt && s.timeF - (s.lastKillF ?? -999) < 90 ? s.lastKillAt : { x: s.p.x, y: s.p.y };
    fx(s, 'roomFin', { x: at.x, y: at.y, horde: !!r.horde, trial: !!r.trial });
    s.bells += 1;
    const spot = rewardSpot(s);
    if (r.reward) s.picks.push({ kind: r.reward, spirit: r.spirit, x: spot.x, y: spot.y, r: 9, t: 0, reward: true, trial: r.trial });
    if (r.trial) { s.bells += 2; s.trials = (s.trials || 0) + 1; fx(s, 'toast', { text: '試しを越えた！ 上等のお守り' }); }
    else r.rewardTaken = true;
    s.gold += 4 + s.area * 2;
  } else if (r.kind === 'boss') {
    s.bells += 10 + s.area * 5;
    if (AREAS[s.area].boss === 'yoko') { s.over = 'win'; s.deepWin = true; snd(s, 'win'); return; }
    if (s.step === s.plan.length - 1 && !s.noFest) startFest(s);
    const spot = rewardSpot(s);
    s.picks.push({ kind: 'heal', x: spot.x, y: spot.y, r: 9, t: 0, reward: true, big: true });
  }
  { const fr = s.plan[s.step].fr; if (fr !== undefined && !s.opt.have[fr]) { const q = rewardSpot(s); s.picks.push({ kind: 'fruit', fr, x: q.x + (q.x > 240 ? -46 : 46), y: q.y - 6, r: 10, t: 0 }); snd(s, 'orb'); } }
  if (s.opt.food) for (const [i, k] of ['takenoko', 'sansai'].entries()) { const q = rewardSpot(s); s.picks.push({ kind: 'food', k, n: 1, x: clamp(q.x + (i ? 30 : -30), RX0 + 14, RX1 - 14), y: q.y + 26, r: 8, t: -i * 10 }); }
  // 落ちている銭を吸い寄せる
  for (const k of s.picks) if (k.kind === 'coin') k.magnet = true;
  snd(s, 'clear');
  fx(s, 'clear', {});
}
function rewardSpot(s) {
  for (const [x, y] of [[240, 150], [240, 200], [200, 170], [280, 170], [240, 110]]) if (!blocked(s, x, y, 12)) return { x, y };
  return freeSpot(s, 10, 0);
}

// ---------------- プレイヤー ----------------
function atkSpeed(s) { return 1 + 0.12 * s.pas.thunder; }

function updatePlayer(s, inp, P, aim) {
  const p = s.p;
  if (p.inv > 0) p.inv--;
  if (p.mikiri > 0) p.mikiri--;
  if (p.hurtT > 0) p.hurtT--;
  if (p.spCd > 0) p.spCd--;
  const mx = ((inp & K.R) ? 1 : 0) - ((inp & K.L) ? 1 : 0), my = ((inp & K.D) ? 1 : 0) - ((inp & K.U) ? 1 : 0);
  p.moving = !!(mx || my);
  if (aim !== undefined && aim !== null) p.face = aim;
  else if ((mx || my) && p.atkT === 0 && p.spT === 0) p.face = Math.atan2(my, mx);
  if (p.guardCd > 0 && --p.guardCd === 0 && !p.shield) { fx(s, 'shieldReady', { x: p.x, y: p.y }); snd(s, 'ammo'); }
  // ダッシュの回復
  if (p.dashN < p.dashMax) { if (++p.dashCd >= (s.opt.dashFull ? 38 : 52) / (1 + 0.15 * s.pas.wind)) { p.dashN++; p.dashCd = 0; } }
  if (p.castN < p.castMax) { if (++p.castCd >= 210 / s.opt.castK) { p.castN++; p.castCd = 0; snd(s, 'ammo'); } }
  // ダッシュ
  if ((P & K.DASH) && p.dashN > 0 && p.dashT === 0) {
    p.dashAng = (mx || my) ? Math.atan2(my, mx) : p.face;
    if (s.duo.kazamori) { const nb = s.bullets.length; s.bullets = s.bullets.filter(b => Math.hypot(b.x - p.x, b.y - p.y) > 56); if (s.bullets.length < nb) { fx(s, 'gustClear', { x: p.x, y: p.y, n: nb - s.bullets.length }); snd(s, 'wind'); } }
    p.dashT = s.opt.dashFull ? 9 : 6; p.dashId = (p.dashId || 0) + 1; p.dashN--; p.inv = Math.max(p.inv, s.opt.dashFull ? 13 : 9); p.atkT = 0; p.combo = 0; p.queued = false; p.spT = 0;
    snd(s, 'dash'); dashStart(s);
  }
  if (p.dashT > 0) {
    p.dashT--;
    p.x += Math.cos(p.dashAng) * 4.6; p.y += Math.sin(p.dashAng) * 4.6;
    if (s.boons.dash && SPIRITS[s.boons.dash.spirit].elem === 'fire' && p.dashT % 2 === 0) s.zones.push({ kind: 'fire', x: p.x, y: p.y, r: 10, t: 150, dps: DASH.fire * rk(s.boons.dash) });
    if (s.boons.dash && SPIRITS[s.boons.dash.spirit].elem === 'wind') for (const e of s.enemies) {
      if (e.dead || e.spawnT > 0 || e.alpha < 0.5 || e.windDash === p.dashId || dist(p, e) - e.r > 12) continue;
      e.windDash = p.dashId; hit(s, e, DASH.wind * rk(s.boons.dash), 'wind', 1.2); fx(s, 'windCut', { x: e.x, y: e.y, ang: p.dashAng });
    }
    if (p.dashT === 0) dashEnd(s);
    fx(s, 'after', { x: p.x, y: p.y });
  } else {
    const slow = (p.atkT > 0 || p.spT > 0) ? 0.35 : 1;
    let vx = mx, vy = my;
    if (vx && vy) { vx *= 0.7071; vy *= 0.7071; }
    const ws = (1 + 0.1 * s.pas.wind) * s.opt.spd;
    p.x += vx * 1.6 * ws * slow + p.kx; p.y += vy * 1.6 * ws * slow + p.ky;
  }
  p.kx *= 0.8; p.ky *= 0.8;
  collideRoom(s, p);
  // 攻撃
  const sp = atkSpeed(s);
  if (p.atkT > 0) {
    p.atkT--;
    const el = p.atkLen - p.atkT;
    if (el >= 3 && el <= 8) swingHits(s);
    if (p.atkT === 0) {
      if (p.queued) { p.queued = false; startSwing(s, sp); }
      else p.combo = 0;
    }
  }
  if (p.dashT === 0 && p.spT === 0) {
    if (P & K.ATK) {
      if (p.atkT === 0) startSwing(s, sp);
      else if (p.atkT < p.atkLen * 0.65) p.queued = true;
    } else if ((inp & K.ATK) && p.atkT === 0) startSwing(s, sp);
  }
  // 大技
  if ((P & K.SP) && p.spCd === 0 && p.dashT === 0 && p.spT === 0) {
    p.spT = 16; p.spId++; p.spCd = Math.round(56 / sp); p.atkT = 0; p.combo = 0; p.queued = false;
    snd(s, 'spin');
  }
  if (p.spT > 0) {
    p.spT--;
    if (p.spT === 9) specialHits(s);
  }
  // 術
  if ((P & K.CAST) && p.castN > 0 && p.dashT === 0) {
    p.castN--;
    const b = s.boons.cast, el = b ? SPIRITS[b.spirit].elem : null;
    const big = el === 'guard';
    const angs = el === 'wind' ? [-0.32, 0, 0.32] : [0];
    for (const da of angs) { const a = p.face + da; s.shots.push({ x: p.x + Math.cos(a) * 8, y: p.y + Math.sin(a) * 8, vx: Math.cos(a) * 4.4, vy: Math.sin(a) * 4.4, r: big ? 7 : 4, dmg: 26 * (big ? 1 + 0.5 * rk(b) : el === 'moon' ? 1 + 0.2 * rk(b) : el === 'wind' && da ? 0.55 * rk(b) : 1), life: 80, el }); }
    snd(s, 'cast');
  }
}
function rk(b) { return RARITY[b.rar].k; }
function startSwing(s, sp) {
  const p = s.p;
  p.combo = p.combo % 3 + 1;
  p.atkLen = Math.round((p.combo === 3 ? 21 : 16) / sp);
  p.atkT = p.atkLen; p.swingId++; p.atkAng = p.face;
  p.kx += Math.cos(p.face) * (p.combo === 3 ? 1.2 : 0.6); p.ky += Math.sin(p.face) * (p.combo === 3 ? 1.2 : 0.6);
  snd(s, p.combo === 3 ? 'slash3' : 'slash');
  fx(s, 'swing', { combo: p.combo });
  const wb = s.boons.atk;
  if (p.combo === 3 && wb && SPIRITS[wb.spirit].elem === 'wind') s.shots.push({ x: p.x + Math.cos(p.face) * 10, y: p.y + Math.sin(p.face) * 10, vx: Math.cos(p.face) * 5, vy: Math.sin(p.face) * 5, r: 6, dmg: 14 * rk(wb), life: 34, el: 'wind', blade: true, ang: p.face });
}

// ---------- こわれる障害物 ----------
// 三度当てると、斬った向きへくずれて妖を巻きこむ。竹 = 倒れて下敷き / 墓石 = 人魂が三つ飛ぶ / 燭台 = 燃えひろがる / 雪岩 = 砕けて凍る
export const OBS_HP = 3, FELL = 62;
const nearRect = (o, x, y) => [Math.max(o.x, Math.min(o.x + o.w, x)), Math.max(o.y, Math.min(o.y + o.h, y))];
function swingObs(s, ang, range, half, n) {
  const p = s.p;
  for (const o of [...s.room.obs]) {
    if (o.solid === false) continue; const [x, y] = nearRect(o, p.x, p.y), d = Math.hypot(x - p.x, y - p.y);
    if (d > range - 4 || (half && d > 2 && Math.abs(angDiff(ang, Math.atan2(y - p.y, x - p.x))) > half)) continue;
    o.hp = (o.hp ?? OBS_HP) - n; o.hitF = s.timeF; fx(s, 'obsHit', { x, y, th: s.room.theme }); if (o.hp <= 0) fellObs(s, o, half ? ang : Math.atan2(o.y + o.h / 2 - p.y, o.x + o.w / 2 - p.x)); else snd(s, 'obs');
  }
}
function fellObs(s, o, ang) {
  const th = s.room.theme, cx = o.x + o.w / 2, cy = o.y + o.h / 2, hz = Math.abs(Math.cos(ang)) > Math.abs(Math.sin(ang)), dx = hz ? Math.sign(Math.cos(ang)) || 1 : 0, dy = hz ? 0 : Math.sign(Math.sin(ang)) || 1, dmg = 20 + s.area * 7;
  s.room.obs.splice(s.room.obs.indexOf(o), 1); (s.room.fallen ||= []).push(Object.assign(o, { t0: s.timeF, dx, dy })); s.felled = (s.felled || 0) + 1; if (s.room.kind === 'boss') s.workN = (s.workN || 0) + 1; s.shake = Math.max(s.shake, 7); s.hitstop = Math.max(s.hitstop, 4);
  snd(s, { fuji: 'fellTake', nagisa: 'fellIshi', bamboo: 'fellTake', grave: 'fellIshi', shrine: 'boom', moon: 'frost' }[th]); if (th === 'moon') snd(s, 'fellIshi');
  fx(s, 'fell', { x: cx, y: cy, w: o.w, h: o.h, dx, dy, th });
  const alive = s.enemies.filter(e => !e.dead && e.spawnT <= 0), near = e => { const [x, y] = nearRect(o, e.x, e.y); return Math.hypot(x - e.x, y - e.y) - e.r; };
  if (th === 'bamboo') { const X = o.x + (dx < 0 ? -FELL : 0), Y = o.y + (dy < 0 ? -FELL : 0), W = o.w + Math.abs(dx) * FELL, Hh = o.h + Math.abs(dy) * FELL; for (const e of alive) if (e.x > X - e.r && e.x < X + W + e.r && e.y > Y - e.r && e.y < Y + Hh + e.r) hit(s, e, dmg * 1.3, 'blast', 3); for (const q of s.bullets) if (q.cut !== false && q.x > X && q.x < X + W && q.y > Y && q.y < Y + Hh) q.dead = true; }
  if (th === 'fuji') { for (const e of alive) if (near(e) < 58) hit(s, e, dmg * 0.95, 'blast', 3); for (const q of s.bullets) if (q.cut !== false && Math.hypot(q.x - cx, q.y - cy) < 96) q.dead = true; }
  if (th === 'nagisa') for (const e of alive) if (near(e) < 62) hit(s, e, dmg * 0.95, 'blast', 6);
  if (th === 'grave') alive.map(e => [near(e), e]).filter(q => q[0] < 170).sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([, e], i) => { fx(s, 'soul', { x: cx + (i - 1) * 8, y: cy - 6, e, n: 18 + i * 6 }); s.later.push({ t: 18 + i * 6, f: () => { if (!e.dead) hit(s, e, dmg, 'toro', 1.6); } }); });
  if (th === 'shrine') for (const e of alive) if (near(e) < 48) { hit(s, e, dmg * 0.8, 'blast', 3); if (!e.dead) burn(e, 7); }
  if (th === 'moon') for (const e of alive) if (near(e) < 54) { hit(s, e, dmg * 0.8, 'blast', 2); if (!e.dead) frost(e, 2); }
  for (let i = 0; i < 2; i++) s.picks.push({ kind: 'coin', x: cx, y: cy, r: 4, t: 0, vx: (i ? 1 : -1) * 1.3, vy: 1 });
  if (s.felled === 1) fx(s, 'toast', { text: { fuji: '藤の花が吹き荒れ、まわりの弾をかき消した', nagisa: '岩がくずれ、大波が妖を押し流した', bamboo: '竹が倒れた。斬った向きの妖を下敷きにできる', grave: '墓石から人魂が飛び、近くの妖へ向かった', shrine: '燭台が倒れ、まわりへ燃えひろがった', moon: '雪岩が砕け、まわりの妖が凍った' }[th] });
}
function swingHits(s) {
  const p = s.p, range = p.combo === 3 ? 36 : 30, half = p.combo === 3 ? 1.25 : 1.05;
  const base = p.combo === 3 ? 18 : 10;
  for (const e of s.enemies) {
    if (e.dead || e.spawnT > 0 || e.hitSwing === p.swingId || e.alpha < 0.5) continue;
    const d = dist(p, e);
    if (d - e.r > range) continue;
    if (d > e.r && Math.abs(angDiff(p.atkAng, angTo(p, e))) > half + e.r / d) continue;
    e.hitSwing = p.swingId;
    let dmg = base;
    const b = s.boons.atk, el = b && SPIRITS[b.spirit].elem;
    if (el === 'guard') dmg *= 1 + 0.3 * rk(b);
    if (el === 'moon') dmg *= 1 + 0.2 * rk(b);
    hit(s, e, dmg, 'atk', el === 'guard' ? 3.2 : 1.6);
    if (e.dead) { if (el === 'moon') moonHeal(s, e, 3 * rk(b)); continue; }
    if (el === 'fire') burn(e, 4 * rk(b));
    if (el === 'frost') frost(e, rk(b));
    if (el === 'thunder') chain(s, e, 1 + Math.floor(rk(b)), 6 * rk(b));
  }
  for (const o of s.props || []) {
    if (o.dead || (o.toro && o.lit && !wishReady(s, o))) continue;
    const d = Math.hypot(o.x - p.x, o.y - p.y);
    if (d - o.r > range || (d > o.r && Math.abs(angDiff(p.atkAng, Math.atan2(o.y - p.y, o.x - p.x))) > half + o.r / d)) continue;
    breakJar(s, o);
  }
  if (s.fest) festSwing(s, p.atkAng, range, half, FIO(s)); if (s.obsSwing !== p.swingId) { s.obsSwing = p.swingId; swingObs(s, p.atkAng, range, half, p.combo === 3 ? 2 : 1); }
  // 弾を斬る（術の弾ではなく敵の弾）
  for (const q of s.bullets) if (q.cut !== false && Math.hypot(q.x - p.x, q.y - p.y) < range && Math.abs(angDiff(p.atkAng, Math.atan2(q.y - p.y, q.x - p.x))) < half) { q.dead = true; giveBack(s, q, p.combo === 3); }
}

// 薙ぎ返し: 構え・突進の最中の妖を薙ぐと、技がくずれて飛んでいく。ほかの妖や壁にぶつかると大きな傷。爆ぜ玉は、打ち返した先ではぜる。重い妖と金色の妖は飛ばず、その場で目をまわす
export const KAMAE = new Set(['aim', 'wind', 'rush', 'rev', 'fuse', 'neck', 'lean']), TOSS_T = 24, TOSS_V = 7, DAZE_T = 50, TOSS_R = 48;
export const sweepR = s => (s.boons.sp && SPIRITS[s.boons.sp.spirit].elem === 'wind' ? 54 : 38), canToss = e => !e.dead && !e.isBoss && !(e.spawnT > 0) && !(e.toss > 0) && (KAMAE.has(e.state) || e.id === 'bomber');
const tossDmg = e => 22 + e.maxHp * 0.12, unwind = (s, e) => { s.warns = s.warns.filter(w => w.owner !== e.uid); e.state = 'idle'; e.t = 0; e.wind = 0; };
function toss(s, e) {
  const a = angTo(s.p, e), heavy = !!(e.heavy || e.elite); unwind(s, e); s.tossN = (s.tossN || 0) + 1; e.daze = DAZE_T;
  if (!heavy) { e.toss = TOSS_T; e.kx = e.ky = 0; e.tvx = Math.cos(a) * TOSS_V; e.tvy = Math.sin(a) * TOSS_V; e.tossed = new Set([e.uid]); }
  fx(s, 'toss', { x: e.x, y: e.y, a, heavy, n: s.tossN }); snd(s, 'nagi'); s.hitstop = Math.max(s.hitstop, 5);
}
function tossStep(s, e) {
  e.toss--; e.x += e.tvx; e.y += e.tvy; e.tvx *= 0.94; e.tvy *= 0.94; const bomb = e.id === 'bomber', wall = collideRoom(s, e); let end = wall;
  for (const o of [...s.enemies]) {
    if (o === e || o.dead || o.spawnT > 0 || o.alpha < 0.5 || e.tossed.has(o.uid) || dist(e, o) > e.r + o.r + 4) continue; e.tossed.add(o.uid); if (bomb) { end = true; break; }
    const d = tossDmg(e); s.crashN = (s.crashN || 0) + 1; fx(s, 'crash', { x: (e.x + o.x) / 2, y: (e.y + o.y) / 2 }); snd(s, 'obs'); hit(s, o, d, 'blast', 0); if (!o.dead && !o.isBoss) { unwind(s, o); o.daze = Math.max(o.daze || 0, 34); if (!o.heavy && !o.elite) { o.kx += e.tvx * 0.6; o.ky += e.tvy * 0.6; } } hit(s, e, d * 0.5, 'blast', 0); if (e.dead) return;
  }
  if (bomb && (end || !e.toss)) { const x = e.x, y = e.y; e.toss = 0; killEnemy(s, e); fx(s, 'blast', { x, y, el: 'bomb', r: TOSS_R }); snd(s, 'boom'); s.shake = Math.max(s.shake, 7); for (const o of [...s.enemies]) if (!o.dead && !(o.spawnT > 0) && Math.hypot(o.x - x, o.y - y) - o.r < TOSS_R) { s.crashN = (s.crashN || 0) + 1; hit(s, o, 30 + o.maxHp * (o.isBoss ? 0.01 : 0.15), 'blast', 2); } return; }
  if (wall) { e.toss = 0; e.daze = DAZE_T + 20; fx(s, 'crash', { x: e.x, y: e.y, wall: true }); snd(s, 'obs'); s.shake = Math.max(s.shake, 4); hit(s, e, tossDmg(e) * 0.7, 'blast', 0); }
}
function specialHits(s) {
  const b = s.boons.sp, el = b && SPIRITS[b.spirit].elem;
  const p = s.p, R = sweepR(s);
  let dmg = 22;
  if (el === 'fire') dmg *= 1.2;
  if (el === 'frost') dmg *= 1 + 0.15 * rk(b);
  if (el === 'guard') dmg *= 1 + 0.45 * rk(b);
  if (el === 'moon') dmg *= 1 + 0.2 * rk(b);
  if (el === 'wind') dmg *= 1 + 0.1 * rk(b);
  fx(s, 'spin', { x: p.x, y: p.y, el, big: el === 'wind' });
  let moonN = 0; swingObs(s, 0, R, 0, 2); if (s.fest) festSwing(s, 0, R, 0, FIO(s));
  for (const e of [...s.enemies]) {
    if (e.dead || e.spawnT > 0 || e.alpha < 0.5) continue;
    if (dist(p, e) - e.r > R) continue; const open = canToss(e); if (open && e.id === 'bomber') { toss(s, e); continue; }
    hit(s, e, dmg, 'sp', el === 'wind' ? 7 : 3.4, el === 'wind'); if (open && !e.dead) toss(s, e);
    if (el === 'moon' && moonN < 5) { moonN++; moonHeal(s, e, rk(b)); }
    if (e.dead) continue;
    if (el === 'fire') burn(e, 6 * rk(b));
    if (el === 'frost') frost(e, rk(b));
  }
  if (el === 'thunder') {
    for (const e of s.enemies) if (!e.dead && e.spawnT <= 0 && dist(p, e) - e.r < 70) { hit(s, e, 18 * rk(b), 'zap', 0); fx(s, 'bolt', { x: e.x, y: e.y }); }
    snd(s, 'zap');
  }
  for (const q of s.bullets) if (Math.hypot(q.x - p.x, q.y - p.y) < R && q.cut !== false) q.dead = true;
}

function dashStart(s) {
  const b = s.boons.dash; if (!b) return;
  const el = SPIRITS[b.spirit].elem, p = s.p;
  if (el === 'thunder') {
    for (const e of s.enemies) if (!e.dead && e.spawnT <= 0 && dist(p, e) - e.r < 44) { hit(s, e, DASH.thunder * rk(b), 'zap', 1); fx(s, 'bolt', { x: e.x, y: e.y }); }
    fx(s, 'zapRing', { x: p.x, y: p.y }); snd(s, 'zap');
  }
}
function dashEnd(s) {
  const b = s.boons.dash; if (!b) return;
  const el = SPIRITS[b.spirit].elem, p = s.p;
  if (el === 'frost') {
    for (const e of s.enemies) if (!e.dead && e.spawnT <= 0 && dist(p, e) - e.r < 42) { hit(s, e, DASH.frost * rk(b), 'frost', 1.5); frost(e, rk(b)); }
    fx(s, 'nova', { x: p.x, y: p.y }); snd(s, 'frost');
  }
  if (el === 'guard' && !(p.guardCd > 0)) { p.shield = true; }
  if (el === 'moon') { p.moonUntil = s.f + 90; p.moonK = 0.3 * rk(b); fx(s, 'moonUp', { x: p.x, y: p.y }); snd(s, 'boon'); }
}
function moonHeal(s, e, v) {
  const p = s.p, h = Math.max(1, Math.round(v));
  if (p.hp >= p.maxHp) return;
  p.hp = Math.min(p.maxHp, p.hp + h);
  s.nums.push({ x: p.x, y: p.y - 14, v: '+' + h, t: 0, c: '#b8ffc8' });
  fx(s, 'moonHeal', { x: e.x, y: e.y, x2: p.x, y2: p.y });
}

function burn(e, dps) { e.burn = 180; e.burnDps = Math.max(e.burnDps, dps); }
const foxBurn = (s, e) => { if (s.pas.fire && !e.dead) { e.burn = Math.max(e.burn, 120); e.burnDps = Math.max(e.burnDps, FOX_BURN * s.pas.fire); } }; // 鬼火の加護だけでも、狐火で二秒燃える
function frost(e, k) { e.frost = 120; e.frostK = Math.max(e.frostK, 0.15 * k); }
function chain(s, from, n, dmg) {
  const done = new Set([from.uid]);
  let cur = from;
  for (let i = 0; i < n; i++) {
    let best = null, bd = 80;
    for (const e of s.enemies) { if (e.dead || e.spawnT > 0 || done.has(e.uid)) continue; const d = dist(cur, e); if (d < bd) { bd = d; best = e; } }
    if (!best) break;
    done.add(best.uid);
    fx(s, 'zapLine', { x1: cur.x, y1: cur.y, x2: best.x, y2: best.y });
    hit(s, best, dmg, 'zap', 0.5);
    cur = best;
  }
  if (done.size === 1 && !from.dead) { fx(s, 'bolt', { x: from.x, y: from.y }); hit(s, from, dmg * CHAIN_BACK, 'zap', 0); snd(s, 'zap'); }
  if (done.size > 1) snd(s, 'zap');
}

export function dmgMul(s, e) {
  let m = s.p.dmgMul * (1 + 0.1 * s.p.stones);
  if (e.burn > 0 && s.pas.fire) m *= 1 + 0.25 * s.pas.fire;
  if (e.frost > 0) m *= 1 + e.frostK;
  if (s.p.moonUntil > s.f) m *= 1 + (s.p.moonK || 0);
  if (s.duo.steam && e.burn > 0 && e.frost > 0) m *= 1.5;
  return m;
}

// kaze: 天狗の風の傷か（疾駆・風の刃のほか、薙ぎと術のお守りが天狗のときも）
function hit(s, e, base, src, kb, kaze = src === 'wind') {
  if (e.dead || (e.id === 'yoko' && e.state === 'warp' && e.t > 12 && e.t < 28)) return; // 狐火になっているあいだは当たらない
  if (e.ai === 'wall' && NURI_WEAK.has(src)) { base *= NURI_CAST; if (s.timeF - (e.clangF ?? -99) > 10) { e.clangF = s.timeF; fx(s, 'nuriBlock', { x: e.x, y: e.y }); snd(s, 'clang'); } }
  if (e.hide && e.form === 2) return; // 影にしずんでいるあいだは当たらない
  if (s.eclipse && e.id === 'yoko') { base *= e.form === 2 ? YAMI_DEF : ECL_K; if (s.timeF - (e.clangF ?? -99) > 12) { e.clangF = s.timeF; fx(s, 'nuriBlock', { x: e.x, y: e.y }); snd(s, 'clang'); } }
  if (!e.isBoss && inRing(s, e)) base *= KK; // 結界柱の輪の中
  const mk = s.p.mikiri > 0 && (src === 'atk' || src === 'sp');
  const d = Math.max(1, Math.round(base * (mk ? MIKIRI_K : 1) * dmgMul(s, e) * (e.ai === 'neck' && e.state === 'neck' ? NECK_K : 1) * (src === 'zap' && s.duo.itekaminari && e.frost > 0 ? 1.6 : 1) * (kaze && s.duo.kaenbo && e.burn > 0 ? 2 : 1)));
  e.hp -= d; e.flash = 6;
  if (mk) { s.mikiriHits = (s.mikiriHits || 0) + 1; fx(s, 'mikiriHit', { x: e.x, y: e.y }); }
  s.nums.push({ x: e.x + (rnd(s) - 0.5) * 8, y: e.y - e.r - 4, v: d, t: 0, c: src === 'burn' ? '#ff9a50' : src === 'zap' ? '#ffe066' : src === 'frost' ? '#9fe8ff' : '#fff' });
  if (kaze) { if (s.duo.fubuki) frost(e, 1); if (s.duo.fuurai && e.hp > 0) chain(s, e, 1, 10); }
  if (kb && !e.heavy) { const a = angTo(s.p, e); e.kx += Math.cos(a) * kb; e.ky += Math.sin(a) * kb; }
  if (src === 'atk' || src === 'sp') { s.hitstop = Math.max(s.hitstop, e.isBoss ? 2 : 3); snd(s, e.isBoss ? 'bosshit' : 'hit'); fx(s, 'hit', { x: e.x, y: e.y }); }
  if (e.isBoss && (src === 'atk' || src === 'sp')) gain(s, 'boss');
  if (e.hp <= 0) killEnemy(s, e);
}

export const NURI_CAST = 0.25, NURI_SHOVE = 5; // 押し返しは主人公の kx/ky（1フレームに 0.8 倍で弱まる＝およそ 5倍の距離）
const NURI_WEAK = new Set(['cast', 'wind', 'zap', 'frost']); // 火の壺・灯籠・針・やけどはふつうに効く
export const WHEEL_EVERY = 210, WHEEL_REV = 40, WHEEL_RUSH = 3.0;
export const NECK_L = 130, NECK_T = 40, NECK_K = 1.5;
export const CHAIN_F = 150;
export function killEnemy(s, e) {
  if (e.id === 'yoko' && e.isBoss && !s.clashWon && !s.over) { if (s.clash || s.hen) return; if (isForm2(e) || s.opt.open) startClash(s, e); else startHen(s, e); return; } // 一度たおすと第二形態。さいごは結びの狐火で決める
  e.dead = true; e.gone = !e.isBoss;
  s.kills++; if (!e.isBoss) gain(s, e.elite ? 'elite' : 'kill');
  // 連討: CHAIN_F フレームのうちに続けて倒すと数がのびる。5の倍数ごとに銭（連討÷5×2）
  if (s.timeF - (s.lastKillF ?? -9999) <= CHAIN_F) s.chain = (s.chain || 0) + 1; else s.chain = 1;
  s.lastKillF = s.timeF; s.lastKillAt = { x: e.x, y: e.y }; s.bestChain = Math.max(s.bestChain || 0, s.chain);
  if (s.chain >= 5 && s.chain % 5 === 0) { const g = s.chain / 5 * 2; s.gold += g; fx(s, 'chain', { n: s.chain, g, x: e.x, y: e.y }); snd(s, 'coin'); }
  if (s.duo.kagari && e.burn > 0 && s.p.hp < s.p.maxHp) { s.p.hp = Math.min(s.p.maxHp, s.p.hp + 2); s.nums.push({ x: s.p.x, y: s.p.y - 14, v: '+2', t: 0, c: '#b8ffc8' }); }
  fx(s, e.isBoss ? 'bossdie' : 'die', { x: e.x, y: e.y, id: e.id, e });
  snd(s, e.isBoss ? 'bossdie' : 'kill');
  if (e.isBoss) { s.bullets = []; s.warns = []; s.later = []; for (const o of s.enemies) if (!o.isBoss && !o.dead) { o.dead = true; o.gone = true; } s.shake = 24; s.hitstop = 18; return; }
  for (let i = 0; i < e.gold; i++) s.picks.push({ kind: 'coin', x: e.x + (rnd(s) - 0.5) * 10, y: e.y + (rnd(s) - 0.5) * 10, r: 4, t: 0, vx: (rnd(s) - 0.5) * 2, vy: (rnd(s) - 0.5) * 2 });
  if (ENEMIES[e.id].split) { for (let i = 0; i < 2; i++) { const a = rnd(s) * Math.PI * 2; spawnEnemy(s, ENEMIES[e.id].split, { x: clamp(e.x + Math.cos(a) * 10, RX0 + 10, RX1 - 10), y: clamp(e.y + Math.sin(a) * 10, RY0 + 10, RY1 - 10) }, 12); } fx(s, 'split', { x: e.x, y: e.y }); }
  if (e.id === 'bomber' && e.state === 'fuse') explode(s, e.x, e.y, 30, Math.round(e.dmg * 0.6));
  if (e.elite) {
    s.elites = (s.elites || 0) + 1; s.bells += 2; s.hitstop = Math.max(s.hitstop, 10); s.shake = Math.max(s.shake, 10);
    s.picks.push({ kind: 'heal', small: true, x: e.x, y: e.y, r: 7, t: 0 });
    fx(s, 'eliteDie', { x: e.x, y: e.y }); snd(s, 'elite'); fx(s, 'toast', { text: '金色の妖を祓った！' });
  }
}

// 見切り: ダッシュの最中に弾や予兆の攻撃をかわすと、MIKIRI_T フレームのあいだ斬りと大技の傷が MIKIRI_K 倍（ダッシュ1回につき1度）
export const MIKIRI_T = 100, MIKIRI_K = 1.3;
// 主の体に触れた傷。体当たりの技のときは技の重さ、ただ漂っている・構えている体に触れただけなら半分（予告がないから）。鬼はもとのまま
export const BODY = new Set(['swoop', 'pounce', 'chase', 'rush', 'rev', 'air', 'kakeru', 'moguri']);
function bump(s, e) { hurtPlayer(s, e.dmg * (s.opt.oni || BODY.has(e.state) ? 1 : 0.5), e.x, e.y); }
export function hurtPlayer(s, dmg, sx, sy, atk) {
  dmg *= (s.opt.hurtK || 1) * (s.boss ? Math.min(s.opt.oni ? 1 : 9, lordK(s.boss.id, 'hurt')) : 1); // 鬼はもとの傷が深いので、主ごとの上乗せはしない
  const p = s.p; if (yami(s)) dmg *= YAMI_ATK; // 灯が消えた第二形態は、攻めも二倍
  if (atk && p.dashT > 0 && !s.over && p.mikiriDash !== p.dashId) {
    p.mikiriDash = p.dashId; p.mikiri = MIKIRI_T; s.mikiris = (s.mikiris || 0) + 1; gain(s, 'mikiri'); s.hitstop = Math.max(s.hitstop, 5);
    fx(s, 'mikiri', { x: p.x, y: p.y, sx, sy }); snd(s, 'mikiri');
    return false;
  }
  if (p.inv > 0 || p.dashT > 0 || s.over) return false;
  if (p.shield) { const gb = s.boons.dash; p.shield = false; if (gb && SPIRITS[gb.spirit].elem === 'guard') p.guardCd = guardSec(rk(gb)) * 60; p.inv = 30; fx(s, 'shield', { x: p.x, y: p.y }); snd(s, 'clang'); return false; }
  const red = Math.min(0.5, 0.12 * s.pas.frost);
  const d = Math.max(1, Math.round(dmg * (1 - red) * (s.vows.fierce ? 1.4 : 1)));
  p.hp -= d; p.inv = 54; p.hurtT = 12; s.why = atk ? '' : 'body';
  if (s.duo.raijin) { for (const e of s.enemies) if (!e.dead && e.spawnT <= 0 && dist(p, e) - e.r < 70) { hit(s, e, 40, 'zap', 2); fx(s, 'bolt', { x: e.x, y: e.y }); } fx(s, 'zapRing', { x: p.x, y: p.y }); snd(s, 'zap'); }
  const a = Math.atan2(p.y - sy, p.x - sx); p.kx = Math.cos(a) * 3; p.ky = Math.sin(a) * 3;
  s.shake = 10; s.hitstop = 6;
  s.nums.push({ x: p.x, y: p.y - 12, v: d, t: 0, c: '#ff6070' });
  snd(s, 'hurt'); fx(s, 'hurt', { x: p.x, y: p.y });
  if (p.hp <= 0) {
    if (p.revive > 0) { p.revive--; p.hp = Math.round(p.maxHp * 0.5); p.inv = 150; fx(s, 'revive', { x: p.x, y: p.y, shots: s.bullets.slice(0, 40).map(b => [b.x, b.y]) }); snd(s, 'revive'); s.bullets = []; }
    else { p.hp = 0; s.over = 'dead'; snd(s, 'die'); }
  }
  return true;
}

// ---------------- お守り ----------------
// その組み合わせが、いま持っているお守りで本当に働くか（加護だけでは、風も雷も凍えも出ない。付けかえて失くした精霊も数えない）
export function duoLive(s, id) {
  const cur = el => ['atk', 'sp', 'dash', 'cast'].some(k => s.boons[k] && SPIRITS[s.boons[k].spirit].elem === el), wind = cur('wind'), burns = cur('fire') || s.pas.fire > 0, cold = cur('frost') || (!!s.duo.fubuki && wind), zap = cur('thunder') || !!s.duo.raijin || (!!s.duo.fuurai && wind);
  return ({ steam: burns && cold, itekaminari: cold && zap, kaenbo: wind && burns, fubuki: wind, fuurai: wind, kagari: burns }[id] ?? true);
}
export function offerBoons(s, spirit, minRar = 0) {
  const owned = Object.entries(s.boons).filter(([, b]) => b && b.spirit === spirit).map(([k]) => k);
  const slots = shuffle(s, ['atk', 'sp', 'dash', 'cast', 'pas']).sort((a, b) => (owned.includes(a) ? 1 : 0) - (owned.includes(b) ? 1 : 0));
  const opts = slots.slice(0, 3).map(slot => {
    const r = rnd(s), rar = Math.max(minRar, minRar ? (r < 0.3 ? 2 : 1) : r < 0.06 ? 2 : r < 0.32 ? 1 : 0);
    return { spirit, slot, rar };
  });
  // 組み合わせのお守り
  const el = SPIRITS[spirit].elem, have = new Set(s.boonLog.map(b => SPIRITS[b.spirit].elem));
  const duos = Object.entries(DUOS).filter(([id, d]) => !s.duo[id] && d.elems.includes(el) && d.elems.every(x => have.has(x)) && duoLive(s, id));
  if (duos.length && rnd(s) < DUO_P) { const [id] = duos[Math.floor(rnd(s) * duos.length)]; opts[2] = { spirit, slot: 'duo', duo: id, rar: 2 }; }
  return { kind: 'boon', spirit, opts };
}
export function chooseBoon(s, i) {
  const pend = s.pend; if (!pend || pend.kind !== 'boon') return;
  const b = pend.opts[i]; if (!b) return; const start = pend.start;
  const el = SPIRITS[b.spirit].elem, k = RARITY[b.rar].k;
  if (b.slot === 'duo') { s.duo[b.duo] = true; fx(s, 'toast', { text: '組み合わせのお守り「' + DUOS[b.duo].name + '」' }); }
  else if (b.slot === 'pas') {
    s.pas[el] += k;
    if (el === 'guard') { const add = Math.round(15 * k); s.p.maxHp += add; s.p.hp += add; }
  } else s.boons[b.slot] = { spirit: b.spirit, rar: b.rar };
  s.boonLog.push(b); fx(s, 'sazuke', { spirit: b.spirit, rar: b.rar, duo: b.slot === 'duo' ? b.duo : '' });
  s.pend = null;
  if (start) { if (s.picksLeft > 0) { s.picksLeft--; s.pend = offerBoons(s, pickSpirit(s)); s.pend.start = true; } snd(s, 'boon'); return; }
  s.room.rewardTaken = true;
  if (s.room.cleared && !s.room.open) openDoors(s);
  snd(s, 'boon');
}

// ---------------- 拾い物・店 ----------------
function updatePicks(s, P) {
  const p = s.p;
  for (const k of s.picks) {
    k.t++;
    if (k.kind === 'coin') {
      k.x += k.vx || 0; k.y += k.vy || 0; k.vx *= 0.9; k.vy *= 0.9;
      const d = Math.hypot(p.x - k.x, p.y - k.y);
      if (k.magnet || d < 40) { const sp = k.magnet ? 4 : 2; k.x += (p.x - k.x) / d * Math.min(sp, d); k.y += (p.y - k.y) / d * Math.min(sp, d); }
    }
    if (k.kind === 'food' && k.t > 50) { const d = Math.hypot(p.x - k.x, p.y - k.y) || 1, v = Math.min(d, 1 + (k.t - 50) * 0.05); k.x += (p.x - k.x) / d * v; k.y += (p.y - k.y) / d * v; }
    if (k.t >= 0 && Math.hypot(p.x - k.x, p.y - k.y) < p.r + k.r) collect(s, k);
  }
  s.picks = s.picks.filter(k => !k.got);
  // 店
  if (s.room.kind === 'shop' && (P & (K.USE | K.ATK))) {
    for (const it of s.room.shop) {
      if (it.sold || Math.hypot(p.x - it.x, p.y - it.y) > 20) continue;
      buy(s, it);
      break;
    }
  }
}
export function buy(s, it) {
  if (it.sold) return false;
  if (s.gold < it.price) { snd(s, 'no'); fx(s, 'toast', { text: '銭が足りない' }); return false; }
  s.gold -= it.price; it.sold = true; snd(s, 'buy');
  const p = s.p;
  if (it.item === 'kuji') { drawKuji(s, it); return true; }
  if (it.item === 'heal') p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.5));
  else if (it.item === 'stone') p.stones++;
  else if (it.item === 'hpUp') { p.maxHp += 12; p.hp += 12; }
  else if (it.item === 'boon') s.pend = offerBoons(s, it.spirit);
  return true;
}
// おみくじ: 3回まで引ける（1回ごとに +20銭）
const KUJI = [['大吉', 0.12], ['中吉', 0.35], ['吉', 0.65], ['末吉', 0.85], ['凶', 1]];
function drawKuji(s, it) {
  const p = s.p, r = rnd(s), res = KUJI.find(k => r < k[1])[0];
  it.n++; it.last = res; it.lastF = s.f; s.kuji = (s.kuji || 0) + 1;
  if (it.n < 3) { it.sold = false; it.price += 20; }
  fx(s, 'kuji', { x: it.x, y: it.y, res });
  if (res === '大吉') { s.daikichi = (s.daikichi || 0) + 1; s.pend = offerBoons(s, pickSpirit(s), 1); snd(s, 'orb'); fx(s, 'toast', { text: '大吉！ 上等のお守りを授かった' }); }
  else if (res === '中吉') { const g = 50 + s.area * 15; s.gold += g; snd(s, 'coin'); fx(s, 'toast', { text: `中吉。賽銭が返ってきた。銭 +${g}` }); }
  else if (res === '吉') { const h = Math.round(p.maxHp * 0.35); p.hp = Math.min(p.maxHp, p.hp + h); snd(s, 'heal'); fx(s, 'toast', { text: `吉。体が軽くなった。体力 +${h}` }); }
  else if (res === '末吉') { const b = 4 + s.area * 2; s.bells += b; snd(s, 'bell'); fx(s, 'toast', { text: `末吉。銭 +${b * 4}` }); s.gold += b * 4; }
  else { const d = Math.min(8, p.hp - 1); p.hp -= d; snd(s, 'no'); fx(s, 'toast', { text: `凶…… 小石につまずいた。体力 -${d}` }); }
}
function collect(s, k) {
  const p = s.p;
  k.got = true;
  if (k.kind === 'fruit') { s.opt.have[k.fr] = true; fx(s, 'fruit', { i: k.fr, x: k.x, y: k.y }); return; }
  if (k.kind === 'food') { bag(s, k.k, k.n, k.x, k.y); snd(s, 'ammo'); return; }
  if (k.kind === 'coin') { s.gold += 1; snd(s, 'coin'); return; }
  if (k.reward) s.room.rewardTaken = true;
  if (k.kind === 'boon') { s.pend = offerBoons(s, k.spirit, k.trial ? 1 : 0); s.room.rewardTaken = false; snd(s, 'orb'); }
  else if (k.kind === 'gold') { const g = 35 + s.area * 15; s.gold += g; snd(s, 'coin'); fx(s, 'toast', { text: `銭 +${g}` }); }
  else if (k.kind === 'heal') { const h = Math.round(p.maxHp * (k.big ? 0.5 : k.small ? 0.15 : 0.3)); p.hp = Math.min(p.maxHp, p.hp + h); snd(s, 'heal'); fx(s, 'toast', { text: `体力 +${h}` }); }
  else if (k.kind === 'stone') { p.stones++; snd(s, 'buy'); fx(s, 'toast', { text: '力の石：与える傷 +10%' }); }
  else if (k.kind === 'tsuzura') { // 葛籠: 中身はくじ。妖が飛び出すと、倒せばお守りを落とす
    const r = rnd(s); s.tsuzura = (s.tsuzura || 0) + 1;
    snd(s, 'door'); fx(s, 'tsuzura', { x: k.x, y: k.y, res: r < 0.3 ? 'gold' : r < 0.5 ? 'boon' : r < 0.7 ? 'dango' : 'aya' });
    if (r < 0.3) { const g = 60 + s.area * 25; s.gold += g; for (let i = 0; i < 14; i++) s.picks.push({ kind: 'coin', x: k.x, y: k.y, r: 4, t: 0, vx: (rnd(s) - 0.5) * 4, vy: (rnd(s) - 0.5) * 4, magnet: true }); snd(s, 'coin'); fx(s, 'toast', { text: `葛籠の中は銭がどっさり！ 銭 +${g}` }); }
    else if (r < 0.5) { s.pend = offerBoons(s, pickSpirit(s), 1); s.room.rewardTaken = false; snd(s, 'orb'); fx(s, 'toast', { text: '葛籠の中に上等のお守り！' }); }
    else if (r < 0.7) { const b = 8 + s.area * 4, h = Math.round(p.maxHp * 0.15); s.bells += b; p.hp = Math.min(p.maxHp, p.hp + h); snd(s, 'bell'); fx(s, 'toast', { text: `葛籠の中は団子。体力 +${h}` }); }
    else {
      const A = AREAS[s.area], id = A.enemies[Math.floor(rnd(s) * A.enemies.length)];
      const e = spawnEnemy(s, id, { x: clamp(k.x, RX0 + 20, RX1 - 20), y: clamp(k.y - 10, RY0 + 20, RY1 - 20) }, 30);
      e.elite = true; s.room.elite = true; e.hp = e.maxHp = Math.round(e.maxHp * 2.3); e.dmg = Math.round(e.dmg * 1.15); e.spd *= 1.1; e.gold = e.gold * 4 + 2;
      s.room.cleared = false; s.room.rewardTaken = false; s.room.reward = 'boon'; s.room.spirit = pickSpirit(s); s.room.trial = false; s.room.mimic = true;
      s.shake = 10; snd(s, 'roar'); fx(s, 'toast', { text: '葛籠から妖が飛び出した！ 祓えばお守りを落とす' });
    }
  }
  else if (k.kind === 'bells') { const b = 5 + s.area * 3; s.bells += b; snd(s, 'bell'); fx(s, 'toast', { text: `鈴 +${b}（祠の強化に使える）` }); }
  if (s.room.cleared && !s.room.open && s.room.rewardTaken) openDoors(s);
}

// ---------------- 術・弾・場 ----------------
function updateShots(s) {
  for (const q of s.shots) {
    if (q.fox) steer(s, q);
    q.x += q.vx; q.y += q.vy;
    let end = --q.life <= 0 || (!q.fox && blocked(s, q.x, q.y, 2));
    if (!end) for (const e of s.enemies) {
      if (e.dead || e.spawnT > 0 || e.alpha < 0.5) continue;
      if (q.blade) { if (!q.hitSet) q.hitSet = new Set(); if (q.hitSet.has(e)) continue; if (Math.hypot(q.x - e.x, q.y - e.y) < q.r + e.r) { q.hitSet.add(e); hit(s, e, q.dmg, 'wind', 1.4); fx(s, 'windCut', { x: e.x, y: e.y, ang: q.ang }); } continue; }
      if (q.el === 'moon') { if (!q.hitSet) q.hitSet = new Set(); if (q.hitSet.has(e)) continue; if (Math.hypot(q.x - e.x, q.y - e.y) < q.r + e.r) { q.hitSet.add(e); hit(s, e, q.dmg, 'cast', 2.5); foxBurn(s, e); q.target = e; fx(s, 'castPop', { x: e.x, y: e.y, el: 'moon' }); } continue; }
      if (Math.hypot(q.x - e.x, q.y - e.y) < q.r + e.r) { hit(s, e, q.dmg, 'cast', 2.5, q.el === 'wind'); foxBurn(s, e); end = true; q.target = e; break; }
    }
    if (!end) for (const o of s.props || []) if (!o.dead && !(o.toro && o.lit) && Math.hypot(q.x - o.x, q.y - o.y) < q.r + o.r) { breakJar(s, o); if (!q.blade && q.el !== 'moon') { end = true; break; } }
    if (end) { q.dead = true; if (q.blade) fx(s, 'castPop', { x: q.x, y: q.y, el: 'wind' }); else castBurst(s, q); }
  }
  s.shots = s.shots.filter(q => !q.dead);
}
function castBurst(s, q) {
  if (q.fox) { fx(s, 'foxPop', { x: q.x, y: q.y, big: q.big }); return; }
  const b = s.boons.cast;
  fx(s, 'castPop', { x: q.x, y: q.y, el: q.el });
  if (!b) return;
  const k = rk(b);
  if (q.el === 'fire') { for (const e of s.enemies) if (!e.dead && e.spawnT <= 0 && Math.hypot(q.x - e.x, q.y - e.y) < 32 + e.r) { if (e !== q.target) hit(s, e, 16 * k, 'burn', 1); burn(e, 4 * k); } snd(s, 'boom'); fx(s, 'blast', { x: q.x, y: q.y, el: 'fire' }); }
  if (q.el === 'frost') { for (const e of s.enemies) if (!e.dead && e.spawnT <= 0 && Math.hypot(q.x - e.x, q.y - e.y) < 32 + e.r) { hit(s, e, 20 * k, 'frost', 1); frost(e, k); } snd(s, 'frost'); fx(s, 'blast', { x: q.x, y: q.y, el: 'frost' }); }
  if (q.el === 'thunder' && q.target) chain(s, q.target, 2 + Math.floor(k), 12 * k);
}

function updateBullets(s) {
  const p = s.p;
  for (const q of s.bullets) {
    q.t = (q.t || 0) + 1;
    if (q.home) { const a = Math.atan2(p.y - q.y, p.x - q.x), sp = Math.hypot(q.vx, q.vy); q.vx += Math.cos(a) * q.home; q.vy += Math.sin(a) * q.home; const n = Math.hypot(q.vx, q.vy); q.vx *= sp / n; q.vy *= sp / n; }
    if (q.acc) { q.vx *= q.acc; q.vy *= q.acc; }
    q.x += q.vx; q.y += q.vy;
    if (--q.life <= 0 || (q.wall !== false && blocked(s, q.x, q.y, 1))) { q.dead = true; continue; }
    if (Math.hypot(q.x - p.x, q.y - p.y) < q.r + p.r - 2) { if (hurtPlayer(s, q.dmg, q.x, q.y, true) || !q.pierce) q.dead = !q.pierce; }
  }
  s.bullets = s.bullets.filter(q => !q.dead);
}
export function bullet(s, x, y, ang, sp, o = {}) {
  if (s.vows.swift) sp *= 1.2;
  s.bullets.push(Object.assign({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: 3, dmg: 7, life: 300, kind: 'orb' }, o));
}

function updateZones(s) {
  for (const z of s.zones) {
    z.t--;
    if (z.kind === 'fire' && s.f % 15 === 0) for (const e of s.enemies) if (!e.dead && e.spawnT <= 0 && Math.hypot(z.x - e.x, z.y - e.y) < z.r + e.r) burn(e, z.dps);
  }
  s.zones = s.zones.filter(z => z.t > 0);
}

// 予兆つきの攻撃
export function warn(s, o) { s.warns.push(Object.assign({ t0: o.t }, o)); }
function updateWarns(s) {
  const p = s.p;
  for (const w of s.warns) {
    if (--w.t > 0) continue;
    w.dead = true;
    let inside = false;
    if (w.kind === 'circle') inside = Math.hypot(p.x - w.x, p.y - w.y) < w.r + p.r - 1;
    else if (w.kind === 'rect') inside = circleRect(p.x, p.y, p.r - 1, w);
    else if (w.kind === 'line') { const d = segDist(p.x, p.y, w.x1, w.y1, w.x2, w.y2); inside = d < w.w / 2 + p.r - 1; }
    else if (w.kind === 'arc') { const d = Math.hypot(p.x - w.x, p.y - w.y); inside = d < w.r + p.r && Math.abs(angDiff(w.ang, Math.atan2(p.y - w.y, p.x - w.x))) < w.half; }
    if (inside && w.dmg > 0) hurtPlayer(s, w.dmg, w.x ?? w.x1, w.y ?? w.y1, true);
    fx(s, 'warnHit', { w });
    if (w.snd) snd(s, w.snd);
    if (w.then) w.then();
  }
  s.warns = s.warns.filter(w => !w.dead);
}
function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
  const t = l2 ? clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1) : 0;
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}
function explode(s, x, y, r, dmg) {
  if (Math.hypot(s.p.x - x, s.p.y - y) < r + s.p.r) hurtPlayer(s, dmg, x, y, true);
  fx(s, 'blast', { x, y, el: 'bomb', r }); snd(s, 'boom'); s.shake = Math.max(s.shake, 8);
}

// ---------------- 敵の動き ----------------
function separate(s) {
  const E = s.enemies;
  for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) {
    const a = E[i], b = E[j];
    if (a.dead || b.dead || a.spawnT > 0 || b.spawnT > 0) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
    if (d < m && d > 0.01) {
      const k = (m - d) / d * 0.5;
      if (!a.heavy) { a.x -= dx * k; a.y -= dy * k; }
      if (!b.heavy) { b.x += dx * k; b.y += dy * k; }
    }
  }
}

function moveToward(s, e, tx, ty, sp) {
  const a = Math.atan2(ty - e.y, tx - e.x);
  e.x += Math.cos(a) * sp; e.y += Math.sin(a) * sp;
  return a;
}

const LOCK = 12;
function updateEnemy(s, e) {
  const p = s.p;
  if (e.flash > 0) e.flash--;
  if (e.spawnT > 0) { e.spawnT--; return; }
  // 状態異常
  if (e.burn > 0) { e.burn--; e.burnAcc++; if (e.burnAcc >= 30) { e.burnAcc = 0; hit(s, e, e.burnDps / 2, 'burn', 0); if (e.dead) return; } } else e.burnDps = 0;
  if (e.frost > 0) e.frost--;
  const slow = e.frost > 0 ? 0.55 : 1;
  e.x += e.kx; e.y += e.ky; e.kx *= 0.78; e.ky *= 0.78;
  e.t++;
  const d = dist(e, p), a = angTo(e, p);
  if (e.isBoss) { const w0 = e.wind; e.wind = 0; BOSS_AI[e.ai](s, e, d, a, slow); if (e.wind > 0 && !w0) snd(s, 'tame'); collideRoom(s, e); return; }
  if (e.toss > 0) { tossStep(s, e); return; } if (e.daze > 0) { e.daze--; e.t = 0; collideRoom(s, e); return; }
  switch (e.ai) {
    case 'chase': {
      moveToward(s, e, p.x, p.y, e.spd * slow);
      if (d < e.r + p.r) hurtPlayer(s, e.dmg, e.x, e.y);
      break;
    }
    case 'charge': {
      if (e.state === 'idle') { moveToward(s, e, p.x, p.y, e.spd * slow); if (e.t > 90 && d < 200) { e.state = 'aim'; e.t = 0; } }
      else if (e.state === 'aim') { if (e.t < 36 - LOCK) e.ang = a; if (e.t >= 36) { e.state = 'rush'; e.t = 0; snd(s, 'rush'); } }
      else if (e.state === 'rush') {
        e.x += Math.cos(e.ang) * 3.4 * slow; e.y += Math.sin(e.ang) * 3.4 * slow;
        if (collideRoom(s, e) || e.t > 45) { e.state = 'rest'; e.t = 0; }
      } else if (e.state === 'rest') { if (e.t > 50) { e.state = 'idle'; e.t = 0; } }
      if (d < e.r + p.r) hurtPlayer(s, e.dmg, e.x, e.y);
      break;
    }
    case 'shooter': {
      if (e.state === 'idle') {
        if (d < 90) moveToward(s, e, e.x * 2 - p.x, e.y * 2 - p.y, e.spd * slow);
        else if (d > 150) moveToward(s, e, p.x, p.y, e.spd * slow);
        else { e.x += Math.cos(a + Math.PI / 2) * e.spd * 0.6 * slow * (e.uid % 2 ? 1 : -1); e.y += Math.sin(a + Math.PI / 2) * e.spd * 0.6 * slow * (e.uid % 2 ? 1 : -1); }
        if (e.t > 100 && sight(s, e, p)) { e.state = 'aim'; e.t = 0; }
      } else if (e.state === 'aim') {
        if (e.t < 24 - LOCK) e.ang = a;
        if (e.t >= 24) { for (const da of [-0.26, 0, 0.26]) bullet(s, e.x, e.y, e.ang + da, 1.9, { dmg: e.dmg, kind: 'kasa' }); snd(s, 'shoot'); e.state = 'idle'; e.t = rint(s, 0, 30); }
      }
      break;
    }
    case 'turret': {
      if (e.t > 150) { e.state = 'aim'; }
      if (e.state === 'aim' && e.t > 180) {
        const off = (e.shots = (e.shots || 0) + 1) % 2 ? 0 : Math.PI / 8;
        for (let i = 0; i < 8; i++) bullet(s, e.x, e.y, off + i * Math.PI / 4, 1.45, { dmg: e.dmg, kind: 'ring' });
        snd(s, 'shoot'); e.state = 'idle'; e.t = rint(s, 0, 30);
      }
      break;
    }
    case 'sword': {
      if (e.state === 'idle') {
        if (d > 24) moveToward(s, e, p.x, p.y, e.spd * slow);
        if (d < 34 && e.t > 30) { e.state = 'wind'; e.t = 0; e.ang = a; warn(s, { kind: 'arc', x: e.x, y: e.y, r: 34, ang: a, half: 1.2, t: 28, dmg: e.dmg, snd: 'slash', owner: e.uid }); }
      } else if (e.state === 'wind') {
        // 予兆の位置は敵についていく
        for (const w of s.warns) if (w.owner === e.uid) { w.x = e.x; w.y = e.y; }
        if (e.t >= 28) { e.state = 'rest'; e.t = 0; }
      } else if (e.state === 'rest') { if (e.t > 40) { e.state = 'idle'; e.t = 0; } }
      break;
    }
    case 'bomber': {
      if (e.state === 'idle') {
        moveToward(s, e, p.x, p.y, e.spd * slow);
        if (d < 34) { e.state = 'fuse'; e.t = 0; snd(s, 'fuse'); }
      } else if (e.state === 'fuse') {
        if (e.t >= 42) { e.dead = true; e.gone = true; explode(s, e.x, e.y, 40, e.dmg); }
      }
      break;
    }
    case 'dasher': { // 鎌鼬: まわりを回り、線の予兆のあと駆け抜ける
      if (e.state === 'idle') {
        const side = e.uid % 2 ? 1 : -1, want = 80;
        const tx = p.x - Math.cos(a + side * 0.9) * want, ty = p.y - Math.sin(a + side * 0.9) * want;
        moveToward(s, e, tx, ty, e.spd * slow);
        if (e.t > 110 && d < 150 && sight(s, e, p)) {
          e.state = 'aim'; e.t = 0; e.ang = a;
          const L = Math.min(170, d + 60);
          const x2 = clamp(e.x + Math.cos(a) * L, RX0 + 10, RX1 - 10), y2 = clamp(e.y + Math.sin(a) * L, RY0 + 10, RY1 - 10);
          e.tx = x2; e.ty = y2;
          warn(s, { kind: 'line', x1: e.x, y1: e.y, x2, y2, w: 12, t: 32, dmg: e.dmg, snd: 'slash', owner: e.uid, then: () => { if (!e.dead) { fx(s, 'dash', { x1: e.x, y1: e.y, x2: e.tx, y2: e.ty }); e.x = e.tx; e.y = e.ty; e.state = 'rest'; e.t = 0; } } });
        }
      } else if (e.state === 'aim') { if (e.t > 40) { e.state = 'rest'; e.t = 0; } }
      else if (e.state === 'rest') { if (e.t > 55) { e.state = 'idle'; e.t = rint(s, 0, 40); } }
      break;
    }
    case 'wall': { // 塗壁: のっそり近づき、近いと身をのけぞらせて（NURI 予兆の輪）から体当たりで押し返す。術はほとんど効かない
      if (e.state === 'idle') {
        moveToward(s, e, p.x, p.y, e.spd * slow);
        if (e.t > 70 && d < 40) { e.state = 'lean'; e.t = 0; warn(s, { kind: 'circle', x: e.x, y: e.y, r: 30, t: 34, dmg: e.dmg, snd: 'slam', owner: e.uid, then: () => { if (e.dead) return; s.shake = Math.max(s.shake, 6); fx(s, 'nuriSlam', { x: e.x, y: e.y }); const pp = s.p, dd = Math.hypot(pp.x - e.x, pp.y - e.y) || 1; if (dd < 46 && !(pp.dashT > 0)) { pp.kx = (pp.x - e.x) / dd * NURI_SHOVE; pp.ky = (pp.y - e.y) / dd * NURI_SHOVE; } } }); }
      } else if (e.state === 'lean') { if (e.t > 50) { e.state = 'idle'; e.t = rint(s, 0, 20); } }
      if (d < e.r + p.r) hurtPlayer(s, Math.round(e.dmg * 0.5), e.x, e.y);
      break;
    }
    case 'wheel': { // 輪入道: 斜めに転がって壁ではね返る。ときどき止まって唸り（WHEEL_REV）、主人公めがけて突っ込む
      if (e.wa == null) e.wa = Math.PI / 4 + (e.uid % 4) * Math.PI / 2;
      const roll = (ang, sp) => {
        const ox = e.x, oy = e.y; let hit = false;
        e.x += Math.cos(ang) * sp; if (collideRoom(s, e)) { e.x = ox; e.y = oy; hit = 'x'; }
        const oy2 = e.y, ox2 = e.x; e.y += Math.sin(ang) * sp; if (collideRoom(s, e)) { e.x = ox2; e.y = oy2; hit = hit ? 'xy' : 'y'; }
        return hit;
      };
      e.rot = (e.rot || 0) + (e.state === 'rev' ? 0.5 : e.state === 'rush' ? 0.45 : 0.18) * (Math.cos(e.state === 'rush' ? e.ang : e.wa) >= 0 ? 1 : -1);
      if (e.state === 'idle') {
        const h = roll(e.wa, e.spd * slow);
        if (h === 'x' || h === 'xy') e.wa = Math.PI - e.wa; if (h === 'y' || h === 'xy') e.wa = -e.wa;
        if (e.t > WHEEL_EVERY && d < 230) { e.state = 'rev'; e.t = 0; snd(s, 'fuse'); }
      } else if (e.state === 'rev') {
        if (e.t < WHEEL_REV - 12) e.ang = a;
        if (e.t % 4 === 0) fx(s, 'wheelRev', { x: e.x, y: e.y });
        if (e.t >= WHEEL_REV) { e.state = 'rush'; e.t = 0; snd(s, 'rush'); }
      } else if (e.state === 'rush') {
        const h = roll(e.ang, WHEEL_RUSH * slow);
        if (e.t % 2 === 0) fx(s, 'wheelTrail', { x: e.x, y: e.y });
        if (h || e.t > 55) { if (h) { fx(s, 'pop', { x: e.x, y: e.y }); s.shake = Math.max(s.shake, 3); } e.wa = e.ang + Math.PI + (e.uid % 2 ? 0.5 : -0.5); e.state = 'idle'; e.t = 0; }
      }
      if (d < e.r + p.r) hurtPlayer(s, e.dmg, e.x, e.y);
      break;
    }
    case 'neck': { // ろくろ首: 間合いをとり、線の予兆のあと首を伸ばして噛みつく。首が伸びきっているあいだは傷が NECK_K 倍
      if (e.state === 'idle') {
        if (d > 100) moveToward(s, e, p.x, p.y, e.spd * slow); else if (d < 60) moveToward(s, e, e.x * 2 - p.x, e.y * 2 - p.y, e.spd * slow);
        if (e.t > 90 && d < 130 && sight(s, e, p)) {
          e.state = 'aim'; e.t = 0; e.ang = a;
          const L = Math.min(NECK_L, d + 30);
          e.tx = clamp(e.x + Math.cos(a) * L, RX0 + 8, RX1 - 8); e.ty = clamp(e.y + Math.sin(a) * L, RY0 + 8, RY1 - 8);
          warn(s, { kind: 'line', x1: e.x, y1: e.y - 4, x2: e.tx, y2: e.ty, w: 10, t: 36, dmg: e.dmg, snd: 'slash', owner: e.uid, then: () => { if (!e.dead) { e.state = 'neck'; e.t = 0; fx(s, 'neck', { x: e.tx, y: e.ty }); } } });
        }
      } else if (e.state === 'aim') { if (e.t > 60) { e.state = 'rest'; e.t = 0; } }
      else if (e.state === 'neck') { if (e.t > NECK_T) { e.state = 'rest'; e.t = 0; } }
      else if (e.state === 'rest') { if (e.t > 50) { e.state = 'idle'; e.t = rint(s, 0, 30); } }
      break;
    }
    case 'decoy': { // 影分身: 主にくっついて歩き、しばらくすると弾けて弾になる
      moveToward(s, e, p.x, p.y, e.spd * slow);
      e.wind = Math.max(0, (e.t - DECOY_T + 40) / 40);
      if (e.t > DECOY_T) { e.dead = true; e.gone = true; for (let i = 0; i < 8; i++) bullet(s, e.x, e.y, i * Math.PI / 4 + 0.2, 1.3, { dmg: 8, r: 4 }); fx(s, 'pop', { x: e.x, y: e.y }); snd(s, 'shoot'); }
      break;
    }
    case 'summoner': {
      if (d < 130) moveToward(s, e, e.x * 2 - p.x, e.y * 2 - p.y, e.spd * slow);
      if (e.t > 210) {
        const wisps = s.enemies.filter(o => !o.dead && o.id === 'wisp').length;
        if (wisps < 4) { for (let i = 0; i < 2; i++) { const ang = rnd(s) * Math.PI * 2; spawnEnemy(s, 'wisp', { x: clamp(e.x + Math.cos(ang) * 20, RX0 + 10, RX1 - 10), y: clamp(e.y + Math.sin(ang) * 20, RY0 + 10, RY1 - 10) }, 30); } snd(s, 'summon'); }
        e.t = 0;
      }
      break;
    }
  }
  collideRoom(s, e);
}

// 部屋の端までの長さ
export function rayLen(x, y, g) { const c = Math.cos(g), s = Math.sin(g); let L = 400; if (c > 1e-6) L = Math.min(L, (RX1 - x) / c); if (c < -1e-6) L = Math.min(L, (RX0 - x) / c); if (s > 1e-6) L = Math.min(L, (RY1 - y) / s); if (s < -1e-6) L = Math.min(L, (RY0 - y) / s); return Math.max(10, L); }
// ---------------- ボス ----------------
export const DECOY_T = 360;
// 構え: 予告の輪を出さない技は、放つ前に WIND コマ光を集める（e.wind 0→1、絵は render.js の gather）。ねらいは放つ LOCK コマ前に止める
export const WIND = 20, PALE_T = 40;
const WARP_P = 0.33; // 妖狐が二の段から、技のまえに狐火で回りこむ割合
export const FURY = { kage: '追い影', tengu: '羽の大渦', gama: '大雨', gasha: '両の手の大なぎ', yoko: '九尾の輪', priest: '闇の四つ帯' };
// 「怒り狂った」のあとの最初の一手は、かならず怒りの技。そのあとはくじで k の割合
const fury = (e, r, k) => { if (e.furyN && r >= k) return false; e.furyN = (e.furyN || 0) + 1; return true; };
const BOSS_AI = {
  kage(s, e, d, a, slow) { // 影法師: 消えて部屋の端から駆け抜ける・弾の輪（すき間あり）・影分身・怒ると足もとに影が落ちつづける
    const p = s.p;
    if (e.hp < e.maxHp / 2 && e.phase === 1) { e.phase = 2; snd(s, 'roar'); fx(s, 'great', { id: e.id }); }
    if (e.hp < e.maxHp * 0.22 && e.phase === 2) { e.phase = 3; snd(s, 'roar'); s.shake = 16; fx(s, 'toast', { text: BOSSES[e.id].name + 'が怒り狂った！　大技「' + FURY[e.id] + '」がくる' }); fx(s, 'rage', { x: e.x, y: e.y }); }
    const ph2 = e.phase >= 2, ph3 = e.phase === 3;
    if (e.state !== 'fade' && e.alpha > 0.6 && d < e.r + p.r) bump(s, e);
    switch (e.state) {
      case 'idle': {
        e.alpha = Math.min(1, (e.alpha ?? 1) + 0.08);
        const want = 90, side = e.uid % 2 ? 1 : -1;
        moveToward(s, e, p.x - Math.cos(a + side * 0.7) * want, p.y - Math.sin(a + side * 0.7) * want, (ph2 ? 1.0 : 0.8) * slow);
        if (e.t > (ph3 ? 24 : ph2 ? 32 : 44)) {
          const r = rnd(s); e.t = 0;
          const decoys = s.enemies.filter(o => !o.dead && o.id === 'kagebun').length;
          if (ph3 && fury(e, r, 0.25)) { e.state = 'chase'; e.k = 0; }
          else if (ph2 && decoys < 2 && r < 0.45) e.state = 'clone';
          else if (r < 0.7) e.state = 'fade';
          else { e.state = 'ring'; e.k = 0; }
        }
        break;
      }
      case 'fade': { // 消える → 部屋の反対の端に出て、線の予兆のあと駆け抜ける
        if (e.t <= 20) e.alpha = Math.max(0, 1 - e.t / 18); // 端に出てからは、線の予告のあいだに濃くなる
        if (e.t === 20) {
          const fromR = p.x < 240, ty = clamp(p.y + (rnd(s) - 0.5) * 30, RY0 + 20, RY1 - 20);
          e.x = fromR ? RX1 - 24 : RX0 + 24; e.y = ty; e.alpha = 0.2;
          const x2 = fromR ? RX0 + 24 : RX1 - 24, y2 = clamp(p.y, RY0 + 20, RY1 - 20);
          e.tx = x2; e.ty = y2;
          warn(s, { kind: 'line', x1: e.x, y1: e.y, x2, y2, w: 22, t: PALE_T, dmg: e.dmg, snd: 'slash', owner: e.uid, then: () => { if (!e.dead) { fx(s, 'dash', { x1: e.x, y1: e.y, x2: e.tx, y2: e.ty }); e.x = e.tx; e.y = e.ty; s.shake = Math.max(s.shake, 6); } } });
        }
        if (e.t > 20) e.alpha = Math.min(1, e.alpha + 0.06);
        if (e.t > (ph2 ? 64 : 70)) { if (ph2 && !e.again) { e.again = true; e.t = 0; } else { e.again = false; e.state = 'rest'; e.t = 0; } }
        break;
      }
      case 'ring': { // 弾の輪。すき間がひとつあり、輪ごとに少しずつ回る
        const t = e.t - WIND; if (t < 1) { e.wind = e.t / WIND; break; }
        if (t % 28 === 1) {
          const n = ph2 ? 22 : 18, gap = Math.floor(rnd(s) * n), off = e.k * 0.17;
          for (let i = 0; i < n; i++) { if (i === gap || i === (gap + 1) % n || (ph3 ? false : i === (gap + 2) % n)) continue; bullet(s, e.x, e.y, i * Math.PI * 2 / n + off, 1.35, { dmg: 10, r: 4, kind: 'orb' }); }
          snd(s, 'shoot'); e.k++;
        }
        if (e.k >= (ph3 ? 3 : 2) && t > 40) { e.state = 'rest'; e.t = 0; }
        break;
      }
      case 'clone': { // 影分身を2つ。煙のなかで主と分身の場所が入れかわる
        if (e.t === 1) {
          const pts = [];
          for (let i = 0; i < 2; i++) { const ang = a + Math.PI / 2 + i * Math.PI; pts.push({ x: clamp(e.x + Math.cos(ang) * 46, RX0 + 16, RX1 - 16), y: clamp(e.y + Math.sin(ang) * 46, RY0 + 16, RY1 - 16) }); }
          const k = Math.floor(rnd(s) * 3);
          const mine = { x: e.x, y: e.y }; const all = [mine, ...pts];
          const me = all[k]; const rest = all.filter((q, i) => i !== k);
          for (const q of all) fx(s, 'pop', { x: q.x, y: q.y });
          e.x = me.x; e.y = me.y;
          for (const q of rest) { const o = spawnEnemy(s, 'kagebun', q, 1); if (o) o.hp = o.maxHp = Math.round(34 * AREAS[s.area].hpMul); }
          snd(s, 'wind');
        }
        if (e.t > 40) { e.state = 'idle'; e.t = 0; }
        break;
      }
      case 'chase': // 怒り: 主人公の足もとに影が落ちつづける
        if (e.t % 16 === 1) { warn(s, { kind: 'circle', x: p.x, y: p.y, r: 24, t: PALE_T, dmg: 11, fury: 'kage' }); e.k++; }
        if (e.k >= 6 && e.t > 40) { e.state = 'rest'; e.t = 0; }
        break;
      case 'rest':
        e.alpha = Math.min(1, (e.alpha ?? 1) + 0.08);
        if (e.t > (ph3 ? 14 : 26)) { e.state = 'idle'; e.t = 0; }
        break;
    }
  },
  tengu(s, e, d, a, slow) {
    const p = s.p;
    if (e.hp < e.maxHp / 2 && e.phase === 1) { e.phase = 2; snd(s, 'roar'); fx(s, 'great', { id: e.id }); }
    if (e.hp < e.maxHp * 0.22 && e.phase === 2) { e.phase = 3; snd(s, 'roar'); s.shake = 16; fx(s, 'toast', { text: BOSSES[e.id].name + 'が怒り狂った！　大技「' + FURY[e.id] + '」がくる' }); fx(s, 'rage', { x: e.x, y: e.y }); }
    const ph2 = e.phase >= 2, ph3 = e.phase === 3;
    if (d < e.r + p.r) bump(s, e);
    switch (e.state) {
      case 'idle': {
        if (!e.tx || Math.hypot(e.tx - e.x, e.ty - e.y) < 4) { e.tx = 80 + rnd(s) * 320; e.ty = 70 + rnd(s) * 100; }
        moveToward(s, e, e.tx, e.ty, 1.2 * slow);
        if (e.t > (ph3 ? 38 : ph2 ? 50 : 70)) {
          const r = rnd(s);
          e.t = 0;
          if (ph3 && fury(e, r, 0.3)) { e.state = 'storm'; e.k = 0; e.ang = a; }
          else if (r < 0.38) { e.state = 'fan'; e.k = 0; }
          else if (r < 0.7) { e.state = 'swoopAim'; e.ang = a; const L = 420; warn(s, { kind: 'line', x1: e.x, y1: e.y, x2: e.x + Math.cos(a) * L, y2: e.y + Math.sin(a) * L, w: 26, t: 40, dmg: 0 }); }
          else if (r < 0.88 || !ph2) { e.state = 'gust'; }
          else { e.state = 'ring'; e.k = 0; }
        }
        break;
      }
      case 'fan': { // 羽の扇: 振りかぶってから三度あおぐ
        const t = e.t - WIND; if (t < 1) e.wind = e.t / WIND; if (e.t < 9 || (e.t + 22 * 2 - WIND + LOCK) % 22 === 1) e.ang = a;
        if (t > 0 && t % 22 === 1) { const n = ph2 ? 9 : 7; for (let i = 0; i < n; i++) bullet(s, e.x, e.y, e.ang + (i - (n - 1) / 2) * 0.14, 2.0, { dmg: 7, kind: 'feather', r: 3 }); snd(s, 'shoot'); e.k++; }
        if (e.k >= 3) { e.state = 'idle'; e.t = 0; }
        break;
      }
      case 'swoopAim':
        if (e.t >= 40) { e.state = 'swoop'; e.t = 0; snd(s, 'rush'); }
        break;
      case 'swoop':
        e.x += Math.cos(e.ang) * 6.5; e.y += Math.sin(e.ang) * 6.5;
        if (e.x < RX0 + e.r || e.x > RX1 - e.r || e.y < RY0 + e.r || e.y > RY1 - e.r || e.t > 70) { e.state = 'idle'; e.t = 0; e.tx = 0; s.shake = 6; }
        break;
      case 'gust':
        if (e.t < WIND) e.wind = e.t / WIND;
        if (e.t === WIND) { for (let i = 0; i < (ph2 ? 4 : 3); i++) bullet(s, e.x, e.y, a + (i - 1) * 0.9, 0.9, { dmg: 9, kind: 'gust', r: 9, home: 0.035, life: 280, cut: false, wall: false }); snd(s, 'wind'); }
        if (e.t > 40) { e.state = 'idle'; e.t = 0; }
        break;
      case 'storm': // 怒り: まん中に舞い上がり、羽を渦に撒く
        moveToward(s, e, 240, 120, 2.2);
        if (e.t <= 20) e.wind = e.t / 20;
        if (e.t > 20 && e.t % 6 === 0) { for (let i = 0; i < 3; i++) bullet(s, e.x, e.y, e.ang + i * Math.PI * 2 / 3, 1.7, { dmg: 7, kind: 'feather', r: 3 }); e.ang += 0.33; if (e.t % 24 === 0) snd(s, 'wind'); }
        if (e.t > 130) { e.state = 'idle'; e.t = 0; e.tx = 0; }
        break;
      case 'ring':
        if (e.t < WIND) { e.wind = e.t / WIND; break; }
        if ((e.t - WIND) % 26 === 1) { const off = e.k * 0.2; for (let i = 0; i < 16; i++) bullet(s, e.x, e.y, off + i * Math.PI / 8, 1.6, { dmg: 8, kind: 'feather', r: 3 }); snd(s, 'shoot'); e.k++; }
        if (e.k >= 2) { e.state = 'idle'; e.t = 0; }
        break;
    }
  },
  gama(s, e, d, a, slow) {
    const p = s.p;
    if (e.hp < e.maxHp / 2 && e.phase === 1) { e.phase = 2; snd(s, 'roar'); fx(s, 'great', { id: e.id }); }
    if (e.hp < e.maxHp * 0.22 && e.phase === 2) { e.phase = 3; snd(s, 'roar'); s.shake = 16; fx(s, 'toast', { text: BOSSES[e.id].name + 'が怒り狂った！　大技「' + FURY[e.id] + '」がくる' }); fx(s, 'rage', { x: e.x, y: e.y }); }
    const ph2 = e.phase >= 2, ph3 = e.phase === 3;
    if (e.state !== 'air' && d < e.r + p.r) bump(s, e);
    switch (e.state) {
      case 'idle': {
        e.alpha = 1; e.z = 0;
        if (d > 30) moveToward(s, e, p.x, p.y, (ph2 ? 1.05 : 0.85) * slow);
        if (d < 44 && e.t > 14 && !e.lickCd) { e.state = 'lick'; e.t = 0; e.lickCd = 90; warn(s, { kind: 'arc', x: e.x, y: e.y, r: 46, ang: a, half: 0.9, t: 30, dmg: e.dmg, snd: 'slash' }); break; }
        if (e.lickCd) e.lickCd--;
        if (e.t > (ph3 ? 26 : ph2 ? 36 : 48)) {
          const r = rnd(s); e.t = 0;
          if (ph3 && fury(e, r, 0.25)) e.state = 'rain';
          else if (r < 0.42) e.state = 'hopAim';
          else if (r < 0.72) e.state = 'tongueAim';
          else { e.state = 'spit'; e.k = 0; }
        }
        break;
      }
      case 'hopAim': { // 飛び上がって、狙った所に落ちる
        e.tx = clamp(p.x, RX0 + 30, RX1 - 30); e.ty = clamp(p.y, RY0 + 30, RY1 - 20); e.hx = e.x; e.hy = e.y;
        const n = ph2 ? 14 : 10, tx = e.tx, ty = e.ty;
        warn(s, { kind: 'circle', x: tx, y: ty, r: 34, t: 46, dmg: e.dmg, snd: 'slam', then: () => { s.shake = 10; for (let i = 0; i < n; i++) bullet(s, tx, ty, i * Math.PI * 2 / n + rnd(s) * 0.2, 1.9, { dmg: 8, kind: 'bubble', r: 5 }); } });
        e.state = 'air'; e.t = 0; snd(s, 'rush');
        break;
      }
      case 'air': {
        const k = Math.min(1, e.t / 46);
        e.x = e.hx + (e.tx - e.hx) * k; e.y = e.hy + (e.ty - e.hy) * k; e.z = Math.sin(k * Math.PI) * 42; e.alpha = 0.45;
        if (e.t >= 46) { e.z = 0; e.alpha = 1; if (ph2 && !e.again) { e.again = true; e.state = 'hopAim'; } else { e.again = false; e.state = 'idle'; e.t = ph3 ? 20 : 0; } }
        break;
      }
      case 'tongueAim': // 舌をのばす（線の予告のあと）
        if (e.t === 1) { e.ang = a; const L = 190; warn(s, { kind: 'line', x1: e.x, y1: e.y, x2: e.x + Math.cos(a) * L, y2: e.y + Math.sin(a) * L, w: 20, t: PALE_T, dmg: e.dmg, snd: 'slash' }); if (ph2) { const b2 = a + (rnd(s) < 0.5 ? -0.5 : 0.5); s.later.push({ t: 22, f: () => { if (!e.dead) { e.ang2 = b2; warn(s, { kind: 'line', x1: e.x, y1: e.y, x2: e.x + Math.cos(b2) * L, y2: e.y + Math.sin(b2) * L, w: 16, t: PALE_T, dmg: e.dmg, snd: 'slash' }); } } }); } }
        if (e.t > (ph2 ? 78 : 58)) { e.state = 'idle'; e.t = 0; e.ang2 = null; }
        break;
      case 'lick':
        if (e.t > 38) { e.state = 'idle'; e.t = 0; }
        break;
      case 'spit':
        if (e.t < WIND) { e.wind = e.t / WIND; break; }
        if ((e.t - WIND) % 16 === 1) { const n = ph2 ? 4 : 3; for (let i = 0; i < n; i++) bullet(s, e.x, e.y, a + (i - (n - 1) / 2) * 0.3, 1.5, { dmg: 9, kind: 'bubble', r: 6, home: 0.03, life: 300 }); snd(s, 'shoot'); e.k++; }
        if (e.k >= 5) { e.state = 'idle'; e.t = 0; }
        break;
      case 'rain': // 怒り: まん中で鳴いて、あちこちに雨粒を落とす
        moveToward(s, e, 240, 130, 1.6);
        if (e.t % 9 === 0) warn(s, { kind: 'circle', x: RX0 + 20 + rnd(s) * (RX1 - RX0 - 40), y: RY0 + 20 + rnd(s) * (RY1 - RY0 - 40), r: 16, t: 40, dmg: 8, fury: 'ame' });
        if (e.t % 30 === 0) snd(s, 'wind');
        if (e.t > 120) { e.state = 'idle'; e.t = 0; }
        break;
    }
  },
  gasha(s, e, d, a, slow) {
    const p = s.p;
    if (e.hp < e.maxHp / 2 && e.phase === 1) { e.phase = 2; snd(s, 'roar'); fx(s, 'great', { id: e.id }); s.shake = 12; }
    if (e.hp < e.maxHp * 0.22 && e.phase === 2) { e.phase = 3; snd(s, 'roar'); s.shake = 16; fx(s, 'toast', { text: BOSSES[e.id].name + 'が怒り狂った！　大技「' + FURY[e.id] + '」がくる' }); fx(s, 'rage', { x: e.x, y: e.y }); }
    const ph2 = e.phase >= 2, ph3 = e.phase === 3;
    if (d < e.r + p.r) bump(s, e);
    switch (e.state) {
      case 'idle':
        if (d > 60) moveToward(s, e, p.x, p.y, 0.4 * slow);
        if (e.t > (ph3 ? 36 : ph2 ? 45 : 65)) {
          e.t = 0;
          const r = rnd(s);
          if (ph3 && fury(e, r, 0.3)) { // 怒り: 左右を順に薙ぎ払う（まん中を越えて逃げる）
            e.state = 'act'; e.waza = '大なぎ';
            const first = p.x < 240;
            warn(s, { kind: 'rect', x: first ? RX0 : 240, y: RY0, w: first ? 240 - RX0 : RX1 - 240, h: RY1 - RY0, t: 50, fury: 'te', dmg: e.dmg, snd: 'slam', then: () => { s.shake = 12; } });
            s.later.push({ t: 40, f: () => warn(s, { kind: 'rect', x: first ? 240 : RX0, y: RY0, w: first ? RX1 - 240 : 240 - RX0, h: RY1 - RY0, t: 50, fury: 'te', dmg: e.dmg, snd: 'slam', then: () => { s.shake = 12; } }) });
          }
          else if (r < 0.35) { e.state = 'act'; e.waza = '踏み'; warn(s, { kind: 'circle', x: p.x, y: p.y, r: 44, t: 52, dmg: e.dmg, snd: 'slam', then: () => { s.shake = 12; } }); if (ph2) s.later.push({ t: 26, f: () => warn(s, { kind: 'circle', x: s.p.x, y: s.p.y, r: 40, t: 50, dmg: e.dmg, snd: 'slam' }) }); }
          else if (r < 0.62) { const left = p.x < e.x; e.state = 'act'; e.waza = '片なぎ'; warn(s, { kind: 'rect', x: left ? RX0 : e.x, y: RY0, w: left ? e.x - RX0 : RX1 - e.x, h: RY1 - RY0, t: 60, dmg: e.dmg, snd: 'slam', then: () => { s.shake = 14; } }); }
          else if (r < 0.85 || !ph2) {
            e.state = 'act'; e.waza = '骨の雨';
            const n = ph2 ? 10 : 7;
            warn(s, { kind: 'circle', x: p.x, y: p.y, r: 18, t: 48, dmg: 9, snd: 'bone' });
            for (let i = 0; i < n; i++) warn(s, { kind: 'circle', x: RX0 + 20 + rnd(s) * (RX1 - RX0 - 40), y: RY0 + 20 + rnd(s) * (RY1 - RY0 - 40), r: 18, t: 48 + i * 3, dmg: 9 });
          } else {
            e.state = 'act'; e.waza = '呼ぶ';
            const n = s.enemies.filter(o => !o.dead && o.id === 'samurai').length;
            if (n < 2) { spawnEnemy(s, 'samurai', null, 40); spawnEnemy(s, 'samurai', null, 40); snd(s, 'summon'); }
          }
        }
        break;
      case 'act':
        if (e.t > 62) { e.state = 'idle'; e.t = 0; }
        break;
    }
  },
  yoko(s, e, d, a, slow) {
    const p = s.p; if (e.form === 2) { oyokoAI(s, e, d, a, slow, bump); return; }
    if (e.hp < e.maxHp / 2 && e.phase === 1) { e.phase = 2; snd(s, 'roar'); fx(s, 'great', { id: e.id }); s.shake = 10; e.state = 'roar'; e.t = 0; e.z = 0; }
    if (e.hp < e.maxHp * 0.22 && e.phase === 2) { e.phase = 3; snd(s, 'roar'); s.shake = 16; fx(s, 'saigo', { id: e.id, name: FURY[e.id] }); fx(s, 'rage', { x: e.x, y: e.y }); e.state = 'roar'; e.t = 0; e.z = 0; }
    const ph2 = e.phase >= 2, ph3 = e.phase === 3;
    if (d < e.r + p.r && !(e.z > 6) && e.state !== 'warp') bump(s, e);
    switch (e.state) {
      case 'idle':
        e.z = 0;
        moveToward(s, e, 240 + Math.sin(e.t * 0.025) * 110, 105 + Math.sin(e.t * 0.05) * 35, 1.1 * slow);
        if (e.t > (ph3 ? 20 : ph2 ? 28 : 46)) {
          e.t = 0; e.k = 0;
          const r = rnd(s);
          if (ph3 && fury(e, r, 0.3)) { e.state = 'nine'; e.ang = a; }
          else if (r < 0.3) { e.state = 'foxfire'; }
          else if (r < 0.58) { e.state = 'tails'; e.ang = a; }
          else if (r < 0.86 || !ph2) { e.state = 'pounce'; }
          else {
            e.state = 'call';
            const n = s.enemies.filter(o => !o.dead && o.id === 'kama').length;
            if (n < 2) { spawnEnemy(s, 'kama', null, 40); spawnEnemy(s, 'kama', null, 40); snd(s, 'summon'); }
          }
          if (ph2 && e.state !== 'call' && rnd(s) < WARP_P) { // 狐火になって消え、こよみの向こうがわへ現れてから技に入る
            const q = a + (rnd(s) - 0.5) * 1.2; e.next = e.state; e.state = 'warp'; e.nx = clamp(p.x + Math.cos(q) * 96, RX0 + 40, RX1 - 40); e.ny = clamp(p.y + Math.sin(q) * 80, RY0 + 34, RY1 - 26); snd(s, 'fade');
          }
        }
        break;
      case 'roar': // 荒ぶり: 身をちぢめてから吠える
        if (e.t > 44) { e.state = 'idle'; e.t = 0; }
        break;
      case 'warp':
        if (e.t === 14) { e.x = e.nx; e.y = e.ny; }
        if (e.t === 28) snd(s, 'wind');
        if (e.t > 38) { e.state = e.next; e.t = 0; e.k = 0; e.ang = a; }
        break;
      case 'foxfire': // 狐火: ゆっくり追ってくる青い火の輪
        if (e.t === 12 || (ph2 && e.t === 52)) { const n = ph2 ? 8 : 6, off = e.t === 52 ? Math.PI / n : 0; for (let i = 0; i < n; i++) bullet(s, e.x, e.y, off + i * Math.PI * 2 / n, 1.05, { dmg: 9, kind: 'fox', r: 4, home: 0.022, life: 240 }); snd(s, 'shoot'); }
        if (e.t > 80) { e.state = 'idle'; e.t = 0; }
        break;
      case 'tails': { // 尾の薙ぎ: 扇に開く光の筋（すきまに入ってよける）
        const n = ph2 ? 7 : 5, sp = 0.36;
        if (e.t === 1 || (ph2 && e.t === 34)) { const off = e.t === 34 ? sp / 2 : 0; for (let i = 0; i < n; i++) { const g = e.ang + off + (i - (n - 1) / 2) * sp; warn(s, { kind: 'line', x1: e.x, y1: e.y, x2: e.x + Math.cos(g) * rayLen(e.x, e.y, g), y2: e.y + Math.sin(g) * rayLen(e.x, e.y, g), w: 10, t: 46, dmg: e.dmg, snd: i === 0 ? 'beam' : undefined }); } }
        if (e.t > 90) { e.state = 'idle'; e.t = 0; }
        break;
      }
      case 'pounce': { // 跳びかかり: 足もとに印、遅れて降ってくる
        const times = ph2 ? 3 : 2;
        { const u = e.t % 40; if (e.hx !== undefined && e.air && u >= 15 && u < 39) { const k = (u - 14) / 24; e.x = e.hx + (e.tx - e.hx) * k; e.y = e.hy + (e.ty - e.hy) * k; e.z = Math.sin(k * Math.PI) * 46; } else e.z = 0; }
        if (e.t % 40 === 1 && e.k < times) {
          e.k++; e.air = true;
          const tx = clamp(p.x, RX0 + 16, RX1 - 16), ty = clamp(p.y, RY0 + 16, RY1 - 16);
          e.hx = e.x; e.hy = e.y; e.tx = tx; e.ty = ty;
          warn(s, { kind: 'circle', x: tx, y: ty, r: 30, t: 38, dmg: e.dmg, snd: 'slam', owner: e.uid, then: () => { if (!e.dead && e.state === 'pounce') { e.x = tx; e.y = ty; e.z = 0; e.air = false; fx(s, 'land', { x: tx, y: ty }); s.shake = 8; if (ph2) { const n = ph3 ? 10 : 8, o = rnd(s) * 6.28; for (let i = 0; i < n; i++) bullet(s, tx, ty, o + i * Math.PI * 2 / n, 1.75, { dmg: 12, kind: 'fox', r: 4, life: 110 }); } } } });
        }
        if (e.t > times * 40 + 30) { e.state = 'idle'; e.t = 0; }
        break;
      }
      case 'nine': // 怒り: 九本の尾がまわりながら何度も薙ぐ
        if (e.t % 26 === 1 && e.t < 110) { for (let i = 0; i < 9; i++) { const g = e.ang + i * Math.PI * 2 / 9; warn(s, { kind: 'line', x1: e.x, y1: e.y, x2: e.x + Math.cos(g) * rayLen(e.x, e.y, g), y2: e.y + Math.sin(g) * rayLen(e.x, e.y, g), w: 9, fury: 'o', t: 40, dmg: e.dmg, snd: i === 0 ? 'beam' : undefined }); } e.ang += Math.PI / 9; }
        if (e.t > 150) { e.state = 'idle'; e.t = 0; }
        break;
      case 'call':
        if (e.t > 40) { e.state = 'idle'; e.t = 0; }
        break;
    }
  },
  priest(s, e, d, a, slow) {
    const p = s.p;
    if (e.hp < e.maxHp / 2 && e.phase === 1) { e.phase = 2; snd(s, 'roar'); fx(s, 'great', { id: e.id }); }
    if (e.hp < e.maxHp * 0.22 && e.phase === 2) { e.phase = 3; snd(s, 'roar'); s.shake = 16; fx(s, 'toast', { text: BOSSES[e.id].name + 'が怒り狂った！　大技「' + FURY[e.id] + '」がくる' }); fx(s, 'rage', { x: e.x, y: e.y }); }
    const ph2 = e.phase >= 2, ph3 = e.phase === 3;
    if (e.alpha > 0.5 && d < e.r + p.r) bump(s, e);
    switch (e.state) {
      case 'idle':
        moveToward(s, e, 240 + Math.cos(e.t * 0.02) * 60, 110 + Math.sin(e.t * 0.03) * 30, 0.8 * slow);
        if (e.t > (ph3 ? 32 : ph2 ? 40 : 60)) {
          e.t = 0; e.k = 0;
          const r = rnd(s);
          if (ph3 && fury(e, r, 0.28)) { e.state = 'eclipse'; e.ang = rnd(s) * 6.28; }
          else if (r < 0.32) { e.state = 'spiral'; e.ang = rnd(s) * 6.28; }
          else if (r < 0.58) { e.state = 'fade'; }
          else if (r < 0.82 || !ph2) {
            e.state = 'seal';
            warn(s, { kind: 'line', x1: RX0, y1: p.y, x2: RX1, y2: p.y, w: 16, t: 54, dmg: e.dmg, snd: 'beam' });
            warn(s, { kind: 'line', x1: p.x, y1: RY0, x2: p.x, y2: RY1, w: 16, t: 54, dmg: e.dmg });
            if (ph2) s.later.push({ t: 30, f: () => { const q = s.p; warn(s, { kind: 'line', x1: q.x - 200, y1: q.y - 200, x2: q.x + 200, y2: q.y + 200, w: 14, t: 50, dmg: e.dmg, snd: 'beam' }); warn(s, { kind: 'line', x1: q.x - 200, y1: q.y + 200, x2: q.x + 200, y2: q.y - 200, w: 14, t: 50, dmg: e.dmg }); } });
          } else {
            e.state = 'clones';
            const n = s.enemies.filter(o => !o.dead && o.id === 'kasa').length;
            if (n < 2) { spawnEnemy(s, 'kasa', null, 40); spawnEnemy(s, 'kasa', null, 40); snd(s, 'summon'); }
          }
        }
        break;
      case 'spiral': // 渦: 光を集めてから
        if (e.t < WIND) { e.wind = e.t / WIND; break; }
        if (e.t % (ph2 ? 5 : 6) === 0) { for (let i = 0; i < (ph2 ? 3 : 2); i++) bullet(s, e.x, e.y, e.ang + i * Math.PI * 2 / (ph2 ? 3 : 2), 1.5, { dmg: 8, kind: 'dark', r: 3 }); e.ang += 0.21; if (e.t % 18 === 0) snd(s, 'shoot'); }
        if (e.t > 130 + WIND) { e.state = 'idle'; e.t = 0; }
        break;
      case 'fade': // 消える → 出る所に印（e.nx, e.ny）→ 現れて弾の輪
        if (e.t === 4) { const sp = freeSpot(s, 12, 90); e.nx = sp.x; e.ny = Math.max(92, sp.y); } if (e.t >= 4 && e.t < 46) e.wind = (e.t - 4) / 42;
        e.alpha = Math.max(0, 1 - e.t / 20);
        if (e.t === 22) { e.x = e.nx; e.y = e.ny; snd(s, 'fade'); }
        if (e.t > 22) e.alpha = Math.min(1, (e.t - 22) / 18);
        if (e.t === 46) { const n = ph2 ? 24 : 18; for (let i = 0; i < n; i++) bullet(s, e.x, e.y, i * Math.PI * 2 / n, 1.7, { dmg: 8, kind: 'dark', r: 3 }); snd(s, 'shoot'); }
        if (e.t > 64) { e.alpha = 1; e.state = 'idle'; e.t = 0; }
        break;
      case 'eclipse': // 怒り: 四方の闇の帯がゆっくり回る
        if (e.t < WIND + 8) { e.wind = e.t / (WIND + 8); break; }
        if (e.t % 4 === 0) { for (let i = 0; i < 4; i++) bullet(s, e.x, e.y, e.ang + i * Math.PI / 2, 1.3, { dmg: 8, kind: 'dark', r: 3 }); e.ang += (e.t < 70 + WIND ? 0.06 : -0.06); if (e.t % 20 === 0) snd(s, 'shoot'); }
        if (e.t > 148 + WIND) { e.state = 'idle'; e.t = 0; }
        break;
      case 'seal':
        if (e.t > 70) { e.state = 'idle'; e.t = 0; }
        break;
      case 'clones':
        if (e.t > 40) { e.state = 'idle'; e.t = 0; }
        break;
    }
  },
};

// ---------------- 検証・UI 用 ----------------
export function summary(s) {
  return { area: s.area, roomNo: s.roomNo, rooms: s.roomsCleared, kills: s.kills, bestChain: s.bestChain || 0, time: s.timeF / 60, bells: s.bells, boons: s.boonLog.length, over: s.over };
}
export { hit, AREAS, ROOMS_PER_AREA, spawnEnemy, spawnBoss };
