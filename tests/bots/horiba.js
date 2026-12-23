// 掘り場の自動プレイ: ます目の最短路で 実（ときどき）→ 鈴 → 底 と進み、鐘の間では予告を見てよける
import { T, W, H, AIR, DIRT, ROCK, ORE, GAS, LAVA, CORE, WALL, TREASURE, HARD, SEAL } from '../../src/games/horiba/data.js';
import { digTime, playerRow, target, maxOil } from '../../src/games/horiba/sim.js';
import { B } from '../../src/core/input.js';
import { canDial } from '../../src/games/horiba/hidokei.js';
import { cartNear } from '../../src/games/horiba/cart.js';
const NOCART = typeof process !== 'undefined' && !!process.env.NOCART;
const NOWEAK = typeof process !== 'undefined' && !!process.env.NOWEAK; // 光る割れ目をねらわない
const NOFOOD = typeof process !== 'undefined' && !!process.env.NOFOOD; // 食材への寄り道をしない
const WATER = typeof process !== 'undefined' && !!process.env.WATER; // 水の部屋の矢じるしを追う
const DIAL = typeof process !== 'undefined' ? +(process.env.DIAL || 0) : 0; // 日時計を何度まで斬るか
const BAD = typeof process !== 'undefined' ? +(process.env.BAD || 0) : 0; // 判断の下手な遊び手: 掘る時間の割合でうろつく（1 = 半分、2 = 四分の三、3 = 九割）。残り時間は見ない
export function makeBot(rand, M) {
  let wg = null, wt = 0;
  let dg0 = null, dgoal = null;
  let fd = null, cg = null, fg = null, fgN = 0; const bad = new Set(); let belt = null, oilT = null, plan = null, planT = 0, stuck = 0, lx = 0, ly = 0, wig = 0, wd = 1, prevA = 0; const seek = !!globalThis.process?.env.SEEK, want = [rand() < 0.8 || seek, rand() < 0.65 || seek, rand() < 0.5 || seek], slow = 0.12; // SEEK=1 実のうわさを読んで、残りの実をねらう遊び手
  const s = M.s, p = s.p;
  function route(goal) { // 目的地から逆向きに
    const D = new Float64Array(W * H).fill(1e9), N = new Int32Array(W * H).fill(-1), q = [], st = goal.r * W + goal.c; D[st] = 0; const push = (i, d) => { q.push([d, i]); let k = q.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (q[p][0] <= q[k][0]) break; [q[p], q[k]] = [q[k], q[p]]; k = p; } }, pop = () => { const a = q[0], b = q.pop(); if (q.length) { q[0] = b; let k = 0; for (;;) { let m = k; const l = k * 2 + 1; if (l < q.length && q[l][0] < q[m][0]) m = l; if (l + 1 < q.length && q[l + 1][0] < q[m][0]) m = l + 1; if (m === k) break; [q[m], q[k]] = [q[k], q[m]]; k = m; } } return a; };
    const enter = (i, r) => { const v = s.g[i]; if (v === AIR) return 0; if (v === ROCK || v === WALL || v === SEAL || v === CORE) return 1e9; if (v === HARD && !s.eff.hard) return 1e9; let t = digTime(s, r, v); if (v === GAS) t += 160; if (v === LAVA) t += 220; if (v === ORE) t -= Math.min(t - 2, 26); if (v === TREASURE) t = 3; if (v === DIRT && s.sub[i] === 7 && s.p.oil < maxOil(s) - 20) t = 4; if (v === DIRT && s.sub[i] >= 20 && !NOFOOD) t = 1; return t; };
    push(st, 0); const pc = Math.floor(s.p.x / T), pr = playerRow(s), me = pr * W + pc;
    while (q.length) { const [d, i] = pop(); if (d > D[i]) continue; if (i === me) break; const c = i % W, r = (i / W) | 0, e = enter(i, r); if (e >= 1e9) continue;
      // i へ入ってくる前のマス
      for (const [dc, dr] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const pc2 = c + dc, pr2 = r + dr; if (pc2 < 1 || pc2 >= W - 1 || pr2 < 0 || pr2 >= H) continue; const j = pr2 * W + pc2; let w; if (dr === 1) { if (s.g[i] !== AIR) continue; w = 11; } else if (dr === -1) w = 5 + e; else w = 7 + e + (e > 0 && s.g[(pr2 + 1) * W + pc2] === AIR ? 40 : 0); if (D[i] + w < D[j]) { D[j] = D[i] + w; N[j] = i; push(j, D[j]); } } }
    return { N, me, ok: N[me] >= 0 || me === st, d: D[me] };
  }
  let ax = 0, ay = 0, an = 0, only = 0, down = 0; // 同じ所を行き来していたら、しばらく寄り道をやめる
  function goalNow() {
    if (Math.hypot(p.x - ax, p.y - ay) > 44) { ax = p.x; ay = p.y; an = 0; } else if (++an > 360) { an = 0; only = 420; plan = null; down = 70; wd = rand() < 0.5 ? -1 : 1; } if (only > 0) { only--; const t = target(s); return belt || (t && t.k !== 'bell' ? t : (belt = { c: s.coreAt.c, r: s.hall.r1 - 2 })); }
    return goal0();
  }
  function goal0() {
    if (BAD && !s.boss) { if (--wt <= 0) { wt = 360; wg = rand() < [0, 0.5, 0.75, 0.9][BAD] ? { c: Math.max(3, Math.min(W - 4, Math.round(p.x / T + (rand() - 0.5) * 30))), r: Math.max(2, Math.min(s.hall.r0 - 4, Math.round(playerRow(s) + (rand() - 0.5) * 18))) } : null; } if (wg) return wg; }
    const pr = playerRow(s), left = (s.limit - s.f) / 60; if (cg && (cg.used || cg.skip || --cg.n < 0)) cg = null; if (cg) { const d = Math.abs(cg.c - p.x / T) + Math.abs(cg.r - pr); if (!(cg.bd <= d)) { cg.bd = d; cg.bn = 0; } else if (++cg.bn > 480) { cg.skip = true; cg = null; } if (cg) return cg; } if (!NOCART && left > 60) for (const q of s.carts) if (!q.used && !q.skip && q.n === undefined && q.r > pr - 4 && q.r < pr + 12 && Math.abs(q.c - p.x / T) < 26) { cg = q; q.n = 1500; return q; } if (p.oil < 45) { let bd = 13, bt = null; for (let r = pr - 3; r < pr + 9; r++) for (let c = 1; c < W - 1; c++) if (r > 0 && r < H && s.g[r * W + c] === DIRT && s.sub[r * W + c] === 7) { const d = Math.abs(c - p.x / T) + Math.abs(r - pr); if (d < bd) { bd = d; bt = { c, r }; } } if (bt) { if (oilT && oilT.c === bt.c && oilT.r === bt.r) return oilT; return oilT = bt; } } if (fd && (s.sub[fd.r * W + fd.c] < 20 || fd.r < pr - 2 || --fd.n < 0)) fd = null; if (!fd && left > 80 && !NOFOOD) { let bd = 6.5; for (let r = pr - 1; r < pr + 6; r++) for (let c = 1; c < W - 1; c++) if (r > 0 && r < H && s.g[r * W + c] === DIRT && s.sub[r * W + c] >= 20 && !bad.has(r * W + c) && (s.basket[s.sub[r * W + c] === 20 ? 'daikon' : 'yamaimo'] || 0) < 5) { const d = Math.abs(c - p.x / T) + Math.abs(r - pr); if (d < bd) { bd = d; fd = { c, r, n: 400 }; } } if (fd) bad.add(fd.r * W + fd.c); } if (fd) return fd; if (fg && !fg.got && !fg.skip && left > 70 && --fgN > 0) return fg; fg = null; for (const f of s.fruits) if (!f.got && want[f.i] && left > 70 && !s.suzu.some(b => !b.got && b.r < f.r - 3) && f.r > pr - 6 && f.r < pr + 14 && !f.skip) { fg = f; fgN = 1500; return f; }
    if (WATER && s.pond && s.pond.mark && !s.pond.got) { const d = s.pond; d.f0 ||= s.f; if (Math.hypot(p.x - d.c * T - 8, p.y - d.r * T + 40) < 30) { d.mark = false; d.reach = (s.f - d.f0) / 60; d.bomb = s.nBomb; } else return d.goal || (d.goal = { c: d.c, r: d.r - 3 }); }
    const t = target(s); if (t && t.k === 'bell' && s.dial && DIAL && !s.boss) { const d = s.dial; if (d.t) { const L = d.L.filter(q => !q.got && s.g[q.i] !== AIR).sort((a, b) => Math.abs(a.c - p.x / T) + Math.abs(a.r - pr) - Math.abs(b.c - p.x / T) - Math.abs(b.r - pr)); if (L.length) { if (!dg0 || dg0.got) dg0 = L[0]; return dg0; } } else if (d.n < DIAL && canDial(s) && !(d.wait > 900)) { d.wait = (d.wait || 0) + 1; return dgoal || (dgoal = { c: d.c, r: d.r, dial: true }); } }
    if (t && t.k === 'bell') return belt || (belt = { c: s.coreAt.c, r: s.hall.r1 - 2 }); return t || { c: s.coreAt.c, r: s.hall.r1 };
  }
  return () => {
    let b = 0; const tap = k => { if (!(prevA & k)) b |= k; };
    // 鐘の余韻: 左右に往復しながら掘る
    if (s.fest) { const q = s.hall; if (p.x < (q.c0 + 1.2) * T) wd = 1; if (p.x > (q.c1 - 0.2) * T) wd = -1; b = wd > 0 ? B.R : B.L; if (s.f % 90 < 26) b |= B.J; prevA = b; return { b, aim: null }; }
    if (p.cart) { const t = target(s), dy = (t ? t.r : playerRow(s) + 5) - p.y / T; b = dy > 2 ? B.D : dy < -2 ? B.J : 0; plan = null; prevA = b; return { b, aim: null }; }
    if (!NOCART && cartNear(s)) { tap(B.A); prevA = b; return { b, aim: null }; }
    if (p.hp < p.maxHp * 0.42 && s.musubi) tap(B.E);
    if (s.boss && globalThis.process?.env.BOMB && s.nBomb > 0 && s.weak && s.weak.age > 0 && s.weak.side === (Math.sign(p.x - s.coreAt.c * T - 8) || 1) && s.f % 60 === 0 && !s.bombs.length && Math.abs(p.x - s.coreAt.c * T - 8) < 62 && (s.coreAt.c * T + 8 > p.x) === (p.face > 0)) { b = B.F; prevA = b; return { b, aim: null }; } // BOMB=1: 花火玉を鐘へ投げる遊び手
    if (s.boss) { const q = s.boss, w = s.hall, bx = s.coreAt.c * T + 8, F = (w.r1 + 1) * T; const side = Math.sign(p.x - bx) || 1; if (p.heat >= 45) tap(B.B); if (q.st === 'coil' && q.on && p.atkCd <= 0 && s.f % 14 < 2) tap(B.A);
      if (q.lord === 'yado') { const z = q.bub.find(z => Math.hypot(z.x - p.x, z.y - p.y) < 30); if (z && s.f % 10 < 2 && p.atkCd <= 0) { b |= (z.x > p.x ? B.R : B.L) | B.A; prevA = b; return { b, aim: null }; } if (q.st === 'dizzy' && !q.hit && q.t < 120 - 14 - slow * 60 && Math.sign(q.x - bx) === side) { const d = q.x - p.x; if (p.y > F - 34) { b |= d > 0 ? B.R : B.L; if (Math.abs(d) < 30 && s.f % 14 < 2) b |= B.A; prevA = b; return { b, aim: null }; } } }
      if (q.lord === 'komori') { const z = q.wav.find(z => !z.back && Math.hypot(z.x - p.x, z.y - p.y) < 34); if (z && s.f % 10 < 2 && p.atkCd <= 0) { b |= (z.x > p.x ? B.R : B.L) | B.A; prevA = b; return { b, aim: null }; } const i = q.ice.find(z => (z.t < 36 - slow * 60) && z.y < p.y && Math.abs(z.x - p.x) < 15); if (i) { b |= p.x > i.x ? B.R : B.L; prevA = b; return { b, aim: null }; } if (q.st === 'dizzy' && !q.hit && q.t < 150 - 14 - slow * 60 && Math.sign(q.x - bx) === side) { const d = q.x - p.x; if (p.y > F - 34) { b |= d > 0 ? B.R : B.L; if (Math.abs(d) < 30 && s.f % 14 < 2) b |= B.A; prevA = b; return { b, aim: null }; } } }
      const hz = q.shots && ([...q.shots.filter(z => z.t > 8 + slow * 60).map(z => z.x1), ...q.pools.map(z => z.x)].find(x => Math.abs(x - p.x) < 17 && p.y > F - 30)); if (hz !== undefined && q.shots) { b |= p.x > hz ? B.R : B.L; if (q.pools.length) b |= B.J; prevA = b; return { b, aim: null }; }
      if (p.y < F - 30 && Math.abs(p.x - bx) < 30 && !(!NOWEAK && s.weak && s.weak.age > 0)) { if (!wig) wig = 1, wd = rand() < 0.5 ? -1 : 1; b |= wd > 0 ? B.R : B.L; prevA = b; return { b, aim: null }; } wig = 0; let act = false; if (q.st === 'tell' || q.st === 'rush') { act = true; const seen = q.st === 'rush' || q.t < 34 + slow * 60;
        if (seen && q.kind === 'low') { const x = q.st === 'rush' ? q.x : q.tx, d = (p.x - x) * q.dir[0]; if (q.st === 'rush' && d > -84 && d < 86) { if (p.y > F - 44) b |= B.J; } else if (q.st === 'rush' && Math.hypot(q.x - p.x, q.y - p.y) < 30) tap(B.A); else act = false; }
        else if (seen && q.kind === 'high' && !NOWEAK && p.y < F - 22) { if (Math.abs(p.x - bx) < 34) b |= p.x > bx ? B.R : B.L; else b |= 0; } else if (seen && q.kind === 'high') { act = !NOWEAK && Math.abs(p.x - bx) > 24 && s.weak && s.weak.side !== side; if (act) b |= side > 0 ? B.L : B.R; }
        else if (seen && (q.kind === 'up' || q.kind === 'drop')) { const x = q.st === 'rush' && q.lord !== 'yado' && q.lord !== 'komori' ? q.x : q.tx; if (Math.abs(p.x - x) < (q.lord === 'yado' ? 38 : 30)) b |= p.x > x || (p.x === x && side > 0) ? B.R : B.L; else act = false; } else act = false; }
      if (!act) { const f = s.falls.find(z => z.free && Math.abs(z.c * T + 8 - p.x) < 15 && z.y < p.y); if (f) b |= p.x > f.c * T + 8 ? B.R : B.L; else { const wk = !NOWEAK && s.weak && s.weak.age > 0 && s.weak.t > 60 + slow * 60 ? s.weak.side : side, T0 = (s.coreAt.r - 1) * T; const dx = p.x - bx, up = p.y < T0 - 5; // 鐘を越える: まっすぐ浮く→上を渡る→向こうへ降りきってから押す
        if (wk === 0) { if (!up && Math.abs(dx) > 17) b |= B.J | (Math.abs(dx) < 33 ? (side > 0 ? B.R : B.L) : 0); else if (Math.abs(dx) > 6) b |= (dx > 0 ? B.L : B.R) | (p.y > T0 - 9 && Math.abs(dx) > 17 ? B.J : 0); else b |= B.D; }
        else if (wk === side && (Math.abs(dx) >= 29 || p.y > T0 + 4)) b |= side > 0 ? B.L : B.R; else if (wk !== side && !up && Math.abs(dx) > 17) b |= B.J | (Math.abs(dx) < 33 ? (side > 0 ? B.R : B.L) : 0); else b |= (wk > 0 ? B.R : B.L) | (wk !== side && p.y > T0 - 9 && Math.abs(dx) > 17 ? B.J : 0); } }
      prevA = b; return { b, aim: null }; }
    // 近くのコウモリ・ミミズを払う
    for (const m of [...s.mobs.filter(m => !m.dead), ...(s.embers || []).filter(e => !e.mine), ...s.worms]) if (Math.hypot(m.x - p.x, m.y - p.y) < 22 && p.atkCd <= 0) { if (Math.sign(m.x - p.x) !== p.face && !p.drill) b |= m.x > p.x ? B.R : B.L; tap(B.A); }
    if (DIAL && s.dial && !s.dial.t && s.dial.n < DIAL && s.bells === 3 && canDial(s) && Math.abs(p.x - s.dial.x) < 18 && Math.abs(p.y - s.dial.y + 12) < 18) { s.dial.wait = 0; if (p.atkCd <= 0 && !(s.dial.arm > 122)) tap(B.A); prevA = b; return { b, aim: null }; }
    if (p.drill) { prevA = b; return { b, aim: null }; }
    if (p.heat >= 45) tap(B.B);
    if (Math.hypot(p.x - lx, p.y - ly) < 1) stuck++; else { stuck = 0; lx = p.x; ly = p.y; }
    if (stuck > 70) { stuck = 0; wig = 26; wd = rand() < 0.5 ? -1 : 1; plan = null; if (rand() < 0.5 && s.nBomb) tap(B.F); }
    if (down > 0) { down--; b |= down > 50 ? (wd > 0 ? B.R : B.L) : B.D; prevA = b; return { b, aim: null }; }
    if (wig > 0) { wig--; b |= (wd > 0 ? B.R : B.L) | (wig % 2 ? B.J : 0); prevA = b; return { b, aim: null }; }
    const pc = Math.floor(p.x / T), pr = playerRow(s), me = pr * W + pc; const g = goalNow();
    if (!plan || --planT <= 0 || plan.g !== g || plan.N[me] < 0) { plan = route(g); plan.g = g; planT = 90; if (!plan.ok) { if (g.kind) g.skip = true; plan = null; if (s.nBomb) tap(B.F); b |= rand() < 0.5 ? B.L : B.R; prevA = b; return { b, aim: null }; } }
    const n = plan.N[me]; if (n < 0) { prevA = b; return { b, aim: null }; }
    const nc = n % W, nr = (n / W) | 0, cx = pc * T + 8, below = s.g[(pr + 1) * W + pc] === AIR;
    if (nr > pr) { if (Math.abs(p.x - cx) > 2 && below) b |= p.x < cx ? B.R : B.L; else if (!below) b |= B.D; }
    else if (nr < pr) { if (Math.abs(p.x - cx) > 2) b |= p.x < cx ? B.R : B.L; b |= B.J; }
    else { b |= nc > pc ? B.R : B.L; if (!p.ground && (s.g[n] !== AIR || (p.y > pr * T + 8.5 && p.vy > -0.3))) b |= B.J; if (s.eff.dash && p.dashCd <= 0 && p.ground && s.g[n] === AIR && s.g[pr * W + nc + (nc - pc)] !== AIR) tap(B.S); }
    prevA = b; return { b, aim: null };
  };
}
