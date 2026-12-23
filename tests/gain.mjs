import { makeGain, READ } from '../src/gain.js';
import { makeNotice } from '../src/notice.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('NG', m); } };
{ const L = []; let f = 0; const g = makeGain(a => L.push([a, f])); g.push(['a']); g.push(['b']); for (; f < 400; f++) g.step(); ok(L.length === 2 && L[1][1] - L[0][1] >= READ - 1, '二枚目は読む間を待つ ' + JSON.stringify(L)); }
{ const L = []; const g = makeGain(a => L.push(a)); g.push(['衣'], true); for (const k of 'abcdef') g.push([k]); for (let i = 0; i < 900; i++) g.step(); ok(L.includes('衣') && L.includes('f') && L.length === 3, '大事な札は残り、古いものから飛ぶ ' + L); }
{ const L = []; const g = makeGain(a => L.push(a)); g.push(['a']); g.push(['幻'], true); g.push(['b']); g.clear(); g.step(); ok(L.join() === '幻', '終わりに大事な札だけ持ちこす ' + L); }
{ let busy = true, at = -1, f = 0; const n = makeNotice(t => { if (t && at < 0) at = f; }, () => busy); n.push('狐火の輪くぐり！ 火のともった輪を、消える前に順にくぐろう'); ok(at === 0, '急ぎの知らせは札を待たない'); }
{ let busy = true, at = -1, f = 0; const n = makeNotice(t => { if (t && at < 0) at = f; }, () => busy); n.push('土の中に、なにか大きなものが埋もれている。まわりを掘り広げてみよう'); for (; f < 200; f++) { if (f === 60) busy = false; n.step(); } ok(at >= 60 && at < 63, '急がない知らせは札のあと ' + at); }
console.log(bad ? 'gain NG' : 'gain OK'); process.exitCode = bad ? 1 : 0;
