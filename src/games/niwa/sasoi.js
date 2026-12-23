// sasoi.js — 誘いの灯籠: 波のあいだに斬ると紫にともり、つぎの波が「大群れ」になる。一匹も通さなければ、露と食材のごほうび（DOM 非依存）
import { T, OX, OY } from './data.js';
// more: 増える割合 / hp・spd: 大群れの虫の丈夫さと足 / dew: ふえた分の虫が落とす露の割合
export const HORDE = [{ more: 1.2, hp: 1.15, spd: 1.05, dew: 0, pay: [0, 0], food: ['aona', 'aona', 'mitsu'] }, { more: 0.6, hp: 1.1, spd: 1.1, dew: 0.3, pay: [16, 3], food: ['aona', 'aona'] }]; // pay: ごほうびの露（元, 波ごと） / food: ごほうびの食材
export const makeSasoi = (at, on) => (at && on ? { x: OX + at[0] * T + 8, y: OY + at[1] * T + 8, lit: false, hot: false, t: 0, leak0: 0, won: 0, n: 0, end: 0 } : null);
// ともせるのは、ひと波しのいでから主の来る波の手前まで
export const canLight = s => !!s.saso && !s.over && s.calm && !s.saso.lit && s.wave >= 1 && s.wave < s.st.waves.length - 1;
export function light(s, { fx, snd }) { const q = s.saso; q.lit = true; q.t = 0; q.n++; snd('sasoi'); fx('sasoi', { x: q.x, y: q.y }); }
// 波が片づいた直後の振りぬきでは、ともらない
export const ripe = s => canLight(s) && s.f - s.saso.end > 45;
// 大群れで割りこむ虫（列の長さに合わせて、まんべんなく選ぶ）
export const extra = (L, more) => { const n = Math.round(L.length * more); return Array.from({ length: n }, (_, i) => L[Math.floor((i + 0.5) * L.length / n)]); };
// 波の列をふくらませる: もとの列のあいだに割りこませ、すこし遅れて最後まで続く
export function swell(s, boss) {
  const q = s.saso; if (!q || !q.lit) return false; q.lit = false; if (boss) return false; q.hot = true; q.leak0 = s.leaks;
  const W = HORDE[s.stage], L = s.spawnQ.filter(e => e.id !== 'gold').sort((a, b) => a.t - b.t), X = extra(L, W.more); for (const e of L) { e.hm *= W.hp; e.ho = 1; } X.forEach((e, i) => s.spawnQ.push({ ...e, ho: 2, t: e.t + 9 + (i % 3) * 5, path: (e.path + 1) % s.paths.length })); return true;
}
export function settle(s, w, { fx, gain, food }) {
  const q = s.saso; if (!q) return; q.end = s.f; if (!q.hot) return; q.hot = false; const ok = s.leaks === q.leak0, H = HORDE[s.stage]; if (ok) { q.won++; const v0 = H.pay[0] + H.pay[1] * w, v = v0 ? gain(v0) : 0; H.food.forEach((k, i) => food(k, s.goalP.x + (i - (H.food.length - 1) / 2) * 20, s.goalP.y + 16)); fx('horde', { ok, x: s.p.x, y: s.p.y, v, k: H.food.length, n: q.won }); if (s.uri && !s.uri.got && !s.uri.mark) s.uri.mark = 1; } else fx('horde', { ok, x: s.p.x, y: s.p.y });
}
