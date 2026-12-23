// mie.js — 登場の見得と、しずめられたときの崩れ。戦いと同じ関節の体で、主ごとに芝居をする（intro.js から）
import { S, run, mix, sm, quick, late } from './rig.js';
import { BODIES } from './satoaruki.js';
import { BOSS_ART } from './portraits2.js';
import { POSES as SL } from './slugbody.js';
import { POSES as MI } from './minobody.js';
import { POSES as KM } from './kamabody.js';
import { POSES as QU } from './queenbody.js';
import { POSES as GM } from './gamabody.js';
import { POSES as GS } from './gashabody.js';
import { POSES as KG } from './kagebody.js';
import { POSES as GJ } from './gujibody.js';
import { POSES as YA } from './yadobody.js';
import { POSES as KO } from './komoribody.js';
import { POSES as BE } from './beetlebody.js';
import { POSES as MO } from './mothbody.js';
import { POSES as SH } from './shadebody.js';
import { POSES as GO } from './golembody.js';
import { POSES as SA } from './sanshobody.js';
import { POSES as EA } from './eaterbody.js';
import { POSES as TE } from './tengubody.js';
// [コマ, 構え, つぎへの移り方]。帯がひらいてからのコマ。hit: 見得が決まるコマ / dn: しずめられた姿 / z: 大きさ / x: 名にかからないよう右へ
const M = {
  beetle: { z: 1.16, x: 8, hit: 38, dn: BE.sprawl, L: [[0, BE.ball], [19, BE.ball, quick], [23, BE.splat], [27, BE.splat], [32, BE.brace, quick], [38, BE.roar], [66, BE.roar], [78, BE.rear], [100, BE.rear], [116, BE.stand]] },
  moth: { hit: 36, dn: MO.down, L: [[0, null], [20, null], [28, MO.gather], [32, MO.gather, quick], [36, MO.flare], [74, MO.flare], [92, null]] },
  golem: { hit: 36, dn: GO.slump, L: [[0, GO.drop], [10, GO.drop, quick], [13, GO.crouch], [22, GO.crouch], [30, GO.fold, quick], [36, GO.lift], [66, GO.lift, late], [71, GO.pound], [88, GO.pound], [106, GO.stand]] },
  sansho: { z: 1.2, x: 30, hit: 35, dn: SA.down, L: [[0, SA.arch], [20, SA.arch], [30, SA.draw, quick], [35, SA.roar], [76, SA.roar], [94, SA.stand]] },
  eater: { hit: 34, dn: EA.down, L: [[0, EA.focus], [20, EA.focus], [29, EA.wrap, quick], [34, EA.unfurl], [62, EA.unfurl], [80, null]] },
  shade: { hit: 36, dn: SH.kneel, L: [[0, null], [20, null], [29, SH.hush], [31, SH.hush, quick], [36, SH.raise], [78, SH.raise], [96, SH.point], [116, SH.point]] },
  tengu: { hit: 35, dn: TE.down, L: [[0, TE.wrap], [15, TE.wrap, quick], [22, TE.open], [27, TE.up1, quick], [35, TE.hit1], [52, TE.hit1], [66, TE.open], [92, TE.open], [110, null]] },
  gama: { z: 0.9, hit: 35, dn: GM.down, L: [[0, GM.soar], [9, GM.soar, quick], [12, GM.flop], [16, GM.splat], [24, GM.splat], [30, GM.puff, quick], [35, GM.croak], [70, GM.croak], [86, GM.sit]] },
  gasha: { hit: 35, dn: GS.down, L: [[0, GS.loom], [18, GS.loom], [27, GS.raise], [30, GS.raise, quick], [35, GS.slam], [48, GS.slam], [58, GS.roar], [88, GS.roar], [104, null]] },
  kage: { hit: 34, dn: KG.down, L: [[0, null], [20, null], [28, KG.iai], [31, KG.iai, quick], [34, KG.slash], [52, KG.slash], [58, KG.flick], [68, KG.flick], [80, KG.sheath], [100, KG.sheath], [116, null]] },
  priest: { hit: 37, dn: GJ.down, L: [[0, null], [20, null], [28, GJ.hoist], [33, GJ.hoist, quick], [37, GJ.strike], [58, GJ.strike], [80, null]] },
  slug: { hit: 36, dn: SL.belly, L: [[0, SL.sled], [18, SL.sled], [29, SL.gather, quick], [36, SL.tower], [80, SL.tower], [98, null]] },
  mino: { hit: 36, dn: MI.dizzy, L: [[0, MI.twist], [7, MI.twist], [18, MI.stand], [30, MI.pull, quick], [36, MI.cast], [62, MI.cast], [80, MI.reel], [104, MI.reel], [118, null]] },
  kama: { hit: 36, dn: KM.low, L: [[0, KM.wind], [6, KM.wind, quick], [9, KM.cut], [13, KM.thru], [20, KM.low], [29, KM.low, quick], [36, KM.roar], [74, KM.roar], [92, null]] },
  queen: { hit: 35, dn: QU.flinch, L: [[0, null], [19, null], [27, QU.coil], [31, QU.coil, quick], [35, QU.point], [66, QU.point], [80, QU.order], [104, QU.order], [118, null]] },
  yado: { x: 14, hit: 35, dn: YA.dizzy, L: [[0, YA.shell], [11, YA.shell], [14, YA.land], [21, YA.crouch], [30, YA.crouch, quick], [35, YA.threat], [84, YA.threat], [100, YA.stand]] },
  komori: { hit: 35, dn: KO.dizzy, L: [[0, null], [20, null], [28, KO.inhale], [31, KO.inhale, quick], [35, KO.shout], [66, KO.shout], [82, null]] },
};
export const mieHit = id => (M[id] ? M[id].hit : 0);
const W = { ph: 0, v: 0, lead: 0, dir: 1, face: 1, st: '', pst: '', t0: 0, hold: 0, roar: 0, seed: 0, e: { face: 1, state: 'idle', at: 0, sumT: 0, x: 0, y: 0, run: 0 }, s: { p: { x: 60, y: 0 } } };
const still = (d, f) => ((W.ph = f * 0.05), (W.p = d.base), d.want(W, f));
function body(g, id, f, p) { const d = BODIES[id]; W.p = p; g.save(); g.scale(-1, 1); d.body(g, f, p, d.opt ? d.opt({ st: 'idle', t: 0, ph: 1, x: 0, y: 0, e: W.e, s: W.s }, W, f) : {}); g.restore(); } // こよみのいる左を向く
const big = (g, z) => { if (z !== 1) { g.translate(0, 100); g.scale(z, z); g.translate(0, -100); } };
// u: 帯がひらいてからのコマ。g の原点は立ち姿と同じ（足もと y = 100）
export function drawMie(g, id, f, u) {
  const m = M[id]; if (!m) { BOSS_ART[id](g, f, {}); return; } const d = BODIES[id], b = still(d, f), p = run(Math.max(0, u), m.L.map(([t, q, e]) => [t, q || b, e])), k = u - m.hit; g.save(); g.translate((m.x || 0) * Math.min(1, Math.max(0, u - 18) / 12), 0); big(g, m.z || 1); if (k >= 0 && k < 14) g.translate(S(u * 2.6) * (14 - k) * 0.28, 0); body(g, id, f, p); g.restore();
}
// しずめられて、力が抜けていく。t: 0 〜 30
export function drawKuzure(g, id, f, t) { const m = M[id]; if (!m) { BOSS_ART[id](g, f, {}); return; } const d = BODIES[id], b = still(d, f); g.save(); big(g, m.z || 1); g.translate(S(t * 1.6) * Math.max(0, 8 - t) * 0.5, 0); body(g, id, f, mix(b, m.dn, sm((t - 5) / 20))); g.restore(); }
