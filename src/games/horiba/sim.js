// sim.js — 掘り場の中身（60Hz 固定・DOM 非依存）: 三つの鈴をさがし、封を解いて、鐘を掘り出す
import { bornYado, stepYado, slashYado } from './yado.js';
import { bornKomori, stepKomori, slashKomori } from './komori.js';
import { born, stepMukade, slashMukade, coiled } from './mukade.js';
import { T, W, H, SURF, AIR, DIRT, ROCK, ORE, GAS, LAVA, CORE, WALL, TREASURE, HARD, SEAL, ORES, TREASURES, POL, need, oreXp, setWorld, WIND_TEXT, dep, depthM, PUP_R, PUP_SP, PUP_DIG, PUP_CD } from './data.js';
import { bag } from '../../foods.js';
import { lordK } from '../../balance.js';
import { startFest, festStep } from './fest.js';
import { placeYoko, yokoStep } from './yokoana.js';
import { placeDial, hitDial, dialDug, dialStep } from './hidokei.js';
import { tobiStep, emberStep, slashEmber, hitsNow, hitK } from './tobi.js';
import { placeCarts, cartNear, cartStep, cartHints, board } from './cart.js';
export const K = { L: 1, R: 2, D: 4, FLY: 8, A: 16, B: 32, S: 64, F: 128, E: 256 };

function rnd(s) { let t = (s.seed += 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
export function fx(s, t, o = {}) { o.t = t; s.fx.push(o); }
export function snd(s, n) { s.fx.push({ t: 'snd', n }); }
export const DIG_OUT = 0.85, buriedCell = v => v === DIRT || v === ORE || v === TREASURE; // 埋もれた名所: 掘れるますの八割五分で全身が出たとみなす
export function msg(s, text) { fx(s, 'msg', { text }); }

// ---------- 世界 ----------
export const OIL_K = 7, GEODE_P = 0.07, OIL_P = 0.016, VEIN_P = 0.05;
function geodeHash(seed, c, r) { return (Math.imul((c * 2654435761) ^ (r * 40503) ^ (seed * 97), 2246822519) >>> 0) / 4294967296; }
function genWorld(s) {
  const g = new Uint8Array(W * H), sub = new Uint8Array(W * H), st = s.st;
  const set = (c, r, v, k = 0) => { g[r * W + c] = v; sub[r * W + c] = k; };
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (r < SURF) continue; const d = dep(r), x = rnd(s);
    if (c === 0 || c === W - 1 || r === H - 1 || (st.hard && r < 2)) { set(c, r, WALL); continue; }
    const rockP = Math.min(0.13, 0.015 + d * 0.0011), gasP = d >= 40 ? Math.min(0.028, 0.01 + (d - 40) * 0.0002) : 0, lavaP = d >= 110 ? Math.min(0.045, 0.012 + (d - 110) * 0.0005) : 0, oreP = 0.1 + Math.min(0.03, d * 0.0003);
    if (r - SURF < 2) set(c, r, DIRT);
    else if (x < rockP) set(c, r, ROCK); else if (x < rockP + gasP) set(c, r, GAS); else if (x < rockP + gasP + lavaP) set(c, r, LAVA);
    else if (x < rockP + gasP + lavaP + oreP) { const av = ORES.map((o, i) => i).filter(i => ORES[i].depth <= d), y = rnd(s), n = av.length - 1; set(c, r, ORE, av[y < 0.45 ? n : y < 0.75 ? Math.max(0, n - 1) : y < 0.9 ? Math.max(0, n - 2) : Math.floor(rnd(s) * (n + 1))]); }
    else if (d > 14 && x < rockP + gasP + lavaP + oreP + 0.003) set(c, r, TREASURE, Math.min(2, Math.floor(rnd(s) * (1 + d / 70)))); else set(c, r, DIRT);
  }
  for (let r = SURF + 4; r < H - 12; r++) for (let c = 1; c < W - 1; c++) if (g[r * W + c] === ROCK && rnd(s) < 0.3) { const nc = c + (rnd(s) < 0.5 ? 1 : -1); if (g[r * W + nc] === DIRT) set(nc, r, ROCK); }
  for (let r = SURF; r < H - 12; r++) for (let c = 1; c < W - 2; c++) if (g[r * W + c] === LAVA && rnd(s) < 0.4 && g[r * W + c + 1] === DIRT) set(c + 1, r, LAVA);
  const n = H - SURF - 14, at = k => SURF + 4 + Math.floor(n * k), keep = s.keep = new Set();
  const room = (c0, r, w, h, floor = ROCK) => { for (let y = r - h + 1; y <= r; y++) for (let c = c0; c < c0 + w; c++) set(c, y, AIR); for (let c = c0 - 1; c <= c0 + w; c++) if (c > 0 && c < W - 1) { set(c, r + 1, floor); keep.add((r + 1) * W + c); } return { c0, r, w, h }; };
  // 洞窟: 壁に鉱石、床に宝
  s.caves = [0.1, 0.32, 0.58, 0.83].map(k => { const w = 5 + Math.floor(rnd(s) * 3), r0 = at(k) + Math.floor(rnd(s) * 3), c0 = 9 + Math.floor(rnd(s) * (W - w - 18)), d = dep(r0), av = ORES.map((o, i) => i).filter(i => ORES[i].depth <= d), best = av[av.length - 1]; for (let r = r0 - 1; r <= r0 + 3; r++) for (let c = c0 - 1; c <= c0 + w; c++) { const inn = r >= r0 && r < r0 + 3 && c >= c0 && c < c0 + w; if (inn) set(c, r, AIR); else if (r === r0 + 3) set(c, r, rnd(s) < 0.4 ? DIRT : ORE, best); else if (rnd(s) < 0.5) set(c, r, ORE, best); } for (let c = c0; c < c0 + w; c++) if (g[(r0 + 3) * W + c] !== ORE) sub[(r0 + 3) * W + c] = 0; set(c0 + (w >> 1), r0 + 2, TREASURE, Math.min(2, Math.floor(d / 80))); return { c0, r0, w, h: 3, found: false }; });
  // かたい層（鉄の爪がないと掘れない）
  if (st.hard) for (const k of [0.36, 0.7]) { const r = at(k); for (let y = r; y < r + 2; y++) for (let c = 1; c < W - 1; c++) set(c, y, HARD); }
  // 鈴の間（左右たがいちがい）と、実の小部屋（道の反対がわ）
  const side = rnd(s) < 0.5 ? 0 : 1, sx = (q, w) => (q ? W - 2 - w - Math.floor(rnd(s) * 3) : 2 + Math.floor(rnd(s) * 3));
  s.suzu = [0.22, 0.49, 0.77].map((k, i) => { const c0 = sx((i + side) % 2, 5), r = at(k); room(c0, r, 5, 3); return { c: c0 + 2, r, got: false }; });
  s.fruits = [0.27, 0.55, 0.88].map((k, i) => { const c0 = i === 2 ? sx(side, 3) : sx((i + 1 + side) % 2, 3), r = at(k) + (i === 1 ? 1 : 0); room(c0, r, 3, 2); return { i, c: c0 + 1, r, kind: s.kinds[i], got: !!s.have[i], shown: false }; });
  // 湯と休み処は、埋もれた名所をよけて置く
  const dodge = (c0, w, r) => { for (const v of s.caves) if (r + 1 >= v.r0 - 3 && r - 3 <= v.r0 + 4 && c0 + w >= v.c0 - 2 && c0 - 1 <= v.c0 + v.w + 1) return v.c0 - 3 - w >= 2 ? v.c0 - 3 - w : Math.min(W - 2 - w, v.c0 + v.w + 3); return c0; };
  { const r = at(0.41), c0 = dodge(12 + Math.floor(rnd(s) * 5), 5, r); s.spring = room(c0, r, 5, 3); for (let y = r - 1; y <= r; y++) { set(c0 - 1, y, ROCK); set(c0 + 5, y, ROCK); } }
  { const r = at(0.65), c0 = dodge(10 + Math.floor(rnd(s) * 6), 7, r); s.depot = room(c0, r, 7, 3); }
  // 鐘の間: かべで囲まれ、天井のまん中の封からだけ入れる
  const cc = W >> 1, fr = H - 5; s.hall = { c0: cc - 8, c1: cc + 8, r0: fr - 6, r1: fr }; const q = s.hall;
  for (let r = q.r0 - 2; r <= fr + 2; r++) for (let c = q.c0 - 2; c <= q.c1 + 2; c++) if (c > 0 && c < W - 1) set(c, r, r >= q.r0 && r <= fr && c >= q.c0 && c <= q.c1 ? AIR : WALL);
  for (let r = q.r0 - 2; r < q.r0; r++) for (let c = cc - 1; c <= cc + 1; c++) set(c, r, SEAL);
  for (let r = fr - 1; r <= fr; r++) for (let c = cc - 1; c <= cc + 1; c++) set(c, r, CORE); s.coreAt = { c: cc, r: fr };
  // 埋もれた名所: ほら穴のまわりの七段。岩や溜まりは置かず、土と鉱石だけにする
  for (const v of s.caves) { v.box = { c0: Math.max(1, v.c0 - 2), c1: Math.min(W - 2, v.c0 + v.w + 1), r0: v.r0 - 2, r1: v.r0 + 4 }; const B = v.box; v.n = 0; for (let r = B.r0; r <= B.r1; r++) for (let c = B.c0; c <= B.c1; c++) { const i = r * W + c; if (keep.has(i)) continue; if (g[i] === ROCK || g[i] === GAS || g[i] === LAVA) { g[i] = DIRT; sub[i] = 0; } if (buriedCell(g[i])) v.n++; } v.got = 0; v.done = false; }
  // はじまり: 地上の入口、または縦穴の底の野営地
  if (st.hard) { room(cc - 5, 5, 11, 4, DIRT); s.camp = { c0: cc - 5, r: 5, w: 11 }; for (let c = cc - 5; c <= cc + 5; c++) keep.delete(6 * W + c); s.keep = keep; }
  for (let r = SURF + 12; r < q.r0 - 3; r++) for (let c = 1; c < W - 1; c++) { const i = r * W + c; if (g[i] === ROCK && !keep.has(i) && geodeHash(s.seed, c, r) < GEODE_P) sub[i] = 1; if (g[i] === DIRT && sub[i] === 0 && geodeHash(s.seed + 7, c, r) < OIL_P) { sub[i] = OIL_K; for (const [a, b] of [[1, 0], [0, 1]]) { const j = i + a + b * W; if (g[j] === DIRT && geodeHash(s.seed + 11, c + a, r + b) < 0.45) sub[j] = OIL_K; } } }
  if (s.ura) windHoles(s, g, sub, q, keep, at);
  buryFood(s, g, sub, q, keep); placeCarts(s, g, sub, q.r0 - 5, keep); placeDial(s, g, sub, q, keep); placeYoko(s, g, sub, q.r0 - 5, keep);
  s.g = g; s.sub = sub; s.mobs = spawnMobs(s); s.worms = spawnWorms(s);
}
// 風穴（裏の地層だけ）: 二ます幅の縦穴。中では油を使わずに昇れて、油もすこし戻る。くじは geodeHash で引き、rnd は使わない
function windHoles(s, g, sub, q, keep, at) {
  const ok = i => { const v = g[i]; return !keep.has(i) && (v === DIRT || v === ORE || v === ROCK || v === GAS || v === LAVA || v === TREASURE); };
  [0.13, 0.33, 0.52, 0.73].forEach((k, n) => { for (let t = 0; t < 60; t++) { const h = 9 + Math.floor(geodeHash(s.seed + 51, t, n) * 4), r0 = at(k) + Math.floor(geodeHash(s.seed + 53, t, n) * 9) - 4, c = 3 + Math.floor(geodeHash(s.seed + 57, t, n) * (W - 8)), r1 = r0 + h - 1; if (r0 < SURF + 6 || r1 > q.r0 - 5) continue; let good = true; for (let r = r0 - 1; r <= r1 + 1 && good; r++) for (let x = c - 1; x <= c + 2; x++) if (!ok(r * W + x) || s.caves.some(v => r >= v.box.r0 && r <= v.box.r1 && x >= v.box.c0 && x <= v.box.c1)) { good = false; break; } if (!good) continue; for (let r = r0; r <= r1; r++) for (let x = c; x < c + 2; x++) { g[r * W + x] = AIR; sub[r * W + x] = 0; } s.winds.push({ c, r0, r1 }); break; } });
}
export const inWind = (s, p) => s.winds.find(w => p.x > w.c * T && p.x < (w.c + 2) * T && p.y > w.r0 * T && p.y < (w.r1 + 1) * T);
// 食材: 大根と山芋は土の中（葉の先が見える）。黄金れんこんは岩にとざされた水の部屋（くじは geodeHash で引き、rnd は使わない）
export const FOOD_SUB = { 20: 'daikon', 21: 'yamaimo' }, FOOD_ROWS = 12;
function buryFood(s, g, sub, q, keep) {
  const top = SURF + (s.st.hard ? 8 : 3), bot = q.r0 - 5;
  for (const k of [20, 21]) for (let i = 0; i < FOOD_ROWS; i++) for (let t = 0; t < 12; t++) { const r = top + Math.floor((i + geodeHash(s.seed + k, i, t)) * (bot - top) / FOOD_ROWS), c = 3 + Math.floor(geodeHash(s.seed + k * 3, t, i) * (W - 6)), j = r * W + c; if (g[j] !== DIRT || sub[j] !== 0) continue; sub[j] = k; break; }
  s.basket = {}; s.pond = null; const rows = bot - top;
  for (let t = 0; t < 200 && !s.pond; t++) {
    const r = top + 6 + Math.floor(geodeHash(s.seed + 31, t, 3) * rows * 0.6), c0 = 4 + Math.floor(geodeHash(s.seed + 37, t, 5) * (W - 11)); let ok = true;
    for (let y = r - 3; y <= r + 2 && ok; y++) for (let c = c0 - 2; c <= c0 + 4; c++) { const j = y * W + c, v = g[j]; if (keep.has(j) || v === AIR || v === WALL || v === HARD || v === SEAL || v === CORE) { ok = false; break; } }
    if (!ok) continue; for (let y = r - 2; y <= r + 1; y++) for (let c = c0 - 1; c <= c0 + 3; c++) { const j = y * W + c, inn = y >= r - 1 && y <= r && c >= c0 && c < c0 + 3; g[j] = inn ? AIR : ROCK; sub[j] = 0; if (!inn) keep.add(j); }
    s.pond = { c0, r, c: c0 + 1, got: false };
  }
}
export const tileAt = (s, c, r) => (c < 0 || c >= W || r >= H) ? WALL : r < 0 ? AIR : s.g[r * W + c];
const solid = v => v !== AIR;
export const drillable = (s, v) => v === DIRT || v === ORE || v === GAS || v === LAVA || v === TREASURE || v === CORE || (v === HARD && s.eff.hard);

export function newGame(stage, o) {
  const lv = o.lv || { shell: 1, hurt: 1, worm: 1, limit: 1 }, S0 = setWorld(stage, o.ura), st = { ...S0, limit: Math.round(S0.limit * lv.limit), shell: Math.round(S0.shell * lv.shell), worm: { ...S0.worm, sp: S0.worm.sp * lv.worm, wait: S0.worm.wait / lv.worm } }, s = {
    hurtK: lv.hurt, stage, ura: o.ura ? stage + 1 : 0, winds: [], st, seed: (o.seed >>> 0) || 1, eff: o.eff, kinds: o.fruits, have: o.have || [], f: 0, fx: [], over: null, prevIn: 0, lv: {}, xp: 0, nPol: 0, pend: null, bells: 0, bombs: [], nBomb: 2, musubi: o.eff.musubi, soft: 1, limit: st.limit * 60, maxRow: SURF, dug: 0, shell: st.shell, shellMax: st.shell, falls: [], fuses: [], pops: [], quakeT: 0, stones: 0 };
  if (o.alt) st.lord = stage === 0 ? 'yado' : 'komori';
  genWorld(s); const y = st.hard ? 5 : SURF - 1, cx = W >> 1;
  s.p = { x: cx * T + 8, y: y * T + 9.9, w: 11, h: 12, vx: 0, vy: 0, ground: true, face: 1, drill: null, hp: 0, maxHp: 0, oil: 0, hurt: 0, thrust: false, combo: 0, comboT: 0, heat: 0, zen: 0, atk: 0, atkCd: 0, dash: 0, dashCd: 0, eat: 0, land: 0 };
  s.p.maxHp = s.p.hp = s.eff.hp; s.p.oil = maxOil(s); if (s.eff.frog) s.pup = { x: s.p.x - 14, y: s.p.y, st: 'follow', cd: 60, t: 0 };
  return s;
}
export function applyEff(s, eff) { const d = eff.hp - s.eff.hp, o = maxOil(s); s.eff = eff; s.p.maxHp += d; s.p.hp += Math.max(0, d); s.p.oil += Math.max(0, maxOil(s) - o); }
const lvl = (s, k) => s.lv[k] || 0;
const YOKO = { fx, snd, msg, maxOil: s => maxOil(s) };
export const maxOil = s => 120 * s.eff.oil * (1 + 0.25 * lvl(s, 'oil'));
export const drillPow = s => s.eff.drill * 1.28 ** lvl(s, 'nail');
export const speed = s => s.eff.spd * (1 + 0.14 * lvl(s, 'wing'));
export const lightR = s => (s.p.oil <= 0 ? 34 : (s.eff.lamp ? 122 : s.st.hard ? 62 : 84) + 28 * lvl(s, 'lantern'));
export function playerRow(s) { return Math.floor(s.p.y / T); }
export const hardness = (row, v) => (15 + dep(row) * 0.34) * (v === HARD ? 2 : 1);
export const digTime = (s, r, v) => Math.max(4, Math.round(hardness(r, v) / drillPow(s) / (1 + 0.07 * s.p.combo)));

// ---------- 磨き ----------
export function gain(s, xp, x, y) { s.xp += xp * (1 + 0.3 * lvl(s, 'sense')); s.stones++; void x; void y; }
export function offer(s, free) {
  const ks = Object.keys(POL).filter(k => lvl(s, k) < POL[k].max && !(k === 'lantern' && s.eff.lamp && lvl(s, k) >= 1)), out = []; while (out.length < 3 && ks.length) out.push(ks.splice(Math.floor(rnd(s) * ks.length), 1)[0]);
  if (!free) { s.xp -= need(s.nPol); s.nPol++; } s.pend = { cards: out, free: !!free };
}
export function choosePol(s, i) {
  const k = s.pend.cards[i], p = s.p; s.pend = null; s.lv[k] = lvl(s, k) + 1; snd(s, 'upgrade'); fx(s, 'polish', { x: p.x, y: p.y, id: k });
  if (k === 'oil') p.oil = maxOil(s); else if (k === 'charm') { p.maxHp += 15; p.hp = Math.min(p.maxHp, p.hp + 15 + p.maxHp * 0.3); } else if (k === 'bomb') s.nBomb += 2; else if (k === 'hat') s.soft = 0.65 ** lvl(s, 'hat');
  if (s.xp >= need(s.nPol)) offer(s);
}

// ---------- 毎フレーム ----------
export function step(s, inp) {
  const P = inp & ~s.prevIn; s.prevIn = inp; if (s.over || s.pend) return;
  const p = s.p, eff = s.eff; s.f++; if (s.dugT > 0) s.dugT--; if (!s.pops.length && !p.cart && !(s.dugT > 0) && !s.fest && s.xp >= need(s.nPol)) { offer(s); if (s.pend) return; } // 札は、鉱脈くずしがはじけ終わってから
  if (p.hurt > 0) p.hurt--; if (p.safe > 0) p.safe--; if (p.atk > 0) p.atk--; if (p.atkCd > 0) p.atkCd--; if (p.dashCd > 0) p.dashCd--; if (p.eat > 0) p.eat--; if (p.land > 0) p.land -= 0.12;
  if (!p.drill && p.comboT > 0 && --p.comboT <= 0) p.combo = 0;
  if (p.zen > 0 && --p.zen === 0) fx(s, 'zenEnd', {});
  if (s.fest && festStep(s, fx, snd, msg)) { s.over = 'win'; return; }
  // 日暮れと油
  if (s.f >= s.limit) { s.over = 'dusk'; snd(s, 'rescue'); return; }
  for (const t of [90, 30]) if (s.limit - s.f === t * 60) { msg(s, t === 90 ? '日が傾いてきた。日暮れまで あと1分半' : 'まもなく日が暮れる。あと30秒'); snd(s, 'low'); }
  p.oil = Math.max(0, p.oil - 0.007); if (p.oil <= 0) { if (!s.dry) { s.dry = true; msg(s, '油切れ！ 体力が減る'); snd(s, 'low'); } if (s.f % 60 === 0) hurt(s, 1, '暗やみ', true); } else s.dry = false;
  rooms(s); dialStep(s, ACT); yokoStep(s, YOKO);
  if (P & K.E && s.musubi > 0 && p.hp < p.maxHp) { s.musubi--; p.eat = 34; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.45); snd(s, 'repair'); fx(s, 'eat', { x: p.x, y: p.y }); }
  if (P & K.B) { if (p.heat >= ZEN_MAX && !p.zen) { p.heat = 0; p.zen = ZEN_T; s.zens = (s.zens || 0) + 1; fx(s, 'zen', { x: p.x, y: p.y }); snd(s, 'zen'); } else if (!p.zen) snd(s, 'no'); }
  if (P & K.F && !p.cart) throwBomb(s, inp);
  if (s.f % 12 === 0) cartHints(s); { const q = P & K.A && cartNear(s); if (q) { board(s, q); p.atkCd = 30; } }
  if (P & K.A && p.atkCd <= 0 && !p.cart) slash(s);
  if (s.pup) pupStep(s);
  if (s.quakeT > 0) s.quakeT--; else if (s.f % QUAKE_F === QUAKE_F / 2 && playerRow(s) > SURF + 8 && !s.boss && !s.fest) startQuake(s);
  if (s.pops.length) updatePops(s); updateBombs(s); updateFuses(s); updateMobs(s); emberStep(s, TB); updateWorms(s); updateFalls(s); if (s.boss) updateBoss(s);
  if (s.over) return;
  if (p.cart) { cartStep(s, inp); return; }
  if (p.drill) { updateDrill(s); s.maxRow = Math.max(s.maxRow, playerRow(s)); return; }
  // 動く
  const mx = ((inp & K.R) ? 1 : 0) - ((inp & K.L) ? 1 : 0), sp = speed(s); if (mx) p.face = mx;
  if (P & K.S && eff.dash && p.dashCd <= 0) { p.dash = 13; p.dashCd = 46; p.safe = Math.max(p.safe || 0, DASH_SAFE); p.bore = BORE; p.oil = Math.max(0, p.oil - 0.8); snd(s, 'dash'); fx(s, 'dash', { x: p.x, y: p.y, d: p.face }); }
  if (p.dash > 0) { if (--p.dash === 0) p.bore = 0; p.vx = p.face * 4.6; p.vy = 0; p.thrust = false; }
  else {
    const acc = p.ground ? 0.32 : 0.2, maxV = 1.9 * sp; p.vx += mx * acc; if (!mx) p.vx *= p.ground ? 0.7 : 0.95; p.vx = Math.max(-maxV, Math.min(maxV, p.vx));
    const wd = s.ura ? inWind(s, p) : null; if (wd) { p.oil = Math.min(maxOil(s), p.oil + 0.09); if (!s.windSeen) { s.windSeen = 1; msg(s, WIND_TEXT[s.ura]); snd(s, 'float'); } } p.thrust = !!(inp & K.FLY) && (p.oil > 0 || !!wd); const fl = eff.fly * (1 + 0.14 * lvl(s, 'wing')); if (p.thrust) { p.vy -= (wd ? 0.52 : 0.4) * fl; if (!wd) p.oil = Math.max(0, p.oil - 0.03); if (s.f % 14 === 0) snd(s, 'float'); }
    p.vy += 0.24; if (wd && p.vy > 4.6) p.vy = 4.6; if (p.thrust && mx) { const cr = playerRow(s), oy = cr * T + 8 - p.y, v = tileAt(s, Math.floor((p.x + mx * (p.w / 2 + 2)) / T), cr); if (Math.abs(oy) < 7 && Math.abs(p.vx) < 0.8 && drillable(s, v) && v !== CORE) p.vy = Math.max(-1, Math.min(1, oy * 0.25)); } p.vy = Math.max(-2.2 * fl, Math.min(6, p.vy));
  }
  p.x += p.vx; const hitX = collide(s, p, 'x'); if (hitX) p.vx = 0;
  const vy = p.vy, was = p.ground; p.y += p.vy; p.ground = false;
  if (collide(s, p, 'y')) { if (vy > 0) { p.ground = true; if (vy > 5.9 && !s.boss) { hurt(s, 4, '落ちた衝撃'); p.land = 1; } else if (!was && vy > 1.5) { p.land = 1; snd(s, 'land'); fx(s, 'land', { x: p.x, y: p.y + p.h / 2 }); } } p.vy = 0; }
  if (p.y < 6) { p.y = 6; p.vy = 0; }
  // 掘りはじめ
  const dig = inp & K.A, sd = mx || (dig && !(inp & K.D) ? p.face : 0);
  if (p.dash > 0 && hitX) { const c = Math.floor((p.x + p.face * (p.w / 2 + 2)) / T), r = playerRow(s), v = tileAt(s, c, r); if (drillable(s, v) && v !== CORE) { p.dash = 0; startDrill(s, c, r, 0.3); if (p.drill) p.drill.tsuki = p.bore; p.safe = Math.max(p.safe || 0, p.drill ? p.drill.dur + 3 : 0); } else p.bore = 0; }
  else if (p.ground) {
    const c = Math.floor(p.x / T), r = Math.floor((p.y + p.h / 2 + 1) / T);
    if ((inp & K.D) && !mx) {
      const v = tileAt(s, c, r), dx = c * T + 8 - p.x;
      if (drillable(s, v)) { if (Math.abs(dx) < 2.5) startDrill(s, c, r); else { p.x += Math.sign(dx) * Math.min(Math.abs(dx), 1.5); p.vx = 0; } } else if (P & K.D) blocked(s, v);
    } else if (sd) sideDrill(s, sd, false, P);
  } else if (mx && p.thrust && Math.abs(p.vy) < 1) sideDrill(s, mx, true, P);
  if (!mx || p.ground) p.push = null;
  s.maxRow = Math.max(s.maxRow, playerRow(s));
}
function blocked(s, v) {
  if (v === ROCK) { msg(s, s.nBomb ? '岩はよけるか花火玉' : '岩はよけろ'); snd(s, 'clank'); }
  else if (v === HARD) { msg(s, '鉄の爪がないと掘れない'); snd(s, 'clank'); }
  else if (v === SEAL) { msg(s, `鈴があと${3 - s.bells}つ必要`); snd(s, 'clank'); }
}
function collide(s, p, axis) {
  const x0 = Math.floor((p.x - p.w / 2) / T), x1 = Math.floor((p.x + p.w / 2 - 0.01) / T);
  const y0 = Math.floor((p.y - p.h / 2) / T), y1 = Math.floor((p.y + p.h / 2 - 0.01) / T);
  let hit = false;
  for (let r = y0; r <= y1; r++) for (let c = x0; c <= x1; c++) {
    if (!solid(tileAt(s, c, r))) continue;
    hit = true;
    if (axis === 'x') {
      if (p.vx > 0) p.x = c * T - p.w / 2; else if (p.vx < 0) p.x = (c + 1) * T + p.w / 2;
      else { const cx = c * T + 8; p.x += p.x < cx ? -0.5 : 0.5; }
    } else {
      if (p.vy > 0) p.y = r * T - p.h / 2; else if (p.vy < 0) p.y = (r + 1) * T + p.h / 2;
    }
    return hit;
  }
  return hit;
}
function sideDrill(s, mx, hover, P) {
  const p = s.p, c = Math.floor(p.x / T), cr = Math.floor(p.y / T), nc = Math.floor((p.x + mx * (p.w / 2 + 2)) / T); if (Math.abs(p.y - (cr * T + 8)) > 5) { p.push = null; return; }
  const v = tileAt(s, nc, cr); if (nc !== c && P & (K.L | K.R | K.A)) blocked(s, v);
  if (nc === c || !drillable(s, v) || Math.abs(p.vx) >= 0.6) { p.push = null; return; }
  if (hover) { const key = nc + ',' + cr; if (!p.push || p.push.key !== key) p.push = { key, n: 0 }; if (++p.push.n < 8) return; p.push = null; }
  startDrill(s, nc, cr);
}
// 疾駆: 駆けるあいだは無敵（ほかの場所と同じ）、土にぶつかると続けて三ますまで突き抜ける
export const DASH_SAFE = 15, BORE = 3;
function startDrill(s, c, r, k = 1) {
  const v = tileAt(s, c, r), p = s.p; if (v === CORE) { scrape(s, c); return; }
  const dur = Math.max(p.zen > 0 ? 3 : 4, Math.round(digTime(s, r, v) * k * (p.zen > 0 ? ZEN_K : 1)));
  p.drill = { c, r, t: 0, dur, x0: p.x, y0: p.y, x1: c * T + 8, y1: r * T + T - p.h / 2 - 0.01 }; p.vx = p.vy = 0; snd(s, 'drill');
}
function updateDrill(s) {
  const p = s.p, d = p.drill; d.t++; const k = Math.min(1, d.t / d.dur); p.x = d.x0 + (d.x1 - d.x0) * k; p.y = d.y0 + (d.y1 - d.y0) * k;
  if (d.t % 6 === 0) fx(s, 'dust', { c: d.c, r: d.r, x: p.x, y: p.y }); if (d.t % 18 === 0) snd(s, 'drill');
  if (d.t < d.dur) return;
  p.drill = null; p.x = d.x1; p.y = d.r * T + T - p.h / 2 - 0.01; p.ground = true; p.combo = Math.min(6, p.combo + 1); p.comboT = 26;
  const v0 = tileAt(s, d.c, d.r), horiz = d.c !== Math.floor(d.x0 / T); breakTile(s, d.c, d.r); zenAfter(s, d.c, d.r, v0, horiz); if (d.tsuki > 1 && !s.over && !p.cart) { p.bore = d.tsuki - 1; p.dash = 7; } // 疾駆の勢いのまま、つぎの土へ
}
// 狐掘り: 45マス掘るとたまり、K で使う。6秒のあいだ速く、となりもいっしょに掘れる
export const ZEN_MAX = 45, ZEN_T = 60 * 6, ZEN_K = 0.35;
function zenAfter(s, c, r, v0, horiz) {
  const p = s.p;
  if (p.zen > 0) {
    for (const [dc, dr] of horiz ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]]) {
      const nc = c + dc, nr = r + dr, v = tileAt(s, nc, nr);
      if (nr < SURF || nc <= 0 || nc >= W - 1 || (v !== DIRT && v !== ORE)) continue;
      breakTile(s, nc, nr);
    }
    return;
  }
  if (v0 !== DIRT && v0 !== ORE) return;
  if (p.heat < ZEN_MAX && (p.heat = Math.min(ZEN_MAX, p.heat + 1)) === ZEN_MAX) { fx(s, 'ready', { x: p.x, y: p.y }); snd(s, 'rare'); }
}
// 落石
export const FALL_SHAKE = 50, FALL_P = 0.5;
function loosen(s, c, r, force = false) {
  if (r <= SURF + 2 || tileAt(s, c, r) !== ROCK || tileAt(s, c, r + 1) !== AIR || s.sub[r * W + c] === 1) return false; // 晶洞は落ちない
  if (s.keep.has(r * W + c)) return false; // 小部屋の床は落ちない
  if ((s.falls || []).some(q => q.c === c && q.r === r)) return false;
  const h = Math.imul((c * 73856093) ^ (r * 19349663) ^ (s.seed | 0), 2654435761) >>> 0;
  if (!force && h / 4294967296 >= FALL_P) return false;
  (s.falls || (s.falls = [])).push({ c, r, t: 0, y: r * T, vy: 0, fall: false });
  snd(s, 'creak'); fx(s, 'loose', { c, r });
  return true;
}
export const QUAKE_F = 60 * 80, QUAKE_T = 150;
function startQuake(s) {
  const pc = Math.floor(s.p.x / T), pr = playerRow(s);
  s.quakeT = QUAKE_T; s.quakes = (s.quakes || 0) + 1;
  snd(s, 'rumble'); fx(s, 'quake', {}); msg(s, '落石注意！');
  const cells = [];
  for (let r = Math.max(SURF + 3, pr - 8); r <= Math.min(H - 3, pr + 5); r++) for (let c = Math.max(1, pc - 11); c <= Math.min(W - 2, pc + 11); c++) cells.push([c, r]);
  const key = ([c, r]) => Math.imul((c * 2246822519) ^ (r * 3266489917) ^ (s.quakes * 668265263) ^ (s.seed | 0), 374761393) >>> 0;
  cells.sort((a, b) => key(a) - key(b));
  let rocks = 0; const ores = [];
  for (const [c, r] of cells) {
    if (rocks < 3 && loosen(s, c, r, true)) rocks++;
    if (ores.length < 3 && s.g[r * W + c] === DIRT && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => tileAt(s, c + dc, r + dr) === AIR)) {
      const d = dep(r), avail = ORES.map((o, i) => [o, i]).filter(([o]) => o.depth <= d);
      if (avail.length) { s.g[r * W + c] = ORE; s.sub[r * W + c] = avail[avail.length - 1][1]; ores.push([c, r]); }
    }
    if (rocks >= 3 && ores.length >= 3) break;
  }
  if (ores.length) fx(s, 'quakeOre', { tiles: ores, col: ORES[s.sub[ores[0][1] * W + ores[0][0]]].color });
}
function updateFalls(s) {
  if (!s.falls || !s.falls.length) return;
  const p = s.p;
  for (let i = s.falls.length - 1; i >= 0; i--) {
    const q = s.falls[i];
    if (!q.fall) {
      if (++q.t < FALL_SHAKE) { if (q.t % 10 === 0) fx(s, 'grit', { x: q.c * T + 8, y: q.r * T + T }); continue; }
      if (q.free) { q.fall = true; snd(s, 'rumble'); continue; }
      if (s.g[q.r * W + q.c] !== ROCK) { s.falls.splice(i, 1); continue; }
      s.g[q.r * W + q.c] = AIR; q.fall = true; snd(s, 'rumble');
      loosen(s, q.c, q.r - 1); // 上の岩もつられて
      continue;
    }
    q.vy = Math.min(6, q.vy + 0.28); q.y += q.vy;
    const x = q.c * T;
    // こよみに当たる
    if (!s.over && Math.abs(p.x - (x + 8)) < (p.w / 2 + 6) && Math.abs(p.y - (q.y + 8)) < (p.h / 2 + 6)) {
      hurt(s, (5 + dep(playerRow(s)) * 0.05) * s.soft, '落石');
      s.rockHits = (s.rockHits || 0) + 1;
      fx(s, 'rockBreak', { x: x + 8, y: q.y + 8, hit: true }); snd(s, 'boom');
      s.falls.splice(i, 1); continue;
    }
    // 下の地面で砕ける
    const below = tileAt(s, q.c, Math.floor((q.y + T) / T));
    if (below !== AIR || q.y > H * T) {
      q.y = Math.floor((q.y + T) / T) * T - T;
      fx(s, 'rockBreak', { x: x + 8, y: q.y + 8 }); snd(s, 'thud');
      s.falls.splice(i, 1);
    }
  }
}
// ガスの誘爆
export const GAS_REACH = 2, GAS_FUSE = 11, GAS_CHAIN_DMG = 4;
function blastable(s, c, r) { return r > SURF && c > 0 && c < W - 1 && r < s.hall.r0 - 2 && !s.keep.has(r * W + c); }
export function gasBlast(s, c, r, n) {
  for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) {
    if (!blastable(s, x, y)) continue;
    const v = tileAt(s, x, y);
    if (v === DIRT || v === ORE || v === TREASURE) breakTile(s, x, y);
  }
  if (!s.fuses) s.fuses = [];
  for (let y = r - GAS_REACH; y <= r + GAS_REACH; y++) for (let x = c - GAS_REACH; x <= c + GAS_REACH; x++)
    if (tileAt(s, x, y) === GAS && !s.fuses.some(q => q.c === x && q.r === y)) { s.fuses.push({ c: x, r: y, t: GAS_FUSE, n: n + 1 }); fx(s, 'gasLit', { c: x, r: y }); }
}
function updateFuses(s) {
  if (!s.fuses || !s.fuses.length) return;
  const now = [];
  s.fuses = s.fuses.filter(q => { if (--q.t > 0) return true; now.push(q); return false; });
  for (const q of now) {
    if (tileAt(s, q.c, q.r) !== GAS) continue; // もう掘られた
    s.g[q.r * W + q.c] = AIR; loosen(s, q.c, q.r - 1);
    const x = q.c * T + 8, y = q.r * T + 8;
    s.bestGas = Math.max(s.bestGas || 0, q.n);
    fx(s, 'break', { c: q.c, r: q.r, v: GAS, k: 0 }); fx(s, 'boom', { x, y }); fx(s, 'gasChain', { x, y, n: q.n }); snd(s, 'boom');
    if (Math.hypot(s.p.x - x, s.p.y - y) < T * 1.6) hurt(s, GAS_CHAIN_DMG * s.soft, 'ガスの誘爆');
    gasBlast(s, q.c, q.r, q.n);
  }
}
// 鉱脈くずし: 鉱石を掘ると、つながった同じ鉱石が順にはじける（POP_MAX 個まで）
export const POP_T = 7, POP_MAX = 8;
function popNext(s, c, r, k, w) { for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const x = c + a, y = r + b; if (w.n + w.wait >= POP_MAX || tileAt(s, x, y) !== ORE || s.sub[y * W + x] !== k || s.pops.some(q => q.c === x && q.r === y)) continue; w.wait++; s.pops.push({ c: x, r: y, k, t: POP_T * (s.pops.filter(q => q.w === w).length + 1), w }); } }
function updatePops(s) {
  for (const q of s.pops.slice()) { if (--q.t > 0) continue; s.pops.splice(s.pops.indexOf(q), 1); const w = q.w; w.wait--; if (tileAt(s, q.c, q.r) === ORE) { w.n++; s.bestPop = Math.max(s.bestPop || 0, w.n); breakTile(s, q.c, q.r, w); } if (!w.wait && w.n >= 3) { fx(s, 'popEnd', { x: q.c * T + 8, y: q.r * T, n: w.n, col: ORES[q.k].color }); if (w.n >= 5) snd(s, 'rare'); } }
}
export function breakTile(s, c, r, pop) {
  const i = r * W + c, v = s.g[i], k = s.sub[i], x = c * T + 8, y = r * T + 8, p = s.p; s.g[i] = AIR; s.sub[i] = 0; s.dug++; loosen(s, c, r - 1); fx(s, 'break', { c, r, v, k });
  if (v === DIRT && k === OIL_K) { const a = Math.min(30, maxOil(s) - p.oil); p.oil += a; fx(s, 'oil', { x, y, add: Math.round(a) }); snd(s, 'fuelup'); }
  if (v === DIRT && FOOD_SUB[k]) { bag(s, FOOD_SUB[k], 1, x, y); snd(s, 'ore'); dialDug(s, i, { ...ACT, bag: (id, n) => bag(s, FOOD_SUB[id], n, x, y) }); }
  if (v === ORE) {
    if (s.fest) s.fest.n++; s.fx.push({ t: 'snd', n: 'ore', r: pop ? 1 + pop.n * 0.09 : 1 }); fx(s, 'got', { x, y, col: ORES[k].color, k, n: 1 + (k > 3) }); gain(s, oreXp(k), x, y); popNext(s, c, r, k, pop || { n: 1, wait: 0 });
    if (!pop && rnd(s) < VEIN_P) { const tiles = []; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { if (Math.abs(a) + Math.abs(b) > 2 || (!a && !b)) continue; const cc = c + a, rr = r + b; if (cc < 0 || cc >= W || rr <= SURF || rr >= H) continue; const j = rr * W + cc; if (s.g[j] === DIRT && rnd(s) < 0.65) { s.g[j] = ORE; s.sub[j] = k; tiles.push([cc, rr]); } } if (tiles.length >= 2) { fx(s, 'vein', { x, y, tiles, col: ORES[k].color, name: ORES[k].name, n: tiles.length }); snd(s, 'rare'); } }
  } else if (v === TREASURE) { snd(s, 'treasure'); fx(s, 'got', { x, y, col: '#ffe080', k: 9, n: 4, name: TREASURES[k].name }); gain(s, TREASURES[k].xp, x, y); }
  else if (v === GAS) { hurt(s, (8 + dep(r) * 0.07) * s.soft, 'ガスの爆発'); fx(s, 'boom', { x, y }); snd(s, 'boom'); gasBlast(s, c, r, 1); }
  else if (v === LAVA) { hurt(s, 11 + dep(r) * 0.05, '溶けた岩の熱'); fx(s, 'lava', { x, y }); snd(s, 'sizzle'); }
}

// ---------- 小部屋・鈴・実 ----------
function rooms(s) {
  const p = s.p, near = (c, r, d) => Math.abs(p.x - (c * T + 8)) < d && Math.abs(p.y - (r * T + 8)) < d;
  for (const b of s.suzu) if (!b.got && near(b.c, b.r, 15)) { b.got = true; s.bells++; fx(s, 'suzu', { x: b.c * T + 8, y: b.r * T, n: s.bells }); snd(s, 'suzu'); if (s.bells === 3) { msg(s, '三つの鈴がそろった。底の封が解けた'); const q = s.hall; for (let r = q.r0 - 2; r < q.r0; r++) for (let c = s.coreAt.c - 1; c <= s.coreAt.c + 1; c++) s.g[r * W + c] = AIR; s.open = true; } else msg(s, `鈴を見つけた（${s.bells}/3）`); }
  for (const b of s.fruits) if (!b.got && near(b.c, b.r, 15)) { b.got = true; fx(s, 'fruit', { i: b.i, x: b.c * T + 8, y: b.r * T, kind: b.kind }); }
  { const d = s.pond; if (d && !d.got) { if (near(d.c, d.r, 26) && s.g[playerRow(s) * W + Math.floor(p.x / T)] === AIR && Math.abs(p.x - (d.c * T + 8)) < 20 && playerRow(s) >= d.r - 1 && playerRow(s) <= d.r) { d.got = true; bag(s, 'renkon', 1, d.c * T + 8, d.r * T + 4); snd(s, 'treasure'); msg(s, '岩の奥の水の部屋で、黄金れんこんを引きぬいた'); } else if (!d.seen && near(d.c, d.r, 72)) { d.seen = true; msg(s, '岩の向こうから、水のにおいがする'); snd(s, 'rare'); } } }
  const inn = (d, y0) => p.x > d.c0 * T && p.x < (d.c0 + d.w) * T && playerRow(s) <= d.r && playerRow(s) > d.r - y0;
  p.soak = inn(s.spring, 1); if (p.soak) { if (!s.springSeen) { s.springSeen = true; msg(s, '地の底の湯だ。つかると体力が戻る'); snd(s, 'rare'); } if (p.hp < p.maxHp) { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.0016); if (s.f % 40 === 0) fx(s, 'soak', { x: p.x, y: p.y }); } }
  { const d = s.dial; if (d && !d.seen && Math.hypot(p.x - d.x, p.y - d.y) < 92 && !s.boss) { d.seen = true; msg(s, '石の日時計を使って鈴3つで夕方にできる'); snd(s, 'rare'); } }
  if (inn(s.depot, 3) && !s.depotUsed) { s.depotUsed = true; p.oil = maxOil(s); fx(s, 'oil', { x: p.x, y: p.y, add: 100 }); snd(s, 'fuelup'); msg(s, '休み処のもぐらが、油をついで石を磨いてくれた'); offer(s, true); }
  if (s.f % 10 === 0) { const pc = Math.floor(p.x / T), pr = playerRow(s); for (const cv of s.caves) if (!cv.found && pc >= cv.c0 - 1 && pc <= cv.c0 + cv.w && pr >= cv.r0 - 1 && pr <= cv.r0 + cv.h) { cv.found = true; if (!s.buriedSaid) { s.buriedSaid = true; msg(s, '何か埋まっている。掘れ！'); } fx(s, 'cave', { x: (cv.c0 + cv.w / 2) * T, y: (cv.r0 + 1) * T }); snd(s, 'rare'); } }
  if (s.f % 10 === 5) s.caves.forEach((v, i) => { if (!v.found || v.done) return; const B = v.box; let n = 0; for (let r = B.r0; r <= B.r1; r++) for (let c = B.c0; c <= B.c1; c++) if (buriedCell(s.g[r * W + c]) && !s.keep.has(r * W + c)) n++; v.got = Math.max(0, Math.min(1, (v.n - n) / (v.n * DIG_OUT))); if (v.got >= 1) { v.done = true; s.dugT = 120; s.dugOut = (s.dugOut || 0) + 1; const x = (v.c0 + v.w / 2) * T, y = (v.r0 + 1) * T; p.oil = maxOil(s); p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.3); gain(s, 90, x, y); fx(s, 'dugout', { i: s.stage * 4 + i, k: i, x, y }); snd(s, 'suzu'); } });
  const q = s.hall; if (!s.boss && !s.fest && p.y > q.r0 * T + 12 && p.x > q.c0 * T && p.x < (q.c1 + 1) * T) { s.boss = s.st.lord === 'mukade' ? born(s) : s.st.lord === 'yado' ? bornYado(s) : s.st.lord === 'komori' ? bornKomori(s) : { lord: 'worm', st: 'wait', t: 100, x: -99, y: -99, segs: Array.from({ length: 10 }, () => ({ x: -99, y: -99 })), dir: [1, 0], n: 0 }; for (let r = q.r0 - 1; r < q.r0; r++) for (let c = s.coreAt.c - 1; c <= s.coreAt.c + 1; c++) s.g[r * W + c] = WALL; p.oil = Math.max(p.oil, maxOil(s) * 0.6); fx(s, 'boss', {}); snd(s, 'rumble'); }
}
// 次にめざす所（しるしの矢）
export function target(s) { const b = s.suzu.find(q => !q.got); if (b) return { c: b.c, r: b.r, k: 'suzu' }; return s.boss ? null : { c: s.coreAt.c, r: s.hall.r0 - 2, k: 'bell' }; }

// ---------- 斬る・花火玉 ----------
function slash(s) {
  const p = s.p; p.atk = 14; p.atkCd = 20; let hit = false; snd(s, 'slash'); fx(s, 'slash', { x: p.x, y: p.y, d: p.face });
  for (const m of s.mobs) if (!m.dead && Math.hypot(m.x - p.x - p.face * 9, m.y - p.y) < 20) { hit = true; batDie(s, m); }
  if (slashEmber(s, TB)) hit = true;
  for (const w of s.worms) if (w.cd < 60 && Math.hypot(w.x - p.x - p.face * 9, w.y - p.y) < 20) { hit = true; w.cd = 120; w.dir ^= 1; const nc = w.c + WDIR[w.dir][0], nr = w.r + WDIR[w.dir][1]; if (wormOk(s, nc, nr)) { w.c = nc; w.r = nr; } fx(s, 'wormPoke', { x: w.x, y: w.y }); snd(s, 'creak'); }
  if (s.dial && !hit && Math.abs(p.x + p.face * 6 - s.dial.x) < 24 && Math.abs(p.y - s.dial.y + 12) < 20) hitDial(s, ACT);
  const b = s.boss; if (b && b.lord === 'mukade') slashMukade(s, ACT); else if (b && b.lord === 'yado') slashYado(s, ACT); else if (b && b.lord === 'komori') slashKomori(s, ACT); else if (b && b.st === 'rush' && !b.hit && Math.hypot(b.x - p.x - p.face * 6, b.y - p.y) < 30) { b.hit = true; b.st = 'flee'; b.t = 0; p.hurt = Math.max(p.hurt, 22); shellHit(s, s.shellMax * 0.09, true); fx(s, 'bossHit', { x: b.x, y: b.y }); snd(s, 'clank'); }
}
const TB = { fx, snd, batDie: (s, m) => batDie(s, m), hurt: (...a) => hurt(...a), breakTile: (...a) => breakTile(...a), blastable: (...a) => blastable(...a) };
export function batDie(s, m) { m.dead = true; m.st = 'die'; fx(s, 'batDie', { x: m.x, y: m.y, kind: m.kind, m }); snd(s, 'clank'); gain(s, 6, m.x, m.y); }
function throwBomb(s, inp) {
  const p = s.p; if (s.nBomb <= 0) { snd(s, 'no'); msg(s, '花火玉がない'); return; } s.nBomb--; const dn = inp & K.D; s.bombs.push({ x: p.x + (dn ? 0 : p.face * 5), y: p.y - 2, vx: dn ? 0 : p.face * 2.2, vy: dn ? 1 : -1.6, t: 0 }); snd(s, 'throw');
}
function updateBombs(s) {
  for (let i = s.bombs.length - 1; i >= 0; i--) {
    const b = s.bombs[i]; b.t++; b.vy += 0.2; if (tileAt(s, Math.floor((b.x + b.vx + Math.sign(b.vx) * 3) / T), Math.floor(b.y / T)) !== AIR) b.vx = 0; else b.x += b.vx; if (tileAt(s, Math.floor(b.x / T), Math.floor((b.y + b.vy + 3) / T)) !== AIR) { b.vy = 0; b.vx *= 0.7; } else b.y += b.vy;
    if (b.t < 42) continue; s.bombs.splice(i, 1); const c0 = Math.floor(b.x / T), r0 = Math.floor((b.y + 4) / T); fx(s, 'boom', { x: b.x, y: b.y, big: true, fest: true }); snd(s, 'boom');
    for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) {
      if (r < SURF || c <= 0 || c >= W - 1 || r >= H - 1) continue; const v = tileAt(s, c, r); if (v === AIR || v === WALL || v === SEAL || v === CORE || (v === HARD && !s.eff.hard)) continue;
      if (v === GAS) { s.fuses.push({ c, r, t: GAS_FUSE, n: 1 }); fx(s, 'gasLit', { c, r }); continue; }
      if (v === ROCK && s.sub[r * W + c] === 1) { s.geodes = (s.geodes || 0) + 1; fx(s, 'geode', { c, r }); snd(s, 'treasure'); gain(s, 45, c * T + 8, r * T + 8); }
      if (v === LAVA) { s.g[r * W + c] = AIR; fx(s, 'break', { c, r, v, k: 0 }); continue; } breakTile(s, c, r);
    }
    for (const m of s.mobs) if (!m.dead && Math.hypot(m.x - b.x, m.y - b.y) < 34) batDie(s, m);
    if (s.boss && Math.hypot(b.x - s.coreAt.c * T - 8, b.y - s.coreAt.r * T) < 50) { s.bombHits = (s.bombHits || 0) + 1; const w = s.weak; if (w && w.age > 0 && sideAt(s, b.x, b.y) === w.side) { s.weakBomb = (s.weakBomb || 0) + 1; msg(s, '光る割れ目に花火玉！　いっぺんに割れた'); breakWeak(s, w.hp); } else shellHit(s, s.shellMax * 0.05, true); }
  }
}

// ---------- 鐘と大ミミズ ----------
// 光る割れ目: 左・右・上のどこかが光る。そこを掘ると速く割れ、割りきると大きく欠けて次へ移る
export const WEAK_T = 60 * 11, WEAK_K = 2.8, WEAK_HP = 0.14, WEAK_BONUS = 0.1;
function moveWeak(s, gap) { const o = s.weak ? s.weak.side : 0, L = [-1, 0, 1].filter(v => v !== o), side = L[Math.floor(rnd(s) * L.length)]; s.weak = { side, age: -gap, t: WEAK_T, hp: s.shellMax * WEAK_HP, max: s.shellMax * WEAK_HP }; }
function stepWeak(s) { const w = s.weak; if (!w) { moveWeak(s, 60); return; } w.age++; if (w.age > 0 && --w.t <= 0) moveWeak(s, 20); }
function breakWeak(s, left = 0) { const w = s.weak; s.weakN = (s.weakN || 0) + 1; fx(s, 'weakBreak', { x: s.coreAt.c * T + 8 + w.side * 22, y: (s.coreAt.r - (w.side ? 0 : 1)) * T, side: w.side }); snd(s, 'boom'); moveWeak(s, 36); if (s.boss.st === 'wait') s.boss.t = Math.max(s.boss.t, 110); shellHit(s, s.shellMax * WEAK_BONUS + left, true); } // left: 花火玉で割ったとき、まだ残っていた割れ目の分
const sideAt = (s, x, y) => { const X = s.coreAt.c * T + 8; return y < (s.coreAt.r - 1) * T + 2 && Math.abs(x - X) < 26 ? 0 : Math.sign(x - X) || 1; };
export const digSide = s => { const p = s.p, x = s.coreAt.c * T + 8; return p.y < (s.coreAt.r - 1) * T && Math.abs(p.x - x) < 26 ? 0 : Math.sign(p.x - x) || 1; };
function scrape(s, c) { // 鐘の殻をけずる（押しつけているあいだ）
  const p = s.p; p.scrape = 3; if (!s.boss) return; const w = s.weak, on = w && w.age > 0 && digSide(s) === w.side, d = 0.62 * drillPow(s) * (p.zen > 0 ? 2 : 1) * (on ? WEAK_K : 1) * (coiled(s) ? 0.25 : 1); shellHit(s, d);
  if (on && s.boss && !s.over) { w.hp -= d; if (s.f % 5 === 0) fx(s, 'weakChip', { x: p.x + (w.side ? p.face * 9 : 0), y: p.y + (w.side ? 0 : 8) }); if (w.hp <= 0) breakWeak(s); } if (s.f % 7 === 0) fx(s, 'chip', { x: p.x + p.face * 9, y: p.y }); if (s.f % 16 === 0) snd(s, 'clank'); void c;
}
function shellHit(s, d, big) {
  if (s.shell <= 0) return; d /= lordK(s.st.lord, 'hp'); const a = Math.ceil(s.shell / s.shellMax * 4); s.shell = Math.max(0, s.shell - d); const b = Math.ceil(s.shell / s.shellMax * 4);
  if (b < a || big) { fx(s, 'ring', { x: s.coreAt.c * T + 8, y: s.coreAt.r * T, big }); snd(s, 'ring'); }
  if (b < a && b > 0) { const q = s.hall, pc = Math.floor(s.p.x / T); for (let i = 0; i < (s.st.hard ? 4 : 3); i++) { const c = i === 0 ? pc : q.c0 + Math.floor(rnd(s) * (q.c1 - q.c0 + 1)); s.falls.push({ c, r: q.r0, t: -i * 14, y: q.r0 * T, vy: 0, fall: false, free: true }); } snd(s, 'creak'); }
  if (s.shell <= 0) { if (s.noFest) s.over = 'win'; else startFest(s); s.g.fill(AIR, 0, 0); for (let r = s.coreAt.r - 1; r <= s.coreAt.r; r++) for (let c = s.coreAt.c - 1; c <= s.coreAt.c + 1; c++) s.g[r * W + c] = AIR; snd(s, 'win'); fx(s, 'win', {}); }
}
const ACT = { msg: (...a) => msg(...a), hurt: (...a) => hurt(...a), snd: (...a) => snd(...a), fx: (...a) => fx(...a), rnd: s => rnd(s), shellHit };
function updateBoss(s) {
  const b = s.boss, p = s.p, w = s.st.worm, q = s.hall, L = q.c0 * T, R = (q.c1 + 1) * T, F = (q.r1 + 1) * T, C = q.r0 * T, k = 1 + 0.25 * (1 - s.shell / s.shellMax);
  stepWeak(s); if (b.lord === 'mukade') { stepMukade(s, ACT); return; } if (b.lord === 'yado') { stepYado(s, ACT); return; } if (b.lord === 'komori') { stepKomori(s, ACT); return; } b.t--;
  if (b.st === 'wait' && b.t <= 0) {
    b.st = 'tell'; b.t = Math.round(w.tell / k); b.n++; b.hit = false; const m = rnd(s); b.kind = b.n === 1 || m < 0.45 ? 'low' : m < 0.62 ? 'high' : 'up';
    if (b.kind === 'up') { b.dir = [0, -1]; b.tx = Math.max(L + 14, Math.min(R - 14, p.x)); if (Math.abs(b.tx - (s.coreAt.c * T + 8)) < 34) b.tx = s.coreAt.c * T + 8 + Math.sign(b.tx - s.coreAt.c * T - 8 || 1) * 36; b.ty = F; } else { const d = p.x < (L + R) / 2 ? (rnd(s) < 0.7 ? 1 : -1) : (rnd(s) < 0.7 ? -1 : 1); b.dir = [d, 0]; b.tx = d > 0 ? L : R; b.ty = b.kind === 'low' ? F - 10 : Math.max(C + 20, Math.min(F - 38, p.y)); if (b.kind === 'low' && p.y < F - 30 && Math.abs(p.x - s.coreAt.c * T - 8) < 26) { b.kind = 'high'; b.ty = F - 38; } } snd(s, 'rumble');
  } else if (b.st === 'tell') { if (b.t % 5 === 0) fx(s, 'bossTell', { x: b.tx, y: b.ty, d: b.dir }); if (b.t <= 0) { b.st = 'rush'; b.t = 200; b.x = b.tx - b.dir[0] * 16; b.y = b.ty - b.dir[1] * 16; b.y0 = b.y; b.fall = false; for (const g of b.segs) { g.x = b.x; g.y = b.y; } b.vy = -5.4 - (s.st.hard ? 0.5 : 0); snd(s, 'boom'); fx(s, 'bossOut', { x: b.tx, y: b.ty }); } }
  else if (b.st === 'rush') {
    if (b.kind === 'up') { b.vy += 0.13; b.y += b.vy; b.x += Math.sin(b.t * 0.1) * 0.5; b.dir = [0, b.vy < 0 ? -1 : 1]; if (b.y > F + 20) b.t = 0; } else { b.x += b.dir[0] * w.sp * k; b.y += (b.ty + Math.sin(b.x * 0.05) * 2 - b.y) * 0.1; if (b.x < L - 24 || b.x > R + 24) b.t = 0; }
    if (p.hurt === 0) { for (const g of [b, ...b.segs.slice(0, 7)]) if (Math.hypot(g.x - p.x, g.y - p.y) < 13) { hurt(s, w.dmg, '大ミミズ'); p.drill = null; p.hurt = 60; p.vx = Math.sign(p.x - g.x || 1) * 3; p.vy = -1.6; break; } }
    if (b.t <= 0) { b.st = 'wait'; b.t = Math.round(w.wait / k); b.x = b.y = -999; }
  } else if (b.st === 'flee') { b.t++; b.y += 2.4; b.dir = [0, 1]; if (b.y > F + 60) { b.st = 'wait'; b.t = Math.round(w.wait * 1.5); } }
  let pr = b; for (const g of b.segs) { const ex = pr.x - g.x, ey = pr.y - g.y, d = Math.hypot(ex, ey); if (d > 9) { g.x += ex / d * (d - 9); g.y += ey / d * (d - 9); } pr = g; }
}

// ---------- 地中の生きもの ----------
export const WORM_AT = [0.22, 0.45, 0.7], WORM_SP = 0.55, WORM_SEG = 9, WORM_NEAR = 380;
const wh = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const WDIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function spawnWorms(s) {
  const out = [], top = SURF + 10, bot = H - 30;
  WORM_AT.forEach((k, i) => {
    const r = Math.round(top + (bot - top) * k), c = 3 + Math.floor(wh(s.seed, i, 7) * (W - 6));
    const x = c * T + 8, y = r * T + 8;
    out.push({ id: i, c, r, x, y, dir: Math.floor(wh(s.seed, i, 11) * 4), segs: Array.from({ length: WORM_SEG }, () => ({ x, y })), t: 0, cd: 0, depth: dep(r) });
  });
  return out;
}
const wormOk = (s, c, r) => c >= 1 && c < W - 1 && r >= SURF + 6 && r < H - 6 && (s.g[r * W + c] === DIRT || s.g[r * W + c] === AIR);
function updateWorms(s) {
  const p = s.p;
  for (const w of s.worms || []) {
    if (Math.hypot(p.x - w.x, p.y - w.y) > WORM_NEAR) continue;
    w.t++; if (w.cd > 0) w.cd--;
    const tx = w.c * T + 8, ty = w.r * T + 8, dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy);
    if (d > WORM_SP) { w.x += dx / d * WORM_SP; w.y += dy / d * WORM_SP; }
    else {
      w.x = tx; w.y = ty;
      // 次のマス: まっすぐを好み、ときどき曲がる。土か空きだけ。来た向きには戻らない（行き止まりなら戻る）
      const back = w.dir ^ 1, h = wh(s.seed + w.id, w.t, s.f);
      let order = h < 0.7 ? [w.dir] : [];
      const turns = [0, 1, 2, 3].filter(k => k !== back && k !== w.dir); if (wh(w.t, w.id, 3) < 0.5) turns.reverse();
      order = order.concat(turns, [w.dir, back]);
      for (const k of order) { const nc = w.c + WDIR[k][0], nr = w.r + WDIR[k][1]; if (wormOk(s, nc, nr)) { w.dir = k; w.c = nc; w.r = nr; break; } }
      const i = w.r * W + w.c;
      if (s.g[i] === DIRT) { s.g[i] = AIR; s.wormEat = (s.wormEat || 0) + 1; fx(s, 'wormEat', { x: w.c * T + 8, y: w.r * T + 8 }); }
    }
    // 体はひとつ前の節を追う
    let prev = w; for (const g of w.segs) { const ex = prev.x - g.x, ey = prev.y - g.y, dd = Math.hypot(ex, ey); if (dd > 5) { g.x += ex / dd * (dd - 5); g.y += ey / dd * (dd - 5); } prev = g; }
    // ドリルの先で頭をつつくと引き返す / 頭にぶつかると痛い
    let ax = p.x + p.face * 9, ay = p.y;
    if (p.drill) { const dd = p.drill; const ddx = Math.sign(dd.c * T + 8 - dd.x0) || 0, ddy = dd.r * T > dd.y0 ? 1 : 0; if (ddy) { ax = p.x; ay = p.y + 10; } else if (ddx) ax = p.x + ddx * 9; }
    if (w.cd === 0 && Math.hypot(ax - w.x, ay - w.y) < 10 && p.drill) { w.cd = 120; w.dir ^= 1; const nc = w.c + WDIR[w.dir][0], nr = w.r + WDIR[w.dir][1]; if (wormOk(s, nc, nr)) { w.c = nc; w.r = nr; } s.wormPoke = (s.wormPoke || 0) + 1; fx(s, 'wormPoke', { x: w.x, y: w.y }); snd(s, 'creak'); }
    else if (w.cd === 0 && Math.hypot(p.x - w.x, p.y - w.y) < 11 && p.hurt === 0) { hurt(s, 5 + Math.round(w.depth / 40), '大ミミズ'); w.cd = 120; }
  }
}
export function spawnMobs(s) {
  const out = [];
  (s.caves || []).forEach((cv, i) => {
    const n = dep(cv.r0) > 80 ? 2 : 1;
    for (let k = 0; k < n; k++) { const x = (cv.c0 + 1 + k * (cv.w - 3)) * T + 8, y = cv.r0 * T + 6; out.push({ x, y, hx: x, hy: y, vx: 0, vy: 0, t: i * 37 + k * 11, cd: 0, dead: false, depth: dep(cv.r0), kind: i < 1 ? 'bat' : i < 2 ? 'cho' : i < 3 ? (k ? 'cho' : 'ishi') : 'ishi' }); }
  });
  for (const q of s.yoko || []) { const { x, y, d } = q.mob; out.push({ x, y, hx: x, hy: y, vx: 0, vy: 0, t: 53, cd: 0, dead: false, depth: d, kind: d < 45 ? 'bat' : d < 95 ? 'cho' : 'ishi' }); }
  return out;
}
function updateMobs(s) {
  const p = s.p;
  for (const m of s.mobs || []) {
    if (m.dead) continue;
    const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy);
    if (d > 320) continue;
    m.t++; if (m.cd > 0) m.cd--;
    const wz = tobiStep(s, m, d, TB); if (wz) void 0; else if (d < 96 && m.cd === 0) { m.vx += dx / d * 0.06; m.vy += dy / d * 0.06; }
    else { m.vx += (m.hx + Math.sin(m.t * 0.03) * 18 - m.x) * 0.004; m.vy += (m.hy + Math.sin(m.t * 0.07) * 6 - m.y) * 0.004; }
    const sp = Math.hypot(m.vx, m.vy), max = 1.25 + Math.min(0.6, m.depth / 300);
    if (!wz && sp > max) { m.vx *= max / sp; m.vy *= max / sp; }
    if (!wz) { m.vx *= 0.985; m.vy *= 0.985; }
    // 土の中には入れない
    const nx = m.x + m.vx, ny = m.y + m.vy;
    if (s.g[Math.floor(m.y / T) * W + Math.floor(nx / T)] !== AIR) m.vx *= -0.6; else m.x = nx;
    if (s.g[Math.floor(ny / T) * W + Math.floor(m.x / T)] !== AIR) m.vy *= -0.6; else m.y = ny;
    // ドリルの先で払う / 体当たりされる
    let tx = p.x + p.face * 9, ty = p.y;
    if (p.drill) { const dd = p.drill; const ddx = Math.sign(dd.c * T + 8 - dd.x0) || 0, ddy = dd.r * T > dd.y0 ? 1 : 0; if (ddy) { tx = p.x; ty = p.y + 10; } else if (ddx) tx = p.x + ddx * 9; }
    if (Math.hypot(tx - m.x, ty - m.y) < 9) {
      batDie(s, m);
    } else if (d < 9 && m.cd === 0 && p.hurt === 0 && hitsNow(m)) {
      hurt(s, Math.round((4 + Math.round(m.depth / 60)) * hitK(m)), m.kind === 'ishi' ? '石霊' : m.kind === 'cho' ? '提灯おばけ' : '洞窟コウモリ'); m.cd = 90; if (!wz) { m.vx = -dx / d * 2; m.vy = -dy / d * 2; }
    }
  }
}
function hurt(s, dmg, why, quiet) {
  const p = s.p; dmg = Math.round(dmg * s.hurtK * (s.boss ? lordK(s.st.lord, 'hurt') : 1)); if (dmg <= 0 || s.over || s.fest || (p.safe > 0 && !quiet)) return; p.hp -= dmg; if (!quiet) { p.hurt = Math.max(p.hurt, 24); fx(s, 'hurt', { dmg, why, x: p.x, y: p.y }); snd(s, 'hurt'); }
  if (p.hp <= 0) { p.hp = 0; p.drill = null; s.over = 'dead'; s.why = why; snd(s, 'rescue'); fx(s, 'down', { x: p.x, y: p.y }); }
}

// ---------- お供の蛙 ----------
function pupTarget(s) {
  const p = s.p, pc = Math.floor(p.x / T), pr = Math.floor(p.y / T); let best = null, bd = 1e9;
  for (let r = Math.max(SURF + 1, pr - PUP_R); r <= Math.min(H - 2, pr + PUP_R); r++) for (let c = Math.max(1, pc - PUP_R); c <= Math.min(W - 2, pc + PUP_R); c++) {
    if (s.g[r * W + c] !== ORE) continue;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => s.g[(r + dy) * W + c + dx] === AIR)) continue;
    const d = Math.abs(c - pc) + Math.abs(r - pr); if (d < bd) { bd = d; best = { c, r }; }
  }
  return best;
}
function pupStep(s) {
  const p = s.p, q = s.pup;
  q.t++;
  const go = (tx, ty, sp) => { const dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy); if (d <= sp) { q.x = tx; q.y = ty; return true; } q.x += dx / d * sp; q.y += dy / d * sp; return false; };
  if (q.st === 'follow') {
    const tx = p.x - (p.face || 1) * 14, ty = p.y - 12; q.x += (tx - q.x) * 0.12; q.y += (ty - q.y) * 0.12;
    if (q.cd > 0) q.cd--;
    else { const tg = pupTarget(s); if (tg) { q.st = 'go'; q.c = tg.c; q.r = tg.r; } else q.cd = 15; }
  } else if (q.st === 'go') {
    if (s.g[q.r * W + q.c] !== ORE) { q.st = 'back'; return; }
    if (go(q.c * T + 8, q.r * T + 8, PUP_SP)) { q.st = 'dig'; q.dt = PUP_DIG; }
  } else if (q.st === 'dig') {
    if (s.g[q.r * W + q.c] !== ORE) { q.st = 'back'; return; }
    if (q.dt % 6 === 0) { fx(s, 'pupDig', { x: q.x, y: q.y }); if (q.dt === PUP_DIG) snd(s, 'thud'); }
    if (--q.dt <= 0) { const k = s.sub[q.r * W + q.c]; breakTile(s, q.c, q.r); q.carry = k; q.st = 'back'; }
  } else if (q.st === 'back') {
    if (go(p.x - (p.face || 1) * 10, p.y - 10, PUP_SP * 1.3)) { if (q.carry != null) fx(s, 'pupGive', { x: p.x, y: p.y - 8, k: q.carry }); q.carry = null; q.st = 'follow'; q.cd = PUP_CD; }
  }
}
void depthM;
