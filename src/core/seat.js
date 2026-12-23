// seat.js — 浮かぶ数字や知らせの席決め。出たとき、近くの文字と重なるなら空いている所まで上へずらす（q.lift に覚える）
export const textW = (s, z) => { let w = 0; for (const c of String(s)) w += c.charCodeAt(0) < 256 ? 0.6 : 1; return w * z; };
export function createSeats() {
  const L = []; return {
    begin() { L.length = 0; },
    // x まん中, y 出た高さ, z 文字の大きさ。古い順に呼ぶ。返り値は上へずらす量
    put(q, x, y, s, z) {
      const w = textW(s, z) + 2, h = z + 0.8;
      if (q.lift === undefined) { let l = 0; for (let i = 0; i < 8; i++) { const c = L.find(o => Math.abs(o.x - x) < (o.w + w) / 2 && Math.abs(o.y - (y - l)) < (o.h + h) / 2 - 0.1); if (!c) break; l = y - c.y + (c.h + h) / 2; } q.lift = l > 60 ? 0 : l; }
      L.push({ x, y: y - q.lift, w, h }); return q.lift;
    },
  };
}
