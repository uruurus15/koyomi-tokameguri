// bossart.js — 大きな立ち姿を、盤面の大きさで貼る。絵は小さな紙に描いてから、伸び縮み・傾き・白い光をつける
import { BOSS_ART } from './portraits2.js';
import { FOLK_ART } from './folk.js';

const BOX = 300, Q = 1.7, pads = new Map(); // BOX: 立ち姿の一辺 / Q: 紙のこまかさ
const pad = () => { const c = document.createElement('canvas'); c.width = c.height = Math.ceil(BOX * Q); return [c, c.getContext('2d')]; };
let tmp = null;
function paper(id, f, k) {
  const pid = id + (k.v || ''); let p = pads.get(pid); if (!p) { const [c, g] = pad(); p = { c, g, key: '' }; pads.set(pid, p); if (pads.size > 8) pads.delete(pads.keys().next().value); }
  const key = `${id === 'yoko' ? f / 3 | 0 : f >> 1}|${k.key || ''}|${k.flip ? 1 : 0}`; if (p.key !== key) { p.key = key; p.g.setTransform(1, 0, 0, 1, 0, 0); p.g.clearRect(0, 0, p.c.width, p.c.height); p.g.setTransform(Q, 0, 0, Q, BOX * Q / 2, (BOX / 2 + 14) * Q); (BOSS_ART[id] || FOLK_ART[id])(p.g, f, k); } return p.c;
}
// 足もと (x, y) に、s 倍で。o: { white, sx, sy, rot, flip, k: 絵へわたす合図 }
export function bossSprite(g, id, x, y, s, f, o = {}) {
  if (typeof document === 'undefined') return; let c = paper(id, f, o.flip ? { ...o.k, flip: 1 } : o.k || {});
  if (o.white) { if (!tmp) tmp = pad(); const [t, q] = tmp; q.globalCompositeOperation = 'copy'; q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,255,255,0.82)'; q.fillRect(0, 0, t.width, t.height); c = t; }
  g.save(); g.translate(x, y); if (o.rot) { g.translate(0, -100 * s); g.rotate(o.rot); g.translate(0, 100 * s); } g.scale(s * (o.sx || 1) * (o.flip ? -1 : 1), s * (o.sy || 1)); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, -BOX / 2, -BOX / 2 - 14 - 98, BOX, BOX); g.restore();
}
