// furi.js — 鍋ふり: 火の通った品を、こんろの前で「切る」キーで宙に放る。落ちてくる拍子に合わせて続けて振ると炎が高くなり、三度きまると火柱が立つ
// 宙にある間は焦げない。早く振りすぎる・逃す・よそを向くと、そこで終わり（それまでの点は残る）。ひと品に一度だけ
import { STOVE } from './data.js';
export const FURI_PTS = [0, 3, 7, 12], FURI_DUR = [38, 34, 30], FURI_WIN = 11, FURI_LATE = 4, FURI_WARM = 90;
const fx = (s, t, o) => { o.t = t; s.fx.push(o); }, snd = (s, n, r) => s.fx.push({ t: 'snd', n, r });
const cooked = it => it && !it.plate && (it.st === 'cook' || it.st === 'soup');
export const furiOk = t => !!t && !!STOVE[t.kind] && !t.fire && !t.toss && cooked(t.item) && t.item.furi === undefined;
export const inWin = q => q.t >= FURI_DUR[q.n - 1] - FURI_WIN;
export function land(s, t, why) { const n = t.toss.n - 1; t.toss = null; t.item.furi = n; if (n > 0) s.furis = (s.furis || 0) + 1; if (n < 3) { fx(s, 'furiEnd', { c: t.c, r: t.r, n, why }); snd(s, 'furiend'); } }
// press: 「切る」を押した瞬間か / ft: 向いている台 / mark: 絶品のしるしをつける
export function furiStep(s, press, ft, mark) {
  for (const t of s.tiles) { const q = t.toss; if (!q) continue;
    if (t !== ft) { land(s, t, '目を離した'); continue; }
    q.t++;
    if (press && q.t > 3) {
      if (!inWin(q)) { land(s, t, '早い'); continue; }
      fx(s, 'furi', { c: t.c, r: t.r, n: q.n }); snd(s, 'furi', 2 ** ([0, 4, 7][q.n - 1] / 12));
      if (q.n === 3) { q.n = 4; land(s, t); s.furiAll = (s.furiAll || 0) + 1; if (!t.item.zep) { t.item.zep = t.high ? 2 : 1; s.zeps = (s.zeps || 0) + 1; } // 三度きまれば、かならず絶品。火柱で、ほかのこんろにも火が回る
        for (const u of s.tiles) if (STOVE[u.kind] && u !== t && u.item && !u.item.plate && !u.fire && !cooked(u.item) && u.item.st !== 'burn') u.t += FURI_WARM;
        fx(s, 'furiAll', { c: t.c, r: t.r }); snd(s, 'furiall'); fx(s, 'shake', { n: 7 }); continue; }
      q.n++; q.t = 0; continue;
    }
    if (q.t > FURI_DUR[q.n - 1] + FURI_LATE) land(s, t, '遅い');
  }
  if (press && furiOk(ft)) { mark(s, ft); ft.toss = { t: 0, n: 1 }; fx(s, 'furi', { c: ft.c, r: ft.r, n: 0 }); snd(s, 'toss'); }
}
export const furiH = q => { const d = FURI_DUR[q.n - 1], k = Math.min(1, q.t / d); return Math.sin(k * Math.PI) * (22 + q.n * 7); };
