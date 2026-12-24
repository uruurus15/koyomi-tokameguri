// 大岩のまとめ方: 重ならず、はみ出さず、どの岩もちょうど一度だけ描かれる（二升四方の十六通り × 場所）
import { katamari } from '../src/games/horiba/iwa.js';
let n = 0; for (let a = 0; a < 80; a += 2) for (let b = 0; b < 80; b += 2) for (let m = 0; m < 16; m++) { const ok = (c, r) => c >= a && c < a + 2 && r >= b && r < b + 2 && !!(m >> ((r - b) * 2 + c - a) & 1), cov = new Map(), used = new Set();
  for (let r = b; r < b + 2; r++) for (let c = a; c < a + 2; c++) if (ok(c, r)) { const k = katamari(ok, c, r); if (c < k[0] || c >= k[0] + k[2] || r < k[1] || r >= k[1] + k[3]) throw Error('はみ出し ' + [a, b, m]); cov.set(k.join(), k); }
  for (const [x, y, w, h] of cov.values()) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const q = (x + i) + ',' + (y + j); if (used.has(q) || !ok(x + i, y + j)) throw Error('重なり ' + [a, b, m]); used.add(q); n++; } }
console.log('iwa OK', n);
// 消した掛け声の文字が戻っていないこと（ユーザーの指示: 技の名前・音・回数の掛け声は出さない）
import fs from 'fs';
for (const p of ['niwa', 'horiba', 'kairou', 'koudou', 'shokudo']) { const t = fs.readFileSync(new URL(`../src/games/${p}/render.js`, import.meta.url), 'utf8'); for (const w of ['狐掘り！', '折り返し！', '出発進行', 'どぼん', 'ざあっ', 'コーン', 'カランカラン', 'ぱくっ', '薙ぎ返し！', 'つづけて！', 'トントン', '狐火の大輪']) if (new RegExp(`(say|Text)\\([^;]*'${w}`).test(t)) throw Error(p + ' に掛け声: ' + w); }
console.log('掛け声なし OK');
