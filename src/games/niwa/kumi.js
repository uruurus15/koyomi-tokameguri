// kumi.js — 虫の組のうごき（DOM 非依存）。アリの隊長=旗を持ち、うしろの列を急がせる。倒すと列がうろたえて立ちどまる / ガの眠り粉=通りすがりに番人を眠らせる。こよみがそばに行くと起きる
export const LEAD_HP = 2.4, LEAD_MIN = 5, LEAD_L = 150, HURRY = 1.6, PANIC_T = 110, PANIC_V = -0.35, NEM_R = 25, NEM_T = 480, NEM_WAKE = 16, NEM_CD = 600;
const hyp = Math.hypot;
export const leads = (id, n, i) => id === 'ant' && n >= LEAD_MIN && i === 0;
export function makeLead(s, e, io) { e.lead = true; e.hp = e.maxHp = Math.round(e.maxHp * LEAD_HP); e.r += 1.5; if (!s.leadSeen) { s.leadSeen = true; io.msg('アリの隊長だ。先に倒せば列がくずれる'); } }
// 足の速さの倍率
export function pace(s, e) {
  if (e.panic > 0) { e.panic--; e.march = false; return e.d > 6 ? PANIC_V * (e.panic > 30 ? 1 : 0) : 0; }
  if (e.id !== 'ant' || e.lead) return e.lead ? 0.9 : 1;
  const L = s.enemies.find(o => o.lead && !o.dead && o.path === e.path && Math.abs(o.d - e.d) < LEAD_L); e.march = !!L; if (!L) return 1; const gap = L.d - e.d; return gap > 0 && gap < 11 ? 0.75 : HURRY;
}
export function leadDown(s, e, io) { let n = 0; for (const o of s.enemies) if (o !== e && !o.dead && o.id === 'ant' && !o.lead && o.path === e.path && Math.abs(o.d - e.d) < LEAD_L) { o.panic = PANIC_T; n++; } s.leadN = (s.leadN || 0) + 1; io.fx('leadDown', { x: e.x, y: e.y, n }); if (n) io.snd('buddy'); return n; }
export function powder(s, e, io) { // ガ: 一匹につき一度だけ
  if (e.pwUsed || e.down > 0 || e.fly === false) return; const t = s.towers.find(q => !(q.nem > 0) && !(q.nemCd > 0) && hyp(q.x - e.x, q.y - e.y) < NEM_R); if (!t) return;
  e.pwUsed = true; t.nem = NEM_T; s.nemN = (s.nemN || 0) + 1; io.fx('nemuri', { x: t.x, y: t.y, x1: e.x, y1: e.y }); io.snd('spore'); if (!s.nemSeen) { s.nemSeen = true; io.msg('番人が眠った。そばに行って起こせ'); }
}
export function doze(s, t, io) { // 眠っている番人。そばにいると早く起きる
  if (t.nemCd > 0) t.nemCd--; if (!(t.nem > 0)) return false; t.nem -= t.cheer > 0.5 ? NEM_WAKE : 1; if (t.nem <= 0) { t.nem = 0; t.nemCd = NEM_CD; io.fx('okita', { x: t.x, y: t.y }); if (t.cheer > 0.5) io.snd('ok'); return false; } return true;
}
