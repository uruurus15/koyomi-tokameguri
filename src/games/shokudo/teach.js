// teach.js — はじめての厨房の手引き: いまの手もとと火のようすから、つぎの一手（どの台へ・何をするか）をひとつ出す（DOM 非依存）
import { ING, RECIPES, STOVE, STOVE_NAME, T } from './data.js';
export const TEACH_N = 3; // 通算でこの皿数を出すまで
const key = L => L.slice().sort().join('|');
// 皿の中身が注文の一部か。のこりの部品を返す（合わなければ null）
function rest(need, have) { const L = need.slice(); for (const q of have) { const i = L.indexOf(q); if (i < 0) return null; L.splice(i, 1); } return L; }
const inPot = (t, k, st) => STOVE[t.kind] && !t.fire && t.item && !t.item.plate && t.item.k === k && t.item.st !== 'burn' && t.kind === (st === 'soup' ? 'pot' : ING[k].cook);
export function teach(s) {
  if (s.over || !s.orders.length) return null; const p = s.p, h = p.hold, near = L => L.sort((a, b) => Math.hypot(a.c * T + 12 - p.x, a.r * T + 12 - p.y) - Math.hypot(b.c * T + 12 - p.x, b.r * T + 12 - p.y))[0], of = (kind, f = () => true) => near(s.tiles.filter(t => t.kind === kind && !t.fire && f(t))), nm = k => ING[k].name, go = (t, say) => (t ? { t, say } : null);
  const fire = near(s.tiles.filter(t => t.fire)); if (fire) return h ? go(of('counter', t => !t.item), '火事だ！ まず手の物を {A} で置く') : go(fire, '火の前で {A} を連打して消す');
  const bad = near(s.tiles.filter(t => STOVE[t.kind] && t.item && t.item.st === 'burn')); if (h && !h.plate && h.st === 'burn') return go(of('trash'), '焦げたものは、{くず入れ}へ'); if (bad && !h) return go(bad, '焦げてしまった。{A} で取って捨てよう');
  const o = s.orders.find(q => q.n === s.teachN) || s.orders.slice().sort((a, b) => a.left - b.left)[0], need = RECIPES[o.id].parts; s.teachN = o.n; // 決めた注文は、出しおえるまで変えない
  if (h && h.plate) {
    const R = rest(need, h.parts); if (!R) { const q = s.orders.find(q => key(RECIPES[q.id].parts) === key(h.parts)); return q ? go(of('serve'), 'できあがり！ 右の{台}へ {A} で出す') : go(of('trash'), 'この注文には合わない。{くず入れ}で中身をあける'); } if (!R.length) return go(of('serve'), 'できあがり！ 右の{台}へ {A} で出す');
    for (const q of R) { const [k, st] = q.split(':'); const rd = st === 'chop' ? of('board', t => t.item && t.item.k === k && t.item.st === 'chop') : st === 'raw' ? null : near(s.tiles.filter(t => inPot(t, k, st) && t.item.st === st)); if (rd) return go(rd, `皿を持ったまま {A}。{${nm(k)}}をのせる`); }
    const raw = R.find(q => q.endsWith(':raw')); if (raw) { const k = raw.split(':')[0]; return go(of('crate', t => t.ing === k), `皿を持ったまま、箱の{${nm(k)}}を {A} でのせる`); }
    for (const q of R) { const [k, st] = q.split(':'), t = near(s.tiles.filter(t => inPot(t, k, st))); if (t) return { t, say: `もうすこし。{湯気が立って色が変わる}まで待つ`, wait: true }; } return go(of('counter', t => !t.item), '皿はいったん {A} で台に置く');
  }
  const pt = near(s.tiles.filter(t => t.kind === 'counter' && t.item && t.item.plate && rest(need, t.item.parts))), left = rest(need, pt ? pt.item.parts : []), plate = () => (pt ? go(pt, '置いた{皿}を {A} で持つ') : go(of('plates'), '右の{皿}を {A} で持つ'));
  if (h) { // 材料を持っている
    const k = h.k, w = left.map(q => q.split(':')).find(q => q[0] === k); if (!w) return h.st === 'raw' ? go(of('crate', t => t.ing === k), 'いまは使わない。箱へ {A} で戻す') : go(of('counter', t => !t.item) || of('trash'), 'いまは使わない。{A} で台に置いておく');
    if ((w[1] === 'chop' || w[1] === 'soup') && h.st === 'raw') return go(of('board', t => !t.item), `{まな板}に {A} で置く`); if (h.st === w[1] || w[1] === 'raw') return pt ? go(pt, '台の{皿}に {A} でのせる') : go(of('plates'), `{皿}の所で {A}。そのまま皿にのる`);
    const kind = w[1] === 'soup' ? 'pot' : ING[k].cook; return go(of(kind, t => !t.item), `あいた{${STOVE_NAME[kind]}}に {A} でかける`);
  }
  if (!left.length) return plate();
  const cut = of('board', t => t.item && !t.item.plate && ING[t.item.k].chop && t.item.st === 'raw' && left.some(q => q === t.item.k + ':chop' || q === t.item.k + ':soup')); if (cut) return { t: cut, say: 'まな板の前で {B} を{押しつづけて}切る', chop: true };
  const soup = of('board', t => t.item && t.item.st === 'chop' && left.includes(t.item.k + ':soup')); if (soup) return go(soup, `切った{${nm(soup.item.k)}}を {A} で持つ`);
  for (const q of [...left].sort((a, b) => a.endsWith('chop') - b.endsWith('chop'))) { const [k, st] = q.split(':'); if (st === 'raw') continue; const on = st === 'chop' ? of('board', t => t.item && t.item.k === k) : near(s.tiles.filter(t => inPot(t, k, st))); if (!on) return go(of('crate', t => t.ing === k), `箱の{${nm(k)}}を {A} で持つ`); }
  return plate();
}
