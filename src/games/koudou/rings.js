// rings.js — 狐火の輪くぐり: 最初の輪をくぐると、先の輪に火がともる。順にぜんぶくぐると、ハートと狐火のほうび
// 場所はボットが実際に走った道筋から取った（だから必ず届く）。n はそのとき走りぬけたコマ数。地形を変えたら取り直す
import { T, cx, cy, fx, snd } from './core.js';
const SETS = { 0: [{"n":389,"at":[[1113,227],[1188,158],[1243,122],[1309,90],[1353,184],[1412,138],[1446,184],[1490,225],[1540,184],[1644,191],[1724,186]]},{"n":311,"at":[[2547,213],[2614,186],[2688,198],[2766,155],[2834,136],[2927,152],[2988,210],[3095,196]]}],
  2: [{"n":582,"at":[[1162,149],[1243,120],[1347,104],[1369,206],[1473,202],[1532,202],[1617,173],[1708,152]]},{"n":290,"at":[[2426,214],[2498,172],[2593,171],[2665,184],[2745,202],[2839,184],[2937,219],[3038,187]]}],
  3: [{"n":321,"at":[[907,78],[1012,88],[1118,88],[1190,88],[1230,184],[1291,184],[1370,202],[1438,184],[1502,165]]},{"n":337,"at":[[2561,217],[2626,187],[2712,150],[2793,145],[2898,142],[2962,177],[3025,212],[3130,197]]}] };
export const RING_R = 19, SLACK = 1.7;
export function makeRings(stage) { return (SETS[stage] || []).map(q => ({ at: q.at, limit: Math.round(q.n * SLACK) + 60, st: 'idle', i: 0, t: 0, cool: 0 })); }
export function stepRings(s) {
  const p = s.p, x = cx(p), y = cy(p), gone = p.deadT || p.hazT;
  for (const r of s.rings) {
    if (r.cool > 0) r.cool--; if (r.st === 'done') { r.t++; continue; }
    if (r.st === 'run' && (gone || ++r.t > r.limit)) { r.st = 'idle'; r.i = 0; r.t = 0; r.cool = 40; fx(s, 'ringOut', { x: r.at[0][0], y: r.at[0][1] }); snd(s, 'ringout'); continue; }
    if (gone || r.cool > 0) continue; const [rx, ry] = r.at[r.i]; if (Math.hypot(x - rx, y - ry) > RING_R) continue;
    if (r.st === 'idle') { r.st = 'run'; r.t = 0; s.ringTry = (s.ringTry || 0) + 1; }
    r.i++; fx(s, 'ring', { x: rx, y: ry, n: r.i, m: r.at.length }); s.fx.push({ t: 'snd', n: 'ring', r: 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][r.i - 1] / 12) }); p.meter = Math.min(99, p.meter + 6 * s.gain); p.dashOk = true;
    if (r.i >= r.at.length) { r.st = 'done'; r.t = 0; s.ringDone = (s.ringDone || 0) + 1; if (p.hp < p.maxHp) p.hp++; p.meter = 99; fx(s, 'ringAll', { x, y, n: r.at.length }); snd(s, 'relic'); snd(s, 'heal'); s.shake = 6; }
  }
}
void T;
