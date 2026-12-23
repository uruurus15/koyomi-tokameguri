// sfx.js — この場所の効果音の作り方（道具は core/audio.js）
import { SR, mk, rng, noise, env, lp, hp, bp, sine, ring, norm, taper, mix, BELL, METAL, WOOD, GLASS } from '../../core/audio.js';
export const SFX = {
  chop: () => norm(mix(ring(mk(0.12), 900, WOOD, 1, 0, 0.03), env(hp(noise(mk(0.05), 31), 1500), 0.001, 0.02)), 0.3),
  tick: () => norm(mix(env(bp(noise(mk(0.08), 91), 2600, 1.4), 0.001, 0.04), ring(mk(0.08), 1800, BELL, 0.25, 0, 0.03)), 0.3), // ラストオーダーの時計
  done: () => norm(mix(ring(mk(0.6), 1319, BELL, 0.6, 0, 0.22), ring(mk(0.6), 1760, BELL, 0.3, 0, 0.18)), 0.26),
  furi: () => norm(mix(env(bp(noise(mk(0.5), 53), 800, 0.7), 0.01, 0.35, 2), ring(mk(0.5), 784, METAL, 0.45, 0, 0.12), ring(mk(0.5), 1175, BELL, 0.3, 0.02, 0.2)), 0.3), // 鍋ふり: ぼっ、かん
  furiall: () => norm(mix(env(lp(noise(mk(1.4), 54), 900), 0.02, 1.0, 1.6), ring(mk(1.4), 784, BELL, 0.4, 0.04, 0.5), ring(mk(1.4), 1175, BELL, 0.4, 0.12, 0.5), ring(mk(1.4), 1568, BELL, 0.4, 0.2, 0.6)), 0.36),
  furiend: () => norm(mix(env(lp(noise(mk(0.16), 55), 700), 0.002, 0.1), ring(mk(0.16), 420, METAL, 0.4, 0, 0.05)), 0.32),
  zep: () => norm(mix(ring(mk(0.8), 1568, BELL, 0.5, 0, 0.3), ring(mk(0.8), 2093, BELL, 0.4, 0.07, 0.35), ring(mk(0.8), 2637, BELL, 0.3, 0.14, 0.4)), 0.2), // 絶品: きらりと三つ
  burn: () => norm(mix(ring(mk(0.5), 330, WOOD, 0.8, 0, 0.08), ring(mk(0.5), 330, WOOD, 0.8, 0.15, 0.08), env(lp(noise(mk(0.5), 32), 600), 0.01, 0.4)), 0.36),
  warn: () => norm(mix(ring(mk(0.3), 1200, WOOD, 0.7, 0, 0.03), ring(mk(0.3), 1200, WOOD, 0.7, 0.12, 0.03)), 0.24),
  boil: () => { const d = mk(0.35); const r = rng(33); for (let k = 0; k < 4; k++) { const t0 = Math.abs(r()) * 0.25, f = 380 + Math.abs(r()) * 300; sine(d, f, 0.5, t0, 0.025); } return norm(lp(d, 2500), 0.13); },
  sizzle: () => norm(env(hp(noise(mk(0.45), 34), 3500), 0.05, 0.35, 1.2), 0.07),
  pick: () => norm(mix(ring(mk(0.1), 700, WOOD, 0.8, 0, 0.03), env(lp(noise(mk(0.06), 35), 2000), 0.001, 0.03)), 0.2),
  kawa: () => norm(mix(ring(mk(0.3), 520, WOOD, 0.5, 0, 0.05), sine(mk(0.3), 300, 0.5, 0.03, 0.05), env(lp(noise(mk(0.3), 91), 1400), 0.02, 0.16)), 0.24), // 笹舟を水へ
  put: () => norm(mix(ring(mk(0.12), 420, WOOD, 1, 0, 0.04), sine(mk(0.12), 120, 0.4, 0, 0.03)), 0.24),
  plate: () => norm(mix(ring(mk(0.35), 2400, GLASS, 0.5, 0, 0.1), ring(mk(0.35), 3100, GLASS, 0.3, 0.02, 0.08)), 0.2),
  fire: () => norm(env(lp(bp(noise(mk(0.6), 51), 420, 0.6), 1400), 0.12, 0.45, 1.5), 0.16),
  // 拍子木: 乾いた木を2回打つ（お祝いの帯が出たとき）
  hanjo: () => norm(mix(ring(mk(0.7), 1180, WOOD, 0.7, 0, 0.05), env(hp(noise(mk(0.05), 77), 1800), 0.001, 0.015), ring(mk(0.7), 1180, WOOD, 0.75, 0.16, 0.06), ring(mk(0.7), 1240, WOOD, 0.3, 0.16, 0.05)), 0.36),
  pat: () => norm(mix(env(lp(noise(mk(0.14), 52), 600), 0.002, 0.08), sine(mk(0.14), 95, 0.5, 0, 0.05)), 0.3),
  trash: () => norm(mix(env(lp(noise(mk(0.25), 36), 800), 0.002, 0.18), sine(mk(0.25), 80, 0.6, 0, 0.06)), 0.3),
  // 重ね持ち: 皿の触れ合う音 / 連ね出し: 一枚ごとに上がる鈴
  kasane1: () => norm(mix(ring(mk(0.3), 1568, GLASS, 0.5, 0, 0.06), ring(mk(0.3), 2349, GLASS, 0.3, 0.03, 0.05)), 0.2),
  kasane2: () => norm(mix(ring(mk(0.3), 1760, GLASS, 0.5, 0, 0.06), ring(mk(0.3), 2637, GLASS, 0.3, 0.03, 0.05)), 0.2),
  tsura2: () => norm(mix(ring(mk(0.9), 1319, BELL, 0.6, 0, 0.35), ring(mk(0.9), 1976, BELL, 0.45, 0.06, 0.35)), 0.3),
  tsura3: () => norm(mix(ring(mk(1.2), 1568, BELL, 0.6, 0, 0.45), ring(mk(1.2), 2093, BELL, 0.5, 0.06, 0.45), ring(mk(1.2), 2637, BELL, 0.4, 0.12, 0.5)), 0.34),
  serve: () => norm(mix(ring(mk(1), 1047, BELL, 0.6, 0, 0.4), ring(mk(1), 1568, BELL, 0.5, 0.12, 0.45)), 0.34),
  order: () => norm(ring(mk(0.6), 1760, BELL, 0.5, 0, 0.2), 0.18),
  miss: () => norm(mix(ring(mk(0.6), 220, WOOD, 0.8, 0, 0.12), ring(mk(0.6), 165, WOOD, 0.8, 0.18, 0.14)), 0.32),
  no: () => norm(ring(mk(0.15), 300, WOOD, 1, 0, 0.05), 0.26),
  click: () => norm(ring(mk(0.08), 1400, WOOD, 1, 0, 0.03), 0.2),
  rinse: () => norm(mix(env(bp(noise(mk(0.5), 91), 1400, 0.7), 0.01, 0.4, 2), env(hp(noise(mk(0.5), 92), 3000), 0.004, 0.2, 2), ring(mk(0.5), 1880, [[1, 1, 1]], 0.12, 0.08, 0.04), ring(mk(0.5), 2350, [[1, 1, 1]], 0.1, 0.2, 0.04)), 0.26), // 水場: ざっと水をかける
  potin: () => norm(mix(env(bp(noise(mk(0.3), 37), 900, 1.5), 0.005, 0.22), ring(mk(0.3), 520, METAL, 0.3, 0, 0.06)), 0.24),
  panin: () => norm(mix(env(hp(noise(mk(0.6), 38), 2500), 0.003, 0.5, 1.4), ring(mk(0.3), 610, METAL, 0.25, 0, 0.05)), 0.24),
  end: () => norm(mix(ring(mk(2.4), 523, BELL, 0.5, 0, 0.9), ring(mk(2.4), 659, BELL, 0.5, 0.15, 0.9), ring(mk(2.4), 784, BELL, 0.5, 0.3, 0.9), ring(mk(2.4), 1047, BELL, 0.5, 0.45, 1)), 0.42),
  dash: () => norm(env(bp(noise(mk(0.22), 39), 700, 0.8), 0.01, 0.18, 2), 0.16),
  toss: () => norm(env(bp(noise(mk(0.16), 41), 1500, 1.2), 0.004, 0.12, 2), 0.11), // 投げる: 短い風切り
  fireUp: () => norm(env(bp(noise(mk(0.3), 51), 900, 0.7), 0.03, 0.22, 2), 0.25), // 強火: ぼっ
  fireDown: () => norm(env(bp(noise(mk(0.2), 52), 500, 0.7), 0.01, 0.12, 2), 0.15), // 弱める
  streak: () => norm(mix(ring(mk(0.9), 1319, BELL, 0.4, 0.08, 0.3), ring(mk(0.9), 1760, BELL, 0.35, 0.16, 0.3), ring(mk(0.9), 2093, BELL, 0.3, 0.24, 0.35)), 0.24),
  star: () => norm(mix(ring(mk(1.6), 1047, BELL, 0.5, 0, 0.6), ring(mk(1.6), 1319, BELL, 0.45, 0.1, 0.6), ring(mk(1.6), 1568, BELL, 0.4, 0.2, 0.7), ring(mk(1.6), 2093, BELL, 0.35, 0.3, 0.8)), 0.34),
  fryin: () => norm(mix(env(hp(noise(mk(0.9), 71), 3000), 0.004, 0.8, 1.2), env(bp(noise(mk(0.3), 72), 1200, 1.2), 0.002, 0.2)), 0.24),
  vip: () => norm(mix(ring(mk(1.0), 988, BELL, 0.8, 0, 0.35), ring(mk(1.0), 1319, BELL, 0.6, 0.1, 0.3)), 0.2),
  cat: () => norm(mix(ring(mk(0.6), 2349, BELL, 0.6, 0, 0.06), ring(mk(0.6), 2349, BELL, 0.5, 0.08, 0.06), ring(mk(0.6), 2637, BELL, 0.4, 0.16, 0.08)), 0.14),
  taiko: () => norm(mix(sine(mk(0.7), 82, 1, 0, 0.16), sine(mk(0.7), 123, 0.4, 0, 0.09), env(lp(noise(mk(0.12), 81), 500), 0.001, 0.05)), 0.36), // 祭りの太鼓
  kaminari: () => norm(mix(env(lp(noise(mk(2.2), 82), 260), 0.02, 1.7, 1.4), env(hp(noise(mk(0.3), 83), 900), 0.001, 0.12)), 0.3), // 遠い雷
  rush: () => norm(mix(ring(mk(0.9), 660, BELL, 0.9, 0, 0.3), ring(mk(0.9), 880, BELL, 0.7, 0.12, 0.26), ring(mk(0.9), 660, BELL, 0.6, 0.24, 0.22)), 0.22),
  start: () => norm(mix(ring(mk(0.8), 784, BELL, 0.5, 0, 0.3), ring(mk(0.8), 1175, BELL, 0.5, 0.18, 0.35)), 0.3),
};
