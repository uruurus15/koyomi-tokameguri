// kotoba.mjs — ゲームの中の日本語を一枚の紙（ことば.txt）に集め、直した文を元の場所へ戻す
//   集める: node --expose-internals tools/kotoba.mjs out      戻す: node --expose-internals tools/kotoba.mjs in [--dry]
import fs from 'fs'; import { createRequire } from 'module'; import { execSync } from 'child_process';
const acorn = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn'), JA = /[ぁ-んァ-ヶ一-龥々]/, PAPER = 'ことば.txt', KEEP = 'tools/kotoba.json';
const files = execSync('git ls-files "src/*.js"').toString().trim().split('\n').filter(f => !/music\/(inst|score|player)|version\.js/.test(f)).concat('index.html');
const SPLIT = /<\/?(?:h[1-6]|p|div|ul|ol|li|table|tr|td|th|section|button|img|hr|canvas|dl|dt|dd|label|a|i)\b[^>]*>|[|]/g; // ここで文を切る（<b> や <br> は文の中に残す）
// 一つのファイルから文を拾う: [{ parts: [[はじめ, おわり], …], q 引用符, tag 使われ方, key }]。parts のあいだは式（紙では〔1〕〔2〕…）
function scan(file, src) {
  const L = []; if (file.endsWith('.html')) { const body = src.replace(/<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, m => ' '.repeat(m.length)), re = />([^<>]+)</g; let m; while ((m = re.exec(body))) if (JA.test(m[1])) { const a = m.index + 1 + (m[1].length - m[1].trimStart().length); L.push({ parts: [[a, a + m[1].trim().length]], q: '<', tag: '画面' }); } return { L, keys: new Set() }; }
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }), keys = new Set();
  const tagOf = A => { let prop = '', call = ''; for (let i = A.length - 1; i >= 0 && (!prop || !call); i--) { const n = A[i]; if (!prop && n.type === 'Property') prop = n.key.name || n.key.value || ''; if (!call && n.type === 'CallExpression') call = n.callee.name || (n.callee.property && n.callee.property.name) || ''; if (n.type === 'FunctionDeclaration' || n.type === 'VariableDeclarator') break; } return { prop, call }; };
  const run = (pieces, q, A) => { // pieces: 文字の区間の列（式をはさむ）。区切りのタグで切り分ける
    let cur = []; const flush = () => { while (cur.length && !src.slice(...cur[0]).trim()) cur.shift(); while (cur.length && !src.slice(...cur[cur.length - 1]).trim()) cur.pop(); if (cur.some(p => JA.test(src.slice(...p)))) L.push({ parts: cur, q, ...tagOf(A) }); cur = []; };
    for (const [a, b] of pieces) { const t = src.slice(a, b); let i = 0, m; SPLIT.lastIndex = 0; while ((m = SPLIT.exec(t))) { cur.push([a + i, a + m.index]); flush(); i = m.index + m[0].length; } cur.push([a + i, b]); } flush(); };
  const walk = (n, A) => { if (!n || typeof n.type !== 'string') return; const B = [...A, n];
    if (n.type === 'Property' && !n.computed && n.key) { const k = n.key.name || n.key.value; if (JA.test(k)) keys.add(String(k)); walk(n.value, B); return; }
    if (n.type === 'Literal') { if (typeof n.value === 'string' && JA.test(n.value)) { const P = A[A.length - 1]; if (P && P.type === 'BinaryExpression' && /^[!=]==?$/.test(P.operator)) L.push({ parts: [[n.start + 1, n.end - 1]], q: src[n.start], cmp: 1 }); else run([[n.start + 1, n.end - 1]], src[n.start], A); } return; }
    if (n.type === 'TemplateLiteral') { run(n.quasis.map(q => [q.start, q.end]), '`', A); n.expressions.forEach(e => walk(e, B)); return; }
    for (const k in n) { if (k === 'type' || k === 'start' || k === 'end') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(q => q && walk(q, B)); else if (v && typeof v.type === 'string') walk(v, B); } };
  walk(ast, []); return { L, keys };
}
const show = (src, e) => e.parts.map(p => src.slice(...p)).reduce((s, t, i) => s + (i ? `〔${i}〕` : '') + t, '').replace(/\r?\n\s*/g, ' ');
const WHAT = { tip: '手引き', hint: '手引き', say: 'せりふ', sub: 'そえ書き', how: 'やり方', name: '名前', toast: '知らせ', msg: '知らせ', banner: '見出し', desc: '説明', text: '説明', t: 'ボタン・題', label: '絵の上の字', fillText: '絵の中の字', menu: 'ボタン', goal: '目あて', rowl: '説明', note: '注', short: '短い名', act: '技の名', use: '使い道', told: '説明', confirm: 'たずねる', kbd: '操作' };
const SEC = [['物語（はじまり・結び・里での語り）', /story|prologue|epilogue|scenes/], ['里・表紙・札・設定・夕方', /index\.html|main\.js|village|evening|hold|padset|core\/|hud|calendar|gain|notice|portbar|season|weather|things|shigoto|days|effects|loop|save|sky/], ['ともしび坑道', /games\/koudou/], ['狐火回廊・奥の院', /games\/kairou|rush/], ['庭守の庭', /games\/niwa/], ['まかない食堂・夜の店', /games\/shokudo|foods|najimi|guests|kao/], ['もぐら掘り場', /games\/horiba/], ['主と里の人のことば', /foes|foewords|folk|chibi|portraits|intro|rage|omen|fall|kinin|bossart|foefall|hero/], ['腕だめし・満願帳・衣・祭り', /marks|album|sights|fests|festgoals|matsuri|onibi|balance/], ['曲の名', /music/], ['そのほか', /./]];
if (process.argv[2] === 'out') {
  const by = new Map(), ban = new Set(), all = {}; for (const f of files) { const src = fs.readFileSync(f, 'utf8').replace(/\r/g, ''); all[f] = src; const { L, keys } = scan(f, src); keys.forEach(k => ban.add(k)); for (const e of L) { const t = show(src, e), k = t; if (!by.has(k)) by.set(k, { t, file: f, uses: [], cmp: true, prop: e.prop, call: e.call, tag: e.tag }); const o = by.get(k); if (!e.cmp) { if (o.cmp) Object.assign(o, { file: f, prop: e.prop, call: e.call, tag: e.tag }); o.cmp = false; } } }
  const S = SEC.map(() => ({ a: [], b: [], c: [] })); let n = 0; const map = {}; for (const o of by.values()) { if (o.cmp || ban.has(o.t) || /一二三四|^<i〔/.test(o.t)) continue; const bare = o.t.replace(/<[^>]*>|〔\d+〕/g, ''), si = SEC.findIndex(q => q[1].test(o.file)); o.len = bare.length; const pic = (o.call === 'fillText' || /portraits|landmark|backdrop|terrain|scene|buried|sign|view|hangview/.test(o.file)) && bare.length <= 4 || bare.length === 1; S[si][pic ? 'c' : bare.length >= 14 || /[。！？]/.test(bare) ? 'a' : 'b'].push(o); }
  const W = o => o.tag || WHAT[o.prop] || WHAT[o.call] || '', id = o => { const k = 'T' + String(++n).padStart(4, '0'); map[k] = o.t; return k; }, line = o => `${id(o)}${o.len > 45 ? '★' : ''}${W(o) ? '［' + W(o) + '］' : ''}｜${o.t}`;
  const cnt = [...S].reduce((s, q) => s + q.a.length, 0), star = S.reduce((s, q) => s + q.a.filter(o => o.len > 45).length, 0); let out = `小狐こよみの十日めぐり　ゲームの中の日本語（ぜんぶ）

■ 直し方
・「｜」の右側だけを書きかえてください。左の番号（T0001 など）はそのままで。
・いらない文は、「｜」の右をからにすると消えます。直さない行は、そのままでかまいません。
・上書き保存して「直した」と言ってもらえれば、番号をたよりに私がゲームへ戻します。

■ 記号
・★ …… 45字をこえる長い文。くどさを減らすなら、まずここから（${star}行）。
・〔1〕〔2〕 …… 数や名前が入る所。残してください（いらなければ消してもかまいません）。
・{A} {B} など英字一つ …… 操作のボタンの名（キーボード・コントローラ・指で変わります）。{…} で囲んだ言葉は、色がつきます。
・<b>…</b> は太字、<br> は行がえです。
・同じ文が何か所かで使われているときは、一行にまとめてあります（直すと全部に効きます）。

■ ならび
・場所ごとに「文」（説明・手引き・せりふ ${cnt}行）を先に置きました。名前や題などの短い字と、絵の中の字は、いちばん後ろにまとめてあります。
`;
  SEC.forEach(([name], i) => { if (S[i].a.length) out += `\n\n━━━━━━━━━━ ${name}（文） ━━━━━━━━━━\n${S[i].a.map(line).join('\n')}\n`; }); SEC.forEach(([name], i) => { if (S[i].b.length) out += `\n\n────────── ${name}（短い字） ──────────\n${S[i].b.map(line).join('\n')}\n`; }); out += `\n\n────────── 絵の中の字（のれん・看板・札など） ──────────\n${S.flatMap(q => q.c).map(line).join('\n')}\n`;
  fs.writeFileSync(PAPER, '\ufeff' + out.replace(/\n/g, '\r\n')); fs.writeFileSync(KEEP, JSON.stringify(map, null, 0)); console.log(`${n}行（文 ${cnt}・★ ${star}・短い字 ${S.reduce((s, q) => s + q.b.length, 0)}・絵 ${S.reduce((s, q) => s + q.c.length, 0)}）`, [...ban].length + '語は中の合図なので載せていない:', [...ban].join(' ').slice(0, 300));
} else {
  const map = JSON.parse(fs.readFileSync(KEEP, 'utf8')), ch = new Map(), dry = process.argv.includes('--dry'), seen = new Set(); let bad = 0;
  for (const l of fs.readFileSync(process.argv[3] && process.argv[3] !== '--dry' ? process.argv[3] : PAPER, 'utf8').replace(/^\ufeff/, '').split(/\r?\n/)) { const m = /^(T\d{4})[^｜]*｜(.*)$/.exec(l); if (!m) continue; if (!(m[1] in map)) { console.log('知らない番号', m[1]); bad++; continue; } if (seen.has(m[1])) { console.log('二度ある番号', m[1]); bad++; } seen.add(m[1]); if (m[2] !== map[m[1]]) ch.set(map[m[1]], [m[2], m[1]]); }
  const lost = Object.keys(map).filter(k => !seen.has(k)); if (lost.length) console.log('行ごと消えている番号（そのままにする）', lost.join(' ').slice(0, 400));
  const done = new Map(); for (const f of files) { let src = fs.readFileSync(f, 'utf8').replace(/\r/g, ''), E = []; const { L } = scan(f, src); for (const e of L) { const t = show(src, e), c = ch.get(t); if (!c) continue; const P = c[0].split(/〔(\d+)〕/), esc = x => { x = x.replace(/\\(?![nu'"`\\])/g, '\\\\'); return e.q === '<' ? x : x.replace(new RegExp('(?<!\\\\)' + (e.q === '`' ? '`' : e.q), 'g'), '\\' + e.q); }, order = P.filter((_, i) => i % 2).map(Number), n = e.parts.length - 1;
      if (order.length === n && order.every((v, i) => v === i + 1)) e.parts.forEach((p, i) => E.push([p[0], p[1], esc(P[i * 2])])); else { if (order.some(v => v < 1 || v > n)) { console.log('ない〔〕', c[1]); bad++; continue; } console.log('〔〕の数か順が変わった', c[1]); const ex = i => src.slice(e.parts[i - 1][1], e.parts[i][0]); E.push([e.parts[0][0], e.parts[n][1], P.map((x, i) => (i % 2 ? ex(+x) : esc(x))).join(''), 1]); } done.set(c[1], (done.get(c[1]) || 0) + 1); }
    if (E.length) { E.sort((a, b) => b[0] - a[0]); for (let i = 1; i < E.length; i++) if (E[i][1] > E[i - 1][0]) { console.log('重なり', f); bad++; } for (const [a, b, x] of E) src = src.slice(0, a) + x + src.slice(b); if (!f.endsWith('.html')) acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }); if (!dry) fs.writeFileSync(f, src); } }
  const no = [...ch.values()].filter(c => !done.has(c[1])).map(c => c[1]); console.log(`直した文 ${ch.size}　戻した所 ${[...done.values()].reduce((a, b) => a + b, 0)}`, no.length ? '見つからない ' + no.join(' ') : '', bad ? `★気になる所 ${bad}` : 'OK'); process.exitCode = bad || no.length ? 1 : 0;
}
