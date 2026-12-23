// gain.js — 拾いものの札の順番待ち（DOM 非依存）。遊んでいるコマだけで進むので、主の登場や休みの間には流れない
export const READ = 126; // つぎの札へ替えるまでのコマ数
const MAX = 3;
export function makeGain(show) {
  let q = [], wait = 0;
  const go = () => { if (wait <= 0 && q.length) { wait = READ; show(...q.shift().a); } };
  return {
    // keep = 一度きりの大事な札（幻の食材・衣がひらいた）。たまりすぎても捨てない
    push(a, keep = false) { q.push({ a, keep }); while (q.length > MAX) { const i = q.findIndex(e => !e.keep); if (i < 0) break; q.splice(i, 1); } },
    step() { if (wait > 0) wait--; go(); },
    clear() { q = q.filter(e => e.keep); wait = 0; }, // 段が終わったら、大事な札だけ里まで持ちこす
    get busy() { return wait > 0; }, get size() { return q.length; },
  };
}
