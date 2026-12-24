// sfx.js — この場所の効果音の作り方（道具は core/audio.js）
import { SR, mk, rng, noise, env, lp, hp, bp, sine, ring, norm, taper, mix, BELL, METAL, WOOD, GLASS } from '../../core/audio.js';
export const SFX = {
  place: () => norm(mix(sine(mk(0.2), 110, 1, 0, 0.06), env(lp(noise(mk(0.16), 3), 1200), 0.002, 0.1), ring(mk(0.2), 520, WOOD, 0.3, 0, 0.06)), 0.45),
  upgrade: () => norm(mix(ring(mk(0.8), 784, BELL, 0.5, 0, 0.3), ring(mk(0.8), 988, BELL, 0.45, 0.07, 0.3), ring(mk(0.8), 1175, BELL, 0.4, 0.14, 0.35)), 0.34),
  bloom: () => norm(mix(...[0, 1, 2, 3, 4].map(i => ring(mk(1.8), [523, 659, 784, 1047, 1319][i], BELL, 0.45, i * 0.08, 0.7)), env(hp(noise(mk(1.2), 71), 3500), 0.2, 0.9, 1.5)), 0.42), // 開花: 鈴の駆け上がり
  naruko: () => norm(mix(...[0, 1, 2, 3, 4, 5].map(i => ring(mk(0.6), i % 2 ? 620 : 760, WOOD, 0.8, i * 0.055, 0.04))), 0.36), // 鳴子: 板の打ち合う音
  sell: () => norm(mix(ring(mk(0.3), 2637, METAL, 0.5, 0, 0.07), ring(mk(0.3), 2093, METAL, 0.4, 0.05, 0.07)), 0.2),
  dig: () => norm(env(lp(noise(mk(0.22), 61), 700), 0.01, 0.16), 0.22),
  clack: () => norm(mix(ring(mk(0.5), 640, WOOD, 1, 0, 0.09), ring(mk(0.5), 410, WOOD, 0.5, 0.004, 0.12), env(bp(noise(mk(0.2), 9), 1800, 2), 0.001, 0.05)), 0.5),
  no: () => norm(ring(mk(0.15), 300, WOOD, 1, 0, 0.05), 0.28),
  click: () => norm(ring(mk(0.08), 1400, WOOD, 1, 0, 0.03), 0.2),
  slash: () => norm(env(bp(noise(mk(0.09), 6), 3200, 1.6), 0.001, 0.07), 0.16),
  tongue: () => norm(mix(env(bp(noise(mk(0.07), 4), 1800, 1.2), 0.002, 0.05), sine(mk(0.07), 380, 0.5, 0, 0.02)), 0.26),
  beam: () => norm(mix(env(hp(noise(mk(0.3), 5), 2500), 0.01, 0.25, 1.6), ring(mk(0.3), 1320, GLASS, 0.25, 0, 0.12)), 0.26),
  buzz: () => { const d = bp(noise(mk(0.25), 6), 260, 2.5); for (let i = 0; i < d.length; i++) d[i] *= (0.5 + 0.5 * Math.sin(i / SR * 2 * Math.PI * 180)) * Math.sin(Math.PI * i / d.length); return norm(d, 0.2); },
  sting: () => norm(env(bp(noise(mk(0.08), 7), 2400, 1), 0.001, 0.06), 0.16),
  spore: () => norm(env(lp(noise(mk(0.4), 8), 600), 0.06, 0.3, 1.5), 0.2),
  squish: () => norm(mix(env(lp(noise(mk(0.1), 9), 900), 0.002, 0.07), sine(mk(0.1), 140, 0.4, 0, 0.03)), 0.22),
  bossdie: () => norm(mix(env(lp(noise(mk(1.2), 10), 700), 0.005, 1, 1.3), sine(mk(1.2), 60, 1, 0, 0.3), ring(mk(1.2), 262, BELL, 0.3, 0.1, 0.6)), 0.6),
  itai: () => norm(mix(sine(mk(0.3), 98, 1, 0, 0.08), env(lp(noise(mk(0.2), 61), 1300), 0.002, 0.14), ring(mk(0.3), 620, WOOD, 0.4, 0, 0.06)), 0.5), // こよみが目を回す
  leak: () => norm(mix(sine(mk(0.35), 70, 1, 0, 0.12), env(lp(noise(mk(0.3), 11), 500), 0.002, 0.2)), 0.55),
  sasoi: () => norm(mix(...[0, 1, 2].map(i => ring(mk(1.4), [392, 466, 554][i], METAL, 0.4, i * 0.11, 0.6)), env(lp(noise(mk(0.9), 83), 900), 0.25, 0.6, 0.5)), 0.32), // 誘いの灯籠: 低い鈴と火のうねり
  wave: () => norm(mix(ring(mk(0.5), 660, WOOD, 0.8, 0, 0.12), ring(mk(0.5), 660, WOOD, 0.8, 0.16, 0.12)), 0.34),
  boss: () => { const a = bp(noise(mk(1.2), 12), 900, 1.5); for (let i = 0; i < a.length; i++) { const t = i / SR; a[i] *= (t % 0.4 < 0.22 ? 1 : 0) * Math.exp(-t * 1.2); } return norm(lp(a, 2200), 0.45); },
  win: () => norm(mix(ring(mk(2.4), 523, BELL, 0.5, 0, 0.9), ring(mk(2.4), 659, BELL, 0.5, 0.15, 0.9), ring(mk(2.4), 784, BELL, 0.5, 0.3, 0.9), ring(mk(2.4), 1047, BELL, 0.5, 0.45, 1)), 0.42),
  lose: () => norm(mix(ring(mk(1.6), 196, BELL, 0.7, 0, 0.7), ring(mk(1.6), 147, BELL, 0.6, 0.3, 0.8)), 0.45),
  throw: () => norm(env(bp(noise(mk(0.12), 21), 900, 1.1), 0.02, 0.09, 1.4), 0.12), // 小石を投げる: 短い風切り
  peb: () => norm(mix(ring(mk(0.12), 430, WOOD, 0.8, 0, 0.03), env(lp(noise(mk(0.1), 22), 1500), 0.001, 0.05)), 0.3), // 小石が当たる: こつん
  sunny: () => norm(mix(ring(mk(1.2), 784, GLASS, 0.6, 0, 0.5), ring(mk(1.2), 988, GLASS, 0.5, 0.1, 0.5), ring(mk(1.2), 1175, GLASS, 0.45, 0.2, 0.6)), 0.2), // 日だまり: やわらかい鈴
  rain: () => { const d = mk(2.6); noise(d, 61, 1); lp(d, 3200); hp(d, 400); env(d, 0.25, 2.2, 1.3); const r = rng(62); for (let k = 0; k < 40; k++) { const t0 = Math.abs(r()) * 2.2, f = 1800 + Math.abs(r()) * 2400; sine(d, f, 0.25, t0, 0.012); } return norm(d, 0.3); },
  buddy: () => norm(mix(ring(mk(0.7), 1047, GLASS, 0.5, 0, 0.2), ring(mk(0.7), 1568, GLASS, 0.45, 0.09, 0.2)), 0.2),
  heal: () => norm(mix(ring(mk(0.5), 880, GLASS, 0.35, 0, 0.15), ring(mk(0.5), 1320, GLASS, 0.25, 0.06, 0.15)), 0.1), // テントウムシが治す
  drop: () => norm(mix(ring(mk(0.4), 1319, GLASS, 0.5, 0, 0.1), ring(mk(0.4), 1760, GLASS, 0.3, 0.04, 0.09)), 0.17), // 露を拾う
  swat: () => norm(mix(env(bp(noise(mk(0.16), 31), 1500, 1.2), 0.001, 0.06), sine(mk(0.3), 190, 0.9, 0.05, 0.05), env(lp(noise(mk(0.3), 32), 800), 0.05, 0.12)), 0.3), // はたき落とし: ぱしっ、ぽとっ
  // 露の首飾り: ひろうたびに一段ずつ上がる玉の音と、そろったときの鈴
  ...Object.fromEntries([784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349].map((q, i) => ['tama' + i, () => norm(mix(ring(mk(0.5), q, GLASS, 0.6, 0, 0.13), ring(mk(0.5), q * 2, GLASS, 0.2, 0.01, 0.08)), 0.19)])),
  neck: () => norm(mix(...[0, 1, 2, 3].map(i => ring(mk(1.2), [1047, 1319, 1568, 2093][i], GLASS, 0.5, i * 0.06, 0.4)), ring(mk(1.2), 523, BELL, 0.3, 0, 0.5)), 0.3),
  dew: () => norm(mix(ring(mk(0.5), 1980, GLASS, 0.5, 0, 0.16), ring(mk(0.5), 2640, GLASS, 0.35, 0.05, 0.14)), 0.16),
  ok: () => norm(mix(ring(mk(0.5), 784, BELL, 0.6, 0, 0.2), ring(mk(0.5), 1175, BELL, 0.5, 0.06, 0.25)), 0.3),
  shishi: () => norm(mix(ring(mk(0.9), 392, WOOD, 1, 0, 0.09), ring(mk(0.9), 784, WOOD, 0.45, 0, 0.05), ring(mk(0.9), 392, WOOD, 0.25, 0.16, 0.12)), 0.34), // ししおどし
  suimon: () => norm(mix(ring(mk(0.5), 196, WOOD, 0.8, 0, 0.1), ring(mk(0.5), 247, WOOD, 0.6, 0.1, 0.1), env(lp(noise(mk(1.6), 71), 1300), 0.3, 1.2, 1.2)), 0.34), // 水門が上がる
  surge: () => norm(mix(env(lp(noise(mk(0.9), 72), 1500), 0.02, 0.6, 1.6), sine(mk(0.5), 90, 0.8, 0.01, 0.16)), 0.34), // 橋を抜ける鉄砲水
  plunge: () => norm(mix(env(lp(noise(mk(0.6), 61), 900), 0.006, 0.42, 2), sine(mk(0.3), 150, 0.6, 0.02, 0.08)), 0.3), // 川へ落ちる
};
