// sfx.js — この場所の効果音の作り方（道具は core/audio.js）
import { SR, mk, noise, env, lp, hp, bp, sine, ring, norm, taper, mix, BELL, METAL, WOOD, GLASS } from '../../core/audio.js';
export const SFX = {
  // 掘る: 土をこする低いざらつき（音程なし）
  drill: () => { const d = lp(bp(noise(mk(0.3), 21), 420, 0.9), 1500); for (let i = 0; i < d.length; i++) d[i] *= 0.6 + 0.4 * Math.sin(i / SR * 2 * Math.PI * 34); return norm(env(d, 0.02, 0.28, 1.2), 0.27); },
  clank: () => norm(mix(ring(mk(0.3), 760, METAL, 0.8, 0, 0.08), env(hp(noise(mk(0.05), 22), 2000), 0.001, 0.03)), 0.3),
  ore: () => norm(mix(ring(mk(0.5), 1568, GLASS, 0.6, 0, 0.18), ring(mk(0.5), 2093, GLASS, 0.4, 0.05, 0.16)), 0.26),
  treasure: () => norm(mix(ring(mk(1.2), 659, BELL, 0.5, 0, 0.5), ring(mk(1.2), 880, BELL, 0.45, 0.1, 0.5), ring(mk(1.2), 1319, BELL, 0.4, 0.2, 0.6)), 0.36),
  boom: () => norm(mix(env(lp(noise(mk(1), 23), 500), 0.003, 0.8, 1.6), sine(mk(1), 52, 1, 0, 0.25), env(lp(noise(mk(0.4), 24), 2500), 0.001, 0.15)), 0.62),
  boo: () => norm(mix(env(bp(noise(mk(0.32), 71), 620, 0.8), 0.02, 0.24, 2), env(hp(noise(mk(0.2), 72), 2600), 0.05, 0.12, 2), sine(mk(0.32), 92, 0.7, 0, 0.08)), 0.36), // 百足が液を吐く
  creak: () => norm(env(bp(noise(mk(0.5), 31), 420, 1.2), 0.08, 0.4, 2), 0.22), // 岩がぐらつく
  rumble: () => norm(mix(env(lp(noise(mk(0.6), 32), 300), 0.02, 0.5, 2), sine(mk(0.6), 60, 0.6, 0, 0.3)), 0.4), // 岩が落ちはじめる
  pop: () => { const d = mk(0.14); for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = Math.sin(2 * Math.PI * (420 * t + 2600 * t * t)) * Math.exp(-t * 34); } return norm(d, 0.34); }, // 泡
  thud: () => norm(mix(sine(mk(0.3), 70, 1, 0, 0.12), env(lp(noise(mk(0.25), 33), 900), 0.001, 0.12)), 0.45), // 岩が地面で砕ける
  sizzle: () => norm(mix(env(hp(noise(mk(0.7), 25), 3000), 0.02, 0.6, 1.4), env(lp(noise(mk(0.7), 26), 300), 0.01, 0.5)), 0.3),
  hurt: () => norm(mix(sine(mk(0.25), 90, 1, 0, 0.07), env(lp(noise(mk(0.2), 27), 900), 0.002, 0.12), ring(mk(0.25), 430, METAL, 0.25, 0, 0.06)), 0.5),
  land: () => norm(mix(sine(mk(0.15), 75, 1, 0, 0.04), env(lp(noise(mk(0.1), 28), 700), 0.001, 0.06)), 0.3),
  rescue: () => norm(mix(ring(mk(1.2), 392, BELL, 0.6, 0, 0.5), ring(mk(1.2), 330, BELL, 0.5, 0.25, 0.5), ring(mk(1.2), 262, BELL, 0.5, 0.5, 0.6)), 0.4),
  fuelup: () => norm(env(bp(noise(mk(0.5), 29), 700, 2), 0.05, 0.4, 1.3), 0.22),
  repair: () => norm(mix(ring(mk(0.5), 980, METAL, 0.6, 0, 0.06), ring(mk(0.5), 980, METAL, 0.6, 0.14, 0.06), ring(mk(0.5), 1180, METAL, 0.6, 0.28, 0.08)), 0.26),
  upgrade: () => norm(mix(ring(mk(0.8), 784, BELL, 0.5, 0, 0.3), ring(mk(0.8), 988, BELL, 0.45, 0.07, 0.3), ring(mk(0.8), 1175, BELL, 0.4, 0.14, 0.35)), 0.34),
  no: () => norm(ring(mk(0.15), 300, WOOD, 1, 0, 0.05), 0.28),
  zen: () => norm(mix(env(bp(noise(mk(0.7), 61), 420, 0.8), 0.02, 0.6, 1.5), sine(mk(0.7), 98, 0.6, 0, 0.3), ring(mk(0.7), 1175, BELL, 0.25, 0, 0.3), ring(mk(0.7), 1568, BELL, 0.22, 0.08, 0.3)), 0.4), // ドリル全開: うなりと鈴
  hidokei: () => norm(mix(...[0, 1, 2, 3, 4, 5].map(i => ring(mk(1.8), 330 - i * 18, WOOD, 0.5, i * 0.07, 0.08)), ring(mk(1.8), 196, BELL, 0.6, 0.42, 0.9), ring(mk(1.8), 587, GLASS, 0.3, 0.5, 0.7)), 0.34), // 日時計: 歯車がすべって、低い鐘
  rare: () => norm(mix(ring(mk(1.2), 2093, GLASS, 0.5, 0, 0.35), ring(mk(1.2), 2637, GLASS, 0.4, 0.06, 0.35), ring(mk(1.2), 3136, GLASS, 0.3, 0.12, 0.4)), 0.26),
  win: () => norm(mix(ring(mk(3), 262, BELL, 0.7, 0, 1.4), ring(mk(3), 523, BELL, 0.5, 0.4, 1), ring(mk(3), 659, BELL, 0.5, 0.55, 1), ring(mk(3), 784, BELL, 0.5, 0.7, 1.1)), 0.5),
  low: () => norm(mix(ring(mk(0.4), 880, WOOD, 0.7, 0, 0.06), ring(mk(0.4), 880, WOOD, 0.7, 0.18, 0.06)), 0.26),
  slash: () => norm(env(bp(noise(mk(0.16), 6), 2600, 0.7), 0.012, 0.13, 2), 0.36),
  dash: () => norm(env(bp(noise(mk(0.15), 14), 1500, 0.6), 0.005, 0.12, 2), 0.36),
  float: () => norm(env(lp(noise(mk(0.3), 44), 700), 0.08, 0.2, 1.4), 0.1), // 狐火で浮く
  throw: () => norm(env(bp(noise(mk(0.2), 45), 1100, 1.2), 0.02, 0.15, 2), 0.26),
  suzu: () => { const d = mk(1.4); for (const [t, f] of [[0, 2093], [0.09, 2637], [0.2, 2093], [0.32, 3136]]) ring(d, f, BELL, 0.4, t, 0.35); return norm(d, 0.4); },
  // 暴れトロッコ: 出るときの汽笛まじりの勢い、走る線路の音
  cartOn: () => norm(mix(env(bp(noise(mk(0.9), 71), 700, 0.7), 0.05, 0.8, 1.4), ring(mk(0.9), 587, BELL, 0.4, 0, 0.3), ring(mk(0.9), 880, BELL, 0.4, 0.1, 0.35), sine(mk(0.9), 82, 0.6, 0, 0.3)), 0.44),
  rattle: () => norm(mix(ring(mk(0.2), 310, METAL, 0.6, 0, 0.03), ring(mk(0.2), 350, METAL, 0.5, 0.06, 0.03), env(lp(noise(mk(0.2), 72), 700), 0.005, 0.12)), 0.26),
  // 茸の横穴: 灯すたびに音がひとつずつ上がる
  ...Object.fromEntries([523, 587, 659, 784, 880, 1047].map((q, i) => ['yoko' + (i + 1), () => norm(mix(ring(mk(0.6), q, WOOD, 0.6, 0, 0.09), ring(mk(0.6), q * 2, GLASS, 0.3, 0.01, 0.22)), 0.26)])),
  ring: () => norm(mix(ring(mk(2), 330, BELL, 0.8, 0, 0.8), ring(mk(2), 660, METAL, 0.2, 0, 0.12)), 0.5),
};
