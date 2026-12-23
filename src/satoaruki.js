// satoaruki.js — 里へ来た小さな主の体。戦いと同じ関節の体（*body.js）で、歩く・立ちどまる・その主らしい仕草をする
import { S, C, clamp, mix, run, sm, thin } from './rig.js';
import { slug, POSES as SL } from './slugbody.js';
import { mino, POSES as MI } from './minobody.js';
import { kama, POSES as KM } from './kamabody.js';
import { queen, POSES as QU } from './queenbody.js';
import { gama, POSES as GM } from './gamabody.js';
import { gasha, POSES as GS } from './gashabody.js';
import { kage, POSES as KG } from './kagebody.js';
import { guji, POSES as GJ } from './gujibody.js';
import { yado, POSES as YA } from './yadobody.js';
import { komori, POSES as KO } from './komoribody.js';
import { beetle, POSES as BE } from './beetlebody.js';
import { moth, POSES as MO } from './mothbody.js';
import { shade, POSES as SH } from './shadebody.js';
import { golem, POSES as GO } from './golembody.js';
import { sansho, POSES as SA } from './sanshobody.js';
import { eater, POSES as EA } from './eaterbody.js';
import { tenguBody, tenguWant, POSES as TE } from './tengubody.js';
import { yokoBody, yokoTrot, POSES as YO } from './yokobody.js';
import { BOSS_ART } from './portraits2.js';

const seq = (...L) => n => run(n, L), sway = (q, f, o) => { const r = { ...q }; for (const k in o) r[k] += S(f * o[k][1]) * o[k][0]; return r; };
const rig = (r, st) => ({ body: r.d.body, base: r.d.base, box: r.d.box, opt: r.d.opt, want: (w, f) => r.d.want({ st, t: 0, ph: 1, x: w.x, y: 0, e: w.e, s: w.s }, w, f)[0], pace: r.d.pace || 1, beat: r.d.beat ?? 0.05, stride: r.d.stride ?? 0.12 });
// 体 D / 仕草 a: [n コマめの構え, 長さ] を順に / 近よったとき hi
const B = {
  slug: { ...rig(slug, 'walk'), a: [[seq([0, SL.stand], [22, SL.gather], [40, SL.tower], [100, SL.tower], [124, SL.stand]), 124]], hi: f => sway(SL.tower, f, { a1: [0.06, 0.08], tl: [0.2, 0.2] }) },
  mino: { ...rig(mino, 'walk'), a: [[n => n < 200 ? sway(MI.sit, n, { r: [0.04, 0.05] }) : MI.stand, 230], [n => n < 90 ? { ...MI.reel, ox: -6 + C(n * 0.2) * 15, oy: -10 + S(n * 0.2) * 13 } : MI.stand, 110]] },
  kama: { ...rig(kama, 'walk'), a: [[n => n < 170 ? sway(KM.pray, n, { r: [0.03, 0.05] }) : KM.stand, 190], [seq([0, KM.stand], [16, KM.wind], [34, KM.wind], [40, KM.cut], [45, KM.thru], [64, KM.low], [84, KM.stand]), 84]], hi: f => sway(KM.pray, f, { hr: [0.12, 0.09] }) },
  queen: { ...rig(queen, 'walk'), a: [[seq([0, QU.hover], [16, QU.order], [40, QU.order], [48, QU.point], [92, QU.point], [112, QU.hover]), 112]], hi: f => sway(QU.order, f, { y: [4, 0.1], r: [0.05, 0.07] }) },
  gama: { ...rig(gama, 'idle'), a: [[seq([0, GM.sit], [18, GM.puff], [40, GM.puff], [46, GM.croak], [60, GM.puff], [78, GM.puff], [84, GM.croak], [104, GM.sit]), 104]], hi: f => mix(GM.sit, GM.croak, Math.max(0, S(f * 0.1))) },
  gasha: { ...rig(gasha, 'idle'), a: [[n => n < 80 ? { ...GS.chatter, m: 0.35 + 0.5 * Math.abs(S(n * 0.4)), y: S(n * 0.8) } : GS.loom, 96], [seq([0, GS.loom], [24, GS.pray], [90, GS.pray], [114, GS.loom]), 114]], hi: f => sway(GS.raise, f, { r: [0.06, 0.1], ax: [10, 0.2], bx: [10, 0.2] }) },
  kage: { ...rig(kage, 'idle'), a: [[seq([0, KG.drift], [16, KG.iai], [50, KG.iai], [55, KG.slash], [64, KG.flick], [78, KG.sheath], [110, KG.sheath], [126, KG.drift]), 126]], hi: f => sway(KG.sheath, f, { y: [3, 0.07], kr: [0.06, 0.05] }) },
  priest: { ...rig(guji, 'idle'), a: [[seq([0, GJ.stand], [20, GJ.hoist], [48, GJ.hoist], [55, GJ.strike], [74, GJ.strike], [92, GJ.hoist], [99, GJ.strike], [116, GJ.strike], [136, GJ.stand]), 136]], hi: f => sway(GJ.hoist, f, { r: [0.05, 0.12], ax: [8, 0.12] }) },
  yado: { ...rig(yado, 'wait'), run: 1, a: [[seq([0, YA.stand], [16, YA.sip], [40, YA.sip], [46, YA.blow], [64, YA.blow], [70, YA.sip], [84, YA.blow], [110, YA.stand]), 110], [seq([0, YA.stand], [12, YA.tuck], [24, YA.crouch], [90, YA.crouch], [110, YA.stand]), 110]], hi: f => ({ ...YA.threat, uo: 0.5 + S(f * 0.3) * 0.4 }) },
  komori: { ...rig(komori, 'fly'), a: [], hi: (f, w) => { const q = B.komori.want(w, f); return { ...q, r: q.r + S(f * 0.13) * 0.18 }; } },
  beetle: { ...rig(beetle, 'idle'), a: [[seq([0, BE.stand], [26, BE.rear], [80, BE.rear], [92, BE.brace], [120, BE.stand]), 120]], hi: f => sway(BE.rear, f, { r: [0.05, 0.12] }) },
  moth: { ...rig(moth, 'idle'), a: [], hi: (f, w) => { const q = B.moth.want(w, f); return { ...q, r: S(f * 0.09) * 0.2 }; } },
  shade: { ...rig(shade, 'idle'), a: [[n => n < 110 ? sway(SH.raise, n, { ax: [6, 0.06] }) : SH.float, 130]], hi: f => sway(SH.raise, f, { r: [0.05, 0.07], ax: [5, 0.09] }) },
  golem: { ...rig(golem, 'walk'), a: [[seq([0, GO.stand], [20, GO.inhale], [56, GO.inhale], [64, GO.exhale], [92, GO.exhale], [112, GO.stand]), 112], [n => n < 170 ? sway(GO.sit, n, { hy: [1.6, 0.05] }) : GO.stand, 194]], hi: f => mix(GO.stand, GO.lift, 0.6 + 0.4 * S(f * 0.11)) },
  sansho: { z: 1.2, ...rig(sansho, 'idle'), a: [[n => n < 130 ? sway(SA.pant, n, { sy: [0.03, 0.07], jw: [0.2, 0.07] }) : SA.stand, 150]], hi: f => sway({ ...SA.stand, hd: -0.2 }, f, { tl: [0.3, 0.16], tc: [0.5, 0.16] }) },
  eater: { ...rig(eater, 'idle'), a: [[seq([0, EA.hover], [24, EA.wrap], [90, EA.wrap], [100, EA.unfurl], [130, EA.hover]), 130]], hi: f => sway(EA.unfurl, f, { r: [0.12, 0.1] }) },
  tengu: { box: [520, 470, 260, 250], body: tenguBody, base: TE.hover, pace: 1.2, beat: 0.13, stride: 0.07, want: w => tenguWant({ state: 'idle', t: 0, phase: 1, stunT: 0 }, w)[0], a: [[seq([0, TE.hover], [20, TE.wrap], [70, TE.wrap], [80, TE.open], [110, TE.open], [130, TE.hover]), 130]], hi: f => sway(TE.open, f, { y: [4, 0.12] }) },
  yoko: { z: 0.6, body: yokoBody, base: YO.stand, box: [860, 640, 470, 390], pace: 0.7, beat: 0, stride: 0.12, opt: () => ({ v: '', n: 9 }), want: (w, f) => yokoTrot(w.ph, w.v, f), a: [[seq([0, YO.stand], [26, YO.curl], [170, YO.curl], [196, YO.stand]), 196], [n => n > 26 && n < 110 ? sway(YO.howl, n, { kr: [0.03, 0.06] }) : mix(YO.stand, YO.howl, sm(n < 60 ? n / 26 : (136 - n) / 26)), 136]] },
};
export const ARUKI = Object.keys(B), BODIES = B;
const SC = 0.62, W = 400, H = 350, OY = 215, ST = {}, WALK = 96; // 紙のこまかさは、里に出る大きさ（およそ八分の一の三倍）に合わせる
// f コマめに、どこに居て何をしているか。歩く → 仕草 → もどる → 仕草
const plan = (id, f) => { const A = B[id] ? B[id].a : [], g = A.reduce((s, q) => s + q[1] + 60, 90), L = WALK + g, t = ((f % (L * 2)) + L * 2) % (L * 2), back = t >= L, u = t - (back ? L : 0); return { A, u, back, x: (back ? -1 : 1) * (u < WALK ? sm(u / WALK) * 2 - 1 : 1) }; };
export const placeOf = (id, f) => plan(id, f).x; // -1 〜 1
export function drawAruki(g, id, sx, wx, y, s, f, o) { // o: { close, dir: 近よったときに向くほう }
  const d = B[id], z = d.z || 1, sc = SC * z, [BW, BH, OX, OV] = d.box, w = ST[id] || (ST[id] = { f: f - 1, wx, x: 0, y: 0, ph: 0, v: 0, lead: 0, dir: 1, face: 1, p: { ...d.base }, st: '', pst: '', t0: f, hold: 0, roar: 0, seed: id.length, rot: 0, key: -1, e: { face: 1, state: 'idle', at: 0, sumT: 0, x: 0, y: 0, run: 0 }, s: { p: { x: 60, y: 0 } } });
  let n = f - w.f; if (n < 0 || n > 30) { n = 1; w.wx = wx; } w.f = f;
  if (n > 0) { const dx = (wx - w.wx) / n; w.wx = wx; const go = clamp(Math.abs(dx) / 0.22); w.v += (go - w.v) * (1 - Math.pow(0.8, n)); if (Math.abs(dx) > 0.05) w.dir = dx < 0 ? -1 : 1; else if (o.close) w.dir = o.dir; w.face += (w.dir - w.face) * (1 - Math.pow(0.64, n)); if (Math.abs(w.face) > 0.97) w.face = w.dir; w.lead += (clamp(dx * w.dir / 0.22, -1, 1) - w.lead) * 0.12; w.ph += (d.beat + d.stride * w.v) * n; w.e.run = d.run && w.v > 0.3 ? 1 : 0;
    const q = plan(id, f); let k = q.u - WALK - 30, to = null; if (o.close && w.v < 0.35 && d.hi) to = d.hi(f, w); else if (w.v < 0.3 && !o.close) for (const [fn, len] of q.A) { if (k >= 0 && k < len) { to = fn(k); break; } k -= len + 60; } w.p = mix(w.p, to || d.want(w, f), 1 - Math.pow(0.78, n)); }
  if (!w.c) { w.c = document.createElement('canvas'); w.c.width = Math.ceil(BW * sc); w.c.height = Math.ceil(BH * sc); w.g = w.c.getContext('2d'); }
  const key = o.close ? (f + w.seed) >> 1 : ((f + w.seed) / 3 | 0) + 0.5; if (key !== w.key) { w.key = key; const q = w.g; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w.c.width, w.c.height); q.setTransform(sc, 0, 0, sc, OX * sc, OV * sc); q.save(); d.body(q, f, w.p, d.opt ? d.opt({ st: 'idle', t: 0, ph: 1, x: 0, y: 0, e: w.e, s: w.s }, w, f) : {}); q.restore(); }
  g.save(); g.translate(sx, y); g.scale(s * z * thin(w.face), s * z); g.imageSmoothingQuality = 'high'; g.drawImage(w.c, -OX, -OV - 98, BW, BH); g.restore();
}
// 地のなかを行く者（百足とミミズ）: その場でうねり、動くときは土へもぐって、別のところから顔を出す
export function drawHori(g, id, sx, wx, y, s, f) {
  const w = ST[id] || (ST[id] = { f: f - 1, at: wx, k: 1, key: -1 }); const n = Math.min(4, Math.max(0, f - w.f)); w.f = f; const far = Math.abs(wx - w.at) > 5; if (far && w.k <= 0) w.at = wx; w.k = clamp(w.k + (far ? -1 : 1) * n / 26);
  if (!w.c) { w.c = document.createElement('canvas'); w.c.width = Math.ceil(W * SC); w.c.height = Math.ceil(H * SC); w.g = w.c.getContext('2d'); } const key = (f + id.length) / 3 | 0; if (key !== w.key) { w.key = key; const q = w.g; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w.c.width, w.c.height); q.setTransform(SC, 0, 0, SC, W / 2 * SC, OY * SC); BOSS_ART[id](q, f, {}); }
  const x = sx + w.at - wx, k = sm(w.k), dn = (1 - k) * 250 * s; g.save(); g.beginPath(); g.rect(x - 40, y - 60, 80, 62.5); g.clip(); g.translate(x + (w.k < 1 && w.k > 0 ? S(f * 1.1) * 0.5 : 0), y + dn); g.scale(s, s); g.imageSmoothingQuality = 'high'; g.drawImage(w.c, -W / 2, -OY - 98, W, H); g.restore();
  if (w.k < 1) for (let i = 0; i < 7; i++) { const t = (f * 0.05 + i / 7) % 1, a = (i - 3) * 0.32; g.fillStyle = i % 2 ? '#6a5444' : '#8a705c'; g.globalAlpha = 1 - t; g.beginPath(); g.arc(x + S(a) * (5 + t * 12), y - S(t * 3.14) * 9 * C(a), 1.5 - t * 0.6, 0, 7); g.fill(); g.globalAlpha = 1; }
  return x;
}
