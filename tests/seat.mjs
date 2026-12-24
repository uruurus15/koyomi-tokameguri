// 浮かぶ数字の席: 同じ場所と左端に6コマおきに5つ出し、60コマのあいだ文字の枠が重ならないこと: node tests/seat.mjs
import { layText, textW } from '../src/core/seat.js'; let ng = 0;
const rise = { kairou: t => Math.min(12, t * 0.7), niwa: t => 12 * (1 - (1 - t / 60) ** 2), horiba: t => t * 0.24 };
for (const [name, up] of Object.entries(rise)) for (const [where, X, left] of [['まん中', () => 200, 0], ['左端', i => 4 + i * 6, 24], ['ばらけ', i => 200 + (i * 37 % 16) - 8, 0]]) for (const Y0 of [150, 40]) {
  const L = []; let bad = 0, back = 0; for (let f = 0; f < 60; f++) { if (f % 6 === 0 && f < 30) L.push({ n: f / 6, t: 0 });
    const O = layText(L.map(q => ({ q, x: Math.max(left, X(q.n)), y: Math.max(16, Y0 - up(q.t)), s: q.n === 2 ? '会心 128' : '34', z: q.n === 2 ? 10.5 : 9.5 }))).filter(o => o.a > 0 && !o.q.out);
    for (let i = 0; i < O.length; i++) for (let j = 0; j < i; j++) { const a = O[i], b = O[j]; if (Math.abs(a.x - b.x) < (textW(a.s, a.z) + textW(b.s, b.z)) / 2 && Math.abs(a.y - b.y) < (a.z + b.z) / 2) bad++; }
    for (const o of O) { if (o.q.py !== undefined && o.y > o.q.py + 0.01) back++; o.q.py = o.y; } if (O.length && O[O.length - 1].q === L[L.length - 1] && O[O.length - 1].q.lift) bad++; for (const q of L) q.t++; }
  if (bad || back) { ng++; console.log('NG', name, where, Y0, '重なり', bad, '下がり', back); }
}
// 顔: 出たばかりの字は顔（足もとから 11〜23 上）にかからない。離れた字と、上に余地のない字は動かさない
for (const [x, y, F, want] of [[200, 133, [200, 150], 'up'], [206, 138, [200, 150], 'up'], [240, 133, [200, 150], 0], [200, 160, [200, 150], 0], [200, 20, [200, 30], 0], [200, 129, [200, 150, 1.17], 'up']]) { const q = {}, m = F[2] || 1, o = layText([{ q, x, y, s: '25', z: 9.5, top: 14 }], F)[0], ok = want ? Math.abs(o.y - (F[1] - 23 * m)) < 0.01 : o.y === y; if (!ok) { ng++; console.log('NG 顔', x, y, o.y); } const again = layText([{ q, x, y, s: '25', z: 9.5, top: 14 }], F)[0]; if (again.y !== o.y) { ng++; console.log('NG 顔 震え'); } }
console.log(ng ? 'NG ' + ng : 'seat OK'); process.exit(ng ? 1 : 0);
