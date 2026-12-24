// input.js — キーボード・マウス・ゲームパッド・タッチを、どの場所でも同じ「意味」のビットにまとめる
import { kindOf, okOf, backOf, mapOf, labelOf, nameOf, hat } from './pad.js';
export const B = { L: 1, R: 2, U: 4, D: 8, A: 16, B: 32, J: 64, S: 128, F: 256, E: 512, Q: 1024 };
// A 斬る・持つ・置く / B 技・切る / J 跳ぶ・浮く / S 疾駆 / F 狐火・投げる / E おむすび / Q 切りかえ
export const KEYNAME = { A: 'J', B: 'K', J: 'Space', S: 'L', F: 'I', E: 'E', Q: 'Q' };
const MOUSENAME = { A: '左押し', B: '右押し', J: 'Space', S: 'Shift', F: 'F', E: 'E', Q: 'Q' }; // マウスで狙っているあいだは、左手が届くキーで呼ぶ
const MAP = {
  ArrowLeft: B.L, ArrowRight: B.R, ArrowUp: B.U, ArrowDown: B.D, KeyA: B.L, KeyD: B.R, KeyW: B.U, KeyS: B.D,
  KeyJ: B.A, KeyZ: B.A, KeyK: B.B, KeyX: B.B, Space: B.J, KeyL: B.S, KeyC: B.S, ShiftLeft: B.S, ShiftRight: B.S,
  KeyI: B.F, KeyV: B.F, KeyF: B.F, KeyE: B.E, KeyH: B.E, KeyQ: B.Q, Tab: B.Q,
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
export const keyName = k => (usePad ? padLabel(k) : (touchNames || (mouseOn ? MOUSENAME : KEYNAME))[k]) || k;

window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const m = MAP[e.code];
  if (m !== undefined || e.code === 'Escape') e.preventDefault();
  if (e.repeat) return;
  usePad = false; held.add(e.code); tapped.add(e.code);
  if (/^Digit[1-9]$/.test(e.code)) digits.push(+e.code[5]);
  if (/^(Key[JKLIZ]|Arrow\w+)$/.test(e.code)) mouseOn = false; // 右手がわのキーか矢印を使ったら、狙いは進む向きに。左手のキー（F・X・V など）では、マウスの狙いのまま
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

// コントローラ: 場面（sato 里と札 / act 冒険 / shokudo 食堂）ごとに、割り当てを読みかえる
const armed = new Set(); let padOpt = {}, padKind = 'xbox', padScene = () => 'sato', nameScene = () => 'sato', grabFn = null, grabWait = false, lastPad = -1;
export const setPad = o => { padOpt = o || {}; }; export const setPadScene = (fn, name = fn) => { padScene = fn; nameScene = name; }; // 押したときの読みかえと、画面の字の読みかえ（札を選ぶあいだも、下の技の札は遊びの字のまま）
export const curKind = () => padOpt.kind || (armed.size ? padKind : kindOf(padList()[0])); export const padMap = set => mapOf(set, curKind(), padOpt);
export const padOkName = () => labelOf(curKind(), okOf(curKind(), padOpt.swap)), padBackName = () => labelOf(curKind(), backOf(curKind(), padOpt.swap));
export const livePad = () => { let r = null; if (usePad) for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.connected !== false && armed.has(p.index) && (!r || p.index === lastPad)) r = p; return r; }; // いま使っているコントローラ
export function padList() { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected !== false && p.buttons.length >= 8).map(p => p.id); }
export const grabPad = fn => { grabFn = fn; grabWait = true; }; export const padDown = () => { const D = new Set(); for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p) p.buttons.forEach((b, i) => { if (b.pressed || b.value > 0.4) D.add(i); }); return D; }; // 次に押されたボタンの番号をもらう（割り当てを変えるとき）
const satoMap = () => ({ A: [okOf(curKind(), padOpt.swap)], S: [backOf(curKind(), padOpt.swap), ...padMap('act').S] });
const padLabel = k => { const sc = nameScene(); return sc === 'sato' && k === 'A' ? padOkName() : nameOf(curKind(), (padMap(sc === 'sato' ? 'act' : sc)[k] || []).slice(0, 1)); }; // 里と札では、決定のほかは冒険の割り当てで呼ぶ

function pollPad() {
  if (document.hasFocus && !document.hasFocus()) { padAim = null; padPrev = -1; return 0; } // ほかの窓で遊んでいるときのパッドは拾わない。戻った直後の押しっぱなしも数えない
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; let b = 0, ev = 0; padAim = null;
  const anyOf = p => { for (let i = 0; i < 12; i++) if (p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4)) return i; return -1; };
  if (grabFn) { let any = -1; for (const p of pads) if (p && any < 0) any = anyOf(p); padPrev = -1; if (any < 0) grabWait = false; else if (!grabWait) { const fn = grabFn; grabFn = null; fn(any); } return 0; }
  for (const p of pads) {
    if (!p || p.buttons.length < 8) continue; const std = p.mapping === 'standard', t = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4)), ax = p.axes || [], h = std ? [t(15) - t(14), t(13) - t(12)] : hat(ax[9]);
    if (anyOf(p) >= 0) { padKind = kindOf(p.id); armed.add(p.index); lastPad = p.index; } if (!std && !armed.has(p.index)) continue; // 並びの分からない機械は、ボタンを一度押すまで棒の傾きを信じない
    if (h[0] < 0 || ax[0] < -0.38) b |= B.L; if (h[0] > 0 || ax[0] > 0.38) b |= B.R; if (h[1] < 0 || ax[1] < -0.45) b |= B.U; if (h[1] > 0 || ax[1] > 0.45) b |= B.D;
    const sc = padScene(), m = sc === 'sato' ? satoMap() : padMap(sc); for (const k in m) if (m[k].some(t)) b |= B[k];
    const rx = ax[2] || 0, ry = ax[std ? 3 : 5] || 0; if (Math.hypot(rx, ry) > 0.45 && Math.hypot(rx, ry) < 1.5) padAim = Math.atan2(ry, rx);
    const o = okOf(curKind(), padOpt.swap); if (t(9)) ev |= 1 << 20; if (t(o)) ev |= 1 << 21; if (t(1 - o)) ev |= 1 << 22; if (t(4)) ev |= 1 << 23; if (t(5)) ev |= 1 << 24;
  }
  const all = b | ev, P = all & ~padPrev; padPrev = all;
  if (P) { usePad = true; mouseOn = false; const D = [[1 << 20, 'Pause'], [B.U, 'PadUp'], [B.D, 'PadDown'], [B.L, 'PadLeft'], [B.R, 'PadRight'], [1 << 21, 'PadOk'], [1 << 22, 'PadBack'], [1 << 23, 'PadL'], [1 << 24, 'PadR']]; for (const [q, n] of D) if (P & q) emit(n, null); }
  return b;
}
