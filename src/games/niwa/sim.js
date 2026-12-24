// sim.js — 庭守の庭の中身（60Hz 固定・画面に触らない）
// こよみが庭を歩いて虫を斬り、足もとに番人を置き、そばで応援して社の灯を守る
import { makeWaves, hardAt } from './endless.js';
import { BUDDIES, T, COLS, ROWS, OX, OY, TOWERS, TOWER_KEYS, LV, ENEMIES, STAGES, upCost, FUDA, FUDA_AT, KAGURA } from './data.js';
import { bag } from '../../foods.js';
import { beadStep } from './beads.js';
import { HORDE, makeSasoi, ripe, light, swell, settle, extra } from './sasoi.js';
import { lordK } from '../../balance.js';
import { startFest, festStep } from './fest.js';
import { leads, makeLead, pace, leadDown, powder, doze } from './kumi.js';
import { makeShi, shiStep, ring, SHI, riverLine, riverDist, bridgesOf, RIVER_W, canFall } from './works.js';
import { makeSuimon, suimonStep, openGate, ready as gateReady, SUI } from './suimon.js';
export { KAGURA };
export const HOP_P = 100, HOP_L = 18;
export const K = { L: 1, R: 2, U: 4, D: 8, A: 16, B: 32, J: 64, S: 128, F: 256, E: 512, Q: 1024 };
export const tileCenter = (c, r) => ({ x: OX + c * T + T / 2, y: OY + r * T + T / 2 });
const fx = (s, t, o = {}) => { o.t = t; s.fx.push(o); }, snd = (s, n) => s.fx.push({ t: 'snd', n }), msg = (s, text) => s.fx.push({ t: 'msg', text });
const hyp = Math.hypot, wrap = a => { while (a > Math.PI) a -= 6.283185; while (a < -Math.PI) a += 6.283185; return a; };
const rnd = s => { s.rs = (s.rs * 1103515245 + 12345) & 0x7fffffff; return s.rs / 0x7fffffff; };

function buildPath(pts) {
  const P = pts.map(([c, r]) => tileCenter(c, r)), seg = []; let total = 0;
  for (let i = 0; i < P.length - 1; i++) { const len = hyp(P[i + 1].x - P[i].x, P[i + 1].y - P[i].y); seg.push({ a: P[i], b: P[i + 1], d0: total, len }); total += len; }
  return { pts: P, seg, total: total - 9 }; // 灯の手前で止まる
}
export function posAt(path, d) {
  d = Math.max(0, Math.min(path.total, d));
  for (const g of path.seg) if (d <= g.d0 + g.len) { const k = g.len ? (d - g.d0) / g.len : 0; return { x: g.a.x + (g.b.x - g.a.x) * k, y: g.a.y + (g.b.y - g.a.y) * k, ang: Math.atan2(g.b.y - g.a.y, g.b.x - g.a.x) }; }
  const g = path.seg[path.seg.length - 1]; return { x: g.b.x, y: g.b.y, ang: 0 };
}

export function newGame(stage, { endless = false, alt = false, map = 0, eff, seed = 1, have = [], lv = { hp: 1, boss: 1, spd: 1, dew: 1 } }) {
  const S0 = STAGES[stage], st = { ...S0, hp: S0.hp * lv.hp, bossK: S0.bossK * lv.boss, spd: S0.spd * lv.spd, dewK: S0.dewK * lv.dew }; if (map) { Object.assign(st, S0.ura); st.hp *= st.k; st.bossK *= (lv.ura || 1) / st.k; } if (endless) Object.assign(st, { waves: makeWaves(seed), grow: 0.17, gold: -1, pure: -1 });
  const s = {
    endless, stage, st, eff, f: 0, rs: (seed * 7919 + 13) & 0x7fffffff, lives: eff.lives, maxLives: eff.lives, dew: st.dew + eff.dew, wave: 0, cd: st.prep, calm: true, spawnQ: [], enemies: [], towers: [], stinks: [], shots: [], rolls: [], bolts: [], drops: [], fruits: [], fx: [], over: null,
    alt, map, kills: 0, myKills: 0, leaks: 0, uid: 1, sel: 0, kagura: 0, rainT: 0, fire: 3, fireT: 0, musubi: eff.musubi, pend: null, lv: {}, nFuda: 0, have: [...have], boss: null, gotDew: 0, prev: 0, spot: null, rs0: (seed * 7919 + 13) & 0x7fffffff, beads: null, beadAt: 150,
  };
  s.paths = st.paths.map(buildPath); s.grid = Array.from({ length: ROWS }, () => new Array(COLS).fill(0)); // 0 空き 1 道 2 飾り 3 番人
  for (const pts of st.paths) for (let i = 0; i < pts.length - 1; i++) {
    const [c0, r0] = pts[i], [c1, r1] = pts[i + 1], dc = Math.sign(c1 - c0), dr = Math.sign(r1 - r0); let c = c0, r = r0;
    for (;;) { if (c >= 0 && c < COLS && r >= 0 && r < ROWS) s.grid[r][c] = 1; if (c === c1 && r === r1) break; c += dc; r += dr; }
  }
  s.goal = st.paths[0][st.paths[0].length - 1]; s.goalP = tileCenter(...s.goal);
  for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const r = s.goal[1] + y, c = s.goal[0] + x; if (s.grid[r] && s.grid[r][c] === 0) s.grid[r][c] = 4; } // 社のまわりは置けない（歩ける）
  for (const [c, r, kind] of st.deco) { const n = kind === 'pond' || kind === 'well' ? 2 : 1; for (let y = r; y < r + n; y++) for (let x = c; x < c + n; x++) if (y < ROWS && x < COLS && s.grid[y][x] === 0) s.grid[y][x] = kind === 'flower' ? 4 : 2; }
  if (st.river) { const L = riverLine(st.river); s.bridges = bridgesOf(st, L); for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (s.grid[r][c] === 0) { const q = tileCenter(c, r); if (riverDist(L, q.x, q.y) < RIVER_W + 4) s.grid[r][c] = 4; } } // 川の中は歩けるが、番人は置けない
  s.saso = makeSasoi(st.sasoi, !endless); s.shi = makeShi(st.shishi); if (s.shi) s.grid[st.shishi[1]][st.shishi[0]] = 2;
  s.sui = makeSuimon(st); if (s.sui) for (const d of [-1, 0, 1]) { const c = Math.floor((s.sui.x + d * 12 - OX) / T), r = Math.floor((s.sui.y - OY) / T); if (s.grid[r][c] === 0) s.grid[r][c] = 4; } // 門の柱のまわりに番人は置けない
  s.bush = null; if (!s.have[0]) { const [c, r] = st.bush; s.grid[r][c] = 2; s.bush = Object.assign({ c, r, hp: 4, sh: 0 }, tileCenter(c, r)); }
  const p0 = tileCenter(...st.start);
  s.p = { x: p0.x, y: p0.y, vx: 0, vy: 0, face: 0, atk: 0, atkN: 0, atkA: 0, comboT: 0, buf: 0, dash: 0, dashCd: 0, dx: 1, dy: 0, stun: 0, inv: 0, dance: 0, throwT: 0, eatT: 0, run: false, hits: null };
  placeCrops(s);
  if (eff.frog) { const t = addTower(s, 'frog', ...st.frogAt); t.lv = 2; t.pal = true; }
  return s;
}
export function applyEff(s, eff) { const d = eff.lives - s.eff.lives, w = eff.dew - s.eff.dew; s.eff = eff; s.maxLives += d; if (!s.over) s.lives += Math.max(0, d); s.dew += Math.max(0, w); }

// ---------- 食材 ----------
// 青菜: 道のそばの五つの畝。波を片づけるたびに一つ育つ。蜜: 羽の虫を追い払うと落ちる。月見うり: 花のそばで舞うと実る（場所は段で決まる。rnd は使わない）
export const CROP_N = 5, MITSU_N = 6, URI_R = 30;
function placeCrops(s) {
  const L = [], p0 = tileCenter(...s.st.start); for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) if (s.grid[r][c] === 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => s.grid[r + b][c + a] === 1)) { const q = tileCenter(c, r); L.push({ c, r, ...q, v: ((c * 73 + r * 151 + s.stage * 37) % 97) / 97 + hyp(q.x - p0.x, q.y - p0.y) / 260 }); }
  L.sort((a, b) => a.v - b.v); s.crops = []; for (const q of L) { if (s.crops.length >= CROP_N) break; if (s.crops.some(o => hyp(o.x - q.x, o.y - q.y) < 50)) continue; s.crops.push({ x: q.x, y: q.y, k: 'aona', t: 0, ripe: false, at: s.crops.length + 1 }); }
  const f = s.st.deco.find(q => q[2] === 'flower'); s.uri = Object.assign({ got: false }, tileCenter(f[0], f[1])); s.nFly = 0; s.basket = {}; s.foods = [];
}
function takeFoods(s, all) {
  if (all) { for (const q of s.fruits) fx(s, 'fruit', { i: q.i, x: q.x, y: q.y }); s.fruits = []; } // 拾い残した実も、勝ったら手もとへ
  const p = s.p; for (const q of s.foods) { q.t++; if (q.vx) { q.x += q.vx; q.y += q.vy; q.vx *= 0.9; q.vy *= 0.9; } const d = hyp(q.x - p.x, q.y - p.y) || 1; if (q.t > 30 && d < 46) { const v = Math.min(d, 1.4 + q.t * 0.01); q.x += (p.x - q.x) / d * v; q.y += (p.y - q.y) / d * v; } if (all || (q.t > 24 && d < 11)) { q.dead = true; bag(s, q.k, 1, q.x, q.y); snd(s, 'drop'); } }
  s.foods = s.foods.filter(q => !q.dead); for (const q of s.crops) { q.t++; if (q.ripe && (all || (q.t > 24 && hyp(q.x - p.x, q.y - p.y) < 13))) { q.dead = true; bag(s, q.k, 1, q.x, q.y); snd(s, 'drop'); } } s.crops = s.crops.filter(q => !q.dead);
}

// ---------- 番人 ----------
function addTower(s, id, c, r) { const p = tileCenter(c, r), t = { uid: s.uid++, id, c, r, x: p.x, y: p.y, lv: 1, cd: 10, ang: -Math.PI / 2, anim: 0, kills: 0, buddy: [], cheer: 0, dizzy: 0 }; s.towers.push(t); s.grid[r][c] = 3; relink(s); return t; }
export function relink(s) { for (const t of s.towers) t.buddy = BUDDIES.filter(b => b.who === t.id && s.towers.some(o => o !== t && o.id === b.need && Math.abs(o.c - t.c) <= 1 && Math.abs(o.r - t.r) <= 1)); }
const bm = (t, k) => { let m = 1; for (const b of t.buddy) if (b[k]) m *= b[k]; return m; };
export function stats(t, s) {
  const d = TOWERS[t.id], i = t.lv - 1, g = s ? 1 + 0.22 * (s.lv.guard || 0) : 1;
  return { range: d.range * LV.range[i] * bm(t, 'range'), rate: d.rate ? Math.round(d.rate * LV.rate[i] * bm(t, 'rate')) : 0, dmg: (d.dmg || 0) * LV.dmg[i] * bm(t, 'dmg') * g, dps: (d.dps || 0) * LV.dmg[i] * g, slow: d.slow ? LV.slow[i] : 0, splash: d.splash ? d.splash * (1 + 0.1 * i) : 0 };
}
export const cheerR = s => 34 * (1 + 0.25 * (s.lv.cheer || 0)), cheerK = s => 1.4 + 0.2 * (s.lv.cheer || 0);
// 足もと（向いている先）でいちばん近い、置けるマスか育てられる番人
export function findSpot(s) {
  const p = s.p, fx0 = p.x + Math.cos(p.face) * 9, fy0 = p.y + Math.sin(p.face) * 9; let best = null, bv = 21;
  for (const t of s.towers) { const v = hyp(t.x - fx0, t.y - fy0) - 4; if (v < bv) { bv = v; best = { t, c: t.c, r: t.r, x: t.x, y: t.y }; } }
  const c0 = Math.floor((fx0 - OX) / T), r0 = Math.floor((fy0 - OY) / T);
  for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) if (s.grid[r] && s.grid[r][c] === 0) { const q = tileCenter(c, r), v = hyp(q.x - fx0, q.y - fy0); if (v < bv) { bv = v; best = { t: null, c, r, x: q.x, y: q.y }; } }
  return best;
}
export function spotCost(s) { const q = s.spot; if (!q) return 0; return q.t ? upCost(q.t.id, q.t.lv) : TOWERS[TOWER_KEYS[s.sel]].cost; }
// 育てられるか。四段目（開花）は、同じ種の番人がまだ咲いていないときだけ
export const canGrow = (s, t) => t.lv < 3 || (t.lv === 3 && !s.towers.some(o => o.id === t.id && o.lv >= 4));
export const NARUKO = 270, HELD = 60, SWALLOW = 0.28;
function build(s) {
  const q = s.spot; if (!q) { snd(s, 'no'); return; }
  const cost = spotCost(s); if (q.t && !canGrow(s, q.t)) { snd(s, 'no'); return; }
  if (s.dew < cost) { snd(s, 'no'); fx(s, 'say', { x: q.x, y: q.y - 12, s: `露が ${cost - Math.floor(s.dew)} 足りない`, c: '#ffd0c0' }); return; }
  s.dew -= cost;
  if (q.t && q.t.lv === 3) { q.t.lv = 4; q.t.cd = 20; s.blooms = (s.blooms || 0) + 1; snd(s, 'bloom'); const w = TOWERS[q.t.id].bloom; fx(s, 'bloom', { x: q.x, y: q.y, uid: q.t.uid, id: q.t.id }); msg(s, `${TOWERS[q.t.id].name}が咲いた。${w.name}　${w.desc}`); return; }
  if (q.t) { q.t.lv++; snd(s, 'upgrade'); fx(s, 'upgrade', { x: q.x, y: q.y, lv: q.t.lv, uid: q.t.uid }); return; }
  const had = new Map(s.towers.map(t => [t.uid, t.buddy.length])), t = addTower(s, TOWER_KEYS[s.sel], q.c, q.r);
  for (const o of s.towers) if (o.buddy.length > (had.get(o.uid) || 0)) { fx(s, 'buddy', { x: o.x, y: o.y, name: o.buddy[o.buddy.length - 1].name }); snd(s, 'buddy'); }
  snd(s, 'place'); fx(s, 'place', { x: t.x, y: t.y, uid: t.uid });
}
export function select(s, i) { if (i >= 0 && i < TOWER_KEYS.length && i !== s.sel) { s.sel = i; snd(s, 'click'); } }

// ---------- 波 ----------
// つぎの波に来る虫（種類ごとの数）。飛ぶ虫・殻のかたい虫のしるしつき。主は名を伏せる。灯籠がともっていれば、大群れでふえた数
export function nextWave(s) {
  const W = s.st.waves[s.wave]; if (!W || s.over) return null; const L = [], Q = []; for (const [id, n, gap, delay] of W) for (let i = 0; i < n; i++) Q.push({ id, t: Math.round((delay + i * gap) * s.st.gap) });
  if (s.saso && s.saso.lit && !W.some(q => ENEMIES[q[0]].boss)) { Q.sort((a, b) => a.t - b.t); Q.push(...extra(Q, HORDE[s.stage].more)); }
  for (const { id } of Q) { const E = ENEMIES[id], q = L.find(o => o.id === id); if (q) q.n++; else L.push({ id, n: 1, lord: !!E.boss, fly: !!E.fly, hard: (E.armor || 0) >= 3 }); } return L;
}
function startWave(s) {
  const w = s.wave, hm = s.endless ? hardAt(w) : s.st.hp * (1 + s.st.grow * w); let k = 0;
  for (const [id0, n, gap, delay, path] of s.st.waves[w]) { const id = s.alt && id0 === 'queen' ? 'kama' : s.alt && id0 === 'slug' ? 'mino' : id0; for (let i = 0; i < n; i++) s.spawnQ.push({ id, lead: leads(id, n, i), t: Math.round((delay + i * gap) * s.st.gap), path: ENEMIES[id].boss ? 0 : (path ?? k++) % s.paths.length, hm: ENEMIES[id].boss ? (s.endless ? hardAt(w) * 0.2 : 1) : hm }); }
  if (w === s.st.gold || (s.endless && w % 5 === 3)) s.spawnQ.push({ id: 'gold', t: 200, path: 0, hm: s.st.hp });
  s.wave++; s.calm = false; s.cd = 0; const boss = s.endless ? w % 8 === 7 : w === s.st.waves.length - 1, horde = swell(s, boss); snd(s, boss ? 'boss' : 'wave'); fx(s, 'wave', { n: s.wave, boss, horde });
}
function endWave(s) {
  const w = s.wave - 1; s.calm = true; s.cd = 60 * 9; s.beadAt = s.f + 20; for (const q of s.crops) if (!q.ripe && q.at <= s.wave) { q.ripe = true; q.t = 0; fx(s, 'ripe', { x: q.x, y: q.y }); } s.dew += 13 + 3 * w; fx(s, 'waveEnd', { n: s.wave, horde: !!(s.saso && s.saso.hot) }); settle(s, w, { ...IO(s), gain: v => gain(s, v), food: (k, x, y) => s.foods.push({ k, x, y, t: 0 }) });
  if (w === s.st.pure && !s.have[2]) { if (!s.leaks) { s.fruits.push({ x: s.goalP.x - 22, y: s.goalP.y, i: 2, t: 0 }); s.have[2] = true; msg(s, '一匹も通さなかった。社の灯から実がこぼれた'); } }
  if ((s.endless ? w % 2 === 1 : FUDA_AT.includes(w)) && s.wave < s.st.waves.length) {
    const pool = Object.keys(FUDA).filter(k => (s.lv[k] || 0) < FUDA[k].max && (k !== 'heal' || s.lives < s.maxLives)), cards = []; if (!pool.length) return;
    while (cards.length < 3 && pool.length) cards.push(pool.splice(Math.floor(rnd(s) * pool.length), 1)[0]); s.pend = { cards };
  }
}
export function chooseFuda(s, i) { const k = s.pend.cards[i]; s.pend = null; s.lv[k] = (s.lv[k] || 0) + 1; s.nFuda++; if (k === 'dew') s.dew += 40; if (k === 'heal') s.lives = Math.min(s.maxLives, s.lives + 3); if (k === 'fire') s.fire++; snd(s, 'ok'); fx(s, 'fuda', { id: k }); }
export const maxFire = s => 3 + (s.lv.fire || 0), kaguraNeed = s => Math.round(KAGURA * (1 - 0.22 * (s.lv.kagura || 0)));

function spawn(s, id, path, d, hm) {
  const E = ENEMIES[id], hp = Math.round(E.hp * hm * (E.boss ? (s.st.bossK || 1) * lordK(id, 'hp') : 1)), p = posAt(s.paths[path], d);
  const e = { uid: s.uid++, id, path, d, x: p.x, y: p.y, ang: p.ang, hp, maxHp: hp, spd: E.spd * (E.boss || E.bonusBug ? 1 : s.st.spd), armor: E.armor || 0, fly: !!E.fly, boss: !!E.boss, r: E.r, poison: 0, pdps: 0, slowNow: 0, flash: 0, hm, kb: 0, kbCd: 0, ox: 0, oy: 0, wob: (s.uid * 37) % 100 };
  if (E.boss) { e.act = 'walk'; e.at = 200; s.boss = e; fx(s, 'bossIn', { id }); }
  s.enemies.push(e); return e;
}
function damage(s, e, amt, by, pierce, quiet) {
  if (e.dead || e.under) return 0; const E = ENEMIES[e.id]; if (e.act === 'topple') amt *= TOPPLE_K;
  if (!quiet && !e.curl && !e.curlCd && E.curl) { e.curl = 60; e.armor += 5; fx(s, 'curl', { x: e.x, y: e.y }); }
  if (E.mino) amt *= e.coat > 0 ? (by === 'me' ? 0.8 : COAT_K) : BARE_K;
  const d = pierce ? amt : Math.max(1, amt - e.armor); e.hp -= d; if (e.boss && by === 'me') s.myBoss = (s.myBoss || 0) + d; if (!quiet) e.flash = 4;
  if (e.hp <= 0) kill(s, e, by); return d;
}
// 殻ころがし: こよみがカタツムリを追い払うか、丸まったダンゴムシを斬ると、殻が道をさかのぼって転がり、当たった地の虫をはねる
export const ROLL_V = 3.4, ROLL_R = 6;
function roll(s, e) { s.rolls.push({ id: e.id, path: e.path, d: e.d, v: ROLL_V, t: 0, n: 0, x: e.x, y: e.y, ang: e.ang, hit: new Set([e.uid]) }); fx(s, 'roll', { x: e.x, y: e.y }); snd(s, 'peb'); }
function rollStep(s) {
  for (const q of s.rolls) {
    q.t++; q.d -= q.v; q.v *= 0.984; if (q.d <= 0 || q.v < 1) { q.dead = true; fx(s, 'rollEnd', { x: q.x, y: q.y }); continue; } const g = posAt(s.paths[q.path], q.d); q.x = g.x; q.y = g.y; q.ang = g.ang;
    for (const e of [...s.enemies]) if (!e.dead && !e.fly && !e.under && !q.hit.has(e.uid) && hyp(e.x - q.x, e.y - q.y) < ROLL_R + e.r + 1) { q.hit.add(e.uid); q.n++; s.rolled = (s.rolled || 0) + 1; hit(s, e, (e.boss ? 24 : 18 + e.maxHp * 0.3) * s.eff.dmg, 9, true); fx(s, 'rollHit', { x: e.x, y: e.y, n: q.n }); }
  }
  s.rolls = s.rolls.filter(q => !q.dead);
}
function kill(s, e, by) {
  const E = ENEMIES[e.id]; if (by && by.id === 'mush' && by.lv >= 4) { let n = 0; for (const o of s.enemies) if (o !== e && !o.dead && !o.under && hyp(o.x - e.x, o.y - e.y) < 34 + o.r) { o.poison = Math.max(o.poison, 130); o.pdps = Math.max(o.pdps, e.pdps * 0.8); o.by = by; n++; } if (n) fx(s, 'spore', { x: e.x, y: e.y, r: 34 }); }
  if (by === 'me' && (e.id === 'snail' || e.curl > 0) && !s.over) roll(s, e); e.dead = true; s.kills++; if (by === 'me') s.myKills++; else if (by) by.kills++;
  if (s.kagura < kaguraNeed(s)) { s.kagura = Math.min(kaguraNeed(s), s.kagura + (by === 'me' ? 1.5 : 1)); if (s.kagura >= kaguraNeed(s)) { snd(s, 'buddy'); msg(s, '舞がたまった'); } }
  if (e.lead) leadDown(s, e, IO(s));
  fx(s, 'kill', { x: e.x, y: e.y, id: e.id, e }); snd(s, E.boss ? 'bossdie' : 'squish');
  if (e.wash) s.multiN = 0; else if (s.f - (s.lastKillF ?? -99) <= 14) s.multiN++; else s.multiN = 1; if (!e.wash) s.lastKillF = s.f; if (s.multiN > (s.bestMulti || 0)) s.bestMulti = s.multiN;
  if ([3, 5, 8, 12].includes(s.multiN)) { gain(s, s.multiN); fx(s, 'multi', { x: e.x, y: e.y, n: s.multiN }); snd(s, 'buddy'); }
  if (E.bonusBug) { if (!s.have[1]) { s.have[1] = true; s.fruits.push({ ...inside(e.x, e.y), i: 1, t: 0 }); } fx(s, 'goldGot', { x: e.x, y: e.y }); snd(s, 'buddy'); }
  if (E.fly && !E.boss && !E.bonusBug && s.nFly++ % 2 === 0 && s.nFly < MITSU_N * 2) s.foods.push({ k: 'mitsu', x: e.x, y: e.y, t: 0 });
  if (E.stink) { s.stinks.push({ x: e.x, y: e.y, t: 240 }); fx(s, 'stink', { x: e.x, y: e.y }); snd(s, 'spore'); }
  if (E.split) for (let i = 0; i < 2; i++) spawn(s, E.split, e.path, Math.max(0, e.d - 6 - i * 8), e.hm);
  if (!(e.ho === 2 && !HORDE[s.stage].dew)) { const n = E.boss ? 10 : E.dew >= 14 ? 3 : 1; for (let i = 0; i < n; i++) s.drops.push({ x: e.x, y: e.y, vx: (rnd(s) - 0.5) * (n > 1 ? 3 : 1.4), vy: (rnd(s) - 0.5) * (n > 1 ? 3 : 1.4), t: 0, v: E.dew * (E.boss || E.bonusBug ? 1 : s.st.dewK) * (e.ho === 2 ? HORDE[s.stage].dew : 1) / n }); }
  if (E.boss) { // 親玉が倒れると残りの虫は逃げ散る
    s.boss = null; if (s.endless) { fx(s, 'bossEnd', {}); msg(s, '親玉を追い払った。夜はまだ続く'); return; } for (const o of s.enemies) if (!o.dead) { o.dead = true; fx(s, 'kill', { x: o.x, y: o.y, id: o.id, e: o }); } s.spawnQ = []; win(s);
  }
}
function win(s) { takeFoods(s, true); if (s.endless || s.noFest) s.over = 'win'; else startFest(s); s.rest = s.lives / s.maxLives; snd(s, 'win'); fx(s, 'win', { x: s.goalP.x, y: s.goalP.y }); }
function gain(s, v) { v *= 1 + 0.25 * (s.lv.dew || 0); s.dew += v; s.gotDew += v; return v; }
function hurtLamp(s, n, x, y) { s.lives = Math.max(0, s.lives - n); s.leaks += n; snd(s, 'leak'); fx(s, 'leak', { x, y, n }); if (s.lives <= 0 && !s.over) { s.over = 'lose'; snd(s, 'lose'); } }
function stunMe(s, t, x, y) { const p = s.p; if (p.inv > 0 || p.dash > 0 || p.dance > 0) return false; p.stun = t; p.inv = t + 50; p.atk = 0; const a = Math.atan2(p.y - y, p.x - x); p.vx = Math.cos(a) * 3.4; p.vy = Math.sin(a) * 3.4; snd(s, 'itai'); fx(s, 'stun', { x: p.x, y: p.y, n: t }); return true; }

// ---------- こよみ ----------
// 実の落ちる所は、生け垣の内側（こよみの手が届く所）
const inside = (x, y) => ({ x: Math.max(OX + 10, Math.min(OX + COLS * T - 10, x)), y: Math.max(OY + 12, Math.min(OY + ROWS * T - 8, y)) });
const solid = (s, x, y) => { const c = Math.floor((x - OX) / T), r = Math.floor((y - OY) / T); return x < OX + 3 || y < OY + 5 || x > OX + COLS * T - 3 || y > OY + ROWS * T - 1 || s.grid[r][c] === 2; };
function walk(s, dx, dy) { // 池や木をよけて、縁に沿って滑る
  const p = s.p, R = 3; const free = (x, y) => !solid(s, x - R, y - 2) && !solid(s, x + R, y - 2) && !solid(s, x - R, y + 2) && !solid(s, x + R, y + 2);
  if (free(p.x + dx, p.y)) p.x += dx; else if (dx && !dy) { for (const q of [1, -1]) if (free(p.x + dx, p.y + q * 7)) { p.y += q * 0.9; break; } }
  if (free(p.x, p.y + dy)) p.y += dy; else if (dy && !dx) { for (const q of [1, -1]) if (free(p.x + q * 7, p.y + dy)) { p.x += q * 0.9; break; } }
}
export const REACH = 25, ATK_T = [15, 15, 22];
export const reach = s => REACH * (1 + 0.18 * (s.lv.reach || 0));
const nearest = (s, x, y, R, f = () => true) => { let b = null, bv = R; for (const e of s.enemies) if (!e.dead && !e.under && f(e)) { const v = hyp(e.x - x, e.y - y) - e.r; if (v < bv) { bv = v; b = e; } } return b; };
function hero(s, b, aim) {
  const p = s.p, P = b & ~s.prev; let mx = ((b & K.R) ? 1 : 0) - ((b & K.L) ? 1 : 0), my = ((b & K.D) ? 1 : 0) - ((b & K.U) ? 1 : 0); const m = hyp(mx, my) || 1; mx /= m; my /= m;
  for (const k of ['stun', 'inv', 'dashCd', 'comboT', 'throwT', 'eatT', 'buf']) if (p[k] > 0) p[k]--;
  if (P & K.A) p.buf = 9;
  if (p.dance > 0) { p.dance--; p.run = false; if (p.dance === 26) rain(s); return; }
  if (p.stun > 0) { p.run = false; walk(s, p.vx, p.vy); p.vx *= 0.86; p.vy *= 0.86; return; }
  const moving = mx || my; if (moving && !p.atk) p.face = Math.atan2(my, mx);
  // 疾駆
  if (P & K.S && s.eff.dash && p.dashCd <= 0) { p.dash = 11; p.dashCd = 42; p.atk = 0; p.dx = moving ? mx : Math.cos(p.face); p.dy = moving ? my : Math.sin(p.face); p.face = Math.atan2(p.dy, p.dx); p.hits = new Set(); snd(s, 'throw'); fx(s, 'dash', { x: p.x, y: p.y }); }
  if (p.dash > 0) { p.dash--; walk(s, p.dx * 5.2, p.dy * 5.2); for (const e of s.enemies) if (!e.dead && !p.hits.has(e.uid) && hyp(e.x - p.x, e.y - p.y) < 11 + e.r) { p.hits.add(e.uid); hit(s, e, 9 * s.eff.dmg, 4); } p.run = true; pick(s); return; }
  // 斬る（押しっぱなしで三段がつながる）
  if (!p.atk && (p.buf > 0 || b & K.A)) {
    p.buf = 0; p.atkN = p.comboT > 0 ? (p.atkN + 1) % 3 : 0; p.atk = ATK_T[p.atkN]; p.hits = new Set(); const R = reach(s) + 10, a0 = aim ?? p.face, e = nearest(s, p.x, p.y, R, q => aim === null || aim === undefined || Math.abs(wrap(Math.atan2(q.y - p.y, q.x - p.x) - aim)) < 0.5);
    p.atkA = e ? Math.atan2(e.y - p.y, e.x - p.x) : a0; p.face = p.atkA; snd(s, 'slash'); fx(s, 'pslash', { x: p.x, y: p.y, ang: p.atkA, r: reach(s) * (p.atkN === 2 ? 1.2 : 1), n: p.atkN });
  }
  let sp = 1.75 * s.eff.spd * (p.slow ? 0.6 : 1);
  if (p.atk > 0) {
    const t = ATK_T[p.atkN] - p.atk, big = p.atkN === 2; p.atk--; sp *= 0.45;
    if (t >= 3 && t <= 7) { const R = reach(s) * (big ? 1.2 : 1), arc = big ? 2.2 : 1.35; let n = 0; for (const e of s.enemies) if (!e.dead && !p.hits.has(e.uid) && hyp(e.x - p.x, e.y - p.y) < R + e.r && Math.abs(wrap(Math.atan2(e.y - p.y, e.x - p.x) - p.atkA)) < arc) { p.hits.add(e.uid); hit(s, e, (big ? 19 : 11) * s.eff.dmg * (1 + 0.3 * (s.lv.blade || 0)), (big ? 11 : 4) * (1 + 0.4 * (s.lv.reach || 0)), big); n++; } if (n) fx(s, 'cut', { n, big });
      const z = s.saso; if (z && ripe(s) && hyp(z.x - p.x, z.y - p.y) < R + 9) light(s, IO(s));
      const w = s.shi; if (w && w.w >= 1 && !w.tip && !p.hits.has('shi') && hyp(w.x - p.x, w.y - p.y) < R + 8) { p.hits.add('shi'); const k = ring(s, w, true, IO(s)); if (k && !s.calm) s.kagura = Math.min(kaguraNeed(s), s.kagura + SHI.kag); }
      const g = s.sui; if (gateReady(g) && !p.hits.has('sui') && hyp(g.x - p.x, g.y - 6 - p.y) < R + SUI.reach) { p.hits.add('sui'); openGate(g, IO(s)); }
      for (const t of s.towers) if (t.web > 0 && hyp(t.x - p.x, t.y - p.y) < R + 12) { t.web = t.dizzy = 0; s.untied = (s.untied || 0) + 1; fx(s, 'untie', { x: t.x, y: t.y }); snd(s, 'ok'); }
      const q = s.bush; if (q && !p.hits.has('bush') && hyp(q.x - p.x, q.y - p.y) < R + 7) { p.hits.add('bush'); q.hp--; q.sh = 16; snd(s, 'peb'); fx(s, 'bush', { x: q.x, y: q.y }); if (q.hp <= 0) { s.grid[q.r][q.c] = 0; s.bush = null; s.have[0] = true; s.fruits.push({ x: q.x, y: q.y, i: 0, t: 0 }); snd(s, 'ok'); } } }
    if (!p.atk) p.comboT = 16;
  }
  p.run = !!moving; if (moving) walk(s, mx * sp, my * sp);
  if (P & K.B) build(s);
  if (P & K.Q) select(s, (s.sel + 1) % TOWER_KEYS.length);
  if (P & K.F) { // 狐火: 狙った虫を追い、はじける
    if (s.fire <= 0) snd(s, 'no'); else { const a = aim ?? p.face, e = nearest(s, p.x + Math.cos(a) * 50, p.y + Math.sin(a) * 50, 110); s.fire--; p.throwT = 14; if (e) p.face = Math.atan2(e.y - p.y, e.x - p.x); const q = e ? p.face : a; s.bolts.push({ x: p.x + Math.cos(q) * 6, y: p.y - 6 + Math.sin(q) * 6, vx: Math.cos(q) * 3.4, vy: Math.sin(q) * 3.4, t: 0, tgt: e }); snd(s, 'throw'); }
  }
  if (P & K.J) { if (s.calm && s.wave < s.st.waves.length) { if (s.cd > 40) { const n = Math.round(s.cd / 60); gain(s, n); s.cd = 0; fx(s, 'call', { n }); } } else if (s.kagura >= kaguraNeed(s)) { s.kagura = 0; p.dance = 44; p.inv = 60; if (!s.uri.got && hyp(p.x - s.uri.x, p.y - s.uri.y) < URI_R) { s.uri.got = true; s.foods.push({ k: 'uri', x: s.uri.x, y: s.uri.y, t: -40 }); msg(s, '舞に誘われて、花のかげに月見うりが実った'); snd(s, 'ok'); } snd(s, 'sunny'); fx(s, 'dance', { x: p.x, y: p.y }); } else snd(s, 'no'); }
  if (P & K.E && s.musubi > 0 && s.lives < s.maxLives) { s.musubi--; s.lives = Math.min(s.maxLives, s.lives + 4); p.eatT = 30; snd(s, 'heal'); fx(s, 'musubi', { x: s.goalP.x, y: s.goalP.y, px: p.x, py: p.y }); }
  pick(s);
}
const IO = s => ({ fx: (t, o) => fx(s, t, o), snd: n => snd(s, n), msg: t => msg(s, t) });
// 橋から川へ: 露はその場にこぼれる
function plunge(s, e) { s.fell = (s.fell || 0) + 1; s.myKills++; fx(s, 'plunge', { x: e.x, y: e.y, e }); snd(s, 'plunge'); kill(s, e, null); }
// はたき落とし: 飛ぶ虫に三段目の斬りか狐火の直撃を当てると、しばらく地を這う（足がにぶり、かかし・キノコ・殻も届く。橋の上なら、つぎの三段目で川へ）
export const DOWN_T = 150, DOWN_V = 0.4;
function swat(s, e) { if (e.dead || e.boss || !e.fly || !ENEMIES[e.id].fly) return; e.fly = false; e.down = DOWN_T; s.downs = (s.downs || 0) + 1; fx(s, 'down', { x: e.x, y: e.y }); snd(s, 'swat'); }
function hit(s, e, d, kb, big) { if (e.act === 'curl' || e.act === 'slide') cutSlide(s, e); if (e.coat > 0) shed(s, e, big ? 2 : 1); if (e.curl > 0) { e.armor = 0; d = Math.max(d, e.hp); } const n = damage(s, e, d, 'me'); if (!n) return; fx(s, 'hit', { x: e.x, y: e.y, n: Math.round(n), big, me: true }); if (big && s.bridges && canFall(s, e)) { plunge(s, e); return; } if (big) swat(s, e); if (!e.dead && !e.boss && e.kbCd <= 0) { e.kb = kb * (e.armor > 4 ? 0.3 : 1); e.kbCd = 40; } }
function pick(s) {
  const p = s.p;
  for (const d of s.drops) { d.t++; d.x += d.vx; d.y += d.vy; d.vx *= 0.88; d.vy *= 0.88; const q = hyp(p.x - d.x, p.y - 5 - d.y); if (d.t > 14 && q < 40) { const k = Math.min(1, (d.pull = (d.pull || 0) + 0.035)); d.x += (p.x - d.x) * k; d.y += (p.y - 5 - d.y) * k; } if (d.t > 14 && q < 9) { d.dead = true; const v = gain(s, d.v); fx(s, 'dropGot', { x: p.x, y: p.y - 14, v }); snd(s, 'drop'); } else if (d.t > 540) { d.dead = true; gain(s, d.v / 2); } }
  s.drops = s.drops.filter(d => !d.dead); takeFoods(s);
  for (const q of s.fruits) if (++q.t > 20 && hyp(q.x - p.x, q.y - p.y) < 13) { q.dead = true; fx(s, 'fruit', { i: q.i, x: q.x, y: q.y }); } s.fruits = s.fruits.filter(q => !q.dead);
}
function rain(s) { s.rainT = 300; const d = (26 + s.wave * 7) * (1 + 0.4 * (s.lv.kagura || 0)); for (const e of [...s.enemies]) if (!e.dead) { const v = e.boss ? d * 1.6 : d; damage(s, e, v, 'me', true); fx(s, 'hit', { x: e.x, y: e.y, n: Math.round(v) }); } snd(s, 'rain'); fx(s, 'rain'); }

// ---------- 毎フレーム ----------
export function step(s, b = 0, aim = null, digit = 0) {
  if (s.pend) return; if (s.over) { pick(s); s.prev = b; return; }
  if (s.fest) { s.f++; hero(s, b & (K.L | K.R | K.U | K.D | K.A | K.S), aim); s.prev = b; if (festStep(s, reach(s) + 4, { ...IO(s), msg: t => msg(s, t) })) { takeFoods(s, true); s.over = 'win'; snd(s, 'win'); } return; }
  s.f++; if (s.map && s.f === 100) msg(s, '虫の道が変わった。地図を見ろ'); if (digit) select(s, digit - 1);
  if (s.shi) shiStep(s, s.shi, IO(s)); s.spot = findSpot(s); hero(s, b, aim); s.prev = b; const p = s.p;
  if (s.fire < maxFire(s) && ++s.fireT >= 130) { s.fireT = 0; s.fire++; } if (s.rainT > 0) s.rainT--; if (s.bush && s.bush.sh > 0) s.bush.sh--;
  if (s.saso) s.saso.t++;
  if (s.sui) suimonStep(s, s.sui, { ...IO(s), sweep: e => { e.wash = true; plunge(s, e); }, bump: (e, d) => { const n = damage(s, e, d, 'me', true); if (n) fx(s, 'hit', { x: e.x, y: e.y, n: Math.round(n), big: true, me: true }); } });
  beadStep(s, { ...IO(s), gain: v => gain(s, v) });
  // 波
  if (s.calm) { if (s.wave < s.st.waves.length && --s.cd <= 0) startWave(s); }
  for (const q of s.spawnQ) q.t--; const ready = s.spawnQ.filter(q => q.t <= 0); if (ready.length) { s.spawnQ = s.spawnQ.filter(q => q.t > 0); for (const q of ready) { const e = spawn(s, q.id, q.path, 0, q.hm); if (q.lead && !q.ho) makeLead(s, e, IO(s)); if (q.ho) { e.ho = q.ho; e.spd *= HORDE[s.stage].spd; } } }
  for (const e of s.enemies) e.slowNow = s.rainT > 0 ? (e.boss ? 0.2 : 0.4) : 0;
  for (const t of s.towers) if (t.id === 'scare' && t.dizzy <= 0) { const S = stats(t, s); let any = false; for (const e of s.enemies) if (!e.fly && !e.dead && !e.under && hyp(e.x - t.x, e.y - t.y) < S.range + e.r) { e.slowNow = Math.max(e.slowNow, e.boss ? S.slow * 0.5 : S.slow); any = true; } if (any) t.anim = (t.anim + 1) % 120; if (t.lv >= 4 && any) { t.bell = (t.bell || 0) + 1; if (t.bell >= NARUKO) { t.bell = 0; for (const e of s.enemies) if (!e.dead && !e.under && hyp(e.x - t.x, e.y - t.y) < S.range * 1.3 + e.r) e.held = HELD; fx(s, 'naruko', { x: t.x, y: t.y, r: S.range * 1.3 }); snd(s, 'naruko'); } } }
  for (const e of s.enemies) if (e.held > 0) { e.held--; e.slowNow = Math.max(e.slowNow, e.boss ? 0.6 : 1); }
  for (const e of [...s.enemies]) if (!e.dead) bug(s, e); if (s.over) return;
  // 番人
  for (const k of s.stinks) k.t--; s.stinks = s.stinks.filter(k => k.t > 0); const CR = cheerR(s), CK = cheerK(s);
  for (const t of s.towers) {
    if (t.web > 0) { t.web--; t.dizzy = Math.max(t.dizzy, 2); } if (doze(s, t, IO(s))) t.dizzy = Math.max(t.dizzy, 2); if (t.dizzy > 0) t.dizzy--; t.stunk = s.stinks.some(k => hyp(t.x - k.x, t.y - k.y) <= 36); t.cheer = hyp(t.x - p.x, t.y - p.y) < CR && !p.stun ? Math.min(1, t.cheer + 0.1) : Math.max(0, t.cheer - 0.1);
    const d = TOWERS[t.id]; if (d.kind === 'aura') continue; if (t.anim > 0) t.anim--; if (t.dizzy > 0) continue;
    if (t.cd > 0) { t.cd -= (t.stunk ? 0.5 : 1) * (t.cheer > 0.5 ? CK : 1); continue; }
    const S = stats(t, s), tg = target(s, t, S.range, d.air); if (!tg) continue; t.ang = Math.atan2(tg.y - t.y, tg.x - t.x); t.cd = S.rate; t.anim = 12;
    if (t.lv >= 4) { bloomShot(s, t, d, S, tg); if (d.kind !== 'poison') continue; }
    if (d.kind === 'single') { damage(s, tg, S.dmg, t); fx(s, 'tongue', { x: t.x, y: t.y, x2: tg.x, y2: tg.y }); snd(s, 'tongue'); }
    else if (d.kind === 'beam') { damage(s, tg, S.dmg, t, true); fx(s, 'hit', { x: tg.x, y: tg.y, n: Math.round(S.dmg), big: true }); fx(s, 'beam', { x: t.x, y: t.y - 4, x2: tg.x, y2: tg.y, lv: t.lv }); snd(s, 'beam'); }
    else if (d.kind === 'splash') { s.shots.push({ x: t.x, y: t.y - 4, tx: tg.x, ty: tg.y, tgt: tg, dmg: S.dmg, splash: S.splash, from: t, sp: 2.8 }); snd(s, 'buzz'); }
    else { for (const e of s.enemies) if (!e.dead && !e.fly && !e.under && hyp(e.x - t.x, e.y - t.y) < S.range + e.r) { e.poison = d.dur; e.pdps = Math.max(e.pdps, S.dps); e.by = t; } fx(s, 'spore', { x: t.x, y: t.y, r: S.range }); snd(s, 'spore'); }
  }
  for (const q of s.shots) { if (q.tgt && !q.tgt.dead) { q.tx = q.tgt.x; q.ty = q.tgt.y; } const dx = q.tx - q.x, dy = q.ty - q.y, dd = hyp(dx, dy); if (dd <= q.sp) { q.dead = true; for (const e of [...s.enemies]) if (!e.dead && hyp(e.x - q.tx, e.y - q.ty) < q.splash + e.r) damage(s, e, q.dmg, q.from); fx(s, 'sting', { x: q.tx, y: q.ty, r: q.splash }); snd(s, 'sting'); } else { q.x += dx / dd * q.sp; q.y += dy / dd * q.sp; } }
  s.shots = s.shots.filter(q => !q.dead);
  if (s.rolls.length) rollStep(s);
  for (const q of s.bolts) {
    q.t++; if (!q.tgt || q.tgt.dead || q.tgt.under) q.tgt = nearest(s, q.x, q.y, 70); if (q.tgt) { const a = Math.atan2(q.tgt.y - q.y, q.tgt.x - q.x), c = Math.atan2(q.vy, q.vx), n = c + Math.max(-0.22, Math.min(0.22, wrap(a - c))); q.vx = Math.cos(n) * 3.8; q.vy = Math.sin(n) * 3.8; } q.x += q.vx; q.y += q.vy;
    const e = nearest(s, q.x, q.y, 5); if (e || q.t > 90) { q.dead = true; if (e) for (const o of [...s.enemies]) if (!o.dead && hyp(o.x - q.x, o.y - q.y) < 20 + o.r) hit(s, o, (o === e ? 26 : 15) * s.eff.dmg * (1 + 0.5 * (s.lv.fire || 0)), 5, o === e); fx(s, 'burst', { x: q.x, y: q.y }); snd(s, 'sting'); }
  }
  s.bolts = s.bolts.filter(q => !q.dead); s.enemies = s.enemies.filter(e => !e.dead);
  if (!s.over && !s.calm && !s.spawnQ.length && !s.enemies.length) { if (s.wave >= s.st.waves.length) win(s); else endWave(s); }
}
// 咲いた番人の技（かかしは step の中、キノコの毒うつりは kill の中）
function bloomShot(s, t, d, S, tg) {
  const near = s.enemies.filter(e => !e.dead && !e.under && (d.air || !e.fly) && hyp(e.x - t.x, e.y - t.y) <= S.range + e.r).sort((a, b) => (b.d - s.paths[b.path].total) - (a.d - s.paths[a.path].total)).slice(0, 3);
  if (d.kind === 'single') { for (const e of near) { fx(s, 'tongue', { x: t.x, y: t.y, x2: e.x, y2: e.y, big: true }); if (!e.boss && e.hp < e.maxHp * SWALLOW) { fx(s, 'gulp', { x: t.x, y: t.y }); s.gulps = (s.gulps || 0) + 1; damage(s, e, e.hp + e.armor, t, true); } else damage(s, e, S.dmg, t); } snd(s, 'tongue'); }
  if (d.kind === 'splash') { for (let i = 0; i < 3; i++) { const e = near[i % near.length]; s.shots.push({ x: t.x + (i - 1) * 5, y: t.y - 4 - (i === 1 ? 4 : 0), tx: e.x, ty: e.y, tgt: e, dmg: S.dmg * (i < near.length ? 1 : 0.5), splash: S.splash, from: t, sp: 2.8 }); } snd(s, 'buzz'); }
  if (d.kind === 'beam') { const a = Math.atan2(tg.y - t.y, tg.x - t.x), L = S.range * 1.35, c = Math.cos(a), q = Math.sin(a); for (const e of [...s.enemies]) { if (e.dead || e.under) continue; const dx = e.x - t.x, dy = e.y - t.y, u = dx * c + dy * q; if (u > 0 && u < L + e.r && Math.abs(dy * c - dx * q) < e.r + 5) { damage(s, e, e === tg ? S.dmg : S.dmg * 0.7, t, true); fx(s, 'hit', { x: e.x, y: e.y, n: Math.round(e === tg ? S.dmg : S.dmg * 0.7), big: true }); } } fx(s, 'beam', { x: t.x, y: t.y - 4, x2: t.x + c * L, y2: t.y + q * L, lv: 5 }); snd(s, 'beam'); }
}
function target(s, t, range, air) { let best = null, bv = -Infinity; for (const e of s.enemies) { if (e.dead || e.under || (e.fly && !air) || hyp(e.x - t.x, e.y - t.y) > range + e.r) continue; const v = e.d - s.paths[e.path].total; if (v > bv) { bv = v; best = e; } } return best; }

function bug(s, e) {
  const E = ENEMIES[e.id], p = s.p, path = s.paths[e.path];
  if (e.flash > 0) e.flash--; if (e.kbCd > 0) e.kbCd--;
  if (e.poison > 0) { e.poison--; damage(s, e, e.pdps / 60, e.by, true, true); if (e.dead) return; }
  if (e.curl > 0 && --e.curl === 0) { e.armor -= 5; e.curlCd = 150; } else if (e.curlCd > 0) e.curlCd--;
  if (E.heal) { e.hT = (e.hT || 0) + 1; if (e.hT % 240 === 0) { let n = 0; for (const o of s.enemies) if (!o.dead && !o.boss && !o.under && o.hp < o.maxHp && hyp(o.x - e.x, o.y - e.y) <= 38) { o.hp = Math.min(o.maxHp, o.hp + o.maxHp * 0.12); n++; } fx(s, 'heal', { x: e.x, y: e.y, n }); if (n) snd(s, 'heal'); } }
  if (e.down > 0 && --e.down === 0) { e.fly = true; e.poison = 0; fx(s, 'hop', { x: e.x, y: e.y }); }
  if (E.burrow) { e.bT = (e.bT || 0) + 1; if (!e.under && e.bT >= 150) { e.under = true; e.bT = 0; e.poison = 0; fx(s, 'dig', { x: e.x, y: e.y }); } else if (e.under && e.bT >= 60) { e.under = false; e.bT = 0; fx(s, 'dig', { x: e.x, y: e.y, up: true }); snd(s, 'dig'); } }
  if (E.hop) { e.jT = (e.jT || 0) + 1; const up = e.jT % 100 >= 82; if (up && !e.fly) { e.fly = true; e.slowNow = 0; fx(s, 'hop', { x: e.x, y: e.y }); } else if (!up && e.fly) { e.fly = false; fx(s, 'land', { x: e.x, y: e.y }); } }
  let v = e.spd * (e.curl > 0 ? 1.6 : 1) * (e.down > 0 ? DOWN_V : 1) * (e.under ? 1.8 : e.fly && E.hop ? 4 : 1 - e.slowNow);
  if (e.id === 'ant') v *= pace(s, e); else if (e.id === 'moth') powder(s, e, IO(s));
  if (e.boss) v *= boss(s, e, E);
  if (e.kb > 0) { v -= e.kb * 0.28; e.kb = e.kb < 0.4 ? 0 : e.kb * 0.74; }
  e.d = Math.max(0, e.d + v); const q = posAt(path, e.d); e.x = q.x + e.ox; e.y = q.y + e.oy; e.ang = e.act === 'dive' ? e.da : q.ang; if (e.panic > 0) e.ang += Math.sin(s.f * 0.24 + e.uid * 2) * 1.5;
  if (E.bump && !e.under && !(e.down > 0) && hyp(e.x - p.x, e.y - p.y) < e.r + 3) stunMe(s, 16, e.x, e.y);
  if (e.d >= path.total) {
    if (e.boss) { e.d = path.total; if (++e.gnaw > 55 || !e.gnaw) { if (e.gnaw) { s.why = 'lord'; hurtLamp(s, 1, e.x, e.y); } e.gnaw = 1; } return; }
    e.dead = true; if (E.bonusBug) { fx(s, 'goldAway', { x: e.x, y: e.y }); return; } s.why = E.fly ? 'fly' : (E.armor || 0) >= 3 ? 'hard' : ''; hurtLamp(s, E.leak ?? 1, e.x, e.y);
  }
}
// 親玉: 歩く → 構える（見てよけられる）→ 打つ。半分を切ると間が詰まる
export const CURL_T = 70, TOPPLE_T = 150, SLIDE_CUTS = 3, SLIDE_V = [1.5, 0.95, 0.5], TOPPLE_K = 1.5; // なめくじ親分のすべりこみ: 予告・ひっくり返る長さ・止める斬りの数・斬られるほど遅くなる速さ・崩れているあいだの傷
export const SLAM_R = 48, SLAM_T = 58, DIVE_T = 46;
// 鎌入道: 前を扇に薙ぐ（怒ると返す刀でもう一度）/ 道の先へ跳んで詰める
export const KAMA_T = 58, KAMA_BACK = 30, KAMA_R = 66, KAMA_A = 0.95, LEAP_T = 44, LEAP_N = 28, LEAP_L = 52, LEAP_R = 30;
export const inFan = (e, x, y, pad = 0) => { const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy); if (d > KAMA_R + pad) return false; if (d < 7) return true; let a = Math.atan2(dy, dx) - e.fa; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) < KAMA_A + pad / Math.max(20, d); };
function kama(s, e, rage) {
  const p = s.p, daze = (w, n) => { w.dizzy = Math.max(w.dizzy, n); }; e.at--;
  if (e.act === 'walk') {
    if (e.at > 0) return 1; const path = s.paths[e.path], room = path.total - e.d > 150; e.turn = (e.turn || 0) + 1;
    if (e.turn % 3 === 0 && room) { e.act = 'tell'; e.how = 'leap'; e.at = LEAP_T; e.d0 = e.d; const q = posAt(path, e.d + LEAP_L); e.tx = q.x; e.ty = q.y; }
    else { e.act = 'tell'; e.how = 'cut'; e.at = KAMA_T; e.back = false; let to = p, bd = hyp(p.x - e.x, p.y - e.y); if (bd > KAMA_R * 1.5) for (const w of s.towers) { const d = hyp(w.x - e.x, w.y - e.y); if (d < bd) { bd = d; to = w; } } e.fa = Math.atan2(to.y - e.y, to.x - e.x); }
    snd(s, 'buzz'); return 0;
  }
  if (e.act === 'tell' && e.at <= 0) {
    if (e.how === 'leap') { e.act = 'leap'; e.at = LEAP_N; snd(s, 'throw'); }
    else { fx(s, 'reap', { x: e.x, y: e.y, a: e.fa, r: KAMA_R, back: e.back }); snd(s, 'throw'); if (inFan(e, p.x, p.y)) stunMe(s, 50, e.x, e.y); for (const w of s.towers) if (inFan(e, w.x, w.y, 4)) daze(w, 130); if (rage && !e.back) { e.back = true; e.at = KAMA_BACK; e.fa += Math.PI; } else { e.act = 'walk'; e.at = rage ? 120 : 190; } }
  } else if (e.act === 'leap') {
    e.d = Math.min(s.paths[e.path].total - 60, e.d + LEAP_L / LEAP_N); e.oz = Math.sin((1 - e.at / LEAP_N) * Math.PI) * 34;
    if (e.at <= 0) { e.oz = 0; e.act = 'walk'; e.at = rage ? 90 : 140; fx(s, 'slam', { x: e.x, y: e.y, r: LEAP_R }); snd(s, 'bossdie'); if (hyp(p.x - e.x, p.y - e.y) < LEAP_R) stunMe(s, 44, e.x, e.y); for (const w of s.towers) if (hyp(w.x - e.x, w.y - e.y) < LEAP_R + 4) daze(w, 90); }
  }
  return 0;
}
// 蓑かぶりの浪人虫: 蓑があるあいだは番人の攻めが通りにくい。斬ってはがすと、あわてて集めなおすまで弱い
export const COAT = 6, COAT_K = 0.62, BARE_K = 1.3, BARE_T = 330, ITO_T = 60, MAWARI_T = 50, MAWARI_R = 46, WEB_T = 420;
function shed(s, e, n) { const k = Math.min(n, e.coat - (e.act === 'tell' || e.guard > 0 ? 1 : 0)); if (k <= 0) return; e.coat -= k; fx(s, 'straw', { x: e.x, y: e.y, n: k * 8 }); if (e.coat <= 0) { e.act = 'bare'; e.at = BARE_T; s.shed = (s.shed || 0) + 1; fx(s, 'bare', { x: e.x, y: e.y }); snd(s, 'stun'); } }
function mino(s, e, rage) {
  const p = s.p; if (e.coat === undefined) { e.coat = COAT; e.guard = 0; } e.at--; if (e.guard > 0) e.guard--;
  if (e.act === 'bare') { if (e.at <= 0) { e.act = 'walk'; e.at = 26; e.guard = 60; e.coat = COAT; fx(s, 'straw', { x: e.x, y: e.y, n: 20, inn: true }); snd(s, 'throw'); } return e.at < BARE_T - 90 ? 0.7 : 0; } // はがれた直後はへたりこみ、それから裸で歩く
  if (e.act === 'walk') {
    if (e.at > 0) return 1; e.turn = (e.turn || 0) + 1; e.act = 'tell'; snd(s, 'buzz'); const L = s.towers.filter(t => !(t.web > 0) && hyp(t.x - e.x, t.y - e.y) < 130).sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y)).slice(0, rage ? 3 : 2);
    if (L.length && (e.turn % 3 !== 0 || hyp(p.x - e.x, p.y - e.y) > 90)) { e.how = 'ito'; e.at = ITO_T; e.aims = L.map(t => ({ x: t.x, y: t.y, uid: t.uid })); e.aims.push({ x: p.x, y: p.y, me: true }); } else { e.how = 'mawari'; e.at = MAWARI_T; } return 0;
  }
  if (e.how === 'ito' && e.at > 18) { const q = e.aims.find(a => a.me); if (q) { q.x = p.x; q.y = p.y; } }
  if (e.act === 'tell' && e.at <= 0) {
    if (e.how === 'ito') { snd(s, 'throw'); for (const q of e.aims) { fx(s, 'ito', { x: e.x, y: e.y - 8, x2: q.x, y2: q.y }); if (q.me) { if (hyp(p.x - q.x, p.y - q.y) < 13) stunMe(s, 46, e.x, e.y); } else { const t = s.towers.find(w => w.uid === q.uid); if (t) t.web = WEB_T; } } e.aims = null; e.at = rage ? 130 : 200; }
    else { fx(s, 'slam', { x: e.x, y: e.y, r: MAWARI_R }); fx(s, 'straw', { x: e.x, y: e.y, n: 14 }); snd(s, 'throw'); if (hyp(p.x - e.x, p.y - e.y) < MAWARI_R) stunMe(s, 48, e.x, e.y); for (const w of s.towers) if (hyp(w.x - e.x, w.y - e.y) < MAWARI_R) w.dizzy = Math.max(w.dizzy, 110); e.at = rage ? 110 : 170; }
    e.act = 'walk';
  }
  return 0;
}
// 灯へのすべりこみ: 体力が半分を切ると一度だけ、道を一気にすべる。斬るたび遅くなり、三度でひっくり返る。灯に着けば、そのままかじる
function cutSlide(s, e) { if (s.f - (e.cutF ?? -99) < 12) return; e.cutF = s.f; e.cut++; const end = e.cut >= SLIDE_CUTS; fx(s, 'slideCut', { x: e.x, y: e.y, n: SLIDE_CUTS - e.cut }); snd(s, 'clack'); if (end) { e.act = 'topple'; e.at = TOPPLE_T; s.toppled = (s.toppled || 0) + 1; fx(s, 'topple', { x: e.x, y: e.y }); snd(s, 'bossdie'); } }
function slide(s, e) {
  e.at--; if (e.act === 'curl') { if (e.at <= 0) { e.act = 'slide'; snd(s, 'throw'); fx(s, 'slideGo', { x: e.x, y: e.y }); } return 0; }
  if (e.act === 'topple') { if (e.at <= 0) { e.act = 'walk'; e.at = 150; } return 0; }
  if (e.d >= s.paths[e.path].total - 1) { e.act = 'walk'; e.at = 120; return 0; } return SLIDE_V[Math.min(e.cut, 2)] / e.spd;
}
function boss(s, e, E) {
  const p = s.p, rage = e.hp < e.maxHp / 2; if (rage && !e.rage) { e.rage = true; fx(s, 'rage', { x: e.x, y: e.y, name: E.name }); snd(s, 'boss'); }
  if (E.kama) return kama(s, e, rage); if (E.mino) return mino(s, e, rage);
  if (E.summon) { e.sumT = (e.sumT || 0) + 1; if (e.sumT % (rage ? 260 : 340) === 0 && e.act === 'walk') { for (let i = 0; i < 3; i++) spawn(s, E.summon, e.path, Math.max(0, e.d - 6 - i * 9), s.st.hp * 1.4); fx(s, 'summon', { x: e.x, y: e.y }); snd(s, 'wave'); } }
  if (e.id === 'slug') { if (rage) e.rageN = (e.rageN || 0) + 1; if (e.rageN > 90 && !e.slid && e.act === 'walk' && e.d < s.paths[e.path].total - 24) { e.slid = true; e.act = 'curl'; e.at = CURL_T; e.cut = 0; fx(s, 'curlIn', { x: e.x, y: e.y }); snd(s, 'buzz'); } if (e.act === 'curl' || e.act === 'slide' || e.act === 'topple') return slide(s, e); }
  e.at--;
  if (e.act === 'walk') { if (e.at <= 0) { e.act = 'tell'; e.at = E.summon ? DIVE_T : SLAM_T; e.tx = p.x; e.ty = p.y; snd(s, 'buzz'); } return 1; }
  if (E.summon) { // 女王バチ: こよみのいた所へまっすぐ飛びこんで戻る
    if (e.act === 'tell') { if (e.at > 14) { e.tx = p.x; e.ty = p.y; } if (e.at <= 0) { e.act = 'dive'; e.at = 56; e.sx = e.x; e.sy = e.y; const D = hyp(e.tx - e.x, e.ty - e.y) || 1, L = Math.min(190, D + 26); e.lx = (e.tx - e.x) / D * L; e.ly = (e.ty - e.y) / D * L; e.da = Math.atan2(e.ly, e.lx); snd(s, 'throw'); } return 0; }
    const t = 56 - e.at, k = t < 22 ? 1 - (1 - t / 22) ** 2 : 1 - (t - 22) / 34; e.ox = e.lx * k; e.oy = e.ly * k; if (t < 22) { if (hyp(e.x - p.x, e.y - p.y) < e.r + 5) stunMe(s, 48, e.x, e.y); for (const w of s.towers) if (hyp(w.x - e.x, w.y - e.y) < e.r + 4) w.dizzy = Math.max(w.dizzy, 120); } if (e.at <= 0) { e.ox = e.oy = 0; e.act = 'walk'; e.at = rage ? 130 : 210; } return 0;
  }
  if (e.at <= 0) { // なめくじ親分: 立ち上がって、地をたたく
    e.act = 'walk'; e.at = rage ? 150 : 230; fx(s, 'slam', { x: e.x, y: e.y, r: SLAM_R }); snd(s, 'bossdie'); if (hyp(p.x - e.x, p.y - e.y) < SLAM_R) stunMe(s, 52, e.x, e.y); for (const w of s.towers) if (hyp(w.x - e.x, w.y - e.y) < SLAM_R + 6) w.dizzy = 150;
  }
  return 0;
}
