// node tools/bump.mjs <版>  … version.js・index.html の ?v= と import map を更新（Pages のキャッシュ混在を防ぐ）
import fs from 'fs'; import path from 'path';
const v = process.argv[2]; if (!v) { console.log('usage: node tools/bump.mjs 2026.12.10a'); process.exit(1); }
fs.writeFileSync('src/version.js', `export const VERSION = '${v}';\n`);
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) files.push(p.split(path.sep).join('/')); } })('src');
const map = Object.fromEntries(files.map(f => ['./' + f, `./${f}?v=${v}`]));
let h = fs.readFileSync('index.html', 'utf8');
h = h.replace(/\?v=[\w.]+/g, '?v=' + v).replace(/<script type="importmap">[\s\S]*?<\/script>/, `<script type="importmap">${JSON.stringify({ imports: map })}</script>`);
// 題名の画面までに要る分は、連なりを待たずに一度に取りに行く（import map のあとに置く）
const { walk } = await import('../tests/load.mjs'), pre = [...walk('src/main.js').keys()].map(f => path.relative('.', f).split(path.sep).join('/')).filter(f => f !== 'src/main.js');
h = h.replace(/\n<link rel="modulepreload"[^\n]*/g, '').replace(/(<script type="importmap">[\s\S]*?<\/script>)/, (a) => a + '\n' + pre.map(f => `<link rel="modulepreload" href="${f}?v=${v}">`).join(''));
fs.writeFileSync('index.html', h);
console.log('bumped', v, files.length, 'modules');
