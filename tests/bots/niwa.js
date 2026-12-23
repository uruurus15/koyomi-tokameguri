// bots/niwa.js — 庭守の庭を遊ぶ相手（鍵盤だけ。ときどき迷う、ふつうの腕前）
import { K, canGrow, posAt, spotCost, kaguraNeed, SLAM_R, nextWave } from '../../src/games/niwa/sim.js';
import { TOWERS, TOWER_KEYS, T, COLS, ROWS, OX, OY, upCost } from '../../src/games/niwa/data.js';
import { B } from '../../src/core/input.js';
import { ready as gateReady, arrive } from '../../src/games/niwa/suimon.js';
import { canLight } from '../../src/games/niwa/sasoi.js';
const hyp = Math.hypot;
// 岩に引っかかったら、横へよけて回りこむ（まっすぐしか歩けないと、岩ひとつで何十秒も止まる）
export function makeBot(rng, M) {
  const bot = brain(rng, M), DIR = B.L | B.R | B.U | B.D; let x = 0, y = 0, n = 0, side = 0, left = 0;
  return () => { const o = bot(), p = M.s.p; if (Math.hypot(p.x - x, p.y - y) > 1.5 || !(o.b & DIR) || p.stun > 0) { x = p.x; y = p.y; n = 0; } else n++; if (left <= 0 && n > 14) { left = 16 + rng() * 26; side = !side; n = 0; } if (left > 0) { left--; const h = o.b & (B.L | B.R); return { ...o, b: (o.b & ~DIR) | (h ? (side ? B.U : B.D) : (side ? B.L : B.R)) }; } return o; };
}
function brain(rng, M) {
  const s = M.s, ONLY = globalThis.process?.env.ONLY, PLAN = ['frog', 'scare', 'hive', 'frog', 'up', 'mush', 'up', 'lens', 'bloom', 'up', 'hive', 'up', 'bloom', 'up', 'lens', 'bloom', 'up', 'up', 'bloom', 'bloom'].filter(k => k !== 'bloom' || !globalThis.process?.env.NO_BLOOM).map(k => (ONLY && k !== 'up' && k !== 'bloom' ? ONLY : k)); const LOOK = globalThis.process?.env.LOOK, SEEK = !!globalThis.process?.env.SEEK && !s.have[2]; let seen = -1, pi = 0, slow = 0, spot = null, think = 0, tgt = null, prev = 0, lag = 0;
  let gw = 0;
  // 道がよく見えるマス
  const BAD = +(globalThis.process?.env.BAD || 0); // 判断の下手な遊び手: 1 でたらめに置く、2 でたらめ＋育てるのが遅い、3 でたらめ＋育てない、4 番人を置かない、5 番人だけでこよみは斬らない
  function best(id) {
    if (BAD && BAD < 5) { const L = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (s.grid[r][c] === 0) L.push([c, r]); const [c, r] = L[Math.floor(rng() * L.length)]; return { c, r, x: OX + c * T + 8, y: OY + r * T + 8 }; }
    const R = TOWERS[id].range; let b = null, bv = -1;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { if (s.grid[r][c] !== 0) continue; const x = OX + c * T + 8, y = OY + r * T + 8; let n = 0; for (const p of s.paths) for (let d = 40; d < p.total; d += 12) { const q = posAt(p, d); if (hyp(q.x - x, q.y - y) < R) n += d < p.total * 0.8 ? 1 : 0.6; } for (const t of s.towers) if (t.id === id && hyp(t.x - x, t.y - y) < 46) n *= 0.6; n -= hyp(x - s.p.x, y - s.p.y) * 0.02; n *= 0.93 + rng() * 0.14; if (n > bv) { bv = n; b = { c, r, x, y }; } }
    return b;
  }
  const go = (x, y, near) => { const p = s.p, dx = x - p.x, dy = y - p.y; if (hyp(dx, dy) < near) return 0; const a = Math.atan2(dy, dx); let b = 0; if (Math.cos(a) > 0.38) b |= B.R; if (Math.cos(a) < -0.38) b |= B.L; if (Math.sin(a) > 0.38) b |= B.D; if (Math.sin(a) < -0.38) b |= B.U; return b; };
  return () => {
    const p = s.p; let b = 0; think--; const press = k => { if (!(prev & k)) b |= k; };
    const want = PLAN[pi], pressing = s.enemies.filter(e => e.d > s.paths[e.path].total * 0.62 && !e.under).length;
    if (s.fest) { if (s.f % 40 === 0) { lag = hyp(p.x - (s.bx || 0), p.y - (s.by || 0)) < 6 ? 14 : 0; s.bx = p.x; s.by = p.y; s.bd = [B.L, B.R, B.U, B.D][Math.floor(rng() * 4)]; } if (lag > 0) { lag--; prev = 0; return { b: s.bd }; } let q = null, bv = 1e9; for (const m of s.fest.L) if (m.t >= 0) { const d = hyp(m.x - p.x, m.y - p.y) - m.v * 6; if (d < bv) { bv = d; q = m; } } if (q) { b |= go(q.x, q.y + 5, 3); if (s.eff.dash && p.dashCd <= 0 && bv > 40) press(B.S); } prev = b; return { b }; }
    const danger = s.boss && !s.boss.dead && s.boss.act === 'tell';
    if (danger && lag++ > 16) { const q = s.boss, d = hyp(p.x - q.x, p.y - q.y); if (q.id === 'kama' && q.how === 'leap' ? hyp(p.x - q.tx, p.y - q.ty) < 40 : q.id === 'kama' ? d < 76 : q.id === 'slug' ? d < SLAM_R + 8 : q.id === 'mino' ? (q.how === 'ito' ? (q.aims || []).some(a => a.me && hyp(a.x - p.x, a.y - p.y) < 16) : d < 56) : true) { const a = q.id === 'kama' && q.how === 'cut' ? (d < 34 ? q.fa + Math.PI : Math.atan2(p.y - q.y, p.x - q.x)) : q.id !== 'queen' ? Math.atan2(p.y - q.y, p.x - q.x) : Math.atan2(p.y - q.y, p.x - q.x) + 1.57; b = go(p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 40, 2); if (s.eff.dash && p.dashCd <= 0 && q.at < 14) press(B.S); prev = b; return { b }; } } else if (!danger) lag = 0;
    { const q = s.boss; if (q && !q.dead && (q.act === 'curl' || q.act === 'slide' || q.act === 'topple') && BAD !== 5) { const d = hyp(q.x - p.x, q.y - p.y) - q.r; slow = (slow || 0) + 1; if (slow > 24) { b |= go(q.x, q.y, 14 + q.r); if (d < 24) b |= B.A; if (d > 90 && s.eff.dash && p.dashCd <= 0) press(B.S); prev = b; return { b }; } } else slow = 0; }
    if (LOOK && !spot && s.wave !== seen) { const W = nextWave(s), n = (W || []).reduce((a, q) => a + (q.fly ? q.n : 0), 0), air = s.towers.reduce((a, t) => a + (TOWERS[t.id].air ? t.lv : 0), 0); seen = s.wave; if (n > 4 && air < n) PLAN.splice(pi, 0, 'hive', 'frog'); } // LOOK=1 つぎの波の札を見て、飛ぶ虫に届く番人を先に置く遊び手
    // 置く・育てる
    if (BAD === 4) { /* 置かない */ }
    else if (BAD === 3 && (want === 'up' || want === 'bloom')) pi++;
    else if (BAD === 2 && (want === 'up' || want === 'bloom') && !spot && s.dew < 150) { /* ためこむ */ }
    else if (want && pressing < 3 && !s.over) {
      if (want === 'bloom') { if (!spot) { const c = s.towers.filter(t => t.lv < 4 && canGrow(s, t) && !s.towers.some(o => o.id === t.id && o.lv >= 4)).sort((a, q) => q.lv - a.lv || q.kills - a.kills)[0]; if (!c) pi++; else if (s.dew >= upCost(c.id, c.lv)) { spot = { c: c.c, r: c.r, x: c.x, y: c.y, up: c, lv: c.lv }; if (c.lv < 3) pi--; } } }
      else if (want === 'up') { if (!spot) { const c = s.towers.filter(t => t.lv < 3).sort((a, q) => upCost(a.id, a.lv) - upCost(q.id, q.lv) - (a.kills - q.kills) * 3)[0]; if (!c) pi++; else if (s.dew >= upCost(c.id, c.lv)) spot = { c: c.c, r: c.r, x: c.x, y: c.y, up: c, lv: c.lv }; } }
      else if (!spot && s.dew >= TOWERS[want].cost) spot = best(want);
      if (spot) {
        if (spot.up ? spot.up.lv !== spot.lv : s.grid[spot.r][spot.c] !== 0) { spot = null; pi++; }
        else {
          const i = TOWER_KEYS.indexOf(want); if (!spot.up && s.sel !== i) press(B.Q); const q = s.spot;
          if (q && q.c === spot.c && q.r === spot.r) { if ((spot.up || s.sel === i) && s.dew >= spotCost(s)) press(B.B); } else { const m = go(spot.x, spot.y, 3); b |= m || [B.L, B.R, B.U, B.D][Math.floor(rng() * 4)]; }
          spot.n = (spot.n || 0) + 1; if (spot.n > 600) { spot = null; } prev = b; return { b };
        }
      }
    }
    if (s.lives < s.maxLives - 4 && s.musubi > 0) press(B.E);
    const flock = q => (q || []).some(e => e.fly && e.n > 7), rush = SEEK && s.wave <= s.st.pure + 1; // SEEK=1 五つ目の波までは、飛ぶ虫の群れのために舞をとっておき、灯に近い飛ぶ虫から斬る
    if (!s.calm && s.kagura >= kaguraNeed(s) && (rush && flock(nextWave(s)) ? s.enemies.some(e => s.paths[e.path].total - e.d < 60) : rush ? s.enemies.length > 4 : s.enemies.length > 7 || s.boss)) press(B.J);
    // 実
    if (s.fruits.length) { const q = s.fruits[0]; b |= go(q.x, q.y, 2); prev = b; return { b }; }
    if (s.calm && s.bush && s.wave >= 1) { const q = s.bush; b |= go(q.x, q.y, 20); if (hyp(q.x - p.x, q.y - p.y) < 26) press(B.A); prev = b; return { b }; }
    { const w = s.boss && !danger && s.towers.filter(t => t.web > 0).sort((a, c) => hyp(a.x - p.x, a.y - p.y) - hyp(c.x - p.x, c.y - p.y))[0]; if (w && hyp(w.x - p.x, w.y - p.y) < 130) { b |= go(w.x, w.y, 18); if (hyp(w.x - p.x, w.y - p.y) < 26) press(B.A); prev = b; return { b }; } }
    // 水門: 近くにいて、橋へ虫が三匹より多く向かっているときだけ斬りに行く（NO_GATE=1 で使わない）
    if (gateReady(s.sui) && !s.boss && !globalThis.process?.env.NO_GATE && pressing < 2) { const g = s.sui, d = hyp(g.x - p.x, g.y - p.y); if (d < 120) { let n = 0; for (const e of s.enemies) if (!e.fly && !e.boss && !e.under) { const go2 = posAt(s.paths[e.path], e.d + e.spd * (arrive(g, s.bridges[0]) + d / 1.7)); if (s.bridges.some(b => Math.abs(b.x - go2.x) < 24 && Math.abs(b.y - go2.y) < 14)) n++; } if (n >= 2 || (gw > 0 && n)) { gw = 90; } if (gw > 0) { gw--; b |= go(g.x, g.y + 14, 8); if (d < 34) press(B.A); prev = b; return { b }; } } }
    // 斬る相手: 灯に近い虫。金のチョウは先に
    if (think <= 0 || !tgt || tgt.dead) { think = 24 + rng() * 24; tgt = null; let bv = -1e9; for (const e of s.enemies) { if (e.under) continue; const rest = s.paths[e.path].total - e.d, v = -hyp(e.x - p.x, e.y - p.y) - rest * 0.35 + (e.id === 'gold' ? 260 : 0) + (rush && e.fly ? 60 : 0) + (rush && rest < 200 ? 80 : 0) + (e.boss ? 60 : 0); if (v > bv) { bv = v; tgt = e; } } }
    if (tgt) {
      const d = hyp(tgt.x - p.x, tgt.y - p.y) - tgt.r; b |= go(tgt.x, tgt.y, 14 + tgt.r); if (d < 24 && BAD !== 5) b |= B.A; if (d < 90 && s.fire > 0 && rng() < 0.03) press(B.F); if (d > 90 && s.eff.dash && p.dashCd <= 0) press(B.S);
    } else if (s.drops.length) { const q = s.drops[0]; b |= go(q.x, q.y, 4); } else { const e = posAt(s.paths[0], s.paths[0].total * 0.45); b |= go(e.x, e.y, 20); }
    if (globalThis.process?.env.SASOI && canLight(s) && s.wave >= (+process.env.SASOI || 1)) { const q = s.saso; if (hyp(q.x - p.x, q.y - p.y) < 26) press(B.A); else { b = go(q.x, q.y, 20); if (s.f % 60 === 0) { lag = hyp(p.x - (s.ex || 0), p.y - (s.ey || 0)) < 8 ? 24 : 0; s.ex = p.x; s.ey = p.y; } if (lag > 0 && lag--) b = [B.L, B.D, B.R, B.U][(s.f / 60 | 0) % 4]; } prev = b; return { b }; }
    if (s.beads && s.calm && !globalThis.process?.env.NO_BEADS) { const q = s.beads.L.filter(q => !q.got).sort((a, c) => hyp(a.x - p.x, a.y - p.y) - hyp(c.x - p.x, c.y - p.y))[0]; if (q) { prev = 0; const m = go(q.x, q.y, 3); if (s.f % 90 === 0) { lag = hyp(p.x - (s.ex || 0), p.y - (s.ey || 0)) < 8 ? 20 : 0; s.ex = p.x; s.ey = p.y; } return { b: lag > 0 && lag-- ? [B.L, B.R, B.U, B.D][(s.f / 90 | 0) % 4] : m }; } }
    if (s.calm && s.wave > 0 && !s.fruits.length && (!want || s.dew < 45)) press(B.J);
    prev = b; return { b };
  };
}
