// sfx.js — この場所の効果音の作り方（道具は core/audio.js）
import { SR, mk, noise, env, lp, hp, bp, sine, ring, norm, taper, mix, BELL, METAL, WOOD, GLASS } from '../../core/audio.js';
export const SFX = {
  chain: () => norm(mix(ring(mk(0.9), 1568, BELL, 0.45, 0, 0.3), ring(mk(0.9), 2093, BELL, 0.4, 0.07, 0.3), ring(mk(0.9), 2637, BELL, 0.3, 0.14, 0.35)), 0.22),
  jump: () => norm(mix(env(bp(noise(mk(0.09), 3), 900, 0.9), 0.004, 0.07), sine(mk(0.09), 210, 0.4, 0, 0.03)), 0.35),
  djump: () => norm(env(bp(noise(mk(0.14), 4), 1800, 0.8), 0.01, 0.12), 0.32),
  land: () => norm(mix(sine(mk(0.1), 85, 1, 0, 0.035), env(lp(noise(mk(0.1), 5), 900), 0.002, 0.05)), 0.32),
  slash: () => norm(env(bp(noise(mk(0.16), 6), 2600, 0.7), 0.012, 0.13, 2), 0.42),
  spin: () => norm(mix(env(bp(noise(mk(0.32), 7), 1700, 0.6), 0.03, 0.26, 2), env(bp(noise(mk(0.32), 8), 3200, 0.8), 0.06, 0.2, 2)), 0.5), // 溜め斬り: 長い風切り
  chgFull: () => norm(ring(mk(0.4), 1760, BELL, 0.5, 0, 0.14), 0.16), // 溜まった合図
  hit: () => norm(mix(sine(mk(0.14), 120, 1, 0, 0.05), env(bp(noise(mk(0.05), 7), 2000, 0.6), 0.001, 0.035), sine(mk(0.14), 70, 0.6, 0, 0.07)), 0.6),
  bosshit: () => norm(mix(sine(mk(0.25), 70, 1, 0, 0.09), env(lp(noise(mk(0.12), 8), 1800), 0.001, 0.08), ring(mk(0.25), 420, METAL, 0.18, 0, 0.12)), 0.65),
  clang: () => norm(mix(ring(mk(0.4), 1150, METAL, 1, 0, 0.18), env(hp(noise(mk(0.04), 9), 3000), 0.001, 0.02)), 0.4),
  hurt: () => norm(mix(sine(mk(0.25), 90, 1, 0, 0.08), env(lp(noise(mk(0.2), 10), 1200), 0.002, 0.15), sine(mk(0.25), 133, 0.5, 0, 0.06)), 0.7),
  kill: () => norm(mix(env(lp(noise(mk(0.2), 11), 2500), 0.002, 0.14), sine(mk(0.2), 160, 0.7, 0, 0.05)), 0.5),
  quake: () => norm(mix(sine(mk(0.45), 55, 1, 0, 0.14), sine(mk(0.45), 82, 0.5, 0, 0.09), env(lp(noise(mk(0.4), 73), 700), 0.002, 0.28, 2), env(bp(noise(mk(0.2), 74), 1800, 0.7), 0.001, 0.06)), 0.72), // 急降下の地響き
  touka: () => norm(mix(ring(mk(1.8), 392, BELL, 0.7, 0, 0.9), ring(mk(1.8), 587, BELL, 0.5, 0.03, 0.9), ring(mk(1.8), 1568, BELL, 0.35, 0.09, 0.6), ring(mk(1.8), 2349, BELL, 0.25, 0.15, 0.5), env(lp(noise(mk(0.8), 91), 900), 0.004, 0.5, 2), sine(mk(1.2), 60, 0.8, 0, 0.3)), 0.7), // 灯華: 大きな鐘と低い響き
  glide: () => norm(mix(env(bp(noise(mk(0.4), 95), 1200, 0.5), 0.08, 0.3, 2), ring(mk(0.5), 1175, BELL, 0.2, 0, 0.25)), 0.2), // 灯の羽衣: ふわっと風と小さな鈴
  blaze: () => norm(mix(env(bp(noise(mk(0.35), 71), 900, 0.6), 0.004, 0.3), env(lp(noise(mk(0.35), 72), 400), 0.002, 0.2)), 0.42), // 灯の誘爆: ぼっと弾ける
  jar: () => norm(mix(ring(mk(0.3), 1700, GLASS, 0.6, 0, 0.08), ring(mk(0.3), 2450, GLASS, 0.4, 0.02, 0.06), env(hp(noise(mk(0.25), 12), 1500), 0.001, 0.18)), 0.45),
  shard: () => norm(mix(ring(mk(0.5), 988, BELL, 0.7, 0, 0.18), ring(mk(0.5), 1319, BELL, 0.8, 0.075, 0.28)), 0.38),
  mote: () => norm(ring(mk(0.12), 2100, GLASS, 1, 0, 0.04), 0.14),
  ring: () => norm(mix(ring(mk(0.7), 784, BELL, 0.7, 0, 0.26), ring(mk(0.7), 1568, GLASS, 0.3, 0.01, 0.2), env(hp(noise(mk(0.2), 81), 3000), 0.004, 0.1)), 0.3), // 輪をくぐる: くぐるほど高く
  kage: () => norm(mix(ring(mk(1.4), 147, BELL, 0.6, 0, 0.7), ring(mk(1.4), 156, BELL, 0.4, 0.05, 0.7), ring(mk(1.4), 880, GLASS, 0.2, 0.2, 0.5)), 0.32), // 影踏み: 低い鐘がにごって、影が起きる
  ringout: () => norm(mix(ring(mk(0.6), 392, BELL, 0.5, 0, 0.2), ring(mk(0.6), 330, BELL, 0.5, 0.12, 0.25)), 0.22),
  heal: () => norm(mix(ring(mk(0.6), 880, BELL, 0.6, 0, 0.3), ring(mk(0.6), 1320, BELL, 0.4, 0.05, 0.3)), 0.32),
  relic: () => norm(mix(ring(mk(1.6), 1047, BELL, 0.6, 0, 0.6), ring(mk(1.6), 1319, BELL, 0.5, 0.12, 0.6), ring(mk(1.6), 1568, BELL, 0.5, 0.24, 0.7), ring(mk(1.6), 2093, BELL, 0.3, 0.36, 0.6)), 0.42),
  beacon: () => norm(mix(ring(mk(1.4), 523, BELL, 0.6, 0, 0.6), ring(mk(1.4), 784, BELL, 0.4, 0.08, 0.6), env(lp(noise(mk(0.6), 13), 700), 0.08, 0.4, 2)), 0.42),
  dash: () => norm(env(bp(noise(mk(0.15), 14), 1500, 0.6), 0.005, 0.12, 2), 0.38),
  cartGo: () => norm(mix(ring(mk(0.5), 310, METAL, 0.7, 0, 0.12), env(lp(noise(mk(0.45), 41), 700), 0.05, 0.35)), 0.34), // トロッコが動きだす
  cartRoll: () => norm(mix(ring(mk(0.12), 520, METAL, 0.5, 0, 0.025), ring(mk(0.12), 520, METAL, 0.35, 0.05, 0.025), env(lp(noise(mk(0.12), 42), 500), 0.004, 0.09)), 0.16), // 線路の継ぎ目
  cartStop: () => norm(mix(ring(mk(0.6), 240, METAL, 1, 0, 0.2), env(lp(noise(mk(0.2), 43), 900), 0.001, 0.12)), 0.42), // 車止め
  spring: () => norm(mix(ring(mk(0.3), 380, WOOD, 1, 0, 0.12), env(bp(noise(mk(0.12), 15), 1200, 1), 0.003, 0.08)), 0.45),
  crumble: () => norm(env(bp(noise(mk(0.35), 16), 700, 0.5), 0.01, 0.3, 1.5), 0.3),
  break: () => norm(mix(env(lp(noise(mk(0.4), 17), 1600), 0.002, 0.3), sine(mk(0.4), 70, 0.8, 0, 0.1)), 0.55),
  spit: () => norm(env(lp(noise(mk(0.12), 18), 700), 0.005, 0.09), 0.3),
  hop: () => norm(mix(sine(mk(0.08), 240, 0.6, 0, 0.03), env(bp(noise(mk(0.06), 19), 1400, 1), 0.002, 0.04)), 0.2),
  flap: () => norm(env(bp(noise(mk(0.08), 20), 800, 1.2), 0.01, 0.05), 0.2),
  whoosh: () => norm(env(bp(noise(mk(0.3), 21), 1100, 0.6), 0.1, 0.2, 2), 0.3),
  crack: () => norm(mix(env(hp(noise(mk(0.08), 22), 2500), 0.001, 0.05), ring(mk(0.1), 900, WOOD, 0.4, 0, 0.04)), 0.35),
  thud: () => norm(mix(sine(mk(0.3), 60, 1, 0, 0.1), env(lp(noise(mk(0.2), 23), 600), 0.002, 0.12)), 0.6),
  flame: () => norm(env(lp(bp(noise(mk(0.6), 24), 500, 0.4), 1500), 0.05, 0.5, 1.5), 0.38),
  growl: () => { const d = env(bp(noise(mk(0.7), 25), 260, 0.8), 0.08, 0.55, 1.5); for (let i = 0; i < d.length; i++) d[i] *= 0.6 + 0.4 * Math.sin(i / SR * 2 * Math.PI * 23); return norm(lp(d, 900), 0.5); },
  roar: () => { const a = bp(noise(mk(1.4), 26), 320, 0.7), b = bp(noise(mk(1.4), 27), 760, 1.2); const d = mix(a, b); for (let i = 0; i < d.length; i++) d[i] *= (0.65 + 0.35 * Math.sin(i / SR * 2 * Math.PI * 19)); env(d, 0.15, 1.2, 1.4); return norm(lp(d, 1400), 0.6); },
  roll: () => norm(env(lp(noise(mk(0.5), 28), 300), 0.05, 0.45, 1), 0.45),
  slam: () => norm(mix(sine(mk(0.5), 48, 1, 0, 0.16), env(lp(noise(mk(0.4), 29), 900), 0.002, 0.3), sine(mk(0.5), 72, 0.5, 0, 0.12)), 0.75),
  shards: () => norm(mix(ring(mk(0.4), 2200, GLASS, 0.5, 0, 0.1), ring(mk(0.4), 3100, GLASS, 0.4, 0.03, 0.08), env(hp(noise(mk(0.2), 30), 4000), 0.002, 0.1)), 0.3),
  chime: () => norm(mix(ring(mk(0.8), 1568, GLASS, 0.5, 0, 0.3), ring(mk(0.8), 2093, GLASS, 0.4, 0.1, 0.3), ring(mk(0.8), 2637, GLASS, 0.3, 0.2, 0.3)), 0.3),
  rumble: () => norm(env(lp(noise(mk(0.8), 31), 200), 0.15, 0.6, 1.2), 0.5),
  fade: () => { const d = bp(noise(mk(0.35), 32), 600, 0.5); for (let i = 0; i < d.length; i++) d[i] *= Math.pow(i / d.length, 2); return norm(d, 0.25); },
  orbs: () => { const d = mix(sine(mk(0.5), 110, 0.8, 0, 0.3), sine(mk(0.5), 165, 0.5, 0, 0.3)); for (let i = 0; i < d.length; i++) d[i] *= 0.6 + 0.4 * Math.sin(i / SR * 2 * Math.PI * 9); return norm(d, 0.35); },
  beam: () => { const d = mix(env(bp(noise(mk(0.5), 33), 1800, 0.5), 0.005, 0.4, 1.2), sine(mk(0.5), 220, 0.4, 0, 0.25), sine(mk(0.5), 330, 0.3, 0, 0.25)); return norm(d, 0.5); },
  charge: () => { const d = bp(noise(mk(0.45), 34), 1500, 1.5); for (let i = 0; i < d.length; i++) d[i] *= Math.pow(i / d.length, 1.5); return norm(d, 0.25); },
  gate: () => norm(mix(sine(mk(0.6), 55, 1, 0, 0.2), env(lp(noise(mk(0.5), 35), 1200), 0.002, 0.4), ring(mk(0.6), 260, METAL, 0.15, 0, 0.3)), 0.65),
  die: () => norm(mix(ring(mk(1.4), 98, BELL, 1, 0, 0.7), env(lp(noise(mk(0.5), 36), 500), 0.01, 0.4)), 0.55),
  bossdie: () => norm(mix(env(lp(noise(mk(2), 37), 700), 0.005, 1.6, 1.3), sine(mk(2), 45, 1, 0, 0.5), ring(mk(2), 131, BELL, 0.4, 0.1, 1)), 0.8),
  shot: () => norm(mix(env(bp(noise(mk(0.25), 38), 1200, 0.7), 0.004, 0.18, 2), ring(mk(0.3), 660, BELL, 0.35, 0, 0.12)), 0.4),
  pop: () => norm(env(lp(noise(mk(0.08), 39), 1800), 0.001, 0.05), 0.25),
  click: () => norm(ring(mk(0.08), 1400, WOOD, 1, 0, 0.03), 0.22),
  ok: () => norm(mix(ring(mk(0.5), 784, BELL, 0.6, 0, 0.2), ring(mk(0.5), 1175, BELL, 0.5, 0.06, 0.25)), 0.32),
};
