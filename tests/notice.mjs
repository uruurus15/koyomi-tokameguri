// 知らせの順番待ち: node tests/notice.mjs
import { makeNotice, needOf } from '../src/notice.js';
let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } }, log = [], N = makeNotice(t => log.push(t)), run = n => { for (let i = 0; i < n; i++) N.step(); };
const A = '出前のお重！ 下の台の箱へ、ちがう料理を三皿つめよう', B = '混んできた！ いまは点が1.5倍だ', C = 'のら猫が入ってきた！ 近づいて追い払おう';
N.push(A); N.push(B); N.push(C); ok(N.now === A && N.wait === 2, 'すぐには替えない'); run(needOf(A) + 1); ok(N.now === B, '読めたらつぎ'); run(needOf(B) + 1); ok(N.now === C && !N.wait, '三つめ'); N.push('体力 +10'); ok(N.now === C && !N.wait, '長い知らせの間の細かいもの'); run(200); ok(N.now === null, '消える');
N.push('体力 +10'); N.push('銭 +35'); ok(N.now === '体力 +10　銭 +35', '短いものは並べる'); N.push(A); N.push(A); ok(N.wait === 1, '同じものは一つ'); for (const t of [B, C, B + '2', C + '2']) N.push(t); ok(N.wait === 3, '待ちは三つまで'); N.clear(); ok(!N.now && !N.wait, '消す'); ok(needOf('あ') >= 56 && needOf('あ'.repeat(99)) <= 130, '長さの範囲');
console.log(ng ? ng + ' NG' : 'notice OK'); process.exitCode = ng ? 1 : 0;
