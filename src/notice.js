// notice.js — 画面上の知らせの順番待ち（DOM 非依存）。字の多さに見合う時間は必ず見せてから、つぎへ替える
const len = t => t.replace(/<[^>]+>/g, '').length;
export const needOf = t => Math.max(56, Math.min(130, 38 + len(t) * 2.8)) | 0; // 読むのに要るコマ数
const SHORT = 11, SHOW = 130, MAX = 3, STALE = 270; // 短い知らせ（体力 +10 など）は前の短い知らせに並べる
const showOf = t => Math.max(SHOW, Math.min(200, 36 + len(t) * 4)); // 待っている知らせがないとき、出しておくコマ数
export function makeNotice(show, busy = () => false) { // busy = 拾いものの札が出ている（はじめの周だけ）。長い知らせは札のあとへ
  let cur = null, age = 0, q = [], f = 0, few = 0; const put = t => { cur = t; age = 0; few = len(t) <= SHORT ? 1 : 0; show(t); }; // few = いま並んでいる短い知らせの数
  return {
    push(t) {
      if (!t || t === cur && age < 90 || q.some(e => e.t === t)) return; const s = len(t) <= SHORT;
      if (!cur && !(q.length || !s && busy() && !/！|日暮れ/.test(t))) return put(t);
      if (!cur) { if (s) return put(t); if (q.length >= MAX) q.shift(); q.push({ t, f }); return; }
      if (s && few && few < 3) { few++; cur += '　' + t; age = Math.min(age, 20); show(cur); return; } // 短いものどうしは並べる
      if (!q.length && age >= needOf(cur)) return put(t);
      if (s) return; // 長い知らせを読んでいるあいだの細かな増減は、計器で見えるので出さない
      if (q.length >= MAX) q.shift(); q.push({ t, f });
    },
    step() { f++; if (!cur) { if (q.length && !busy()) put(q.shift().t); return; } age++; if (q.length && age >= needOf(cur)) { while (q.length > 1 && f - q[0].f > STALE) q.shift(); put(q.shift().t); } else if (age >= showOf(cur)) { cur = null; show(null); } },
    clear() { cur = null; q = []; show(null); }, get now() { return cur; }, get wait() { return q.length; },
  };
}
