// arawareru.js — 妖が現れる前: 陣の中から、その妖の影がせり上がる。何が来るかを先に読んで構えられる（形だけ。当たりや時間は変えない）
import { glow } from '../../core/art.js';
import { drawFoe } from './actors.js';
const R = 42, Q = 3, LEN = 34, none = () => {}; let cv = null, c = null; // R: 切りぬく広さ、LEN: 影が出てから現れるまでのコマ
export function drawRising(g, e, s, f) {
  const u = 1 - e.spawnT / LEN; if (u <= 0 || e.isBoss) return; const N = R * 2 * Q; if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = N; c = cv.getContext('2d'); }
  const foot = e.r * 0.85 + 2, up = (1 - (1 - (1 - u) ** 2)) * 26, X = Math.round(e.x * Q) / Q, Y = Math.round(e.y * Q) / Q, z = e.elite ? 1.14 : 1;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, N, N); c.save(); c.beginPath(); c.rect(0, 0, N, (R + foot) * Q); c.clip(); // 地面より下は見せない
  c.setTransform(Q * z, 0, 0, Q * z, R * Q, (R + up) * Q); drawFoe(c, { ...e, x: 0, y: 0, spawnT: 0, state: 'idle', flash: 0, kx: 0, ky: 0 }, { ...s, p: { ...s.p, x: s.p.x - e.x, y: s.p.y - e.y } }, f, none); c.restore();
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; const q = c.createLinearGradient(0, (R - 26) * Q, 0, (R + foot) * Q); q.addColorStop(0, '#2c1050'); q.addColorStop(1, '#8a48e0'); c.globalAlpha = u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25 * 0.75; c.fillStyle = q; c.fillRect(0, 0, N, N);
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, X, Y + foot - 4, e.r + 14, '#a060ff', 0.45 * u); g.restore(); g.save(); g.globalAlpha = Math.min(1, u * 2.2) * 0.94; g.drawImage(cv, X - R, Y - R, R * 2, R * 2); g.restore();
}
