// 坑道の罠さがし: node tests/pits.mjs [段] [裏=1] … 要る術だけを持って、立てる場所すべてから出口へ行けるかを実際の動きで調べる
// 出口に届かない場所（落ちたら詰むくぼみ）と、届かない実が1つでもあれば NG
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
if (process.argv[2] === undefined) {
  let bad = 0; await Promise.all([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]].map(i => new Promise(r => { const c = spawn(process.execPath, [process.argv[1], ...i.map(String)], { stdio: 'inherit' }); c.on('close', k => { bad += k ? 1 : 0; r(); }); }))); process.exit(bad ? 1 : 0);
}
const { PLACES, FRUIT_AT } = await import('../src/days.js'), mod = await import('../src/games/koudou/mode.js'), { step, K, T } = await import('../src/games/koudou/sim.js');
const st = +process.argv[2], GIVE = {}; for (const p in PLACES) for (const S of PLACES[p].stages) if (S.give) GIVE[S.give] = S.need;
const have = new Set(), go = a => { if (have.has(a)) return; have.add(a); (GIVE[a] || []).forEach(go); }; PLACES.koudou.stages[st].need.forEach(go); PLACES.koudou.stages.slice(0, st).forEach(S => S.give && go(S.give));
function macros(ab, drafts) {
  const M = [];
  const D = d => (d > 0 ? K.R : d < 0 ? K.L : 0);
  // 上昇気流: 入って上まで運ばれ、しばらくしてから横へ抜ける
  if (drafts) for (const d of [-1, 1]) for (const n of [6, 16, 40]) for (const d2 of [-1, 1]) M.push(f => (f < n ? D(d) : f < 160 ? 0 : D(d2)));
  for (const d of [-1, 1]) for (const n of [6, 16, 40]) M.push(f => (f < n ? D(d) : 0));
  M.push(f => (f === 3 || f === 4 ? K.D | K.J : 0)); // 足場から降りる（足もとの種類が決まってから）
  for (const d of [-1, 0, 1]) for (const h of [3, 8, 22]) for (const m of [0, 10, 24, 60]) {
    if (d === 0 && m) continue;
    M.push(f => (f < h ? K.J : 0) | (f < m ? D(d) : 0));
  }
  // 走ってからジャンプ
  for (const d of [-1, 1]) M.push(f => D(d) | (f >= 10 && f < 32 ? K.J : 0));
  if (ab.dash) {
    for (const d of [-1, 1]) {
      M.push(f => D(d) | (f < 2 ? K.S : 0));
      for (const h of [8, 22]) for (const t of [6, 14, 22]) M.push(f => D(d) | (f < h ? K.J : 0) | (f === t ? K.S : 0));
      M.push(f => D(d) | (f >= 10 && f < 32 ? K.J : 0) | (f === 28 ? K.S : 0));
    }
  }
  if (ab.djump) {
    for (const d of [-1, 0, 1]) for (const d2 of [-1, 0, 1]) for (const t of [8, 14, 20, 26]) {
      if (d === 0 && d2 !== 0 && t !== 14) continue;
      M.push(f => (f < t ? D(d) : D(d2)) | (f < t - 2 ? K.J : 0) | (f >= t && f < t + 20 ? K.J : 0));
    }
    if (ab.dash) for (const d of [-1, 1]) {
      M.push(f => D(d) | (f < 14 ? K.J : 0) | (f >= 16 && f < 36 ? K.J : 0) | (f === 30 ? K.S : 0));
      M.push(f => D(d) | (f < 12 ? K.J : 0) | (f === 12 ? K.S : 0) | (f >= 24 && f < 44 ? K.J : 0));
    }
  }
  if (ab.wall) {
    // 壁キックで登る（向きを入れ替えながら k フレームごとに跳ぶ）
    for (const d of [-1, 1]) for (const k of [12, 16, 20, 26]) {
      M.push(f => {
        const n = Math.floor(f / k);
        if (n > 10) return 0;
        const dir = n % 2 === 0 ? d : -d;
        const jump = (f % k) < 6 ? K.J : 0;
        return D(dir) | jump;
      });
      // 片側の壁を登る（離れてから戻る）
      M.push(f => {
        const n = Math.floor(f / k);
        if (n > 10) return 0;
        const ph = f % k;
        return (ph < 6 ? K.J : 0) | (ph < 4 ? D(-d) : D(d));
      });
    }
    // 登りきってから横へ
    for (const d of [-1, 1]) for (const k of [14, 20]) M.push(f => {
      const n = Math.floor(f / k);
      if (n > 9) return D(d) | (f % k < 6 && n === 10 ? K.J : 0);
      const dir = n % 2 === 0 ? d : -d;
      return D(dir) | ((f % k) < 6 ? K.J : 0);
    });
  }
  return M;
}
const M = mod.create(fakeCtx(), { stage: st, map: +(process.argv[3] || 0), final: false, eff: { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: Object.fromEntries([...have].map(k => [k, 1])) }, seed: 100, have: [0, 0, 0], fruits: FRUIT_AT.koudou[st], goal: '', alt: false }, { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, choose() {} });
const s = M.s, p = s.p, goalX = (s.L.gateX + 2) * T, t0 = Date.now(); s.L = Object.assign({}, s.L, { gateX: null }); s.enemies = []; s.spawnList = [];
for (let i = 0; i < s.tiles.length; i++) if (s.tiles[i] === 7) s.tiles[i] = 0; // 壊せる壁は壊した前提
// 茸は 44px まで寄ってくる。岩魚は灯のかけらと同じ所
const NAME = { fruit: '実', food: '茸', shard: 'かけら' }, picks = s.picks.filter(k => NAME[k.kind]).map(k => ({ ...k, got: false })); s.picks = []; s.beacons = []; s.carts && (s.carts = s.carts);
const P0 = JSON.stringify(p), W0 = s.tiles.slice(); // 毎回まっさらな主人公と地形から
const mac = macros(s.ab, s.drafts && s.drafts.length > 0), key = (x, y) => Math.round(x / 6) + ',' + Math.round(y), at = new Map([[key(p.x, p.y), { x: p.x, y: p.y }]]), back = new Map(), q = [key(p.x, p.y)];
for (let qi = 0; qi < q.length; qi++) { const k0 = q[qi], n = at.get(k0);
  for (const m of mac) {
    for (const k in p) delete p[k]; Object.assign(p, JSON.parse(P0)); s.tiles.set ? s.tiles.set(W0) : s.tiles.splice(0, W0.length, ...W0);
    Object.assign(p, { x: n.x, y: n.y, vx: 0, vy: 0, dashT: 0, dashOk: true, dashCd: 0, airJ: 1, coyote: 0, jbuf: 0, jumpHeld: false, wallLock: 0, hurtT: 0, hazT: 0, deadT: 0, inv: 0, atkT: 0, onGround: true, groundCode: 0, dropT: 0, hp: 99 }); s.crumbling = {}; s.broken = {}; s.prevIn = 0; s.projs = []; s.hitstop = 0;
    let ok = false, gc = 0, air = false; const touched = [];
    for (let f = 0; f < 300; f++) { const inp = m(f); step(s, inp); s.fx.length = 0; s.hitstop = 0; if (p.hazT > 0 || p.deadT > 0) break; for (const k of picks) if (!k.got && (k.kind === 'food' ? Math.hypot(p.x + p.w / 2 - k.x - 6, p.y + p.h / 2 - k.y - 6) < 40 : p.x < k.x + k.w && p.x + p.w > k.x && p.y < k.y + k.h && p.y + p.h > k.y)) touched.push(k);
      if (!p.onGround) air = true; if (air && p.onGround && f > 2) { ok = true; break; } if (f > 2 && p.onGround && !inp) { if (++gc >= 2) { ok = true; break; } } else gc = 0; if (f > 2 && p.onGround && inp && f > 120) { ok = true; break; } }
    if (!ok) continue; for (const k of touched) k.got = true; const k1 = p.x > goalX ? 'GOAL' : key(p.x, p.y); if (!back.has(k1)) back.set(k1, new Set()); back.get(k1).add(k0); if (k1 !== 'GOAL' && !at.has(k1)) { at.set(k1, { x: p.x, y: p.y }); q.push(k1); }
  } }
const good = new Set(['GOAL']), L = ['GOAL']; while (L.length) for (const k of back.get(L.pop()) || []) if (!good.has(k)) { good.add(k); L.push(k); }
const trap = {}; for (const [k, n] of at) if (!good.has(k)) { const c = `${Math.floor(n.x / T)},${Math.floor((n.y + p.h) / T)}`; trap[c] = (trap[c] || 0) + 1; }
const miss = picks.filter(k => !k.got).map(k => `${NAME[k.kind]}@${Math.floor(k.x / T)},${Math.floor(k.y / T)}`), NG = !back.has('GOAL') || picks.filter(k => k.kind === 'fruit').length !== 3 || Object.keys(trap).length || miss.length;
console.log(`${s.def.name} 段${st + 1} 術[${[...have]}] 立てる場所 ${at.size} 出口 ${back.has('GOAL') ? '○' : '×'} 届かない物（${picks.length}のうち） ${miss.join(' ') || 'なし'} 出られない所(列,床の行) ${JSON.stringify(trap)} ${((Date.now() - t0) / 1000).toFixed(0)}秒 ${NG ? 'NG' : 'OK'}`); process.exit(NG ? 1 : 0);
