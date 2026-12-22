// はじめの日々の知らせと案内を時刻つきで並べ、早すぎて読めない重なりを見つける: node tests/words.mjs [全部を見る=all]
import { installDom, fakeCtx } from './fakecanvas.mjs';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { makeNotice, needOf } = await import('../src/notice.js'), { FRUIT_AT } = await import('../src/days.js'), ALL = process.argv[2] === 'all', SHOW = 130; // toast が出ているコマ数（main.js）
const DAYS = [['koudou', ''], ['kairou', 'dash'], ['niwa', 'dash djump'], ['shokudo', 'dash djump frog'], ['horiba', 'dash djump frog musubi'], ['koudou', 'dash djump frog musubi claw', 1]];
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; }, plain = t => String(t).replace(/<[^>]+>/g, '').replace(/[{}]/g, '');
const count = {}; let fast = 0, n = 0, late = 0, lost = 0;
for (const [d, [place, arts, st = 0]] of DAYS.entries()) for (let sd = 0; sd < 4; sd++) {
  const mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), r = rng(sd * 7 + 5), pend = [], log = []; let f = 0, hint = '';
  const say = (k, t) => log.push([f, k, plain(t)]), host = { snd() {}, toast: t => say('知', t), slow() {}, banner: (a, b) => say('幕', `${a} ${b}`), bossIn() {}, bossDown() {}, rage() {}, food() {}, sight() {}, fruit() { say('実', ''); }, choose(o) { pend.push(o); } };
  const M = mod.create(fakeCtx(), { stage: st, eff: { inochi: 1, chikara: 1, ashi: 1, ki: 1, a: Object.fromEntries(arts.split(' ').filter(Boolean).map(k => [k, 1])) }, seed: 100 + sd * 77, have: [false, false, false], fruits: FRUIT_AT[place][st], goal: '', alt: sd % 2 === 1 }, host), bot = makeBot(r, M);
  while (!M.over && f < 60 * 600) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); M.step(o.b, () => o.aim ?? null); f++; if (f % 5 === 0) { const h = plain(M.hint || ''); if (h !== hint) { hint = h; if (h) say('案', h); } } }
  if (ALL && !sd) { console.log(`— ${d + 1}日目 ${place}${st + 1}（${(f / 60).toFixed(0)}秒 ${M.over}）`); for (const [a, k, t] of log) console.log(`  ${(a / 60).toFixed(1).padStart(6)} ${k} ${t}`); }
  { const seen = [], N = makeNotice(t => t && seen.push(t)), L = log.filter(q => q[1] === '知'); let i = 0; for (let k = 0; k < f + 600; k++) { while (i < L.length && L[i][0] <= k) N.push(L[i++][2]); N.step(); } const all = seen.join('|'); for (const q of L) if (q[2].length > 11 && !all.includes(q[2])) { lost++; if (ALL) console.log('  出なかった', place, q[2]); } }
  const T = log.filter(q => q[1] === '知'); n += T.length; T.forEach((q, i) => { const nx = T[i + 1]; if (nx && nx[0] - q[0] < SHOW * 0.7) { fast++; const k = `${place}${st + 1}: 「${q[2]}」→「${nx[2]}」`; (count[k] ||= []).push(((nx[0] - q[0]) / 60).toFixed(1)); } });
}
console.log(`知らせ ${n}、続けて来たもの ${fast}、順番待ちでも出せなかった長い知らせ ${lost}`); for (const [k, v] of Object.entries(count).sort((a, b) => b[1].length - a[1].length)) console.log(`  ${v.length}回 ${v.slice(0, 4).join('・')}秒 ${k}`);
