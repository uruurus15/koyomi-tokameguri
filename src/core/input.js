// input.js — キーボード・マウス・ゲームパッド・タッチを、どの場所でも同じ「意味」のビットにまとめる
export const B = { L: 1, R: 2, U: 4, D: 8, A: 16, B: 32, J: 64, S: 128, F: 256, E: 512, Q: 1024 };
// A 斬る・持つ・置く / B 技・切る / J 跳ぶ・浮く / S 疾駆 / F 狐火・投げる / E おむすび / Q 切りかえ
export const KEYNAME = { A: 'J', B: 'K', J: 'Space', S: 'L', F: 'I', E: 'E', Q: 'Q' };
const PADNAME = { A: 'X', B: 'Y', J: 'A', S: 'B', F: 'LB', E: 'RT', Q: 'LT' };
const MAP = {
  ArrowLeft: B.L, ArrowRight: B.R, ArrowUp: B.U, ArrowDown: B.D, KeyA: B.L, KeyD: B.R, KeyW: B.U, KeyS: B.D,
  KeyJ: B.A, KeyZ: B.A, KeyK: B.B, KeyX: B.B, Space: B.J, KeyL: B.S, KeyC: B.S, ShiftLeft: B.S, ShiftRight: B.S,
  KeyI: B.F, KeyV: B.F, KeyE: B.E, KeyH: B.E, KeyQ: B.Q, Tab: B.Q,
};
const held = new Set(), tapped = new Set(), listeners = [];
let mouseBits = 0, mouseTap = 0, touchBits = 0, touchTap = 0, padPrev = 0, padAim = null, mouseOn = false, usePad = false;
export const mouse = { x: 240, y: 135, seen: false };
export const digits = []; // このコマに押された数字
export const taps = []; let tapQ = []; // このコマに画面を押した所（マウスも指も）
export const onKey = fn => listeners.push(fn);
const emit = (c, e) => { for (const f of listeners) f(c, e); };
export const usingPad = () => usePad;
let touchNames = null; export const setTouchNames = m => { touchNames = m; }; // 指で遊ぶときは、画面のボタンの字で呼ぶ
export const keyName = k => (usePad ? PADNAME : touchNames || KEYNAME)[k] || k;

window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const m = MAP[e.code];
  if (m !== undefined || e.code === 'Escape') e.preventDefault();
  if (e.repeat) return;
  usePad = false; held.add(e.code); tapped.add(e.code);
  if (/^Digit[1-9]$/.test(e.code)) digits.push(+e.code[5]);
  if (m && m & (B.A | B.B | B.F)) mouseOn = false; // 攻めるキーを使ったら、狙いは進む向きに
  emit(e.code, e);
});
window.addEventListener('keyup', e => held.delete(e.code));
window.addEventListener('blur', () => { held.clear(); mouseBits = 0; touchBits = 0; });

export function bindPointer(canvas, VW, VH) {
  const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * VH]; };
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const [x, y] = pos(e); if (mouse.seen && Math.hypot(x - mouse.x, y - mouse.y) > 2) mouseOn = true; mouse.x = x; mouse.y = y; mouse.seen = true; });
  canvas.addEventListener('pointerdown', e => { const [x, y] = pos(e); mouse.x = x; mouse.y = y; mouse.seen = true; tapQ.push([x, y]); if (e.pointerType !== 'touch') { mouseOn = true; usePad = false; const b = e.button === 2 ? B.B : B.A; mouseBits |= b; mouseTap |= b; } emit('Mouse' + e.button, e); });
  window.addEventListener('pointerup', e => { if (e.pointerType === 'touch') return; mouseBits &= ~(e.button === 2 ? B.B : B.A); });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
}
// 画面のボタン（指で遊ぶとき）
export function bindTouch(box) {
  const pad = box.querySelector('.stick'), knob = pad.querySelector('i'); let id = null, cx = 0, cy = 0;
  const DIR = B.L | B.R | B.U | B.D;
  const move = e => { const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy), R = pad.offsetWidth / 2, k = Math.min(1, R * 0.6 / (d || 1)); knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; touchBits &= ~DIR; if (d > R * 0.22) { const a = Math.atan2(dy, dx); if (Math.cos(a) > 0.38) touchBits |= B.R; if (Math.cos(a) < -0.38) touchBits |= B.L; if (Math.sin(a) > 0.38) touchBits |= B.D; if (Math.sin(a) < -0.38) touchBits |= B.U; } };
  pad.addEventListener('pointerdown', e => { id = e.pointerId; pad.setPointerCapture(id); const r = pad.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; move(e); e.preventDefault(); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); });
  const end = e => { if (e.pointerId !== id) return; id = null; knob.style.transform = pad.style.transform = ''; touchBits &= ~DIR; };
  // 左がわのどこに触れても、そこが棒の真ん中になる
  const zone = box.querySelector('.zone'); zone.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; zone.setPointerCapture(id); const r = pad.getBoundingClientRect(); cx = e.clientX; cy = e.clientY; pad.style.transform = `translate(${cx - r.left - r.width / 2}px,${cy - r.top - r.height / 2}px)`; move(e); e.preventDefault(); });
  zone.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); }); for (const q of [pad, zone]) { for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) q.addEventListener(t, end); }
  for (const b of box.querySelectorAll('[data-b]')) { const v = B[b.dataset.b]; b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); touchBits |= v; touchTap |= v; b.classList.add('on'); e.preventDefault(); if (b.dataset.b === 'A') emit('PadOk', null); }); const up = () => { touchBits &= ~v; b.classList.remove('on'); }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, up); }
}

export function read(noMouse) { // 1コマに1度
  taps.length = 0; taps.push(...tapQ); tapQ.length = 0;
  let b = 0; for (const c of held) b |= MAP[c] || 0; for (const c of tapped) b |= MAP[c] || 0; tapped.clear();
  b |= (noMouse ? 0 : mouseBits | mouseTap) | touchBits | touchTap; mouseTap = touchTap = 0;
  return b | pollPad();
}
export function clearInput() { tapped.clear(); mouseTap = touchTap = 0; digits.length = 0; }
// 狙う向き: パッドの右スティック → マウス → なし（進む向き）
export function readAim(px, py) { if (padAim !== null) return padAim; return mouseOn && mouse.seen ? Math.atan2(mouse.y - py, mouse.x - px) : null; }
export const mouseActive = () => mouseOn;

function pollPad() {
  if (document.hasFocus && !document.hasFocus()) { padAim = null; padPrev = -1; return 0; } // ほかの窓で遊んでいるときのパッドは拾わない。戻った直後の押しっぱなしも数えない
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; let b = 0, st = false; padAim = null;
  for (const p of pads) {
    if (!p || p.mapping !== 'standard') continue; const t = i => p.buttons[i] && p.buttons[i].pressed, ax = p.axes || [];
    if (t(14) || ax[0] < -0.38) b |= B.L; if (t(15) || ax[0] > 0.38) b |= B.R; if (t(12) || ax[1] < -0.45) b |= B.U; if (t(13) || ax[1] > 0.45) b |= B.D;
    if (t(2)) b |= B.A; if (t(3)) b |= B.B; if (t(0)) b |= B.J; if (t(1) || t(5)) b |= B.S; if (t(4)) b |= B.F; if (t(7)) b |= B.E; if (t(6)) b |= B.Q;
    if (Math.hypot(ax[2] || 0, ax[3] || 0) > 0.45) padAim = Math.atan2(ax[3], ax[2]); if (t(9)) st = true;
  }
  const all = b | (st ? 1 << 20 : 0), P = all & ~padPrev; padPrev = all;
  if (P) { usePad = true; mouseOn = false; if (P & (1 << 20)) emit('Pause', null); if (P & B.U) emit('PadUp', null); if (P & B.D) emit('PadDown', null); if (P & B.L) emit('PadLeft', null); if (P & B.R) emit('PadRight', null); if (P & (B.J | B.A)) emit('PadOk', null); if (P & B.S) emit('PadBack', null); }
  return b;
}
