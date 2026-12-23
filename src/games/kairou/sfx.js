// sfx.js — この場所の効果音の作り方（道具は core/audio.js）
import { SR, mk, noise, env, lp, hp, bp, sine, ring, norm, taper, mix, BELL, METAL, WOOD, GLASS } from '../../core/audio.js';
// 提灯がはじける音: 小さな火の息と、五つの音階
const lan = i => () => norm(mix(env(bp(noise(mk(0.3), 101 + i), 900 + i * 160, 0.7), 0.002, 0.12, 2), sine(mk(0.3), 150 + i * 14, 0.45, 0, 0.05), ring(mk(0.6), [784, 880, 1047, 1175, 1397][i], WOOD, 0.55, 0.005, 0.12)), 0.24);
export const SFX = {
  tame: () => norm(mix(env(bp(noise(mk(0.34), 63), 760, 0.8), 0.24, 0.08, 1.5), sine(mk(0.34), 196, 0.35, 0.02, 0.16), ring(mk(0.34), 587, WOOD, 0.3, 0.04, 0.1)), 0.28), // 主が弾の前に気を集める: 吸いこむ息
  lan0: lan(0), lan1: lan(1), lan2: lan(2), lan3: lan(3), lan4: lan(4),
  giveBack: () => norm(mix(ring(mk(0.5), 1568, GLASS, 0.6, 0, 0.12), ring(mk(0.5), 2349, BELL, 0.4, 0.02, 0.16), env(bp(noise(mk(0.2), 61), 2600, 0.7), 0.002, 0.14, 2)), 0.3), // 弾返し: 澄んだ音と風切り
  taiko: () => norm(mix(sine(mk(0.9), 74, 1, 0, 0.2), sine(mk(0.9), 111, 0.4, 0, 0.11), env(lp(noise(mk(0.14), 81), 480), 0.001, 0.06)), 0.5), // 主の間の大太鼓
  clashtap: () => norm(mix(env(bp(noise(mk(0.14), 71), 1100, 0.8), 0.002, 0.09, 2), sine(mk(0.14), 130, 0.4, 0, 0.05), ring(mk(0.14), 1175, BELL, 0.4, 0, 0.06)), 0.3), // 押し返すひと息
  clashlamp: () => norm(mix(ring(mk(1.2), 659, BELL, 0.6, 0, 0.5), ring(mk(1.2), 1319, BELL, 0.4, 0.03, 0.4), ring(mk(1.2), 1976, GLASS, 0.2, 0.06, 0.3)), 0.4),
  clashwin: () => norm(mix(sine(mk(2.6), 46, 0.9, 0, 0.8), env(lp(noise(mk(2.6), 72), 1200), 0.01, 1.8, 1.8), ...[0, 1, 2, 3, 4].map(i => ring(mk(2.6), [523, 659, 784, 1047, 1568][i], BELL, 0.4, i * 0.06, 1.1))), 0.6),
  tails: () => norm(mix(...[0, 1, 2, 3].map(i => ring(mk(1.4), [784, 988, 1175, 1568][i], BELL, 0.45, i * 0.07, 0.5))), 0.34), // 九つそろった
  nine: () => norm(mix(sine(mk(1.6), 58, 0.9, 0, 0.4), env(bp(noise(mk(1.6), 62), 900, 0.5), 0.12, 1.2, 1.4), ring(mk(1.6), 523, BELL, 0.5, 0.05, 0.8), ring(mk(1.6), 1047, BELL, 0.4, 0.2, 0.8), ring(mk(1.6), 1568, GLASS, 0.3, 0.32, 0.6)), 0.55), // 九尾の舞
  elite: () => norm(mix(ring(mk(1.4), 880, BELL, 0.5, 0, 0.45), ring(mk(1.4), 1320, BELL, 0.45, 0.06, 0.45), ring(mk(1.4), 1760, BELL, 0.4, 0.12, 0.5), env(hp(noise(mk(0.4), 77), 3000), 0.002, 0.3)), 0.3),
  spike: () => norm(mix(env(bp(noise(mk(0.14), 93), 4200, 0.9), 0.001, 0.07, 2), env(bp(noise(mk(0.14), 94), 1500, 0.6), 0.001, 0.05, 2)), 0.22), // 針がせり上がる: 短い金属のこすれ
  obs: () => norm(mix(ring(mk(0.2), 340, WOOD, 1, 0, 0.06), env(bp(noise(mk(0.08), 51), 1200, 0.8), 0.001, 0.04)), 0.34), // 障害物に刃が当たる
  fellTake: () => norm(mix(ring(mk(0.5), 520, WOOD, 0.8, 0, 0.07), ring(mk(0.5), 390, WOOD, 0.8, 0.07, 0.07), ring(mk(0.6), 300, WOOD, 0.9, 0.15, 0.09), env(bp(noise(mk(0.6), 52), 2600, 0.5), 0.05, 0.42, 1.4)), 0.5), // 竹がばさりと倒れる
  fellIshi: () => norm(mix(sine(mk(0.5), 62, 1, 0, 0.14), env(lp(noise(mk(0.45), 53), 900), 0.002, 0.3, 2), ring(mk(0.3), 240, WOOD, 0.5, 0.05, 0.08)), 0.55), // 石がくずれる
  slash: () => norm(env(bp(noise(mk(0.16), 6), 2600, 0.7), 0.012, 0.13, 2), 0.4),
  slash3: () => norm(mix(env(bp(noise(mk(0.22), 40), 2000, 0.6), 0.015, 0.18, 2), env(bp(noise(mk(0.22), 41), 3600, 0.9), 0.02, 0.12, 2)), 0.46),
  spin: () => { const d = bp(noise(mk(0.3), 42), 1400, 0.5); for (let i = 0; i < d.length; i++) d[i] *= Math.sin(Math.PI * i / d.length) * (0.7 + 0.3 * Math.sin(i / SR * 2 * Math.PI * 28)); return norm(d, 0.42); },
  nagi: () => norm(mix(ring(mk(0.5), 784, WOOD, 0.9, 0, 0.07), ring(mk(0.5), 1568, METAL, 0.5, 0.01, 0.13), sine(mk(0.3), 96, 0.9, 0, 0.07), env(bp(noise(mk(0.3), 65), 900, 0.6), 0.004, 0.2, 2)), 0.5), // 薙ぎ返し: かんっ、と打ち返す
  hit: () => norm(mix(sine(mk(0.14), 120, 1, 0, 0.05), env(bp(noise(mk(0.05), 7), 2000, 0.6), 0.001, 0.035), sine(mk(0.14), 70, 0.6, 0, 0.07)), 0.55),
  bosshit: () => norm(mix(sine(mk(0.25), 70, 1, 0, 0.09), env(lp(noise(mk(0.12), 8), 1800), 0.001, 0.08), ring(mk(0.25), 420, METAL, 0.18, 0, 0.12)), 0.6),
  mikiri: () => norm(mix(ring(mk(0.7), 2093, BELL, 0.6, 0, 0.25), ring(mk(0.7), 3136, GLASS, 0.35, 0.015, 0.18), env(hp(noise(mk(0.08), 81), 4000), 0.001, 0.04)), 0.3), // 見切り: 澄んだ鈴
  clang: () => norm(mix(ring(mk(0.4), 1150, METAL, 1, 0, 0.18), env(hp(noise(mk(0.04), 9), 3000), 0.001, 0.02)), 0.4),
  hurt: () => norm(mix(sine(mk(0.25), 90, 1, 0, 0.08), env(lp(noise(mk(0.2), 10), 1200), 0.002, 0.15), sine(mk(0.25), 133, 0.5, 0, 0.06)), 0.7),
  kill: () => norm(mix(env(lp(noise(mk(0.2), 11), 2500), 0.002, 0.14), sine(mk(0.2), 160, 0.7, 0, 0.05)), 0.45),
  dash: () => norm(env(bp(noise(mk(0.15), 14), 1500, 0.6), 0.005, 0.12, 2), 0.36),
  cast: () => norm(mix(env(bp(noise(mk(0.25), 38), 1200, 0.7), 0.004, 0.18, 2), ring(mk(0.3), 660, BELL, 0.35, 0, 0.12)), 0.38),
  ammo: () => norm(ring(mk(0.2), 1760, GLASS, 1, 0, 0.06), 0.19),
  zap: () => { const d = env(hp(noise(mk(0.22), 43), 2500), 0.001, 0.18, 1.5); for (let i = 0; i < d.length; i++) d[i] *= (Math.floor(i / 300) % 3 ? 1 : 0.2); return norm(d, 0.36); },
  frost: () => norm(mix(ring(mk(0.5), 2200, GLASS, 0.5, 0, 0.14), ring(mk(0.5), 3100, GLASS, 0.4, 0.03, 0.1), env(hp(noise(mk(0.25), 30), 4000), 0.002, 0.15)), 0.32),
  boom: () => norm(mix(sine(mk(0.6), 52, 1, 0, 0.18), env(lp(noise(mk(0.5), 44), 1100), 0.002, 0.4, 2)), 0.7),
  door: () => norm(mix(ring(mk(1.2), 659, BELL, 0.5, 0, 0.5), ring(mk(1.2), 988, BELL, 0.4, 0.1, 0.5)), 0.3),
  spawn: () => { const d = bp(noise(mk(0.5), 45), 500, 0.8); for (let i = 0; i < d.length; i++) d[i] *= Math.pow(i / d.length, 1.4) * (1 - i / d.length) * 4; return norm(d, 0.3); },
  clear: () => norm(mix(ring(mk(1.4), 784, BELL, 0.6, 0, 0.5), ring(mk(1.4), 1047, BELL, 0.5, 0.1, 0.5), ring(mk(1.4), 1319, BELL, 0.4, 0.2, 0.6)), 0.36),
  orb: () => norm(mix(ring(mk(0.8), 1175, BELL, 0.5, 0, 0.3), ring(mk(0.8), 1568, GLASS, 0.4, 0.06, 0.3)), 0.32),
  boon: () => norm(mix(ring(mk(1.6), 1047, BELL, 0.6, 0, 0.6), ring(mk(1.6), 1319, BELL, 0.5, 0.1, 0.6), ring(mk(1.6), 1568, BELL, 0.5, 0.2, 0.7), ring(mk(1.6), 2093, BELL, 0.3, 0.3, 0.6)), 0.4),
  buy: () => norm(mix(ring(mk(0.5), 1318, METAL, 0.4, 0, 0.12), ring(mk(0.5), 1760, METAL, 0.3, 0.07, 0.12), ring(mk(0.5), 2093, METAL, 0.3, 0.14, 0.16)), 0.3),
  no: () => norm(ring(mk(0.15), 300, WOOD, 1, 0, 0.05), 0.3),
  coin: () => norm(mix(ring(mk(0.25), 2637, METAL, 0.6, 0, 0.06), ring(mk(0.25), 3520, METAL, 0.4, 0.04, 0.06)), 0.14),
  jar: () => norm(mix(env(bp(noise(mk(0.2), 13), 2800, 0.9), 0.001, 0.07), ring(mk(0.3), 1480, GLASS, 0.35, 0, 0.05), ring(mk(0.3), 2210, GLASS, 0.25, 0.02, 0.04)), 0.3), // 壺が割れる
  heal: () => norm(mix(ring(mk(0.6), 880, BELL, 0.6, 0, 0.3), ring(mk(0.6), 1320, BELL, 0.4, 0.05, 0.3)), 0.32),
  bell: () => norm(mix(ring(mk(1.0), 1568, BELL, 0.6, 0, 0.35), ring(mk(1.0), 1568 * 1.5, BELL, 0.3, 0.12, 0.35)), 0.32),
  rush: () => norm(env(bp(noise(mk(0.35), 21), 700, 0.6), 0.03, 0.3, 2), 0.36),
  shoot: () => norm(env(bp(noise(mk(0.1), 46), 1600, 0.9), 0.003, 0.08), 0.24),
  wind: () => norm(env(bp(noise(mk(0.7), 47), 600, 0.4), 0.15, 0.5, 1.5), 0.36),
  slam: () => norm(mix(sine(mk(0.5), 48, 1, 0, 0.16), env(lp(noise(mk(0.4), 29), 900), 0.002, 0.3), sine(mk(0.5), 72, 0.5, 0, 0.12)), 0.72),
  bone: () => norm(mix(ring(mk(0.18), 900, WOOD, 0.8, 0, 0.05), ring(mk(0.18), 1300, WOOD, 0.5, 0.03, 0.04)), 0.32),
  beam: () => { const d = mix(env(bp(noise(mk(0.5), 33), 1800, 0.5), 0.005, 0.4, 1.2), sine(mk(0.5), 220, 0.4, 0, 0.25), sine(mk(0.5), 330, 0.3, 0, 0.25)); return norm(d, 0.45); },
  fade: () => { const d = bp(noise(mk(0.35), 32), 600, 0.5); for (let i = 0; i < d.length; i++) d[i] *= Math.pow(i / d.length, 2); return norm(d, 0.25); },
  summon: () => { const d = mix(sine(mk(0.6), 110, 0.8, 0, 0.35), sine(mk(0.6), 165, 0.5, 0, 0.35)); for (let i = 0; i < d.length; i++) d[i] *= 0.6 + 0.4 * Math.sin(i / SR * 2 * Math.PI * 9); return norm(d, 0.33); },
  fuse: () => { const d = env(hp(noise(mk(0.6), 48), 3000), 0.01, 0.6, 0.5); for (let i = 0; i < d.length; i++) d[i] *= 0.5 + 0.5 * Math.sin(i / SR * 2 * Math.PI * 30); return norm(d, 0.2); },
  revive: () => norm(mix(ring(mk(1.8), 523, BELL, 0.6, 0, 0.7), ring(mk(1.8), 784, BELL, 0.5, 0.12, 0.7), ring(mk(1.8), 1047, BELL, 0.5, 0.24, 0.8)), 0.42),
  win: () => norm(mix(ring(mk(2.4), 523, BELL, 0.5, 0, 0.9), ring(mk(2.4), 659, BELL, 0.5, 0.15, 0.9), ring(mk(2.4), 784, BELL, 0.5, 0.3, 0.9), ring(mk(2.4), 1047, BELL, 0.5, 0.45, 1)), 0.45),
  step: () => norm(mix(sine(mk(0.12), 95, 1, 0, 0.04), env(lp(noise(mk(0.1), 5), 900), 0.002, 0.05)), 0.3),
  roar: () => { const a = bp(noise(mk(1.4), 26), 320, 0.7), b = bp(noise(mk(1.4), 27), 760, 1.2); const d = mix(a, b); for (let i = 0; i < d.length; i++) d[i] *= (0.65 + 0.35 * Math.sin(i / SR * 2 * Math.PI * 19)); env(d, 0.15, 1.2, 1.4); return norm(lp(d, 1400), 0.55); },
  die: () => norm(mix(ring(mk(1.4), 98, BELL, 1, 0, 0.7), env(lp(noise(mk(0.5), 36), 500), 0.01, 0.4)), 0.55),
  bossdie: () => norm(mix(env(lp(noise(mk(2), 37), 700), 0.005, 1.6, 1.3), sine(mk(2), 45, 1, 0, 0.5), ring(mk(2), 131, BELL, 0.4, 0.1, 1)), 0.8),
  click: () => norm(ring(mk(0.08), 1400, WOOD, 1, 0, 0.03), 0.22),
  ok: () => norm(mix(ring(mk(0.5), 784, BELL, 0.6, 0, 0.2), ring(mk(0.5), 1175, BELL, 0.5, 0.06, 0.25)), 0.32),
};
