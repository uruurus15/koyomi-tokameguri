// bosses.js — ボスのふるまい（DOM 非依存）
import { T, moveX, moveY, cx, cy, approach, clamp, shoot, snd, fx, rnd } from './core.js';

const sign = v => (v > 0 ? 1 : v < 0 ? -1 : 0);
function pick(s, arr) { return arr[Math.floor(rnd(s) * arr.length)]; }
function warn(s, x, y, w, h, t, kind = 'line') { s.warns.push({ x, y, w, h, t, t0: t, kind }); }
function ground(s, b) { b.vy = Math.min(b.vy + 0.35, 7); moveX(s, b); moveY(s, b); }

export const BOSS = {
  // ステージ1: 岩転がしの大甲虫
  beetle: {
    name: '岩転がしの大甲虫', sub: '苔むす入口の主', hp: 22, w: 40, h: 28,
    init(s, b) { b.state = 'idle'; b.t = 40; b.face = -1; },
    update(s, b) {
      const A = s.arena, p = s.p, ph2 = b.hp <= b.maxHp / 2;
      const dx = cx(p) - cx(b);
      b.t--;
      b.harm = true;
      switch (b.state) {
        case 'idle':
          b.vx = approach(b.vx, 0, 0.25);
          if (b.onGround) b.face = sign(dx) || b.face;
          if (b.t <= 0) {
            const r = rnd(s);
            if (r < 0.42) { b.state = 'rollPrep'; b.t = ph2 ? 24 : 34; snd(s, 'growl'); }
            else if (r < 0.82 || !ph2) { b.state = 'leapPrep'; b.t = 22; }
            else { b.state = 'spit'; b.t = 50; b.k = 0; }
          }
          break;
        case 'rollPrep':
          b.vx = 0; b.wobble = (b.t % 6 < 3) ? 1 : -1;
          if (b.t <= 0) { b.state = 'roll'; b.wobble = 0; b.vx = b.face * (ph2 ? 4.1 : 3.3); b.rolls = (b.rolls || 0); snd(s, 'roll'); }
          break;
        case 'roll':
          b.vx = b.face * (ph2 ? 4.1 : 3.3);
          if (b.hitWall) {
            s.shake = 14; snd(s, 'thud');
            const n = ph2 ? 5 : 3;
            for (let i = 0; i < n; i++) {
              const x = A.x0 + 40 + rnd(s) * (A.x1 - A.x0 - 80);
              warn(s, x - 6, A.top, 12, A.floor - A.top, 34, 'drop');
              s.later.push({ t: 34, f: s => shoot(s, { x, y: A.top + 6, w: 10, h: 10, vy: 0.5, grav: 0.22, kind: 'pebble', life: 160 }) });
            }
            if (ph2 && !b.second) { b.second = true; b.face *= -1; b.state = 'rollPrep'; b.t = 16; }
            else { b.second = false; b.state = 'dizzy'; b.t = 50; b.face *= -1; }
          }
          break;
        case 'dizzy':
          b.vx = approach(b.vx, 0, 0.3);
          if (b.t <= 0) { b.state = 'idle'; b.t = 26; }
          break;
        case 'leapPrep':
          b.vx = 0; b.squash = 1;
          if (b.t <= 0) { b.squash = 0; b.state = 'leap'; b.vy = -7; b.vx = clamp(dx / 48, -3.4, 3.4); b.air = true; snd(s, 'jump'); }
          break;
        case 'leap':
          if (b.onGround && b.vy === 0 && b.air) {
            b.air = false; s.shake = 12; snd(s, 'thud'); fx(s, 'rubble', { x: cx(b), y: b.y + b.h });
            for (const d of [-1, 1]) shoot(s, { x: cx(b) + d * 20, y: b.y + b.h - 6, w: 14, h: 12, vx: d * (ph2 ? 3 : 2.5), kind: 'wave', life: 150 });
            b.vx = 0; b.state = 'idle'; b.t = ph2 ? 28 : 40;
          }
          break;
        case 'spit':
          b.vx = 0;
          if (b.t === 40 || b.t === 28 || b.t === 16) {
            shoot(s, { x: cx(b), y: b.y, w: 10, h: 10, vx: clamp(dx / 50, -3.5, 3.5) + (rnd(s) - 0.5) * 1.6, vy: -5.2, grav: 0.18, kind: 'pebble', life: 200 });
            snd(s, 'spit');
          }
          if (b.t <= 0) { b.state = 'idle'; b.t = 30; }
          break;
      }
      ground(s, b);
    },
  },

  // ステージ2: 水晶羽の大蛾
  moth: {
    name: '銀粉の大蛾', sub: '苔の闇を舞うもの', hp: 26, w: 34, h: 24, fly: true,
    init(s, b) { b.state = 'move'; b.t = 60; b.tx = b.x; b.ty = b.y - 30; },
    update(s, b) {
      const A = s.arena, p = s.p, ph2 = b.hp <= b.maxHp / 2;
      b.t--; b.harm = true; b.flap = (b.flap || 0) + 1;
      switch (b.state) {
        case 'move': {
          const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy);
          const sp = ph2 ? 1.8 : 1.4;
          if (d > 2) { b.x += dx / d * Math.min(sp, d); b.y += dy / d * Math.min(sp, d); }
          b.y += Math.sin(b.flap * 0.1) * 0.4;
          b.face = sign(cx(p) - cx(b)) || 1;
          if (b.t <= 0) {
            const r = rnd(s);
            if (r < 0.4) { b.state = 'fanPrep'; b.t = FAN_T; b.fan = null; fx(s, 'charge', { x: cx(b), y: cy(b), big: true }); }
            else if (r < 0.72) { b.state = 'swoopPrep'; b.t = FAN_T; b.dive = null; }
            else { b.state = 'rain'; b.t = 46; b.k = 0; }
          }
          break;
        }
        case 'fanPrep': // 銀粉の扇: 灯守の影と同じく、先に道を見せる
          if (!b.fan && b.t <= FAN_T - 6) aimFan(b, p, ph2 ? 7 : 5, 0.2);
          if (b.t <= 0) {
            for (const a of b.fan) {
              shoot(s, { x: cx(b), y: cy(b), w: 8, h: 8, vx: Math.cos(a) * 2.3, vy: Math.sin(a) * 2.3, kind: 'shard', life: 220 });
            }
            snd(s, 'shards'); b.fan = null; b.state = 'move'; b.t = 50; newSpot(s, b);
          }
          break;
        case 'swoopPrep':
          if (!b.dive) { b.y -= 0.8; if (b.t <= FAN_T - 10) { const tx = cx(p) - b.w / 2, ty = p.y - 8, d = Math.hypot(tx - b.x, ty - b.y) || 1; b.dive = [(tx - b.x) / d, (ty - b.y) / d]; } } // ねらいを決めたら、その道のまま飛びこむ
          if (b.t <= 0) {
            b.vx = b.dive[0] * (ph2 ? 4.4 : 3.8); b.vy = b.dive[1] * (ph2 ? 4.4 : 3.8); b.dive = null;
            b.state = 'swoop'; b.t = 46; snd(s, 'whoosh');
          }
          break;
        case 'swoop':
          b.x += b.vx; b.y += b.vy;
          if (b.y + b.h > A.floor - 4) { b.y = A.floor - 4 - b.h; b.vy = 0; }
          if (b.x < A.x0 + 18) { b.x = A.x0 + 18; b.vx = 0; }
          if (b.x + b.w > A.x1 - 18) { b.x = A.x1 - 18 - b.w; b.vx = 0; }
          if (b.t <= 0) { b.vx = 0; b.vy = 0; b.state = 'move'; b.t = 50; newSpot(s, b); }
          break;
        case 'rain':
          if (b.t === 40) {
            const n = ph2 ? 6 : 4, xs = [cx(p)];
            while (xs.length < n) xs.push(A.x0 + 30 + rnd(s) * (A.x1 - A.x0 - 60));
            for (const x of xs) {
              warn(s, x - 6, A.top, 12, A.floor - A.top, 40, 'drop');
              s.later.push({ t: 40, f: s => shoot(s, { x, y: A.top + 6, w: 8, h: 14, vy: 1, grav: 0.3, kind: 'icicle', life: 120 }) });
            }
            snd(s, 'chime');
          }
          if (b.t <= 0) { b.state = 'move'; b.t = 60; newSpot(s, b); }
          break;
      }
    },
  },

  // ステージ3: 炉の番人
  golem: {
    name: '炉の番人', sub: '溶鉱の炉の主', hp: 32, w: 40, h: 44,
    init(s, b) { b.state = 'walk'; b.t = 60; b.face = -1; },
    update(s, b) {
      const A = s.arena, p = s.p, ph2 = b.hp <= b.maxHp / 2;
      const dx = cx(p) - cx(b);
      b.t--; b.harm = true; b.boxes = null;
      switch (b.state) {
        case 'walk':
          b.face = sign(dx) || b.face;
          b.vx = Math.abs(dx) > 50 ? b.face * (ph2 ? 0.75 : 0.5) : 0;
          if (b.t <= 0 || (Math.abs(dx) < 60 && b.t < 30)) {
            // 続けて同じ技は出さない。火柱と跳びは体力が 3/4 を切ってから（近くで戦っても、叩きつけばかりにならないように）
            const L = (b.hp <= b.maxHp * 0.75 ? ['slam', 'breath', 'jets', 'jump'] : ['slam', 'breath']).filter(q => q !== b.last), q = b.last ? L[Math.floor(rnd(s) * L.length)] : Math.abs(dx) < 80 ? 'slam' : 'breath'; b.last = q;
            if (q === 'slam') { b.state = 'slamPrep'; b.t = 34; snd(s, 'growl'); }
            else if (q === 'breath') { b.state = 'breathPrep'; b.t = 32; fx(s, 'charge', { x: cx(b) + b.face * 16, y: b.y + 12, big: true }); }
            else if (q === 'jets') { b.state = 'jets'; b.t = 60; }
            else { b.state = 'jumpPrep'; b.t = 24; }
          }
          break;
        case 'slamPrep':
          b.vx = 0; b.arm = 1 - b.t / 34;
          if (b.t <= 0) { b.state = 'slam'; b.t = 12; s.shake = 14; snd(s, 'slam'); fx(s, 'rubble', { x: cx(b) + b.face * 34, y: b.y + b.h });
            for (const d of [-1, 1]) shoot(s, { x: cx(b) + b.face * 34, y: b.y + b.h - 6, w: 12, h: 12, vx: d * 2.6, kind: 'wave', life: 120 });
          }
          break;
        case 'slam':
          b.arm = 0;
          b.boxes = [{ x: b.face > 0 ? b.x + b.w : b.x - 38, y: b.y + b.h - 26, w: 38, h: 26 }];
          if (b.t <= 0) { b.state = 'rest'; b.t = 40; }
          break;
        case 'breathPrep':
          b.vx = 0;
          if (b.t <= 0) { b.state = 'breath'; b.t = 54; snd(s, 'flame'); }
          break;
        case 'breath':
          if (b.t % 4 === 0) {
            const up = Math.sin(b.t * 0.2) * 0.6;
            shoot(s, { x: cx(b) + b.face * 20, y: b.y + 14, w: 10, h: 10, vx: b.face * (2.6 + rnd(s) * 0.8), vy: -1.2 + up, grav: 0.1, kind: 'fire', life: 80 });
          }
          if (b.t <= 0) { b.state = 'rest'; b.t = 36; }
          break;
        case 'jets':
          b.vx = 0;
          if (b.t === 58) {
            const xs = [cx(p)];
            for (let i = 0; i < 3; i++) xs.push(A.x0 + 30 + rnd(s) * (A.x1 - A.x0 - 60));
            for (const x of xs) {
              warn(s, x - 8, A.floor - 70, 16, 70, 44, 'floor');
              s.later.push({ t: 44, f: s => { const q = shoot(s, { x, y: A.floor - 34, w: 16, h: 68, kind: 'pillar', life: 40, solid: false }); q.noHit = true; } });
            }
            snd(s, 'rumble');
          }
          if (b.t <= 0) { b.state = 'walk'; b.t = 50; }
          break;
        case 'jumpPrep':
          b.vx = 0;
          if (b.t <= 0) { b.state = 'jump'; b.vy = -7.4; b.vx = clamp(dx / 50, -3, 3); b.air = true; snd(s, 'jump'); }
          break;
        case 'jump':
          if (b.onGround && b.air) {
            b.air = false; b.vx = 0; s.shake = 16; snd(s, 'slam');
            for (const d of [-1, 1]) shoot(s, { x: cx(b) + d * 22, y: b.y + b.h - 6, w: 12, h: 12, vx: d * 3, kind: 'wave', life: 120 });
            b.state = 'rest'; b.t = 34;
          }
          break;
        case 'rest':
          b.vx = 0; b.tired = true;
          if (b.t <= 0) { b.tired = false; b.state = 'walk'; b.t = ph2 ? 40 : 60; }
          break;
      }
      ground(s, b);
    },
  },

  // 坑道2のもうひとり: 晶背の大山椒魚。舌ではらい、背の水晶を打ちあげ、床にもぐって足もとから跳び出す
  sansho: {
    name: '晶背の大山椒魚', sub: '水脈にねむる主', hp: 32, w: 50, h: 26,
    init(s, b) { b.state = 'crawl'; b.t = 60; b.face = -1; b.sink = 0; b.last = ''; },
    update(s, b) {
      const A = s.arena, p = s.p, ph2 = b.hp <= b.maxHp / 2, dx = cx(p) - cx(b), rest = t => { b.state = 'rest'; b.t = t; };
      b.t--; b.harm = true; b.boxes = null; b.hittable = b.state !== 'under';
      switch (b.state) {
        case 'crawl':
          b.face = sign(dx) || b.face; b.vx = Math.abs(dx) > 44 ? b.face * (ph2 ? 0.95 : 0.7) : 0;
          if (b.t <= 0) {
            const L = Math.abs(dx) < 120 ? ['lick', 'lick', 'dive', 'quill'] : ['dive', 'dive', 'quill']; let k = pick(s, L); if (k === b.last) k = pick(s, L); b.last = k; b.vx = 0;
            if (k === 'lick') { b.state = 'lickPrep'; b.t = 32; snd(s, 'growl'); } else if (k === 'quill') { b.state = 'quillPrep'; b.t = 36; snd(s, 'chime'); } else { b.state = 'divePrep'; b.t = 26; snd(s, 'rumble'); }
          }
          break;
        case 'lickPrep': b.vx = 0; if (b.t === 30) warn(s, b.face > 0 ? b.x + b.w : b.x - 112, A.floor - 15, 112, 15, 28, 'floor'); if (b.t <= 0) { b.state = 'lick'; b.t = 26; snd(s, 'whoosh'); } break;
        case 'lick': { // 舌はのびて、もどる。低いので跳べばかわせる
          b.vx = 0; const k = Math.sin(Math.min(1, (26 - b.t) / 24) * Math.PI); b.tongue = k * 112; if (b.tongue > 10) b.boxes = [{ x: b.face > 0 ? b.x + b.w : b.x - b.tongue, y: A.floor - 13, w: b.tongue, h: 9 }];
          if (b.t <= 0) { b.tongue = 0; if (ph2 && !b.twice) { b.twice = true; b.face = sign(dx) || b.face; b.state = 'lickPrep'; b.t = 24; warn(s, b.face > 0 ? b.x + b.w : b.x - 112, A.floor - 15, 112, 15, 22, 'floor'); } else { b.twice = false; rest(34); } } break; }
        case 'quillPrep': b.vx = 0; b.arch = 1 - b.t / 36;
          if (b.t <= 0) {
            b.state = 'quill'; b.t = 74; b.arch = 0; s.shake = 6; snd(s, 'spit'); fx(s, 'shards', { x: cx(b), y: b.y }); const n = ph2 ? 6 : 4, X = [cx(p)]; for (let i = 1; i < n; i++) X.push(clamp(cx(p) + (i % 2 ? 1 : -1) * (34 + 34 * Math.floor((i - 1) / 2)) + (rnd(s) - 0.5) * 8, A.x0 + 20, A.x1 - 20));
            X.forEach((x, i) => { const t = 40 + i * 6; s.later.push({ t: t - 34, f: s => warn(s, x - 5, A.top, 10, A.floor - A.top, 34, 'drop') }); s.later.push({ t, f: s => shoot(s, { x: x - 4, y: A.top + 6, w: 8, h: 14, vy: 1.4, grav: 0.3, kind: 'icicle', life: 120 }) }); });
          }
          break;
        case 'quill': b.vx = 0; if (b.t <= 0) rest(30); break;
        case 'divePrep': b.vx = 0; b.sink = 1 - b.t / 26; if (b.t % 6 === 0) fx(s, 'rubble', { x: cx(b) + (rnd(s) - 0.5) * 40, y: A.floor }); if (b.t <= 0) { b.state = 'under'; b.t = ph2 ? 52 : 64; b.sink = 1; } break;
        case 'under': // 土煙が追ってくる。止まったら跳び出す合図
          b.harm = false; b.hittable = false; b.sink = 1; b.vx = b.t > 30 ? clamp(dx * 0.09, -3.4, 3.4) : 0; if (b.t > 30 && b.t % 5 === 0) fx(s, 'dust', { x: cx(b), y: A.floor });
          if (b.t === 30) { warn(s, cx(b) - 24, A.floor - 74, 48, 74, 30, 'floor'); snd(s, 'rumble'); }
          if (b.t <= 0) { b.state = 'leap'; b.sink = 0; b.hittable = true; b.vy = -6.6; b.vx = clamp(dx / 60, -1.4, 1.4); b.air = true; s.shake = 8; snd(s, 'jump'); fx(s, 'rubble', { x: cx(b), y: A.floor }); }
          break;
        case 'leap':
          if (b.onGround && b.air && b.vy >= 0) { b.air = false; b.vx = 0; s.shake = 12; snd(s, 'slam'); fx(s, 'rubble', { x: cx(b), y: b.y + b.h }); for (const d of [-1, 1]) shoot(s, { x: cx(b) + d * 26, y: b.y + b.h - 6, w: 12, h: 12, vx: d * (ph2 ? 3 : 2.5), kind: 'wave', life: 120 }); if (ph2 && !b.twice && rnd(s) < 0.5) { b.twice = true; b.state = 'divePrep'; b.t = 18; } else { b.twice = false; rest(ph2 ? 36 : 44); } }
          break;
        case 'rest': b.vx = 0; b.sink = 0; b.tongue = 0; b.arch = 0; if (b.t <= 0) { b.state = 'crawl'; b.t = ph2 ? 22 : 38; } break;
      }
      ground(s, b);
    },
  },

  // ステージ4: 闇喰らい
  eater: {
    name: '闇喰らい', sub: '深淵の灯台に巣くうもの', hp: 32, w: 36, h: 36, fly: true,
    init(s, b) { b.state = 'hover'; b.t = 60; b.alpha = 1; b.spot = 0; },
    update(s, b) {
      const A = s.arena, p = s.p, ph2 = b.hp <= b.maxHp / 2;
      b.t--; b.harm = b.alpha > 0.6 && b.state !== 'fadeIn'; b.hittable = b.alpha > 0.6; b.bob = (b.bob || 0) + 1;
      s.darkBoost = ph2 ? 0.12 : 0;
      switch (b.state) {
        case 'hover':
          b.y += Math.sin(b.bob * 0.07) * 0.5;
          if (b.t <= 0) { b.state = 'fadeOut'; b.t = 22; snd(s, 'fade'); const n = eaterSpots(A).length; do { b.next = Math.floor(rnd(s) * n); } while (b.next === b.spot); } // 次に出る所を先に決め、目だけ光らせておく（actors.js）。体にさわって傷むのは出おわってから
          break;
        case 'fadeOut':
          b.alpha = b.t / 22;
          if (b.t <= 0) {
            const spots = eaterSpots(A), i = b.next ?? 0;
            b.spot = i; b.x = spots[i].x - b.w / 2; b.y = spots[i].y - b.h / 2;
            b.state = 'fadeIn'; b.t = 22;
          }
          break;
        case 'fadeIn':
          b.alpha = 1 - b.t / 22;
          if (b.t <= 0) {
            b.alpha = 1;
            const r = rnd(s);
            if (r < 0.36) { b.state = 'orbs'; b.t = 30; fx(s, 'charge', { x: cx(b), y: cy(b), big: true }); }
            else if (r < 0.68 || !ph2) { b.state = 'tendrils'; b.t = 50; }
            else { b.state = 'beamPrep'; b.t = 54; b.by = cy(p); warn(s, A.x0, b.by - 6, A.x1 - A.x0, 12, 54, 'beam'); snd(s, 'charge'); }
          }
          break;
        case 'orbs':
          if (b.t <= 0) {
            const n = ph2 ? 5 : 3;
            for (let i = 0; i < n; i++) {
              const a = Math.PI * 2 * i / n + rnd(s);
              const q = shoot(s, { x: cx(b) + Math.cos(a) * 20, y: cy(b) + Math.sin(a) * 20, w: 10, h: 10, vx: Math.cos(a) * 1.2, vy: Math.sin(a) * 1.2, kind: 'orb', life: 250, solid: false });
              q.home = 0.045; q.hittable = true;
            }
            snd(s, 'orbs'); b.state = 'hover'; b.t = 90;
          }
          break;
        case 'tendrils':
          if (b.t === 48) {
            const n = ph2 ? 5 : 3, xs = [cx(p)];
            while (xs.length < n) xs.push(A.x0 + 30 + rnd(s) * (A.x1 - A.x0 - 60));
            for (const x of xs) {
              warn(s, x - 7, A.floor - 56, 14, 56, 40, 'floor');
              s.later.push({ t: 40, f: s => { const q = shoot(s, { x, y: A.floor - 26, w: 14, h: 52, kind: 'tendril', life: 34, solid: false }); q.noHit = true; } });
            }
            snd(s, 'rumble');
          }
          if (b.t <= 0) { b.state = 'hover'; b.t = 80; }
          break;
        case 'beamPrep':
          if (b.t <= 0) {
            const q = shoot(s, { x: (A.x0 + A.x1) / 2, y: b.by, w: A.x1 - A.x0, h: 10, kind: 'beam', life: 16, solid: false });
            q.noHit = true; s.shake = 10; snd(s, 'beam');
            b.state = 'hover'; b.t = 80;
          }
          break;
      }
    },
  },
};

// ステージ5の主: 灯守の影（灯守の動きをまねる。横一文字の突進・灯弾の扇・二段目は火の雨）
export const FAN_T = 44; // 扇と飛びこみの予告の長さ
function aimFan(b, p, n, gap) { const base = Math.atan2(cy(p) - cy(b), cx(p) - cx(b)); b.fan = Array.from({ length: n }, (_, i) => base + (i - (n - 1) / 2) * gap); }
BOSS.shade = {
  name: '灯守の影', sub: '灯台に立ちつづけるもの', hp: 34, w: 20, h: 30, fly: true,
  init(s, b) { b.state = 'move'; b.t = 50; b.tx = b.x; b.ty = b.y - 30; },
  update(s, b) {
    const A = s.arena, p = s.p, ph2 = b.hp <= b.maxHp / 2;
    b.t--; b.harm = true;
    switch (b.state) {
      case 'move': {
        const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy), sp = ph2 ? 2.2 : 1.7;
        if (d > 2) { b.x += dx / d * Math.min(sp, d); b.y += dy / d * Math.min(sp, d); }
        b.face = sign(cx(p) - cx(b)) || 1;
        if (b.t <= 0) {
          const r = rnd(s);
          if (r < 0.38) { b.state = 'dashPrep'; b.t = 42; b.dy = clamp(p.y + 2, A.top + 30, A.floor - b.h - 2); const left = cx(p) > (A.x0 + A.x1) / 2; b.side = left ? -1 : 1; warn(s, A.x0, b.dy + 2, A.x1 - A.x0, b.h - 4, 42, 'beam'); snd(s, 'charge'); }
          else if (r < 0.7) { b.state = 'fanPrep'; b.t = FAN_T; b.fan = null; fx(s, 'charge', { x: cx(b), y: cy(b), big: true }); }
          else { b.state = 'march'; b.t = 64; b.side = cx(p) < cx(b) ? 1 : -1; snd(s, 'growl'); }
        }
        break;
      }
      case 'dashPrep': // 端へ移ってから横一文字に駆け抜ける
        b.x += ((b.side < 0 ? A.x0 + 6 : A.x1 - 6 - b.w) - b.x) * 0.2; b.y += (b.dy - b.y) * 0.2;
        if (b.t <= 0) { b.state = 'dash'; b.t = 70; b.vx = -b.side * (ph2 ? 7 : 6); b.face = sign(b.vx); snd(s, 'whoosh'); s.shake = 6; }
        break;
      case 'dash':
        b.x += b.vx;
        if (b.t % 6 === 0 && ph2) shoot(s, { x: cx(b), y: cy(b), w: 10, h: 10, vy: 1.2, grav: 0.12, kind: 'fire', life: 120 });
        if (b.x < A.x0 + 4 || b.x + b.w > A.x1 - 4 || b.t <= 0) { b.vx = 0; b.state = 'move'; b.t = 46; newSpot(s, b); }
        break;
      case 'fanPrep': // 火の扇: はじめにねらいを決めて火の道を見せ、そのままの向きへ放つ。道と道のあいだへ動けば当たらない
        if (!b.fan && b.t <= FAN_T - 6) aimFan(b, p, ph2 ? 7 : 5, 0.22);
        if (b.t <= 0) {
          for (const a of b.fan) { shoot(s, { x: cx(b) - 5, y: cy(b) - 5, w: 10, h: 10, vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 2.4, kind: 'fire', life: 200 }); }
          snd(s, 'shards'); b.fan = null; b.state = 'move'; b.t = 48; newSpot(s, b);
        }
        break;
      case 'march': // 影の火の列: 端から順に立ちあがる。先頭を跳びこえる
        if (b.t === 60) {
          const L = A.x0 + 12, R = A.x1 - 12, n = Math.floor((R - L) / 17);
          for (let i = 0; i < n; i++) { const x = b.side < 0 ? L + 8 + i * 17 : R - 8 - i * 17, d = 34 + i * 5; if (i % 2 === 0) warn(s, x - 8, A.floor - 30, 34, 30, d, 'floor'); s.later.push({ t: d, f: s => { const q = shoot(s, { x, y: A.floor - 15, w: 13, h: 30, kind: 'pillar', life: 13, solid: false }); q.noHit = true; if (i % 5 === 0) snd(s, 'flame'); } }); }
        }
        if (b.t <= 0) { b.state = 'move'; b.t = 90; newSpot(s, b); }
        break;
    }
  },
};

function newSpot(s, b) {
  const A = s.arena;
  b.tx = A.x0 + 40 + rnd(s) * (A.x1 - A.x0 - 80 - b.w);
  b.ty = A.top + 56 + rnd(s) * 70;
}
export function eaterSpots(A) {
  const w = A.x1 - A.x0;
  return [
    { x: A.x0 + w * 0.2, y: A.top + 92 }, { x: A.x0 + w * 0.8, y: A.top + 92 },
    { x: A.x0 + w * 0.5, y: A.top + 60 }, { x: A.x0 + w * 0.3, y: A.top + 125 }, { x: A.x0 + w * 0.7, y: A.top + 125 },
  ];
}
