// great.js — 坑道の主の大技。体力が半分を切ると出し、しのぐと「崩れ」て大きな隙ができる（DOM 非依存）
import { cx, cy, clamp, shoot, snd, fx, rnd } from './core.js';

export const GREAT = { beetle: '天井ころがし', golem: '三度の火柱', eater: '灯喰らいの光', moth: '銀粉の渦', shade: '影の早駆け', sansho: '水晶ばしら' };
export const BREAK_T = 105, BREAK_DMG = 1, GREAT_CD = 660; // 崩れの長さ・崩れのあいだに増える傷・次の大技まで
const FIRE_T = 72; // 三度の火柱: 逃げ場が見えてから火が立つまで
const REST = { beetle: 'idle', golem: 'walk', eater: 'hover', moth: 'move', shade: 'move', sansho: 'crawl' }; // この構えのときに入る
const warn = (s, x, y, w, h, t, kind) => s.warns.push({ x, y, w, h, t, t0: t, kind });

function fall(s, b) { // 崩れる
  b.great = { k: 'broken', t: BREAK_T }; b.broken = true; b.tired = b.type === 'golem'; b.state = b.type === 'beetle' ? 'dizzy' : 'rest'; b.sink = 0; b.fan = b.dive = null; b.harm = false; b.hittable = true; b.vx = b.vy = 0; b.arm = 0; b.alpha = 1; s.shake = Math.max(s.shake, 12); snd(s, 'thud'); fx(s, 'broken', { x: cx(b), y: b.y });
}
// 吊り物が当たったときの短い崩れ。次の大技までの間は変えない
export function breakBoss(s, b, t, cd) { fall(s, b); b.great.t = t; b.great.cd = cd; b.boxes = null; b.squash = 0; b.wobble = 0; }
function waves(s, b, v) { for (const d of [-1, 1]) shoot(s, { x: cx(b) + d * 20, y: s.arena.floor - 6, w: 14, h: 12, vx: d * v, kind: 'wave', life: 150 }); }

const sink = (s, b, G, A) => { b.y += 2 + (G.v = (G.v || 0) + 0.3); if (b.y + b.h >= A.floor) { b.y = A.floor - b.h; fx(s, 'rubble', { x: cx(b), y: b.y + b.h }); fall(s, b); } };
const MOVE = {
  // 天井の真ん中から、銀粉を渦に巻いて降らせる。腕のあいだを歩いてかわす。舞いつかれると床に落ちる
  moth(s, b, G, A) {
    const mx = (A.x0 + A.x1) / 2 - b.w / 2, my = A.top + 40; b.flap = (b.flap || 0) + (G.k === 'spin' ? 2 : 1); b.harm = G.k === 'sink'; b.state = G.k === 'prep' ? 'fanPrep' : 'rest'; if (G.k !== 'sink') { b.x += (mx - b.x) * 0.08; b.y += (my - b.y) * 0.08; }
    if (G.k === 'prep') { if (G.t <= 0) { G.k = 'spin'; G.t = 250; G.a = rnd(s) * 6.28; G.d = rnd(s) < 0.5 ? 1 : -1; } }
    else if (G.k === 'spin') { if (G.t > 30 && G.t % 9 === 0) { G.a += 0.235 * G.d; if (G.t === 135) G.d *= -1; for (let i = 0; i < 3; i++) { const a = G.a + i * 2.0944; if (Math.sin(a) > -0.25) shoot(s, { x: cx(b) - 4, y: cy(b), w: 7, h: 7, vx: Math.cos(a) * 1.75, vy: Math.sin(a) * 1.75, kind: 'shard', life: 240 }); } if (G.t % 27 === 0) snd(s, 'shards'); } if (G.t <= 0) G.k = 'sink'; }
    else sink(s, b, G, A);
  },
  // 壁から壁へ三度駆けぬける。低い影は跳び、高い影は下でやりすごす。さいごは頭の上から降ってくる
  shade(s, b, G, A) {
    const p = s.p; b.state = 'dashPrep';
    if (G.k === 'prep') { b.harm = false; if (G.t <= 0) { G.k = 'aim'; G.n = 0; G.t = 0; G.side = cx(p) < (A.x0 + A.x1) / 2 ? 1 : -1; } }
    else if (G.k === 'aim') { if (!G.set) { if (G.n >= 3) { G.k = 'over'; G.t = 46; G.lock = false; return; } G.low = G.n !== 1; G.y = G.low ? A.floor - b.h - 1 : A.floor - b.h - 40; G.set = true; G.t = 44; b.harm = false; warn(s, A.x0, G.y + 2, A.x1 - A.x0, b.h - 4, 44, 'beam'); snd(s, 'charge'); } b.x += ((G.side < 0 ? A.x0 + 16 : A.x1 - 16 - b.w) - b.x) * 0.24; b.y += (G.y - b.y) * 0.24; b.face = -G.side; if (G.t <= 0) { G.k = 'dash'; G.set = false; b.vx = -G.side * 9; b.harm = true; b.y = G.y; snd(s, 'whoosh'); s.shake = 6; } }
    else if (G.k === 'dash') { b.state = 'dash'; b.x += b.vx; b.face = Math.sign(b.vx); if ((b.vx < 0 && b.x < A.x0 + 20) || (b.vx > 0 && b.x + b.w > A.x1 - 20)) { b.vx = 0; G.n++; G.side *= -1; G.k = 'aim'; G.t = 0; } }
    else if (G.k === 'over') { b.harm = false; if (G.t > 24) { b.x += (clamp(cx(p) - b.w / 2, A.x0 + 16, A.x1 - 16 - b.w) - b.x) * 0.3; b.y += (A.top + 24 - b.y) * 0.25; } else if (!G.lock) { G.lock = true; warn(s, b.x - 4, A.top, b.w + 8, A.floor - A.top, 24, 'drop'); } if (G.t <= 0) { G.k = 'sink'; G.v = 5; b.harm = true; snd(s, 'whoosh'); } }
    else { sink(s, b, G, A); if (G !== b.great) waves(s, b, 2.7); }
  },
  // 壁をのぼって天井を転がり、真上から落ちてくる。ひっくり返って起き上がれない
  beetle(s, b, G, A) {
    const L = A.x0 + 16, R = A.x1 - 16 - b.w, sp = 4.2;
    if (G.k === 'prep') { b.state = 'rollPrep'; b.wobble = G.t % 6 < 3 ? 1.6 : -1.6; if (G.t <= 0) { G.k = 'run'; G.d = cx(b) < (A.x0 + A.x1) / 2 ? -1 : 1; b.face = G.d; b.wobble = 0; b.state = 'roll'; snd(s, 'roll'); } }
    else if (G.k === 'run') { b.x = clamp(b.x + G.d * sp, L, R); b.y = Math.min(A.floor - b.h, b.y + 4); if (b.x === L || b.x === R) { G.k = 'climb'; s.shake = 8; snd(s, 'thud'); } }
    else if (G.k === 'climb') { b.y -= sp; if (b.y <= A.top + 12) { b.y = A.top + 12; G.k = 'ceil'; G.t = 150; G.d *= -1; b.face = -G.d; snd(s, 'roll'); } }
    else if (G.k === 'ceil') { b.x = clamp(b.x + G.d * 3.4, L, R); if (G.t % 16 === 0) shoot(s, { x: cx(b), y: b.y + b.h, w: 8, h: 8, vy: 0.4, grav: 0.16, kind: 'pebble', life: 160 }); if ((b.x === L || b.x === R) && G.t < 130) G.d *= -1; if ((G.t < 118 && Math.abs(cx(b) - cx(s.p)) < 5) || G.t <= 0) { G.k = 'hang'; G.t = 32; warn(s, b.x + 2, A.top, b.w - 4, A.floor - A.top, 32, 'drop'); snd(s, 'growl'); } }
    else if (G.k === 'hang') { if (G.t <= 0) { G.k = 'drop'; snd(s, 'whoosh'); } }
    else if (G.k === 'drop') { b.y += 8.4; if (b.y + b.h >= A.floor) { b.y = A.floor - b.h; fx(s, 'rubble', { x: cx(b), y: b.y + b.h }); waves(s, b, 2.7); fall(s, b); } }
  },
  // 床いちめんの火柱。燃えない所が三度うつる
  golem(s, b, G, A) {
    b.vx = 0; b.state = 'breathPrep'; b.harm = true;
    if (G.k === 'prep') { if (G.t <= 0) { G.k = 'fire'; G.n = 0; G.t = 0; G.x = cx(s.p); } return; }
    if (G.t <= 0) {
      if (G.n >= 3) return fall(s, b);
      G.n++; G.t = FIRE_T + 34; const x0 = A.x0 + 18, x1 = A.x1 - 18, m = cx(b), ok = g => g > x0 + 26 && g < x1 - 26 && Math.abs(g - m) >= 50; let g = clamp(G.x, x0 + 27, x1 - 27); // 逃げ場は、番人をまたがずに歩いて間に合う隣へ
      if (G.n === 1) { if (!ok(g)) { const d = g < m ? -1 : 1; g = ok(m + d * 56) ? m + d * 56 : m - d * 56; } }
      else { const d = rnd(s) < 0.5 ? -1 : 1; for (const q of [d * 84, -d * 84, d * 58, -d * 58]) if (ok(G.x + q) && (G.x + q < m) === (G.x < m)) { g = G.x + q; break; } }
      G.x = g;
      for (let x = x0 + 8; x < x1; x += 17) if (Math.abs(x - G.x) > 32) { warn(s, x - 8, A.floor - 70, 16, 70, FIRE_T, 'floor'); s.later.push({ t: FIRE_T, f: () => { const q = shoot(s, { x, y: A.floor - 34, w: 14, h: 68, kind: 'pillar', life: 24, solid: false }); q.noHit = true; if (x < x0 + 20) { s.shake = 10; snd(s, 'flame'); } } }); }
      fx(s, 'safe', { x: G.x, y: A.floor, n: FIRE_T }); snd(s, 'rumble');
    }
  },
  // もぐっては足もとから跳び出すのを四度。跳び出した所に水晶の柱が残って道をせばめる。さいごは腹から落ちて伸びる
  sansho(s, b, G, A) {
    b.tongue = 0; b.vx = 0;
    if (G.k === 'prep') { b.state = 'divePrep'; b.sink = 1 - G.t / 46; if (G.t % 6 === 0) fx(s, 'rubble', { x: cx(b) + (rnd(s) - 0.5) * 40, y: A.floor }); if (G.t <= 0) { G.k = 'chase'; G.n = 0; G.t = 60; } }
    else if (G.k === 'chase') {
      b.state = 'under'; b.harm = false; b.hittable = false; b.sink = 1; b.y = A.floor - b.h; if (G.t > 30) { b.x = clamp(b.x + clamp((cx(s.p) - cx(b)) * 0.12, -4, 4), A.x0 + 18, A.x1 - 18 - b.w); if (G.t % 4 === 0) fx(s, 'dust', { x: cx(b), y: A.floor }); }
      if (G.t === 30) { warn(s, cx(b) - 24, A.floor - 92, 48, 92, 30, 'floor'); snd(s, 'rumble'); } if (G.t <= 0) { G.k = 'jump'; G.n++; G.v = -8.2; b.state = 'leap'; s.shake = 10; snd(s, 'jump'); fx(s, 'rubble', { x: cx(b), y: A.floor }); G.x = cx(b); }
    } else if (G.k === 'jump') {
      b.sink = 0; b.harm = true; b.hittable = true; G.v += 0.4; b.y += G.v; if (b.y + b.h >= A.floor && G.v > 0) {
        b.y = A.floor - b.h; if (G.n >= 4) { for (const d of [-1, 1]) shoot(s, { x: cx(b) + d * 26, y: A.floor - 12, w: 12, h: 12, vx: d * 2.7, kind: 'wave', life: 120 }); return fall(s, b); }
        const q = shoot(s, { x: G.x - 8, y: A.floor - 30, w: 16, h: 30, kind: 'crystal', life: 190, solid: false }); q.noHit = true; snd(s, 'chime'); fx(s, 'shards', { x: G.x, y: A.floor - 10 }); G.k = 'chase'; G.t = 58; } }
  },
  // 高い光と低い光が続けざまに走る。低い光は跳び、高い光は地に伏せる。吐ききると床に落ちる
  eater(s, b, G, A) {
    const mx = (A.x0 + A.x1) / 2 - b.w / 2, my = A.top + 34; b.state = 'beamPrep'; b.harm = false; b.alpha = 1; if (G.k !== 'sink') { b.x += (mx - b.x) * 0.09; b.y += (my - b.y) * 0.09; }
    if (G.k === 'prep') { if (G.t <= 0) { G.k = 'beam'; G.n = 0; G.t = 0; } }
    else if (G.k === 'beam') { if (G.t <= 0) { if (G.n >= 5) { G.k = 'sink'; return; } const low = G.n % 2 === 0, y = A.floor - (low ? 9 : 50); G.n++; G.t = 58; warn(s, A.x0, y - (low ? 5 : 8), A.x1 - A.x0, low ? 10 : 16, 44, 'beam'); s.later.push({ t: 44, f: () => { const q = shoot(s, { x: (A.x0 + A.x1) / 2, y, w: A.x1 - A.x0, h: low ? 9 : 16, kind: 'beam', life: 13, solid: false }); q.noHit = true; s.shake = Math.max(s.shake, 6); snd(s, 'beam'); } }); snd(s, 'charge'); } }
    else { b.y += 2 + (b.y - my) * 0.06; if (b.y + b.h >= A.floor) { b.y = A.floor - b.h; fx(s, 'rubble', { x: cx(b), y: b.y + b.h }); fall(s, b); } }
  },
};

// 大技のあいだは true（ふだんの動きを止める）
export function great(s, b) {
  if (!MOVE[b.type]) return false; if (b.greatCd > 0) b.greatCd--;
  const G = b.great, A = s.arena;
  if (!G) {
    if (b.hp > b.maxHp / 2 || b.greatCd > 0 || b.state !== REST[b.type] || s.p.deadT) return false;
    b.great = { k: 'prep', t: 46 }; b.boxes = null; b.vx = b.vy = 0; b.squash = 0; snd(s, 'growl'); fx(s, 'great', { id: b.type, name: GREAT[b.type], first: !b.greatN }); b.greatN = (b.greatN || 0) + 1; return true;
  }
  G.t--;
  if (G.k === 'broken') { if (b.type !== 'eater' && b.y + b.h < A.floor) b.y = Math.min(A.floor - b.h, b.y + 5); if (G.t <= 0) { b.great = null; b.broken = b.tired = false; b.greatCd = G.cd ?? GREAT_CD; b.state = REST[b.type]; b.t = 40; b.harm = true; if (b.type === 'eater') b.spot = -1; fx(s, 'rise', { x: cx(b), y: cy(b) }); } return true; }
  MOVE[b.type](s, b, G, A); return true;
}
