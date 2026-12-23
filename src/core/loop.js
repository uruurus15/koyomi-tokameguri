// loop.js — 60Hz 固定の進行。画面の速さによらず同じ速さで進む
export function startLoop({ step, draw }) {
  let last = 0, acc = 0, slow = 0, wait = 0; const L = { slow: s => { slow = Math.max(slow, s); }, reset() { acc = 0; slow = 0; }, frame };
  function frame(t) {
    const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t; acc += slow > 0 ? dt * (slow > 0.75 ? 0.2 : 0.2 + (0.75 - slow) / 0.75 * 0.8) : dt; if (slow > 0) slow = Math.max(0, slow - dt);
    let n = 0; while (acc >= 1 / 60 && n < 6) { acc -= 1 / 60; n++; if (step() === false) { acc = 0; break; } } if (n === 6) acc = 0;
    // 描くのも一秒に60回まで。120Hz や 144Hz の画面で、描くたびに進む演出（浮き字・紙吹雪など）が早送りにならないように
    wait += dt; if (wait < 1 / 60 - 0.002) return; wait = Math.min(1 / 60, Math.max(0, wait - 1 / 60)); draw(t);
  }
  const run = t => { requestAnimationFrame(run); frame(t); }; requestAnimationFrame(run); return L;
}
