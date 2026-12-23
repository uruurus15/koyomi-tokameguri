// 手もとの確認用。キャッシュさせない（127.0.0.1 だけ）。/__shot/<名前> へ PNG を送ると shots/ に保存する（検分ページ用）
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), port = +(process.argv[2] || 8786);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
let wait = 0; // /__wait/100 で、一件ごとに100ms遅らせる（公開先の遠さをまねる）。/__wait/0 で戻す
http.createServer((q, r) => {
  const w = /^\/__wait\/(\d{1,4})$/.exec(q.url); if (w) { wait = +w[1]; r.writeHead(200).end('wait ' + wait); return; }
  const url = decodeURIComponent(q.url.split('?')[0]), shot = /^\/__shot\/([\w-]{1,60})$/.exec(url);
  if (q.method === 'POST') {
    if (!shot || (q.headers.origin && q.headers.origin !== `http://${q.headers.host}`)) { r.writeHead(403).end(); return; }
    const b = []; let n = 0; q.on('data', d => { n += d.length; if (n > 3e7) q.destroy(); else b.push(d); }); q.on('end', () => { fs.mkdirSync(path.join(root, 'shots'), { recursive: true }); fs.writeFile(path.join(root, 'shots', shot[1] + '.png'), Buffer.concat(b), e => r.writeHead(e ? 500 : 200).end(e ? 'NG' : 'OK')); }); return;
  }
  let p = path.normalize(path.join(root, url)); if (!p.startsWith(root)) { r.writeHead(403).end(); return; } if (p.endsWith(path.sep)) p += 'index.html';
  setTimeout(() => fs.readFile(p, (e, d) => { if (e) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': (T[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8', 'cache-control': wait ? 'max-age=600' : 'no-store' }).end(d); }), wait);
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
