// temono.js — 出来事ごとの「物の動き」: 割れたかけら、水のかんむり、竹の葉、火花、鳴子、虫の羽、狐の爪あと。
// 文字の掛け声の代わりに、何が起きたかを絵で見せる。遊びの当たりにはさわらない（描くだけ）
import { h2, css, lite, dark, poly, oval, body, stroke, rr, flame, clamp01 } from './art.js';
const S = Math.sin, C = Math.cos, MAX = 150;
export function createTemono() {
  const L = []; let seed = 1; const R = () => h2(seed++, 71, 9), put = o => { if (L.length < MAX) L.push({ t: 0, vx: 0, vy: 0, g: 0, a: R() * 6.28, va: 0, k: 1, ...o }); };
  const api = {
    // かけら: dir は飛ぶ向き（角度）、wide はひろがり
    ishi(x, y, n, col, { dir = -1.57, wide = 2.6, sp = 2.4, size = 2.6, life = 52 } = {}) { for (let i = 0; i < n; i++) { const a = dir + (R() - 0.5) * wide, v = sp * (0.5 + R() * 0.7), r = size * (0.55 + R() * 0.75), m = 5 + (R() * 2 | 0), p = []; for (let j = 0; j < m; j++) { const b = j / m * 6.283, q = r * (0.7 + R() * 0.45); p.push(C(b) * q, S(b) * q * 0.86); } put({ kind: 'ishi', x: x + (R() - 0.5) * 8, y: y + (R() - 0.5) * 6, vx: C(a) * v, vy: S(a) * v, g: 0.12, va: (R() - 0.5) * 0.4, life: life * (0.75 + R() * 0.4), p, r, col: Array.isArray(col) ? col[i % col.length] : col }); } },
    mizu(x, y, big = 1) { put({ kind: 'kanmuri', x, y, k: big, life: 26 }); for (let i = 0; i < 9 * big; i++) { const a = -1.57 + (R() - 0.5) * 1.9, v = (1.5 + R() * 1.7) * Math.sqrt(big); put({ kind: 'shizuku', x: x + (R() - 0.5) * 12 * big, y, vx: C(a) * v, vy: S(a) * v, g: 0.13, life: 30 + R() * 12, r: 1 + R() * 1.1 }); } },
    ha(x, y, n, r) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R() * 0.5, v = r / 34 * (0.7 + R() * 0.5); put({ kind: 'ha', x: x + C(a) * 6, y: y + S(a) * 4, vx: C(a) * v, vy: S(a) * v * 0.8 - 0.3, drag: 0.94, g: 0.012, va: 0.05 + R() * 0.08, life: 50 + R() * 16, r: 3.8 + R() * 1.6, col: i % 3 ? '#a4dc58' : '#e4ee8c' }); } },
    hibana(x, y, n, dir, wide = 1.1) { for (let i = 0; i < n; i++) { const a = dir + (R() - 0.5) * wide, v = 2 + R() * 3; put({ kind: 'hibana', x, y, vx: C(a) * v, vy: S(a) * v, g: 0.13, life: 14 + R() * 14, r: 2 + R() * 2 }); } },
    naruko(x, y) { for (const s of [-1, 1]) put({ kind: 'naruko', x: x + s * 13, y: y - 15, s, life: 46 }); },
    hane(x, y) { for (const s of [-1, 1, 1]) put({ kind: 'hane', x: x + s * 3, y: y - 6, vx: s * (0.4 + R() * 0.4), vy: -1.1 - R() * 0.4, drag: 0.95, g: 0.035, s, life: 56, r: 3.4 }); },
    tsume(x, y) { put({ kind: 'tsume', x, y, life: 26 }); },
    get n() { return L.length; },
    draw(g, X, Y, him) {
      for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (++q.t > q.life) { L.splice(i, 1); continue; } q.vy += q.g; if (q.drag) { q.vx *= q.drag; q.vy *= q.drag; } q.x += q.vx; q.y += q.vy; q.a += q.va; }
      for (const q of L) {
        const u = q.t / q.life, face = him && q.kind !== 'tsume' && q.kind !== 'naruko' ? clamp01((((q.x - him.x) / 11) ** 2 + ((q.y - him.y + 3) / 16) ** 2 - 0.8) * 2.5) : 1, fade = clamp01((1 - u) * 3.2) * face; // こよみの顔と体には、かけない
        if (fade <= 0) continue; let x = X(q.x), y = Y(q.y); if (q.kind === 'tsume' && him) { x = X(him.x); y = Y(him.y); } g.save(); g.globalAlpha *= fade; g.translate(x, y);
        if (q.kind === 'ishi') { g.rotate(q.a); poly(g, q.p); body(g, q.col, -q.r, q.r, { hi: 0.4, lo: 0.36, lw: 0.6 }); poly(g, q.p.map((v, j) => v * 0.5 - (j & 1 ? q.r * 0.2 : q.r * 0.12))); g.fillStyle = css(lite(q.col, 0.45), 0.5); g.fill(); }
        else if (q.kind === 'shizuku') { g.rotate(Math.atan2(q.vy, q.vx)); g.beginPath(); g.moveTo(-q.r * 2.2, 0); g.quadraticCurveTo(-q.r * 0.4, -q.r, q.r * 0.5, -q.r * 0.8); g.quadraticCurveTo(q.r * 1.5, 0, q.r * 0.5, q.r * 0.8); g.quadraticCurveTo(-q.r * 0.4, q.r, -q.r * 2.2, 0); g.fillStyle = '#9cdcff'; g.fill(); stroke(g, '#3f86c0', 0.45); oval(g, q.r * 0.3, -q.r * 0.25, q.r * 0.35, q.r * 0.22); g.fillStyle = '#ffffff'; g.fill(); }
        else if (q.kind === 'kanmuri') { // 水のかんむり: 丸い指が立って、先がしずくにふくらむ
          const h = S(Math.min(1, u * 1.15) * 3.14) * 13 * q.k, w = (7 + u * 9) * q.k, n = 5, st = w * 2 / n, tips = []; g.beginPath(); g.moveTo(-w, 0); for (let i = 0; i < n; i++) { const a = -w + (i + 0.5) * st, e = (1 - Math.abs(a / w) * 0.45) * (0.8 + 0.2 * S(i * 2.3 + q.a)), tx = a * 1.2, ty = -h * e, z = st * 0.17; g.bezierCurveTo(a - st * 0.24, -h * 0.12, tx - z, ty + h * 0.4, tx - z, ty); g.arc(tx, ty, z, 3.14, 6.28); g.bezierCurveTo(tx + z, ty + h * 0.4, a + st * 0.24, -h * 0.12, -w + (i + 1) * st, i < n - 1 ? -h * 0.14 * e : 0); tips.push([tx, ty, z]); } g.quadraticCurveTo(w, 1.2, 0, 2.6 * q.k); g.quadraticCurveTo(-w, 1.6, -w, 0); g.closePath();
          g.globalAlpha *= 0.88; const G = g.createLinearGradient(0, -h - 1, 0, 3); G.addColorStop(0, '#f4fcff'); G.addColorStop(0.6, '#a8defa'); G.addColorStop(1, '#6cb8ea'); g.fillStyle = G; g.fill(); stroke(g, 'rgba(58,124,184,0.75)', 0.5); for (const [a, b, z] of tips) { oval(g, a, b - z * 0.3, z * 1.35); g.fillStyle = '#d8f2ff'; g.fill(); stroke(g, 'rgba(58,124,184,0.7)', 0.4); oval(g, a - z * 0.35, b - z * 0.7, z * 0.42); g.fillStyle = '#ffffff'; g.fill(); } oval(g, 0, 0.7, w * 0.7, 1.3 * q.k); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fill(); }
        else if (q.kind === 'ha') { g.rotate(q.a + S(q.t * 0.16) * 0.7); g.scale(1, 0.8 + 0.5 * Math.abs(C(q.t * 0.11 + q.r))); g.beginPath(); g.moveTo(-q.r, 0); g.quadraticCurveTo(-q.r * 0.1, -q.r * 0.42, q.r, 0); g.quadraticCurveTo(-q.r * 0.1, q.r * 0.42, -q.r, 0); g.fillStyle = q.col; g.fill(); stroke(g, css(dark(q.col, 0.55)), 0.4); g.beginPath(); g.moveTo(-q.r * 0.8, 0); g.lineTo(q.r * 0.7, 0); stroke(g, 'rgba(255,255,230,0.6)', 0.3); }
        else if (q.kind === 'hibana') { const m = Math.hypot(q.vx, q.vy) || 1, a = -q.vx / m, b = -q.vy / m, l = q.r * (2.6 - u * 1.4), z = 0.75 * (1 - u * 0.5); poly(g, [-b * z, a * z, a * l, b * l, b * z, -a * z, -a * z * 1.6, -b * z * 1.6]); g.fillStyle = '#ffa63c'; g.fill(); oval(g, 0, 0, z * 0.8); g.fillStyle = '#fff6cc'; g.fill(); }
        else if (q.kind === 'naruko') { const w = S(q.t * 0.72) * 0.55 * (1 - u); g.rotate(w * q.s); g.beginPath(); g.moveTo(0, -5); g.lineTo(0, 0); stroke(g, '#e8d8a8', 0.7); rr(g, -4.2, 0, 8.4, 6, 0.8); body(g, '#c08a4c', 0, 6, { hi: 0.36, lo: 0.3, lw: 0.6 }); for (const s of [-1, 1]) { g.save(); g.translate(s * 2, 1); g.rotate(S(q.t * 0.95 + s) * 0.6 * (1 - u)); rr(g, -1, 0, 2, 6.6, 0.9); body(g, '#9cc05c', 0, 6.6, { hi: 0.4, lo: 0.3, lw: 0.5 }); g.restore(); } }
        else if (q.kind === 'hane') { g.rotate(S(q.t * 0.17 + q.s) * 0.9); oval(g, 0, 0, q.r, q.r * 0.42 * (0.5 + 0.5 * Math.abs(C(q.t * 0.13)))); g.fillStyle = 'rgba(226,244,255,0.78)'; g.fill(); stroke(g, '#6a86a0', 0.45); g.beginPath(); g.moveTo(-q.r * 0.8, 0); g.lineTo(q.r * 0.8, 0); stroke(g, 'rgba(106,134,160,0.7)', 0.3); }
        else if (q.kind === 'tsume') { const r = 13 + u * 11, a0 = q.t * 0.24; for (let i = 0; i < 3; i++) { g.save(); g.rotate(a0 + i * 2.094); g.beginPath(); for (let j = 0; j <= 8; j++) { const b = j / 8 * 1.25; g[j ? 'lineTo' : 'moveTo'](C(b) * r, S(b) * r); } for (let j = 8; j >= 0; j--) { const b = j / 8 * 1.25, z = r - S(j / 8 * 3.14) * 3.6 * (1 - u * 0.6); g.lineTo(C(b) * z, S(b) * z); } g.closePath(); g.fillStyle = '#ffb040'; g.fill(); stroke(g, '#a83c14', 0.5); g.translate(C(1.25) * r, S(1.25) * r); g.rotate(-a0 - i * 2.094); flame(g, 0, 1, 3.4 * (1 - u * 0.5), 8 * (1 - u * 0.5), q.t + i * 9); g.restore(); } }
        g.restore();
      }
    },
  };
  return api;
}
