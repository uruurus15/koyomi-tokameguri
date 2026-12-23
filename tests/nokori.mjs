// 結びのあと、道しるべ（nextLeft）のとおりに行けば完全踏破まで届くか: node tests/nokori.mjs
import * as F from '../src/foods.js'; import { PLACES, newSave, fruitId } from '../src/days.js';
let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } };
for (const [name, seen] of [['何も残していない', 0], ['半分そろえた', 1]]) {
  const s = newSave(); s.won = true; for (const p in PLACES) { s.lit[p] = 1; s.clear[p] = PLACES[p].stages.length; } let j = 0; const out = [];
  if (seen) { for (const p in PLACES) PLACES[p].stages.forEach((_, i) => { F.fruitLeft(s, p, i).forEach(q => { if (j++ % 2) s.fruits[fruitId(p, i, q.i)] = 1; }); }); F.DISH_KEYS.forEach((id, i) => { if (i % 2) s.dishes[id] = 1; }); }
  for (let n = 0; n < 80; n++) { const p = F.nextLeft(s); if (!p) break; out.push(p);
    if (p === 'okunoin') { if (s.feast) s.full = true; else { ok(F.FEAST.every(id => F.servings(s.stock, id) > 0), name + ' 満願の膳の食材が足りない'); s.feast = true; } continue; }
    if (p === 'shokudo') { PLACES.shokudo.stages.forEach((_, i) => F.fruitLeft(s, p, i).forEach(q => { s.fruits[fruitId(p, i, q.i)] = 1; })); for (const id of F.suggest(s, 3)) { s.dishes[id] = 1; for (const k of F.DISHES[id].foods) if (!F.isStaple(k)) s.stock[k]--; } continue; }
    const i = PLACES[p].stages.reduce((a, _, b) => (F.leftAt(s, p, b).n > F.leftAt(s, p, a).n ? b : a), 0); F.fruitLeft(s, p, i).forEach(q => { s.fruits[fruitId(p, i, q.i)] = 1; }); s.secrets[F.secretId(p, i)] = 1; for (const k of F.PLACE_FOOD[p].common) F.gainFood(s, k, 3); F.gainFood(s, F.PLACE_FOOD[p].rare, 1); }
  ok(s.full, name + ' 完全踏破に届かない ' + out.slice(-6)); console.log(name, out.length + '回', out.join(' ')); }
console.log(ng ? ng + ' NG' : 'nokori OK'); process.exitCode = ng ? 1 : 0;
