// 十日めぐりを通しで遊ぶ: node tests/campaign.mjs [組数] … 実と術を持ち越して 1日目から最終夜まで
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
import os from 'os';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const D = await import('../src/days.js'), { effOf } = await import('../src/effects.js'), F = await import('../src/foods.js'); // REST=1 で毎晩休む
const { PLACES, PLACE_KEYS, FRUIT_AT, DAYS } = D, N = +process.argv[2] || 10, JOB = process.argv[3];
const rng = seed => { let x = seed & 0x7fffffff; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const LED = {}, led = (k, i, n) => { (LED[k] ||= [0, 0, 0, 0])[i] += n; }; // 食材の帳面: 採った・あふれた・使った・足りず終い（STOCK=1 で表にする）
const mods = {}, bots = {}; const need = async p => { mods[p] ||= await import(`../src/games/${p}/mode.js`); bots[p] ||= (await import(`./bots/${p}.js`)).makeBot; };
async function play(sv, p, r, aid = 0, night = false) { // 1日ぶん（night なら夜の店）。返り値: 勝ったか・分
  const final = !p, food = {}, shop = p === 'shokudo', place = p || 'kairou'; await need(place); const st = final || night ? 0 : D.nextStage(sv, p), kinds = final || night ? [] : FRUIT_AT[p][st], pend = []; let M = null;
  const host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit(i) { if (D.gainFruit(sv, D.fruitId(p, st, i)) && M && M.refresh) M.refresh(effOf(sv)); }, choose: o => pend.push(o), food(e) { food[e.k] = (food[e.k] || 0) + e.n; } };
  M = mods[place].create(fakeCtx(), { stage: st, final, aid, eff: effOf(sv), seed: Math.floor(r() * 1e9), have: kinds.map((k, i) => !!sv.fruits[D.fruitId(p, st, i)]), fruits: kinds, goal: '', alt: r() < 0.5, night, menu: shop ? F.suggest(sv, F.menuMax(sv, !night)) : null, stock: sv.stock, shop: e => F.shopEff(sv, e) }, host);
  const bot = bots[place](r, M); let f = 0; while (!M.over && f < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); M.step(o.b, () => o.aim ?? null); f++; }
  if (shop) { const q = M.result(); for (const k of F.GATHER) led(k, 2, (sv.stock[k] || 0) - (q.stock[k] || 0)); if (sv.loop === 1) for (const k of F.GATHER) if ((sv.stock[k] || 0) > 0 && !(q.stock[k] > 0)) led(k, 3, 1); sv.stock = q.stock; for (const id in q.dishes) sv.dishes[id] = (sv.dishes[id] || 0) + q.dishes[id]; sv.rep = (sv.rep || 0) + Math.max(0, q.score); return { win: M.over === 'win', min: f / 3600, served: Object.keys(q.dishes) }; }
  if (!final) { const b4 = { ...sv.stock }; F.stockAdd(sv, food); for (const k in food) { led(k, 0, food[k]); led(k, 1, food[k] - ((sv.stock[k] || 0) - (b4[k] || 0))); } for (const k in food) if (F.FOODS[k].rare) sv.secrets[F.secretId(p, st)] = 1; }
  return { win: M.over === 'win', min: f / 3600 };
}
// 行き先: この周で五つに間に合う順のうち、早く術が増えるもの。間に合わなくなったら術と段をかせぐ
const copy = s => JSON.parse(JSON.stringify(s));
function reach(sv, memo) { if (D.isFinal(sv)) return D.allLit(sv); const k = sv.day + JSON.stringify([sv.clear, sv.lit, Object.keys(sv.arts).sort()]); if (memo.has(k)) return memo.get(k); let ok = false; for (const p of PLACE_KEYS) { if (sv.lit[p] || !D.canEnter(sv, p)) continue; const t = copy(sv); const o = D.endDay(t, p, true); if (o.rewind) continue; if (reach(t, memo)) { ok = true; break; } } memo.set(k, ok); return ok; }
function pickPlace(sv, r) { const memo = new Map(), open = PLACE_KEYS.filter(p => !sv.lit[p] && D.canEnter(sv, p)), good = open.filter(p => { const t = copy(sv), o = D.endDay(t, p, true); return !o.rewind && reach(t, memo); }), L = good.length ? good : open; const gives = L.filter(p => { const g = PLACES[p].stages[D.nextStage(sv, p)].give; return g && !sv.arts[g]; }), Q = gives.length ? gives : L.length ? L : PLACE_KEYS.filter(p => D.canEnter(sv, p)); return Q[Math.floor(r() * Q.length)]; }
if (JOB) {
  const r = rng(+JOB * 9973 + 17), sv = D.newSave(), log = []; let night = 0, min = 0, tries = 0;
  while (sv.loop <= 4) { if (D.isFinal(sv)) { const o = await play(sv, null, r, tries); min += o.min; tries++; if (o.win || tries >= 12) break; continue; } const p = pickPlace(sv, r), l = sv.loop, d = sv.day, st = D.nextStage(sv, p), o = await play(sv, p, r); min += o.min; log.push([l, d, p, st, o.win ? 1 : 0, +o.min.toFixed(1)]); D.endDay(sv, p, o.win, st); if (!process.env.REST && !D.isFinal(sv)) { let q = o.served; if (p !== 'shokudo') { const n = await play(sv, 'shokudo', r, 0, true); night += n.min; q = n.served; } if (q.length) { const best = q.sort((a, b) => F.DISHES[b].rank - F.DISHES[a].rank).slice(0, 2); sv.bento = F.bentoOf(best[Math.floor(r() * best.length)]); } } }
  console.log(JSON.stringify({ loop: sv.loop, final: D.isFinal(sv), tries, min, fruits: Object.keys(sv.fruits).length, c: F.completion(sv), rep: sv.rep, night, log, led: LED, left: sv.stock })); process.exit(0);
}
let nx = 0; const out = []; const run = async () => { while (nx < N) { const j = nx++; await new Promise(q => { const c = spawn(process.execPath, [process.argv[1], N, String(j + 1)]); let t = '', e = ''; c.stdout.on('data', x => t += x); c.stderr.on('data', x => e += x); c.on('close', k => { if (k) { console.log('NG', e.slice(0, 600)); process.exitCode = 1; } else out.push(JSON.parse(t)); q(); }); }); } };
await Promise.all(Array.from({ length: +process.env.P || Math.min(10, Math.max(2, os.cpus().length - 5)) }, run));
const S = {}, first = out.map(o => o.log.filter(l => l[0] === 1)); for (const o of out) { console.log(`${o.loop}周目 ${o.final ? `最終夜 ${o.tries}回` : '届かず'}　${o.min.toFixed(0)}分　実${o.fruits}/30 料理${o.c.dishes[0]}/27 幻${o.c.secrets[0]}/9 評判${o.rep} 夜${o.night.toFixed(0)}分　`, o.log.map(l => `${l[1] === 1 && l[0] > 1 ? '｜' : ''}${{ shokudo: '食', kairou: '廊', koudou: '坑', niwa: '庭', horiba: '掘' }[l[2]]}${l[3] + 1}${l[4] ? '' : '×'}`).join(' ')); for (const l of o.log) { const k = `${l[2]}${l[3] + 1}`; S[k] ||= [0, 0]; S[k][0] += l[4]; S[k][1]++; } }
{ const F = out.filter(o => o.final); console.log('最終夜を1回で越えた', F.filter(o => o.tries === 1).length, '/', F.length); }
console.log('1周目で届いた', out.filter(o => o.loop === 1 && o.final).length, '/', out.length, '　1周目に越えた段の平均', (first.reduce((a, l) => a + l.filter(x => x[4]).length, 0) / out.length).toFixed(1), '　段ごとの勝ち', Object.entries(S).sort().map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join('  '));
if (process.env.STOCK) for (const k of F.GATHER) { const a = i => (out.reduce((s, o) => s + ((o.led[k] || [])[i] || 0), 0) / out.length).toFixed(1), d = out.reduce((s, o) => s + o.log.length, 0) / out.length; console.log(`${F.FOODS[k].name}\t採 ${a(0)}　あふれ ${a(1)}　使 ${a(2)}　使いきった日 ${a(3)}　残り ${(out.reduce((s, o) => s + (o.left[k] || 0), 0) / out.length).toFixed(1)}　（${d.toFixed(0)}日）`); }
