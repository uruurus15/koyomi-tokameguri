// furue.js — コントローラの振動。音の名を合図にして、場所ごとの表どおりにふるえる。音を消していても効く。計算には触らない
// 表は [低い重いふるえ, 高い細かいふるえ, ミリ秒]。たびたび鳴る音は弱く短く、傷・大技・主の決着だけを強くする
const HURT = [0.75, 0.6, 180], BANG = [0.7, 0.4, 130], TICK = [0, 0.22, 28], TAP = [0.12, 0.3, 26], CLANG = [0.35, 0.55, 70], DEEP = [0.4, 0.15, 260], ROAR = [0.55, 0.3, 300], FALL = [1, 0.9, 520], GOOD = [0, 0.4, 90];
export const FURUE = {
  kairou: { hit: TICK, bosshit: TAP, clang: CLANG, hurt: HURT, die: FALL, bossdie: FALL, nagi: [0.55, 0.8, 130], mikiri: [0.1, 0.7, 90], spin: [0.12, 0.28, 56], slash3: [0.1, 0.3, 50], boom: BANG, zap: [0.05, 0.3, 36], spike: [0.25, 0.3, 60], slam: BANG, roar: ROAR, taiko: [0.5, 0.15, 90], bell: [0.1, 0.45, 180], fellTake: BANG, fellIshi: BANG, clashtap: [0.2, 0.5, 34], clashlamp: [0.4, 0.6, 90], clashwin: FALL, nine: [0.6, 0.7, 340], revive: ROAR, elite: DEEP, boon: GOOD },
  koudou: { hit: TICK, bosshit: TAP, clang: CLANG, hurt: HURT, die: FALL, bossdie: FALL, quake: [0.8, 0.5, 260], slam: BANG, thud: [0.45, 0.15, 100], rumble: DEEP, break: BANG, shards: [0.3, 0.5, 120], chgFull: GOOD, spring: [0, 0.35, 50], spin: [0.15, 0.3, 70], cartGo: [0.35, 0.45, 180], cartStop: BANG, roar: ROAR, growl: [0.35, 0.2, 220], beam: [0.5, 0.6, 260], gate: DEEP, touka: GOOD, relic: [0.1, 0.5, 260] },
  niwa: { swat: [0.35, 0.5, 80], plunge: BANG, itai: HURT, leak: [0.85, 0.5, 260], beam: [0.15, 0.3, 90], boss: ROAR, bossdie: [0.8, 0.6, 320], lose: FALL, clack: [0.15, 0.4, 60], naruko: [0.2, 0.5, 110], upgrade: GOOD, bloom: [0, 0.5, 160], surge: ROAR },
  horiba: { hurt: HURT, boom: BANG, rumble: [0.3, 0.12, 130], thud: [0.45, 0.15, 80], clank: [0.08, 0.26, 26], drill: [0.04, 0.2, 28], treasure: [0, 0.6, 180], rare: GOOD, rescue: GOOD, cartOn: [0.4, 0.5, 220], zen: [0.3, 0.6, 240], ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(i => ['yoko' + i, [0, 0.2 + i * 0.05, 50 + i * 8]])) },
  shokudo: { chop: [0.05, 0.28, 26], miss: HURT, burn: [0.35, 0.6, 180], fire: [0.45, 0.3, 200], furi: [0.25, 0.55, 60], furiall: [0.9, 0.8, 380], zep: [0.1, 0.55, 140], serve: [0, 0.3, 50], taiko: [0.5, 0.15, 90], kaminari: BANG, hanjo: ROAR, kasane1: [0, 0.3, 50], kasane2: GOOD, tsura2: GOOD, tsura3: [0.2, 0.6, 160] },
};
export const LEVELS = [undefined, 'low', 'off'], INTRO = { slam: [0.6, 0.35, 180], stamp: [0.85, 0.5, 420], roar: [0.9, 0.55, 480] }; // 主の登場: 帯がひらく・見得を切る・戦いがはじまる
const GAIN = { low: 0.5, off: 0 };
export const gainOf = lv => GAIN[lv] ?? 1;
export const scaled = (q, lv) => { const k = gainOf(lv); return q && k > 0 ? [q[0] * k, q[1] * k, q[2]] : null; };
// 音の名と大きさから、ふるえの強さを決める。何もしないときは null
export function pulseOf(place, name, v = 1, lv) { const q = (FURUE[place] || {})[name], k = gainOf(lv) * Math.min(1, v ?? 1); return q && k > 0 ? [q[0] * k, q[1] * k, q[2]] : null; }
// 強いふるえの最中に、弱いふるえで切らない（機械は、新しい合図が来ると前のものをやめてしまう）
export function createGate() { let pow = 0, until = 0; return (q, now) => { const w = Math.max(q[0], q[1]); if (now < until && w < pow) return false; pow = w; until = now + q[2]; return true; }; }
const gate = createGate();
export function shake(pad, q, now, delay = 0) {
  if (!pad || !q || !gate(q, now + delay)) return false; const a = pad.vibrationActuator, h = pad.hapticActuators && pad.hapticActuators[0];
  try { if (a && a.playEffect) { const r = a.playEffect('dual-rumble', { startDelay: delay, duration: q[2], strongMagnitude: q[0], weakMagnitude: q[1] }); if (r && r.catch) r.catch(() => {}); return true; } if (h && h.pulse) { const r = h.pulse(Math.max(q[0], q[1] * 0.7), q[2]); if (r && r.catch) r.catch(() => {}); return true; } } catch (e) { /* 振動のない機械 */ }
  return false;
}
export const canShake = pad => !!(pad && ((pad.vibrationActuator && pad.vibrationActuator.playEffect) || (pad.hapticActuators && pad.hapticActuators.length)));
