// 難しさの坂を、決めた順の強さで測る: node tests/course.mjs [回数] [日の番号,…] [balance の上書き JSON] [early|late|rush]
// ふつう = src/balance.js の COURSE の順に、実を 3/4 ずつ拾ってきた強さ
// early / late = 同じ組（前半・後半）の中で、いちばん早く／いちばん遅く行ったときの強さ
// rush = その段に入るのに要る段だけを済ませて、まっすぐ来たときの強さ（ここが 0 に近いと、自由な順が成り立たない）
// 環境変数 DROP=frog のように書くと、その術だけ持たずに測る。BENTO=1 で、前の晩に店を開いて弁当を持った強さ（既定は毎晩休んだ強さ）。BENTO=hiru で、前の日の昼の食堂で五品とも出した弁当
// SLIP=1.5:15 で、平均1.5秒ごとに直前の入力を15コマ押しっぱなしにする（とちりの多い遊び手。人にとっての難所を探す）
// TIER=oni で鬼の段（十日を越えたあとの、実も術もそろった強さ）
// MAP=1 で裏の地図（偶数の周）
// SHINA=onigiri,miso のように、食堂の日の品書きを決めて測る
// 食堂の日は、それまでに寄った場所の食材を STOCK 個ずつ（既定 3）持って立つ
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), { COURSE, LEVEL } = await import('../src/balance.js'), F = await import('../src/foods.js');
const N = +process.argv[2] || 20, days = (process.argv[3] || '').split(',').filter(Boolean).map(Number), OV = process.argv[4] || '{}', MODE = process.argv[5] || '', JOB = process.argv[6];
{ const o = JSON.parse(OV); for (const k in o) if (k === 'final') Object.assign(LEVEL.final, o.final); else for (const i in o[k]) Object.assign(LEVEL[k][i], o[k][i]); }
const OFF = ~(process.env.OFF || '').split('').reduce((a, c) => a | ({ L: 1, R: 2, U: 4, D: 8, A: 16, B: 32, J: 64, S: 128, F: 256, E: 512, Q: 1024 })[c], 0); // OFF=S のように、ボタンを封じた遊び手（使わなくても同じ仕組みを探す）
const SLIP = process.env.SLIP ? process.env.SLIP.split(':').map(Number) : null;
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const G1 = COURSE.slice(0, 5), G2 = COURSE.slice(6);
const GIVER = {}; for (const p in PLACES) PLACES[p].stages.forEach((q, i) => { if (q.give) GIVER[q.give] = [p, i]; });
function chain(p, st, o = []) { const add = (a, b) => { if (o.some(q => q[0] === a && q[1] === b)) return; o.push([a, b]); chain(a, b, o); }; for (let i = 0; i < st; i++) add(p, i); for (const a of PLACES[p].stages[st].need) add(...GIVER[a]); return o; }
function before(d) { if (process.env.TIER) return COURSE.slice(0, 10); const me = COURSE[d - 1]; if (MODE === 'rush' && me) return chain(...me); if (!MODE || !me || d === 6) return COURSE.slice(0, Math.min(10, d - 1)); if (d < 6) return MODE === 'early' ? [] : G1.filter(q => q !== me); return [...G1, COURSE[5], ...(MODE === 'early' ? [] : G2.filter(q => q !== me))]; }
if (JOB) {
  const [d, a, b] = JOB.split(':').map(Number), final = d === 11, [place, stage] = final ? ['kairou', 0] : COURSE[d - 1], mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), out = [];
  for (let i = a; i < b; i++) {
    const r = rng(i * 7919 + d * 131 + 5); for (let k = 0; k < 5; k++) r();
    const eff = { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }; for (const [p, st] of before(d)) { const S = PLACES[p].stages[st]; if (S.give && S.give !== process.env.DROP) eff.a[S.give] = 1; for (const k of FRUIT_AT[p][st]) if (process.env.TIER || r() < 0.75) eff[k]++; }
    const sv = { stock: {}, seen: {}, dishes: {}, rep: 0, arts: eff.a }; for (const [p] of before(d)) for (const q of (F.PLACE_FOOD[p] || { common: [] }).common) { sv.stock[q] = +(process.env.STOCK ?? 3); sv.seen[q] = 1; }
    if (process.env.BENTO && d > 1) { const H = process.env.BENTO === 'hiru', L = F.suggest(sv, H ? 5 : 3), b = F.bentoMi(F.bentoOf(L[Math.floor(r() * L.length)], H ? Object.fromEntries(L.map(q => [q, 1])) : null)); for (const k in b) eff[k] += b[k]; }
    const kinds = final ? [] : FRUIT_AT[place][stage], got = new Set(), pend = []; let M = null, f = 0, hold = 0, last = 0; const r2 = rng(i * 104729 + d * 31 + 7);
    const host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit(k) { if (got.has(k)) return; got.add(k); eff[kinds[k]]++; if (M && M.refresh) M.refresh(eff); }, choose(o) { pend.push(o); } };
    M = mod.create(fakeCtx(), { map: +(process.env.MAP || 0), tier: process.env.TIER || '', stage, final, aid: +(process.env.AID || 0), mid: !!process.env.MID, eff, seed: Math.floor(r() * 1e9), have: [false, false, false], fruits: kinds, goal: '', alt: i % 2 === 1, menu: place === 'shokudo' ? (process.env.SHINA ? process.env.SHINA.split(',') : F.suggest(sv, F.menuMax(sv, true))) : null, stock: sv.stock }, host); const bot = makeBot(r, M);
    while (!M.over && f < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } if (SLIP && place === 'shokudo' && hold > 0) { hold--; M.step(last & 15, () => null); f++; continue; } const o = bot(M); o.b &= OFF; if (SLIP) { // 食堂の遊び手は手順を順に進めるだけなので、とちる間は手順を止める（押しそこないに気づけず総崩れになるのを避ける）
      if (hold > 0) { hold--; o.b = last; } else if (r2() < 1 / (SLIP[0] * 60)) hold = SLIP[1]; last = o.b; } M.step(o.b, () => o.aim ?? null); f++; }
    out.push({ i, w: M.over === 'win' ? 1 : 0, f, fr: got.size, left: place === 'horiba' && M.s.limit ? Math.max(0, (M.s.limit - M.s.f) / 3600) : undefined, rest: M.bossRest, dead: place === 'koudou' ? M.s.deaths : undefined, sc: place === 'shokudo' ? M.scores.reduce((x, y) => x + y, 0) : undefined, at: M.over === 'win' ? '' : M.over && M.where ? M.where() : '時間切れ' });
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
const L = days.length ? days : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], jobs = [], res = {}; for (const d of L) { res[d] = []; const k = Math.max(1, Math.ceil(N / 5)); for (let a = 0; a < N; a += k) jobs.push([d, a, Math.min(N, a + k)]); }
let nx = 0; const run = async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], N, '', OV, MODE, j.join(':')]); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) { console.log('NG', j, e.slice(0, 500)); process.exitCode = 1; } else res[j[0]].push(...JSON.parse(t)); q(); }); }); } };
await Promise.all(Array.from({ length: +process.env.P || 10 }, run));
const avg = (A, k) => A.reduce((a, q) => a + q[k], 0) / A.length;
for (const d of L) { const A = res[d], W = A.filter(q => q.w), at = {}; if (!A.length) continue; for (const q of A) if (!q.w) at[q.at] = (at[q.at] || 0) + 1; const [p, st] = COURSE[d - 1] || ['最後の夜', 0], R = W.filter(q => q.rest !== undefined), alt = p === 'kairou' && !st ? ` 天狗/ガマ ${A.filter(q => !(q.i % 2) && q.w).length}/${A.filter(q => !(q.i % 2)).length}・${A.filter(q => q.i % 2 && q.w).length}/${A.filter(q => q.i % 2).length}` : '';
  console.log(`${String(d).padStart(2)}日 ${PLACES[p] ? PLACES[p].short + (st + 1) : p}\t勝ち ${W.length}/${A.length} ${(W.length / A.length * 100).toFixed(0)}%\t${W.length ? (avg(W, 'f') / 3600).toFixed(1) : '-'}分${R.length ? ` 残り${(avg(R, 'rest') * 100).toFixed(0)}%` : ''}${A[0].left !== undefined && W.length ? ` 日暮れまで${avg(W, 'left').toFixed(1)}分` : ''}${A[0].dead !== undefined ? ` 倒れ${avg(A, 'dead').toFixed(1)}` : ''}${A[0].sc !== undefined ? ` 評判${A.map(q => q.sc).sort((a, b) => a - b).filter((_, i, z) => i % Math.ceil(z.length / 6) === 0).join('・')}` : ''} 実${avg(A, 'fr').toFixed(1)}${alt} ${JSON.stringify(at)}`); }
