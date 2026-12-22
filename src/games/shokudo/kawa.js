// kawa.js — 川床の出店（偶数の周の三膳）。店の手前を小川が流れ、皿に盛った料理を笹舟で浮かべると、右はしの客のところまで流れて、注文があれば勝手に渡る（DOM 非依存）
export const KAWA_R = 8, KAWA_V = 1 / 32, KAWA_C0 = 1, KAWA_C1 = 14, KAWA_END = 14.5; // ますの数で数える。一ます 32 コマ
export function setKawa(s) { s.boats = []; for (const t of s.tiles) if (t.r === KAWA_R) t.kind = 'kawa'; }
const near = (s, c, d) => s.boats.filter(b => Math.abs(b.x - c - 0.5) < d).sort((a, b) => Math.abs(a.x - c - 0.5) - Math.abs(b.x - c - 0.5))[0];
// 浮かべる・すくう。返り値はひとこと（なければ成功）
export function kawaPut(s, t, snd) {
  const p = s.p, h = p.hold;
  if (!h) { const b = near(s, t.c, 0.9); if (!b) return '皿に盛った料理を川に浮かべると、客のところまで流れていく'; p.hold = b.it; s.boats.splice(s.boats.indexOf(b), 1); snd('pick'); return null; }
  if (!h.plate || !h.parts.length) return '川に浮かべられるのは、皿に盛った料理だけ';
  if (near(s, t.c, 0.86)) return 'まえの笹舟が流れるのを待とう';
  s.boats.push({ x: t.c + 0.5, it: h, t: 0, wait: 0 }); s.boats.sort((a, b) => b.x - a.x); p.hold = null; s.floated = (s.floated || 0) + 1; snd('kawa'); return null;
}
// 流れる。先頭が岸に着いたら deliver(皿) → 渡せたら true
export function kawaStep(s, deliver, say) {
  let lim = KAWA_END; for (let i = 0; i < s.boats.length; i++) { const b = s.boats[i]; b.t++; const x = Math.min(lim, b.x + KAWA_V); b.stop = x === b.x; b.x = Math.max(b.x, x); lim = b.x - 1; }
  const b = s.boats[0]; if (!b || b.x < KAWA_END) return; b.wait++;
  if (b.wait % 12 === 1 && deliver(b.it)) { s.boats.shift(); s.kawaOk = (s.kawaOk || 0) + 1; return; } if (b.wait === 40) say('川の先で、笹舟が注文を待っている');
}
