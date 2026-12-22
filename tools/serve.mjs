// 手もとの確認用。キャッシュさせない（127.0.0.1 だけ）
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), port = +(process.argv[2] || 8786);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
http.createServer((q, r) => { let p = path.normalize(path.join(root, decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(root)) { r.writeHead(403).end(); return; } if (p.endsWith(path.sep)) p += 'index.html';
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': (T[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8', 'cache-control': 'no-store' }).end(d); }); }).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
