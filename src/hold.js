// hold.js — どの画面の上にも重ねて開く「ひと休み・設定」の札の中身（音の大きさ・コントローラ・難しさ・記録）
// 部品だけ。いつ開いて何を止めるかは main.js の hold
const PIP = 10;
// 音の大きさの目盛り: 左右か、目盛りを押して変える。決定で消す・もどす
export function slider(b, { name, get, set }) {
  const paint = () => { const v = get(); b.innerHTML = `<span>${name}</span><i class="pips">${Array.from({ length: PIP }, (_, i) => `<u class="${i < v ? 'on' : ''}"></u>`).join('')}</i><em>${v || 'なし'}</em>`; };
  let keep = get() || 6; b.classList.add('slide'); b.dataset.slide = 1; paint();
  b.slideBy = d => { const v = Math.max(0, Math.min(PIP, get() + d)); if (v) keep = v; set(v); paint(); };
  b.slideAt = e => { const r = b.querySelector('.pips').getBoundingClientRect(), k = e && e.detail ? (e.clientX - r.left) / r.width : -1; if (k > -0.04 && k < 1.06) { const v = Math.max(0, Math.min(PIP, Math.ceil(k * PIP))); if (v) keep = v; set(v); } else set(get() ? 0 : keep); paint(); };
}
// 記録の知らせ。o: { fresh, play, where, night } where = いまやめたとき、つづきが始まる所
export function recText(o) {
  if (!o) return '記録は自動でつく。里へもどるたびに残るので、いつでもやめられる。';
  if (o.fresh) return '記録は自動。里に着くと、つきはじめる。';
  if (o.night) return `記録は自動。いまやめると、つづきは<b>${o.where}</b>から。この店で出した分は残らない。`;
  if (o.play) return `記録は自動で、一日ごと。いまやめると、つづきは<b>${o.where}</b>から。拾った<b>実</b>は残り、この回の食材は残らない。`;
  return `<b>記録ずみ</b>。ここでやめても、つづきは<b>${o.where}</b>から。`;
}
