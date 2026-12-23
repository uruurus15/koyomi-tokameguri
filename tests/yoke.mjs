// 坑道3の主の技を、教わったとおりに動けばよけられるか: node tests/yoke.mjs（数秒）
// 技をひとつずつ出させ、決まりどおりに動く遊び手（反応に ±6 コマのずれ）で受ける。40回ずつ、傷を受けた回数を出す
import { installDom, fakeCtx } from './fakecanvas.mjs'; installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} });
const mod = await import('../src/games/koudou/mode.js'), { B } = await import('../src/core/input.js'), host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, choose() {} };
let sd = 9; const R = () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; };
function arena(alt, i) { const M = mod.create(fakeCtx(), { map: 0, stage: 2, alt, final: false, eff: { inochi: 2, chikara: 2, ashi: 1, ki: 1, a: { djump: 1 } }, seed: 5 + i * 13, have: [true, true, true], fruits: ['ki', 'ki', 'ki'], goal: '' }, host), s = M.s, p = s.p, w = s.w; p.x = (s.L.gateX + 2) * 16; let fy = s.L.boss.y; while (fy < s.h - 1 && !s.tiles[fy * w + s.L.boss.x]) fy++; p.y = fy * 16 - p.h - 1; for (let k = 0; k < 300 && !(s.boss && s.arenaT > 130); k++) { p.hp = 99; p.inv = 9; M.step(0, () => null); } s.enemies = s.enemies.filter(e => e === s.boss); s.projs.length = s.warns.length = s.later.length = 0; const A = s.arena; p.x = A.x0 + 60 + R() * (A.x1 - A.x0 - 120); p.y = A.floor - p.h; p.vx = p.vy = 0; for (let k = 0; k < 4; k++) M.step(0, () => null); p.maxHp = p.hp = 90; p.inv = 0; return M; }
const T = {
  '闇喰らい 横の光': { alt: false, n: 90, on: (s, b) => { b.state = 'beamPrep'; b.t = 54; b.by = s.p.y + 7; b.hp = b.maxHp * 0.6; s.warns.push({ x: s.arena.x0, y: b.by - 6, w: 480, h: 12, t: 54, t0: 54, kind: 'beam' }); } },
  '闇喰らい 灯喰らいの光（大技）': { alt: false, n: 420, on: (s, b) => { b.hp = b.maxHp * 0.4; b.greatCd = 0; b.state = 'hover'; } },
  '灯守の影 横一文字': { alt: true, n: 110, on: (s, b) => { b.hp = b.maxHp * 0.6; b.state = 'dashPrep'; b.t = 42; b.dy = s.arena.floor - b.h - 2; b.side = s.p.x > s.arena.x0 + 240 ? -1 : 1; s.warns.push({ x: s.arena.x0, y: b.dy + 2, w: 480, h: b.h - 4, t: 42, t0: 42, kind: 'beam' }); } },
  '灯守の影 火の列': { alt: true, n: 200, on: (s, b) => { b.hp = b.maxHp * 0.6; b.state = 'march'; b.t = 61; b.side = s.p.x > s.arena.x0 + 240 ? -1 : 1; } },
  '灯守の影 影の早駆け（大技）': { alt: true, n: 330, on: (s, b) => { b.hp = b.maxHp * 0.4; b.greatCd = 0; b.state = 'move'; } },
};
let bad = 0;
for (const nm in T) { const q = T[nm]; let hits = 0, runs = 0, by = {}; for (let i = 0; i < 40; i++) { const M = arena(q.alt, i), s = M.s, b = s.boss, p = s.p, A = s.arena; b.x = q.alt ? A.x0 + 230 : A.x0 + 220; b.y = A.top + 30; q.on(s, b); let jt = 0, late = Math.round((R() - 0.5) * 12), hp = p.hp, seen = null; runs++;
    for (let f = 0; f < q.n; f++) { let k = 0; const X = p.x + p.w / 2, low = o => o.y + o.h > A.floor - 13, W = s.warns.find(o => o.kind === 'beam'), D = s.warns.find(o => o.kind === 'drop'); if (W && W !== seen) { seen = W; late = Math.round((R() - 0.5) * 12); }
      if (b.great && b.great.k === 'broken') break;
      const jump = n => { if (p.onGround && jt <= 0) jt = n; };
      const dashing = b.state === 'dash' && b.y + b.h > A.floor - 13; // 体で駆けてくる: 近づいたら跳ぶ
      if (dashing && Math.sign(b.vx) === Math.sign(X - b.x) && Math.abs(b.x + 10 - X) < Math.abs(b.vx) * (13 + late * 0.7)) jump(18);
      if (!q.alt && W && low(W) && W.t <= 7 + late) jump(18);
      const pil = s.projs.filter(o => o.kind === 'pillar'); if (pil.length) { const fr = pil.reduce((a, o) => (a && a.t < o.t ? a : o), null), d = Math.sign(fr.x - X); k |= d > 0 ? B.R : B.L; if (Math.abs(fr.x + 6 - X) < 58 + late * 2.5) jump(20); }
      const wv = s.projs.find(o => o.kind === 'wave' && Math.abs(o.x - X) < 40 + late && Math.sign(o.vx) === Math.sign(X - o.x)); if (wv) jump(12);
      if (D && Math.abs(D.x + D.w / 2 - X) < 60) k |= (X < D.x + D.w / 2 && X > A.x0 + 50) || X > A.x1 - 50 ? B.L : B.R;
      if (jt > 0) { jt--; k |= B.J; } M.step(k, () => null); if (p.hp < hp) { hits++; by[b.state + ' ' + (b.great ? b.great.k + (b.great.n ?? '') : '')] = (by[b.state + ' ' + (b.great ? b.great.k + (b.great.n ?? '') : '')] || 0) + 1; hp = p.hp; } } }
  console.log(`${nm}: ${runs}回で ${hits}`, hits ? JSON.stringify(by) : ''); if (hits > 6) bad++; }
console.log(bad ? 'yoke NG ' + bad : 'yoke OK'); process.exitCode = bad ? 1 : 0;
