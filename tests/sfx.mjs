// 全部の効果音を作ってみて、式の中の間違い（足りない読み込み・数でない値）をさがす
import fs from 'fs';
let bad = 0, n = 0;
for (const p of ['koudou', 'kairou', 'niwa', 'horiba', 'shokudo']) { const m = await import(`../src/games/${p}/sfx.js`); for (const [k, fn] of Object.entries(m.SFX)) { n++; try { const d = typeof fn === 'function' ? fn() : null; if (d && d.length !== undefined) { let x = 0; for (const v of d) { if (!Number.isFinite(v)) { x = NaN; break; } x = Math.max(x, Math.abs(v)); } if (!(x > 0.001 && x <= 1.2)) { bad++; console.log('NG', p, k, '大きさ', x); } } } catch (e) { bad++; console.log('NG', p, k, e.message); } } }
const src = fs.readFileSync('src/core/audio.js', 'utf8'); void src; console.log(bad ? `sfx NG ${bad}/${n}` : `sfx OK ${n}`); process.exit(bad ? 1 : 0);
