// 食材・料理・満願の決まりを調べる: node tests/foods.mjs
import * as D from '../src/days.js';
import * as F from '../src/foods.js';
import { COURSE } from '../src/balance.js';
let ng = 0; const NG = (...a) => { ng++; console.log('NG', ...a); };
const { FOODS, DISHES, DISH_KEYS, GATHER, PLACE_FOOD, SECRETS } = F, P4 = Object.keys(PLACE_FOOD);
// どの食材にも使い道があり、部品の状態が調理の決まりに合う
for (const k in FOODS) if (!DISH_KEYS.some(id => DISHES[id].foods.includes(k))) NG('使わない食材', k);
for (const id of DISH_KEYS) for (const p of DISHES[id].parts) { const [k, st] = p.split(':'), q = FOODS[k]; if (!q) { NG('食材がない', id, p); continue; } if (!((st === 'cook' && q.cook) || (st === 'chop' && q.chop) || (st === 'soup' && q.soup) || (st === 'raw' && q.raw))) NG('作れない部品', id, p); }
const sig = new Map(); for (const id of DISH_KEYS) { const s = [...DISHES[id].parts].sort().join('|'); if (sig.has(s)) NG('同じ中身の料理', id, sig.get(s)); sig.set(s, id); if (F.kindsOf([id]).length > 3) NG('食材が多い', id); }
// 四か所のどれが欠けても、品書きは埋まらない。二か所の料理は六つの組み合わせ全部にある
for (const p of P4) { const n = DISH_KEYS.filter(id => DISHES[id].places.includes(p)).length; if (n < 5) NG('場所の料理が少ない', p, n); }
for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (!DISH_KEYS.some(id => DISHES[id].places.length === 2 && [P4[i], P4[j]].every(p => DISHES[id].places.includes(p)))) NG('組み合わせがない', P4[i], P4[j]);
// お供えの客の料理は里の食材だけで作れる（実の取り残しを出さない）
for (const id of ['onigiri', 'yakko', 'miso']) if (DISHES[id].rank !== 1) NG('お供えの料理', id);
// 一周目に、しくじらず基準の順で回れば、10日目の夜に品書きが全部埋まる
const YIELD = 5, PER = 2; // 一段で採れるふつうの食材（種類ごと）/ 一品あたり出す皿
const visit = (sv, p, st) => { const q = PLACE_FOOD[p]; if (q) { for (const k of q.common) F.gainFood(sv, k, YIELD); F.gainFood(sv, q.rare, 1); sv.secrets[F.secretId(p, st)] = 1; } D.FRUIT_AT[p][st].forEach((_, i) => D.gainFruit(sv, D.fruitId(p, st, i))); };
const serve = (sv, menu) => { for (let r = 0; r < PER; r++) for (const id of menu) if (F.servings(sv.stock, id) >= 1) { for (const k of DISHES[id].foods) if (!F.isStaple(k)) sv.stock[k]--; sv.dishes[id] = 1; } };
const run = order => { const sv = D.newSave(); let left = []; for (const [p, st] of order) { if (p === 'shokudo') serve(sv, F.unserved(sv).filter(id => DISHES[id].rank === 1).concat(F.suggest(sv, 5)).slice(0, 5)); visit(sv, p, st); D.endDay(sv, p, true, st); if (p !== 'shokudo') { const m = F.suggest(sv, 3); serve(sv, m); } left.push(F.unserved(sv).length); } return { sv, left }; };
{ const { sv, left } = run(COURSE), c = F.completion(sv); console.log('基準の順: 毎晩の残り品数', left.join(' '), ' 食材の残り', JSON.stringify(sv.stock)); if (!c.full || c.lamps[0] !== 5 || !D.isFinal(sv)) NG('一周目で満願に届かない', JSON.stringify(c), F.unserved(sv)); }
// 10日で終わる並びをくじで 400 通り: 1周目に満願に届く割合（目安）
{ let x = 7; const r = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; let n = 0, ok = 0; for (let k = 0; k < 4000 && n < 400; k++) { const sv = D.newSave(), o = []; while (!D.isFinal(sv) && o.length < 10) { const L = D.PLACE_KEYS.filter(p => !sv.lit[p] && D.canEnter(sv, p)); if (!L.length) break; const p = L[Math.floor(r() * L.length)]; o.push([p, D.nextStage(sv, p)]); D.endDay(sv, p, true); } if (!D.allLit(sv)) continue; n++; if (F.completion(run(o).sv).full) ok++; } console.log(`10日で終わる並び ${n}通りのうち、1周目で満願に届く ${ok}通り`); if (!ok) NG('届く並びがない'); }
// どんな取り残しがあっても、十一日目からなら全部そろう（幻の食材は何度でも採れる・越えた段へ戻れる）
for (const lost of ['fruits', 'secrets', 'dishes']) for (let k = 0; k < 30; k++) { const sv = run(COURSE).sv, keys = Object.keys(sv[lost]); delete sv[lost][keys[k % keys.length]]; sv.stock = {}; sv.loop = 2; if (F.completion(sv).full) NG('欠けても満願', lost);
  for (let v = 0; v < 12; v++) for (const p of D.PLACE_KEYS) for (let st = 0; st < D.stageCount(p); st++) { if (!D.canEnter(sv, p, st)) { NG('十一日目に戻れない段', p, st); continue; } visit(sv, p, st); const o = D.endDay(sv, p, true, st); if (!o.roam || !D.isFinal(sv)) NG('十一日目が進んだ'); serve(sv, F.suggest(sv, 3)); } if (!F.completion(sv).full) NG('取り残しが埋まらない', lost, keys[k % keys.length], F.unserved(sv)); }
// 越えた段をもう一度訪ねても、越えた数・灯は変わらず、日だけ過ぎる
{ const sv = D.newSave(); D.endDay(sv, 'koudou', true); const b = JSON.stringify([sv.clear, sv.lit]); if (!D.canEnter(sv, 'koudou', 0)) NG('越えた段に戻れない'); const o = D.endDay(sv, 'koudou', true, 0); if (JSON.stringify([sv.clear, sv.lit]) !== b || sv.day !== 3 || o.art || o.lit) NG('越えた段の再訪', o); }
// 巻き戻っても、料理・幻・蔵は残る
{ const sv = D.newSave(); sv.stock.aona = 3; sv.dishes.miso = 1; sv.secrets.niwa0 = 1; sv.naji.niwa = 4; for (let i = 0; i < 10; i++) D.endDay(sv, 'shokudo', false); if (sv.loop !== 2 || sv.stock.aona !== 3 || !sv.dishes.miso || !sv.secrets.niwa0 || sv.naji.niwa !== 4) NG('巻き戻しで消えた'); }
console.log(`料理 ${DISH_KEYS.length}品（里${DISH_KEYS.filter(i => DISHES[i].rank === 1).length}・一か所${DISH_KEYS.filter(i => DISHES[i].rank === 2).length}・二か所${DISH_KEYS.filter(i => DISHES[i].rank === 3).length}・幻${DISH_KEYS.filter(i => DISHES[i].rank === 4).length}）、幻の食材 ${SECRETS.length}か所、食材 ${GATHER.length}種`);
// 日替わり: 客筋ごとに喜ばれる料理があり、続けて同じ夜にならない。吉方は入れる場所だけ
{ const C = await import('../src/calendar.js'), seen = {}; for (const k of C.NIGHT_KEYS) { const n = Object.keys(C.likes(k, D.newSave())).length; if (k !== 'shizuka' && n < 3) { ng++; console.log('NG 喜ばれる料理が少ない', k, n); } }
  for (let salt = 0; salt < 400; salt++) { const s = D.newSave(); s.salt = salt; let prev = ''; for (s.day = 1; s.day <= 10; s.day++) { const k = C.nightOf(s); if (!C.NIGHTS[k] || k === prev) { ng++; console.log('NG 夜の客筋', salt, s.day, k, prev); } prev = k; seen[k] = (seen[k] || 0) + 1; const l = C.luckyOf(s); if (l && (l === 'shokudo' || D.missing(s, l).length || s.lit[l])) { ng++; console.log('NG 吉方', l); } } }
  console.log('夜の客筋', JSON.stringify(seen)); }
console.log(ng ? ng + ' NG' : 'foods OK'); if (ng) process.exitCode = 1;
