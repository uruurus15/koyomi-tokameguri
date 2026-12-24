// seat.js — 浮かぶ数字や知らせの席決め。毎コマ、昇りと端の寄せを済ませた「描く位置」で比べる。新しいものを定位置に置き、古いものを上へ押し上げる（q.lift は増えるだけなので震えない）
export const textW = (s, z) => { let w = 0; for (const c of String(s)) w += c.charCodeAt(0) < 256 ? 0.6 : 1; return w * z; };
// L は古い順の [{ q 覚えておくもの, x まん中, y 文字の下, s, z 大きさ, top これより上へは行けない }]。o.y を席に直し、o.a（1 で濃い。上まで詰まったもの・高く積みすぎたものは消えていく）をつけて返す
// F はこよみの足もとと大きさ [x, y, 倍]（なくてもよい）。出たばかりの字が顔にかかるときは、頭の上へよける
export function layText(L, F) {
  const P = []; for (let i = L.length - 1; i >= 0; i--) {
    const o = L[i], w = textW(o.s, o.z) + 2, h = o.z + 0.8, q = o.q; let l = q.lift || 0;
    for (let n = 0; n < 12 && !q.out; n++) { const c = P.find(p => Math.abs(p.x - o.x) < (p.w + w) / 2 - 0.05 && Math.abs(p.y - (o.y - l)) < (p.h + h) / 2 - 0.05); if (!c) break; l = o.y - c.y + (c.h + h) / 2; }
    if (!q.kao) { q.kao = 1; const m = F && F[2] || 1; if (F && Math.abs(F[0] - o.x) < (12 * m + w) / 2 && o.y - l > F[1] - 23 * m && o.y - l - h < F[1] - 11 * m) { const k = o.y - (F[1] - 23 * m); if (k <= 46 && o.y - k >= (o.top || 8)) l = k; } }
    q.lift = l; const y = o.y - l; if (l && (y < (o.top || 8) || l > 46)) q.out = (q.out || 0) + 0.2; else if (q.out) q.out += 0.2;
    o.y = y; o.a = Math.max(0, 1 - (q.out || 0)); if (!q.out) P.push({ x: o.x, y, w, h });
  }
  return L;
}
