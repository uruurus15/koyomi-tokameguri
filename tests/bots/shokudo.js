// 検証用ボット: いちばん急ぎの注文を、マス目の上で順番に作る（火にかける→切る→集める→出す）
import { T, COLS, ROWS, K, ING, RECIPES, BURN } from '../../src/games/shokudo/data.js';
import { FURI_DUR, furiOk } from '../../src/games/shokudo/furi.js';
import { tile, facing } from '../../src/games/shokudo/sim.js';

export function native() {
  let steps = [], cur = null, pressPhase = 0, reserved = new Set(), still = 0;
  return function bot(s) {
    if (s.over) return 0;
    if (!cur) {
      if (!steps.length) { steps = plan(s, reserved); (s._log = s._log || []).push(s.f + ':' + (s._why || '') + ':' + steps.length); s._why = ''; }
      cur = steps.shift();
      pressPhase = 0;
      if (!cur) return 0;
    }
    const r = cur(s);
    if (r === 'done') { cur = null; return 0; }
    if (r === 'abort') { s._why = 'abort'; cur = null; steps = []; reserved.clear(); return 0; }
    still = r === 0 ? still + 1 : 0; if (still > 480 && s.orders.length) { still = 0; s._why = 'still'; cur = null; steps = []; reserved.clear(); } // 猫や火で中身がなくなった鍋を待ちつづけない
    return r;
  };
}

const ENV = k => typeof process !== 'undefined' && !!process.env[k], NOJUU = ENV('NOJUU'), NOIRORI = ENV("NOIRORI"), HI = ENV('HI'), DASH = ENV('DASH'), PAIR = ENV('PAIR'), SEP = ENV('SEP'); // HI=1 火にかけたら強火 / DASH=1 三ます以上は疾駆 / PAIR=1 二つの注文をいっしょに作る慣れた遊び手（SEP=1 なら一皿ずつ出す）
const hiOn = tf => { let n = 0; return s => { const t = tf(); return !HI || !t || s.p.hold || facing(s) !== t || t.high || n++ ? 'done' : K.C; }; };
let PILE = ENV('PILE') ? +process.env.PILE : 0, HOLD = false; export const setPile = (n, hold = false) => { PILE = n; HOLD = hold; }; // HOLD: 太鼓を待って台にためる
void 0; // 何枚そろったら出しに行くか
const tilesOf = (s, kind, extra = () => true) => s.tiles.filter(t => t.kind === kind && extra(t) && approach(s, t));
function approach(s, t) { // 届く床
  for (const [dc, dr] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const f = tile(s, t.c + dc, t.r + dr); if (f && f.kind === 'floor') return true; }
  return false;
}
function near(s, list) {
  const p = s.p, pc = Math.floor(p.x / T), pr = Math.floor(p.y / T);
  return list.slice().sort((a, b) => (Math.abs(a.c - pc) + Math.abs(a.r - pr)) - (Math.abs(b.c - pc) + Math.abs(b.r - pr)))[0];
}

function plan(s, reserved) {
  const steps = [];
  // 手に何か持っていたら置く／捨てる
  if (s.p.hold) { if (s.p.hold.plate) { if (tilesOf(s, 'counter', t => !t.item).length) steps.push(...actAt(() => near(s, tilesOf(s, 'counter', t => !t.item)))); else { if (s.p.hold.parts.length) steps.push(...actAt(() => near(s, tilesOf(s, 'trash')))); steps.push(...actAt(() => near(s, tilesOf(s, 'plates')))); } } else if (s.p.hold.st === 'raw') { const k = s.p.hold.k; steps.push(...actAt(() => near(s, tilesOf(s, 'crate', t => t.ing === k)))); } else steps.push(...actAt(() => near(s, tilesOf(s, 'trash')))); return steps; }
  // 焦げたものの片づけ
  for (const t of s.tiles) if ((t.kind === 'pot' || t.kind === 'pan' || t.kind === 'fry' || t.kind === 'board') && t.item && t.item.st === 'burn') { steps.push(...actAt(() => t), ...actAt(() => near(s, tilesOf(s, 'trash')))); return steps; }
  // 台に残っている出来上がりのお皿が注文に合えば、それを出す
  const keyOf = arr => arr.slice().sort().join('|');
  // PILE=1: 急がない皿は台にためて、二枚・三枚そろったら重ねて出す
  if (PILE) { const used = new Set(), L = []; for (const od of s.orders.slice().sort((a, b) => a.left - b.left)) { const t = tilesOf(s, 'counter', t => !used.has(t) && t.item && t.item.plate && keyOf(t.item.parts) === keyOf(RECIPES[od.id].parts))[0]; if (t) { used.add(t); L.push([t, od]); } } if (HOLD ? L.length && L[0][1].left < 60 * 12 : L.length >= PILE || (L.length && s.timeLeft < 60 * 24) || (L.length && (L[0][1].left < 60 * (+process.env.PD || 34) || s.orders.length <= L.length))) { for (const [t] of L.slice(0, 3)) steps.push(...actAt(() => t)); steps.push(...actAt(() => tilesOf(s, 'serve')[0]), q => q.tsura ? 0 : 'done'); return steps; } }
  for (const od of PILE ? [] : s.orders.slice().sort((a, b) => a.left - b.left)) {
    const ready = tilesOf(s, 'counter', t => t.item && t.item.plate && keyOf(t.item.parts) === keyOf(RECIPES[od.id].parts))[0];
    if (ready) { steps.push(...actAt(() => ready), ...actAt(() => near(s, tilesOf(s, 'belt', t => !t.item)) || near(s, tilesOf(s, 'serve')))); return steps; }
  }
  // 注文に合わない残りのお皿が多いときは中身を捨てる
  const stale = tilesOf(s, 'counter', t => t.item && t.item.plate && t.item.parts.length && !s.orders.some(od => RECIPES[od.id].parts.every(x => x === undefined) || keyOf(t.item.parts) === keyOf(RECIPES[od.id].parts)));
  if (stale.length >= 2) { const t0 = stale[0]; steps.push(...actAt(() => t0), ...actAt(() => near(s, tilesOf(s, 'trash'))), ...actAt(() => near(s, tilesOf(s, 'counter', t => !t.item)))); return steps; }
  const urg = o => o.kind === 'bento' ? o.left * 0.3 : o.left;
  // 回る台にもうのっているお皿の注文は、作り直さない
  const riding = (PILE ? tilesOf(s, 'counter') : s.belts || []).filter(t => t.item && t.item.plate).map(t => keyOf(t.item.parts));
  let o = s.orders.slice().sort((a, b) => urg(a) - urg(b)).filter(od => { const i = riding.indexOf(keyOf(RECIPES[od.id].parts)); if (i >= 0) { riding.splice(i, 1); return od.kind === 'bento'; } return true; })[0];
  // 昼のお重: 注文に余裕があれば、まだ入っていない品をつめる（NOJUU=1 で使わない）
  const juu = !NOJUU && s.juu && !s.juu.off && !s.juu.done && !s.orders.some(q => q.left < 60 * 30) ? s.menu.filter(id => !s.juu.ids.includes(id)).sort((a, b) => RECIPES[b].value / RECIPES[b].parts.length - RECIPES[a].value / RECIPES[a].parts.length)[0] : null;
  if (juu) o = { id: juu, juu: 1, left: 9999 };
  if (!o) return [() => (s.orders.length ? 'done' : 0)];
  reserved.clear();
  const parts = RECIPES[o.id].parts;
  const serveT = tilesOf(s, 'serve')[0];
  const stoves = s.tiles.filter(t => t.kind === 'pot' || t.kind === 'pan' || t.kind === 'fry');
  const md = (a, b) => Math.abs(a.c - b.c) + Math.abs(a.r - b.r);
  const belts = tilesOf(s, 'belt'), toServe = t => belts.length ? belts.reduce((m, x) => Math.min(m, md(t, x)), 99) : md(t, serveT); // 回る台があれば、いちばん近い台まで
  const score = t => toServe(t) + stoves.reduce((m, x) => Math.min(m, md(t, x)), 99) * 0.8;
  const asm = tilesOf(s, 'counter', t => !t.item).sort((a, b) => score(a) - score(b))[0];
  if (!asm) return [() => 'done'];
  const crate = k => () => near(s, tilesOf(s, 'crate', t => t.ing === k));
  const board = () => near(s, tilesOf(s, 'board', t => !t.item)) || near(s, tilesOf(s, 'board'));
  const pick = kind => { const t = near(s, tilesOf(s, kind, t => !t.item && !reserved.has(t))); if (t) reserved.add(t); return t; };
  steps.push(...actAt(() => near(s, tilesOf(s, 'plates'))), ...actAt(() => asm));
  if (PAIR && !o.juu) { const L = s.orders.slice().sort((a, b) => urg(a) - urg(b)).filter(q => q !== o && !L2(s, q, o)); for (const o2 of L) { const st = pair(s, o, o2, reserved, { crate, board, tilesOf, md, serveT, score }); if (st) return st; } reserved.clear(); steps.length = 0; steps.push(...actAt(() => near(s, tilesOf(s, 'plates'))), ...actAt(() => asm)); }
  const cooking = [], cold = [];
  for (const id of parts) {
    const [k, st] = id.split(':');
    if (st === 'cold') { const pt = pick('pot'), sk = pick('sink'); if (!pt || !sk) return [() => 'done']; steps.push(...actAt(crate(k)), ...actAt(() => pt)); cold.push({ pt, sk }); }
  }
  for (const id of parts) {
    const [k, st] = id.split(':');
    if (st === 'soup') {
      const pt = pick('pot'); if (!pt) return [() => 'done'];
      let b; steps.push(...actAt(crate(k)), ...actAt(() => (b = board())), chop(() => b), ...actAt(() => b), ...actAt(() => pt), hiOn(() => pt)); cooking.push(pt);
    }
  }
  // 切るものが二つあるときは、先に切ってから火にかける（揚げ物を焦がさない）
  let full = false;
  const doCook = () => {
    for (const id of parts) {
      const [k, st] = id.split(':');
      if (st === 'cook') { const pt = pick(ING[k].cook); if (!pt) { full = true; return; }; steps.push(...actAt(crate(k)), ...actAt(() => pt), hiOn(() => pt)); cooking.push(pt); }
    }
  return true; };
  const doChop = () => {
    for (const id of parts) {
      const [k, st] = id.split(':');
      if (st === 'chop') { let b; steps.push(...actAt(crate(k)), ...actAt(() => (b = board())), chop(() => b), ...actAt(() => b), ...actAt(() => asm)); }
      if (st === 'raw') steps.push(...actAt(crate(k)), ...actAt(() => asm));
    }
  return true; };
  if (parts.filter(q => q.endsWith(':chop')).length > 1) { doChop(); doCook(); } else { doCook(); doChop(); }
  if (full) return [() => 'done'];
  for (const j of cold) { steps.push(waitFor(() => j.pt.item && j.pt.item.st !== 'raw'), ...actAt(() => j.pt), ...actAt(() => j.sk)); cooking.push(j.sk); }
  // 皿を持って火のところを回り、じかにのせる
  steps.push(...actAt(() => asm));
  if (cooking.length) steps.push(collectAll(cooking));
  if (o.juu) { steps.push(...actAt(() => near(s, tilesOf(s, 'juu')) || near(s, tilesOf(s, 'counter', t => !t.item)))); return steps; }
  // 宵のいろり: 急がない皿は温めてから出す（NOIRORI=1 で使わない）
  let hot = null; if (!NOIRORI && s.ev === 'yoi') steps.push(q => { if (hot === null) hot = o.left > 60 * 14 && near(q, tilesOf(q, 'irori', t => !t.item)) || false; return 'done'; }, q => hot ? goFace(q, hot) : 'done', q => { if (!hot || !q.p.hold) return 'done'; return facing(q) === hot ? K.A : 'abort'; }, q => !hot || !hot.item || hot.item.hot ? 'done' : 0, q => { if (!hot || q.p.hold) return 'done'; return facing(q) === hot ? K.A : 'abort'; });
  steps.push(...actAt(() => (HOLD ? o.left > 60 * 12 : PILE && s.timeLeft > 60 * 30 && o.left > 60 * (+process.env.PH || 44) && s.orders.length > 1) ? tilesOf(s, 'counter', t => !t.item).sort((a, b) => md(a, serveT) - md(b, serveT))[0] || serveT : near(s, tilesOf(s, 'belt', t => !t.item)) || serveT));
  return steps;
}

// すでに台に出来ている皿の注文は、組にしない
const L2 = (s, q) => q.ready;
// 二つの注文をいっしょに作る。皿と切るものを先にすませ、火を続けてかけ、皿に集めて、二枚重ねて出す
function pair(s, a, b, reserved, H) {
  reserved.clear(); const free = H.tilesOf(s, 'counter', t => !t.item).sort((x, y) => H.score(x) - H.score(y)); if (free.length < 3) return null; const out = [], two = [];
  for (const [i, o] of [a, b].entries()) { const parts = RECIPES[o.id].parts, asm = free[i], q = { o, asm, cook: [], chop: [], cooking: [] }; if (parts.some(x => /:(cold)$/.test(x))) return null;
    for (const id of parts) { const [k, st] = id.split(':'); if (st === 'cook' || st === 'soup') { const kind = st === 'soup' ? 'pot' : ING[k].cook, pt = near(s, H.tilesOf(s, kind, t => !t.item && !reserved.has(t))); if (!pt) return null; reserved.add(pt); q.cooking.push(pt); if (st === 'soup') { let bd; q.cook.push(...actAt(H.crate(k)), ...actAt(() => (bd = H.board())), chop(() => bd), ...actAt(() => bd), ...actAt(() => pt), hiOn(() => pt)); } else q.cook.push(...actAt(H.crate(k)), ...actAt(() => pt), hiOn(() => pt)); } else if (st === 'chop') { let bd; q.chop.push(...actAt(H.crate(k)), ...actAt(() => (bd = H.board())), chop(() => bd), ...actAt(() => bd), ...actAt(() => asm)); } else if (st === 'raw') q.chop.push(...actAt(H.crate(k)), ...actAt(() => asm)); }
    two.push(q); }
  const plates = () => near(s, H.tilesOf(s, 'plates')); let wait = null;
  out.push(...actAt(plates), ...actAt(() => two[0].asm), ...actAt(plates), ...actAt(() => two[1].asm), ...two[0].chop, ...two[1].chop, ...two[0].cook, ...two[1].cook);
  out.push(...actAt(() => two[0].asm)); if (two[0].cooking.length) out.push(collectAll(two[0].cooking));
  if (SEP) out.push(...actAt(() => H.serveT)); else out.push(...actAt(() => (wait = near(s, H.tilesOf(s, 'counter', t => !t.item && t !== two[1].asm)))));
  out.push(...actAt(() => two[1].asm)); if (two[1].cooking.length) out.push(collectAll(two[1].cooking)); if (!SEP) out.push(...actAt(() => wait)); out.push(...actAt(() => H.serveT), q => q.tsura ? 0 : 'done'); return out;
}
function waitFor(fn) { return () => fn() ? 'done' : 0; }
function chop(tf) { return s => { const t = tf(); if (!t || !t.item) return 'abort'; if (t.item.st !== 'raw') return 'done'; return facing(s) === t ? K.B : 'abort'; }; }
function actAt(tf) {
  let target = null, phase = 0;
  return [s => {
    if (!target) target = tf();
    if (!target) return 'abort';
    return goFace(s, target);
  }, s => { if (phase++ === 0) return K.A; return 'done'; }];
}

// 床のマスをたどって、target の隣に立ち、target を向く
function goFace(s, target) {
  const p = s.p;
  if (facing(s) === target) {
    const c = Math.floor(p.x / T), r = Math.floor(p.y / T);
    if (Math.abs(p.x - (c * T + 12)) < 5 && Math.abs(p.y - (r * T + 12)) < 5) return 'done';
  }
  const pc = Math.floor(p.x / T), pr = Math.floor(p.y / T);
  const goals = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dc, dr]) => [target.c + dc, target.r + dr]).filter(([c, r]) => { const f = tile(s, c, r); return f && f.kind === 'floor'; });
  const isGoal = (c, r) => goals.some(g => g[0] === c && g[1] === r);
  if (isGoal(pc, pr)) {
    const cx = pc * T + 12, cy = pr * T + 12;
    if (Math.abs(p.x - cx) > 2) return p.x < cx ? K.R : K.L;
    if (Math.abs(p.y - cy) > 2) return p.y < cy ? K.D : K.U;
    const dc = target.c - pc, dr = target.r - pr;
    return dc > 0 ? K.R : dc < 0 ? K.L : dr > 0 ? K.D : K.U;
  }
  // 幅優先
  const prev = new Map(), key = (c, r) => r * COLS + c; prev.set(key(pc, pr), -1);
  const q = [[pc, pr]]; let g = null;
  for (let i = 0; i < q.length; i++) {
    const [c, r] = q[i];
    if (isGoal(c, r)) { g = [c, r]; break; }
    for (const [dc, dr] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const nc = c + dc, nr = r + dr, f = tile(s, nc, nr);
      if (!f || f.kind !== 'floor' || prev.has(key(nc, nr))) continue;
      prev.set(key(nc, nr), key(c, r)); q.push([nc, nr]);
    }
  }
  if (!g) return 'abort';
  let k = key(g[0], g[1]), far = 0; for (let q = k; q !== key(pc, pr); q = prev.get(q)) far++; const go = d => (DASH && far >= 3 && s.eff.dash && p.dashCd <= 0 ? d | K.S : d);
  while (prev.get(k) !== key(pc, pr)) k = prev.get(k);
  const nc = k % COLS, nr = Math.floor(k / COLS);
  const cx = pc * T + 12, cy = pr * T + 12;
  if (nc !== pc) { if (Math.abs(p.y - cy) > 2) return p.y < cy ? K.D : K.U; return go(nc > pc ? K.R : K.L); }
  if (Math.abs(p.x - cx) > 2) return p.x < cx ? K.R : K.L;
  return go(nr > pr ? K.D : K.U);
}

// 皿を持ったまま、火にかけたものを焦げそうな順に集める
// 鍋ふり: 急ぎの注文がなく、ほかに焦げそうなものがなければ振る。拍子は人なみにずれる（NOFURI=1 で振らない）
const NOFURI = typeof process !== 'undefined' && !!process.env.NOFURI;
function furi(t) { let at = -1, n = 0, go = null, rel = 0; return s => {
  if (go === null) go = !NOFURI && furiOk(t) && !s.orders.some(o => o.left < 60 * 14) && !s.tiles.some(u => u !== t && BURN[u.kind] && u.item && (u.item.st === 'cook' || u.item.st === 'soup') && BURN[u.kind] - u.t < 240);
  if (!go || facing(s) !== t) return 'done'; if (rel++ < 2) return 0; if (!t.toss) { if (n) return 'done'; n = 1; return K.B; }
  if (t.toss.n !== n || at < 0) { n = t.toss.n; const h = Math.sin(s.f * 12.9898 + t.c * 78.233) * 43758.5453, e = h - Math.floor(h); at = FURI_DUR[n - 1] - 4 + Math.round((e - 0.5) * 20); } return t.toss.t >= at && s.prevIn !== K.B ? K.B : 0; }; }
function collectAll(list) {
  let sub = [];
  return s => {
    for (;;) {
      if (!sub.length) {
        if (!list.length) return 'done';
        if (list.some(pt => pt.item && pt.item.st === 'burn')) return 'abort';
        const ready = list.filter(pt => pt.item && (pt.kind === 'sink' ? pt.item.st === 'cold' : (pt.item.st === 'cook' || pt.item.st === 'soup')));
        if (!ready.length) return 0;
        const rem = pt => (BURN[pt.kind] || 9999) - pt.t;
        const pt = ready.sort((a, b) => rem(a) - rem(b))[0];
        list.splice(list.indexOf(pt), 1);
        sub = [actAt(() => pt)[0], furi(pt), ...actAt(() => pt)];
      }
      const r = sub[0](s);
      if (r === 'done') { sub.shift(); continue; }
      return r;
    }
  };
}
import { B } from '../../src/core/input.js';
// 三膳を続けて回す。人らしさ: ときどき手が止まる
export function makeBot(rand) { let cur = null, bot = null, idle = 0; return M => { if (M.s !== cur) { cur = M.s; bot = native(); } if (cur.fest && !M.over) return { b: festBot(cur) }; if (cur.over) return { b: 0 }; if (idle > 0) { idle--; return { b: 0 }; } if (rand() < 0.008) idle = 20 + Math.floor(rand() * 50); const k = bot(cur); let b = 0; for (const [a, q] of [['L', 'L'], ['R', 'R'], ['U', 'U'], ['D', 'D'], ['A', 'A'], ['B', 'B'], ['C', 'F'], ['S', 'S']]) if (k & K[a]) b |= B[q]; return { b }; }; }
// おひねりの時間: いちばん近い影か落ちたものへ、床づたいに向かう
function festBot(s) {
  const p = s.p, F = s.fest, ok = (c, r) => { const t = s.tiles[r * 16 + c]; return !!t && t.kind === 'floor'; }, c0 = Math.floor(p.x / 24), r0 = Math.floor(p.y / 24), D = new Map([[r0 * 16 + c0, 0]]), from = new Map(), Q = [[c0, r0]];
  while (Q.length) { const [c, r] = Q.shift(), d = D.get(r * 16 + c); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (r + b) * 16 + c + a; if (ok(c + a, r + b) && !D.has(k)) { D.set(k, d + 1); from.set(k, r * 16 + c); Q.push([c + a, r + b]); } } }
  let q = null, bv = 1e9; for (const o of F.L) { if (o.t < 14) continue; const d = D.get(Math.floor(o.y / 24) * 16 + Math.floor(o.x / 24)); if (d == null) continue; const v = d * 12 + Math.max(0, 58 - o.t - d * 12) * 0.4 - (o.k === 'g' ? 70 : 0); if (v < bv) { bv = v; q = o; } } if (!q) return 0;
  let k = Math.floor(q.y / 24) * 16 + Math.floor(q.x / 24), tx = q.x, ty = q.y - 3; if (k !== r0 * 16 + c0) { while (from.get(k) !== r0 * 16 + c0) k = from.get(k); tx = (k % 16 + 0.5) * 24; ty = (Math.floor(k / 16) + 0.5) * 24; }
  let b = 0; if (tx > p.x + 3) b |= B.R; else if (tx < p.x - 3) b |= B.L; if (ty > p.y + 3) b |= B.D; else if (ty < p.y - 3) b |= B.U; return b;
}
