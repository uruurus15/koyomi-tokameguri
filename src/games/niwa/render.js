// render.js — 庭守の庭の絵: 庭・こよみ・番人・虫・粒・明かり。座標は庭の単位（画面へは Z 倍）
import { createWaza } from '../../core/waza.js';
import { createTemono, faceK } from '../../core/temono.js';
import { T, COLS, ROWS, OX, OY, WW, WH, CW, CH, TOP, Z, TOWERS, TOWER_KEYS, ENEMIES, upCost } from './data.js';
import { drawFest } from './festview.js';
import { createYoru } from './yoru.js';
import { SS, mk, css, glow, puff, shadow, oval, rr, poly, body, stroke, dark, lite, blob, flame, clamp01 } from '../../core/art.js';
import { bakeGarden, TH, themeOf, maple, flower } from './garden.js';
import { season } from '../../season.js';
import { drawBug } from './bugs.js';
import { bugBack, bugFront, sleepy } from './kumiview.js';
import { drawTower, bee, bigFlower } from './guards.js';
import { drawDew } from './props.js';
import { drawSasoi, glowSasoi, LIT } from './sasoiview.js';
import { createAkari } from './akari.js';
import { createFuda, createIri } from './fudaview.js';
import { canLight } from './sasoi.js';
import { drawRiver, drawShi, lampAt, LAMPN, flowAt, flowNear } from './worksart.js';
import { riverLine } from './works.js';
import { drawSuimon, drawPool, drawSurge } from './suimonview.js';
import { ready as gateReady, flowPos } from './suimon.js';
import { canGrow, stats, posAt, CURL_T, TOPPLE_T, SLIDE_CUTS, cheerR, SLAM_R, SLAM_T, KAMA_T, ITO_T, MAWARI_T, MAWARI_R, KAMA_BACK, KAMA_R, KAMA_A, LEAP_T, LEAP_R, DIVE_T, reach, kaguraNeed, nextWave } from './sim.js';
import { newHero, drawHero, ghostHero, feelBy } from '../../hero.js';
import { createFalls } from '../../foefall.js';
import { createRage } from '../../rage.js';
import { layText } from '../../core/seat.js';
import { drawFruit, drawFrog, drawGuideLamp, drawFood } from '../../things.js';

const hash = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const RS = 4, snap = v => Math.round(v * RS) / RS, LS = 0.6, FONT = '"BIZ UDPGothic","Hiragino Maru Gothic ProN","Yu Gothic UI","Meiryo",sans-serif', HERO = 0.92, BAR = [7, 45, 27, 25.4], sin = Math.sin, cos = Math.cos;

// できごと → こよみの気持ち（顔と、その長さ）
const FEELS = { waveEnd: ['happy', 90], goldGot: ['joy', 80], goldAway: ['sad', 50], bossIn: ['wow', 70], buddy: ['happy', 50], leak: ['worry', 60], fruit: ['joy', 90], upgrade: ['happy', 40], place: ['happy', 30], musubi: ['happy', 60], multi: ['joy', 40] };
export function createRenderer(ctx, kinds = []) {
  const reaps = [], itos = [];
  const light = document.createElement('canvas'); light.width = Math.ceil(CW * LS); light.height = Math.ceil(CH * LS); const lctx = light.getContext('2d');
  let bg = null, frame = 0, th = TH.day, tufts = [], winT = 0, goalShake = 0, shake = 0, flash = 0, flashC = '#fff', selT = 0, selSeen = -1, wind = 0;
  const waza = createWaza(), mono = createTemono(), akari = createAkari(), fuda = createFuda(), iri = createIri(posAt), parts = [], lines = [], texts = [], pops = new Map(), H = newHero(), cam = { x: 0, y: 0, on: false }, eye2 = { x: 0, y: 0 }, trail = [], blooms = [];
  const cloudM = mk(160, 75, 1), rayM = mk(170, 30, 1);
  { const g = rayM.g, q = g.createLinearGradient(12, 0, 168, 0); q.addColorStop(0, 'rgba(255,248,206,0)'); q.addColorStop(0.2, 'rgba(255,248,206,1)'); q.addColorStop(1, 'rgba(255,248,206,0)'); for (let i = 0; i < 6; i++) { const k = 1 - i / 6; poly(g, [12, 15 - 4 * k, 168, 15 - 13 * k, 168, 15 + 13 * k, 12, 15 + 4 * k]); g.globalAlpha = 0.26; g.fillStyle = q; g.fill(); } for (const [a, b, r] of [[75, 35, 50], [105, 40, 36], [50, 38, 32], [88, 30, 30]]) glow(cloudM.g, a, b, r, '#0c2c30', 0.34, r * 0.6); }
  const clouds = Array.from({ length: 4 }, (_, i) => ({ x: i * 150 - 60, y: 30 + (i * 67) % 260, w: 70 + (i * 31) % 50, v: 0.12 + i * 0.03 }));
  const add = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  function P(o) { if (parts.length < 520) parts.push(Object.assign({ vx: 0, vy: 0, life: 24, t: 0, size: 2, color: '#fff', g: 0 }, o)); }
  const burst = (x, y, n, col, sp = 1.8, life = 26, o = {}) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * 0.4, v = sp * (0.6 + Math.random() * 0.6); P({ x, y, vx: cos(a) * v, vy: sin(a) * v - 0.3, life, color: Array.isArray(col) ? col[i % col.length] : col, size: 1.6, ...o }); } };
  const say = (x, y, s, c, big, life = 60) => texts.push({ x, y, s, t: 0, life, c, big });

  const falls = [];
  const foefall = createFalls(16), yoru = createYoru(), rage = createRage(CW, CH);
  function onFx(s, e) {
    feelBy(FEELS, e.t);
    switch (e.t) {
      case 'plunge': falls.push({ e: { ...e.e, dead: false, hp: 1, maxHp: 1, flash: 0 }, x: e.x, y: e.y, t: 0, d: flowNear(s.st, e.x, e.y) }); if (!e.e.wash) mono.mizu(e.x, e.y + 3, 0.8); break;
      case 'suiFull': burst(e.x, e.y - 8, 10, ['#a8e8ff', '#ffffff'], 1.3, 26, { add: true }); break;
      case 'suimon': shake = Math.max(shake, 5); burst(e.x, e.y + 4, 12, ['#e8f8ff', '#9cd8ff', '#ffffff'], 2.2, 30); for (const k of [-1, 0, 1]) mono.mizu(e.x + k * 9, e.y + 5 + Math.abs(k), k ? 0.9 : 1.5); break;
      case 'surge': shake = Math.max(shake, e.n ? 7 : 4); burst(e.x, e.y, 12, ['#ffffff', '#bfe8ff', '#80c4f4'], 2.6, 32); mono.mizu(e.x, e.y + 4, e.n ? 2 : 1.4); if (e.n) for (const k of [-1, 1]) mono.mizu(e.x + k * 15, e.y + 6, 1); break;
      case 'shiFull': burst(e.x, e.y - 4, 8, ['#a8e8ff', '#ffffff'], 1.2, 24, { add: true }); break;
      case 'shiRing': shake = Math.max(shake, e.big ? 6 : 0); for (const k of [0, 1, 2]) if (e.big || !k) P({ ring: true, x: e.x, y: e.y, size: 6 + k * 12, grow: (e.r - 6) / 22, life: 22 + k * 4, color: k ? '#d8ffe0' : '#f4fff0' }); mono.ha(e.x, e.y - 4, e.big ? 16 : 6, e.r); break;
      case 'web': lines.push({ kind: 'web', x: e.x, y: e.y, x2: e.x2, y2: e.y2, life: 10, t: 0 }); break;
      case 'tongue': lines.push({ kind: 'tongue', x: e.x, y: e.y - 2, x2: e.x2, y2: e.y2, life: 7, t: 0 }); break;
      case 'beam': lines.push({ kind: 'beam', x: e.x, y: e.y, x2: e.x2, y2: e.y2, life: 10, t: 0, w: 1 + e.lv }); for (let i = 0; i < 5; i++) P({ x: e.x2, y: e.y2, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, life: 14, color: '#fff2a0' }); break;
      case 'sting': P({ ring: true, x: e.x, y: e.y, size: e.r * 0.5, grow: 1.2, life: 10, color: '#ffd040' }); for (let i = 0; i < 6; i++) P({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 2.4, vy: (Math.random() - 0.5) * 2.4, life: 12, color: '#ffe080' }); break;
      case 'spore': for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28, d = Math.random() * e.r; P({ x: e.x + Math.cos(a) * d * 0.3, y: e.y + Math.sin(a) * d * 0.3, vx: Math.cos(a) * d / 30, vy: Math.sin(a) * d / 30 - 0.1, life: 40, color: 'rgba(190,120,230,0.7)', size: 2 }); } break;
      case 'kill': {
        if (e.e && !e.e.boss && !e.e.isBoss && !e.e.under) { const q = { ...e.e, x: 0, y: 0, dead: false, curl: 0, hp: 1, maxHp: 1 }; foefall.add(e.x, e.y, e.x < s.p.x ? -1 : 1, (g, w) => drawBug(g, { ...q, flash: w * 4 }, frame, () => {}), { soul: false, h: 16, spin: 4 }); }
        const col = { aphid: '#9ad050', ant: '#3a2a2a', snail: '#c8a070', cater: '#8ac040', moth: '#d8c8a0', beetle: '#4a3020', slug: '#a78cc4', mino: '#c8a050', crow: '#2a2a34', pill: '#62626e', hachi: '#e8b830', queen: '#d89a20', kama: '#9ccc4a', kera: '#8a5a32', batta: '#6aa83a', gold: '#ffe070' }[e.id] || '#fff';
        if (ENEMIES[e.id].boss) { shake = 14; P({ ring: true, x: e.x, y: e.y, size: 6, grow: 2.2, life: 22, color: '#fff4c0' }); }
        else P({ ring: true, x: e.x, y: e.y, size: 2, grow: 0.9, life: 10, color: 'rgba(255,255,255,0.8)' });
        for (let i = 0; i < (ENEMIES[e.id].boss ? 40 : 8); i++) P({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 2.2, vy: (Math.random() - 0.5) * 2.2 - 0.6, g: 0.06, life: 26, color: col });
        break;
      }
      case 'stink': {
        texts.push({ x: e.x, y: e.y - 12, s: 'くさい！', t: 0, life: 50, c: '#c8e070' });
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; P({ x: e.x, y: e.y, vx: Math.cos(a) * 1.1, vy: Math.sin(a) * 0.8 - 0.2, life: 30, color: i % 2 ? '#a8c860' : '#d8e890', size: 2 }); }
        break;
      }
      case 'heal': {
        P({ ring: true, x: e.x, y: e.y, size: 6, grow: 2.2, life: 22, color: '#9affa8' });
        if (e.n) for (let i = 0; i < 6; i++) P({ x: e.x + (Math.random() - 0.5) * 30, y: e.y + (Math.random() - 0.5) * 20, vy: -0.6, life: 26, color: i % 2 ? '#9affa8' : '#e8fff0', size: 1.5 });
        break;
      }
      case 'multi': {
        const big = e.n >= 8;
        P({ ring: true, x: e.x, y: e.y, size: 4, grow: big ? 2.6 : 1.8, life: 18, color: big ? '#ffb040' : '#fff4a0' });
        for (let i = 0; i < (big ? 24 : 12); i++) { const a = i / (big ? 24 : 12) * 6.28; P({ x: e.x, y: e.y, vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.8, life: 24, color: i % 2 ? '#ffe070' : '#fff', size: 1.5 }); }
        if (big) shake = Math.max(shake, 5);
        break;
      }
      case 'hop': for (let i = 0; i < 4; i++) P({ x: e.x + (Math.random() - 0.5) * 6, y: e.y + 3, vx: (Math.random() - 0.5) * 1.2, vy: -0.4 - Math.random() * 0.5, g: 0.06, life: 14, color: '#a8c878', size: 1.5 }); break;
      case 'down': waza.add('tataki', e.x, e.y, { c: '#bfe6ff', k: 0.9 }); break;
      case 'land': P({ ring: true, x: e.x, y: e.y + 3, size: 2, grow: 0.6, life: 10, color: 'rgba(200,230,150,0.7)' }); break;
      case 'leadDown': for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; P({ x: e.x, y: e.y, vx: cos(a) * 1.8, vy: sin(a) * 1.4, life: 24, color: i % 2 ? '#ffd860' : '#ff7a4a', size: 1.8, add: true }); } break;
      case 'nemuri': for (let i = 0; i < 16; i++) { const k = i / 15; P({ x: e.x1 + (e.x - e.x1) * k, y: e.y1 + (e.y - 6 - e.y1) * k, vx: (Math.random() - 0.5) * 0.8, vy: 0.2, g: 0.01, life: 34, color: i % 2 ? '#d8a0ff' : '#fff0b8', size: 1.6, add: true }); } break;
      case 'okita': for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; P({ x: e.x, y: e.y - 6, vx: cos(a) * 1.4, vy: sin(a) * 1.4, life: 18, color: '#fff4c0', size: 1.5, add: true }); } break;
      case 'dig': for (let i = 0; i < 9; i++) P({ x: e.x + (Math.random() - 0.5) * 6, y: e.y, vx: (Math.random() - 0.5) * 1.6, vy: -0.6 - Math.random() * (e.up ? 1.4 : 0.8), g: 0.08, life: 22, color: i % 2 ? '#8a6440' : '#5a4028', size: 1.5 }); break;
      case 'roll': P({ ring: true, x: e.x, y: e.y, size: 4, grow: 1.4, life: 14, color: '#ffe0a0' }); burst(e.x, e.y, 8, ['#ffe0a0', '#d8a060'], 1.8, 20, { g: 0.06 }); break;
      case 'rollHit': P({ ring: true, x: e.x, y: e.y, size: 3, grow: 1.6, life: 12, color: '#fff4c0' }); burst(e.x, e.y, 9, ['#ffe070', '#ffffff'], 2.4, 20, { add: true }); shake = Math.max(shake, Math.min(4, 1 + e.n * 0.5)); break;
      case 'rollEnd': burst(e.x, e.y, 10, ['#e0b080', '#ffe0b4'], 1.6, 24, { g: 0.07 }); break;
      case 'curl': P({ ring: true, x: e.x, y: e.y, size: 3, grow: 0.6, life: 14, color: 'rgba(200,200,220,0.8)' }); break;
      case 'summon': P({ ring: true, x: e.x, y: e.y, size: 6, grow: 1.2, life: 26, color: 'rgba(255,210,80,0.85)' }); break;
      case 'buddy': texts.push({ x: e.x, y: e.y - 14, s: '♪ ' + e.name, t: 0, life: 80, c: '#fff0a0' }); P({ ring: true, x: e.x, y: e.y, size: 4, grow: 0.8, life: 22, color: 'rgba(255,240,150,0.9)' }); break;
      case 'bloom': pops.set(e.uid, { t: 0, kind: 'up' }); lines.push({ kind: 'flower', x: e.x, y: e.y, x2: e.x, y2: e.y, life: 70, t: 0, id: e.id }); say(e.x, e.y - 24, TOWERS[e.id].bloom.name, '#ffe9a0', true, 100); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28, v = 1 + Math.random() * 2; P({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - 0.4, life: 50 + Math.random() * 20, color: ['#ffb0c8', '#fff0a0', '#ffffff', '#ffd040'][i % 4], size: 1.8 }); } P({ ring: true, x: e.x, y: e.y, size: 8, grow: 3, life: 30, color: '#fff0a0' }); break;
      case 'naruko': for (const k of [0, 1]) P({ ring: true, x: e.x, y: e.y, size: 8 + k * 14, grow: e.r / 26, life: 24, color: '#ffe9a0' }); mono.naruko(e.x, e.y); break;
      case 'gulp': mono.hane(e.x, e.y); burst(e.x, e.y - 6, 5, ['#c8ffb0', '#ffffff'], 1.1, 20); break;
      case 'upgrade': pops.set(e.uid, { t: 0, kind: 'up' }); for (let i = 0; i < 14; i++) P({ x: e.x + (Math.random() - 0.5) * 12, y: e.y + 6, vx: 0, vy: -0.6 - Math.random(), life: 30, color: '#fff4a0', size: 1 }); if (e.lv >= 3) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; P({ x: e.x, y: e.y + 2, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 0.7 - 0.3, life: 34, color: i % 2 ? '#ffd040' : '#fff8d0', size: 1.5 }); } break;
      case 'pslash': lines.push({ kind: 'me', x: e.x, y: e.y - 5, ang: e.ang, r: e.r, n: e.n, life: e.n === 2 ? 15 : 11, t: 0, d: e.n === 1 ? -1 : 1 }); break;
      case 'cut': if (e.big) shake = Math.max(shake, 5); break;
      case 'hit': texts.push({ x: e.x + (Math.random() - 0.5) * 8, y: e.y - 8, s: String(e.n), t: 0, life: e.big ? 34 : 26, c: e.me ? (e.big ? '#ffd060' : '#fff4d8') : e.big ? '#fff2a0' : '#d8ecff', big: e.big && e.me }); if (e.me) { P({ x: e.x, y: e.y, star: true, size: e.big ? 9 : 6, life: 9, color: '#fff6d0', rot: Math.random() * 3 }); burst(e.x, e.y, 4, ['#ffe9a8', '#ffffff'], 2, 12); } break;
      case 'dash': burst(e.x, e.y + 2, 8, ['#d8f0c0', '#ffffff'], 1.4, 20); break;
      case 'burst': P({ ring: true, x: e.x, y: e.y, size: 4, grow: 1.6, life: 14, color: '#a8e0ff' }); burst(e.x, e.y, 14, ['#7ac8ff', '#e8fbff'], 2.4, 22, { add: true }); break;
      case 'bush': for (let i = 0; i < 10; i++) P({ x: e.x + (Math.random() - 0.5) * 12, y: e.y - 6, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random(), g: 0.05, life: 40, color: i % 2 ? '#5ca848' : '#8ed060', size: 2, leaf: true }); break;
      case 'say': say(e.x, e.y, e.s, e.c, false, 50); break;
      case 'fuda': fuda.start(e.id); if (e.id === 'guard' || e.id === 'cheer') for (const t of s.towers) pops.set(t.uid, { t: 0, kind: 'yay' }); break;
      case 'wave': iri.start(s, e); if (e.boss) shake = Math.max(shake, 6); break;
      case 'waveEnd': akari.start(s.goalP.x, s.goalP.y); burst(s.goalP.x, s.goalP.y - 10, 14, ['#fff0a0', '#ffd0dc', '#ffffff'], 1.8, 46, { add: true }); break; // 守った灯の光が、庭ぜんぶへ広がる
      case 'sasoi': say(s.p.x, s.p.y - 30, 'つぎは大群れ！', '#ecc8ff', true, 90); for (let i = 0; i < 2; i++) P({ ring: true, x: e.x, y: e.y - 8, size: 6 + i * 10, grow: 2, life: 26 + i * 6, color: i ? '#f0d8ff' : LIT }); burst(e.x, e.y - 12, 18, ['#c070ff', '#f0d8ff', '#ffffff'], 2, 34, { add: true }); shake = Math.max(shake, 4); break;
      case 'horde': if (e.ok) { say(e.x, e.y - 22, `${e.v ? `露 +${Math.round(e.v)}　` : ''}食材 +${e.k}`, '#bff0ff', false, 100); for (let i = 0; i < 3; i++) P({ ring: true, x: e.x, y: e.y, size: 8 + i * 10, grow: 2.4, life: 28 + i * 6, color: i % 2 ? '#ffe9a0' : '#e0b0ff' }); burst(e.x, e.y - 8, 26, ['#ffe9a0', '#e0b0ff', '#ffffff'], 2.6, 44, { add: true }); } else say(e.x, e.y - 46, '何匹か通してしまった', '#e8d0e0', false, 80); break;
      case 'call': say(s.p.x, s.p.y - 34, `露 +${e.n}`, '#b8f0ff', true, 60); P({ ring: true, x: s.p.x, y: s.p.y, size: 6, grow: 3, life: 24, color: '#fff0b0' }); break;
      case 'stun': burst(e.x, e.y - 8, 10, ['#ffe070', '#ffffff'], 2.2, 24); shake = Math.max(shake, 8); break;
      case 'reap': shake = 9; reaps.push({ ...e, k: 0 }); for (let i = 0; i < 16; i++) { const a = e.a + (Math.random() - 0.5) * 1.8, r = e.r * (0.5 + Math.random() * 0.5); P({ x: e.x + cos(a) * r, y: e.y + sin(a) * r, vx: cos(a) * 1.2, vy: sin(a) * 1.2 - 0.6, g: 0.05, life: 26, color: i % 2 ? '#a8d860' : '#fff4c0' }); } break;
      case 'straw': for (let i = 0; i < e.n; i++) { const a = Math.random() * 6.283, v = 0.8 + Math.random() * 2, r = e.inn ? 34 : 4; P({ x: e.x + cos(a) * r, y: e.y - 6 + sin(a) * r * 0.7, vx: cos(a) * v * (e.inn ? -0.9 : 1), vy: sin(a) * v * (e.inn ? -0.7 : 1) - (e.inn ? 0 : 0.8), g: e.inn ? 0 : 0.07, life: 22 + Math.random() * 20, color: ['#e8c468', '#b88838', '#8ab84a', '#d87838'][i % 4], size: 1.4 + Math.random() * 1.8 }); } break;
      case 'bare': shake = 8; for (let i = 0; i < 2; i++) P({ ring: true, x: e.x, y: e.y, size: 10 + i * 8, grow: 1.6, life: 20, color: '#fff0b0' }); break;
      case 'untie': for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; P({ x: e.x, y: e.y - 5, vx: cos(a) * 1.5, vy: sin(a) * 1.3 - 0.4, g: 0.04, life: 24, color: i % 2 ? '#ffffff' : '#cfe8ff', size: 1.6 }); } break;
      case 'ito': itos.push({ ...e, k: 0 }); break;
      case 'slam': shake = 14; for (let i = 0; i < 3; i++) P({ ring: true, x: e.x, y: e.y + 3, size: 8 + i * 8, grow: (e.r - 10) / 18, life: 18 + i * 4, color: i ? '#e8d0a0' : '#fff4d0' }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; P({ x: e.x + cos(a) * 14, y: e.y + sin(a) * 10, vx: cos(a) * 2.6, vy: sin(a) * 2 - 1, g: 0.08, life: 30, color: i % 2 ? '#a07848' : '#d8b888', size: 2.4 }); } break;
      case 'rage': P({ ring: true, x: e.x, y: e.y, size: 6, grow: 2.6, life: 26, color: '#ff6040' }); burst(e.x, e.y, 16, ['#ff6040', '#ffd040'], 2.2, 26); break;
      case 'bossIn': shake = 10; break;
      case 'curlIn': say(e.x, e.y + 34, '灯へすべりこむ気だ！', '#ffb070', true, 80); break;
      case 'slideCut': burst(e.x, e.y - 4, 12, ['#d8f0c0', '#ffffff', '#ffe070'], 2.4, 22); shake = Math.max(shake, 6); if (e.n > 0) say(e.x, e.y - 50, `あと ${e.n}`, '#ffe070', true, 40); break;
      case 'topple': shake = 13; for (let i = 0; i < 2; i++) P({ ring: true, x: e.x, y: e.y, size: 10 + i * 8, grow: 1.8, life: 22, color: '#fff0b0' }); burst(e.x, e.y, 20, ['#d8f0c0', '#fff6c0'], 2.6, 30); break;
      case 'goldGot': burst(e.x, e.y, 18, ['#ffd040', '#fff6c0'], 2.4, 40, { add: true }); break;
      case 'goldAway': burst(e.x - 6, e.y, 7, ['#ffe9a0', '#e8d8a0'], 1, 40, { add: true }); break;
      case 'bead': burst(e.x, e.y - 3, 5, ['#a8e8ff', '#ffffff', '#ffe9a0'], 1.4, 20, { add: true }); P({ ring: true, x: e.x, y: e.y, size: 3, grow: 0.9, life: 12, color: '#c8f4ff' }); break;
      case 'beadGone': burst(e.x, e.y - 2, 3, ['#a8e8ff', '#d8f0ff'], 0.7, 22); break;
      case 'neck': say(e.x, e.y - 30, `露 +${Math.round(e.v)}`, '#bff0ff', true, 80); for (const q of e.L) burst(q.x, q.y - 3, 4, ['#a8e8ff', '#ffe9a0', '#ffffff'], 1.7, 34, { add: true }); for (let i = 0; i < 2; i++) P({ ring: true, x: e.x, y: e.y, size: 8 + i * 9, grow: 2.2, life: 26 + i * 6, color: i ? '#ffe9a0' : '#bff0ff' }); break;
      case 'dropGot': burst(e.x, e.y + 8, 3, ['#a8e8ff', '#ffffff'], 1.2, 16); break;
      case 'leak': goalShake = 24; flash = 12; flashC = '#ff3020'; say(e.x, e.y - 12, `守り -${e.n}`, '#ff8070', true, 60); burst(s.goalP.x, s.goalP.y - 12, 12, ['#ffb060', '#8ad060'], 2, 26); break;
      case 'place': pops.set(e.uid, { t: 0, kind: 'place' }); P({ ring: true, x: e.x, y: e.y + 4, size: 3, grow: 1.2, life: 14, color: 'rgba(255,255,255,0.8)' }); burst(e.x, e.y + 6, 10, '#c8b088', 1.3, 20); break;
      case 'musubi': say(e.x, e.y - 30, '守り +4', '#9affa8', true, 70); for (let i = 0; i < 16; i++) P({ x: e.x + (Math.random() - 0.5) * 24, y: e.y - Math.random() * 20, vy: -0.7, life: 40, color: i % 2 ? '#9affa8' : '#ffffff', size: 1.6, add: true }); break;
      case 'food': burst(e.x, e.y - 4, e.rare ? 26 : 8, e.rare ? ['#ffe28a', '#fff8d0'] : ['#d8ffa0', '#ffffff'], e.rare ? 2.4 : 1.4, 30, { add: true }); break;
      case 'ripe': burst(e.x, e.y, 8, ['#c8f090', '#ffffff'], 1.2, 26, { add: true }); break;
      case 'fruit': P({ ring: true, x: e.x, y: e.y, size: 4, grow: 2, life: 30, color: '#ffffff' }); burst(e.x, e.y, 22, ['#fff0c0', '#ffd070'], 2.4, 40, { add: true }); flash = 8; flashC = '#fff6d8'; break;
      case 'dance': for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 * 2, r = 8 + i * 0.7; P({ x: e.x + cos(a) * r, y: e.y - 6 + sin(a) * r * 0.6, vx: -sin(a) * 1.4, vy: cos(a) * 0.8 - 0.5, life: 50, color: i % 2 ? '#ffc0d8' : '#fff0f6', size: 2, leaf: true }); } break;
      case 'rain': flash = 14; flashC = '#c8e0ff'; for (let i = 0; i < 170; i++) P({ x: cam.x + Math.random() * (CW + 30), y: cam.y - Math.random() * 120, vx: -0.6, vy: 5 + Math.random() * 2, life: 70, color: 'rgba(200,225,255,0.75)', size: 1, rain: true }); break;
      case 'win': startWin(s); break;
      case 'mote': for (let i = 0; i < (e.v > 1 ? 14 : 5); i++) { const a = Math.random() * 6.28, v = 0.6 + Math.random() * 1.4; P({ x: e.x, y: e.y, vx: cos(a) * v, vy: sin(a) * v, life: 22, color: e.v > 1 ? '#ffe28a' : '#d0ff80', size: 1.5, add: true }); } break;
      case 'festGoal': for (let i = 0; i < 30; i++) { const a = i / 30 * 6.28; P({ x: e.x, y: e.y - 6, vx: cos(a) * 2.6, vy: sin(a) * 2.6, life: 40, color: '#ffe28a', size: 2, add: true }); } break;
    }
  }
  function startWin(s) { winT = 1; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const v = s.grid[r][c]; if ((v !== 0 && v !== 4) || hash(c, r, 777) > 0.5) continue; const x = OX + (c + 0.5) * T + (hash(c, r, 778) - 0.5) * 10, y = OY + (r + 0.5) * T + (hash(c, r, 779) - 0.5) * 10; blooms.push({ x, y, t: -Math.round(Math.hypot(x - s.goalP.x, y - s.goalP.y) * 0.3) - 6, col: ['#ff8aa8', '#ffffff', '#ffd860', '#c8a0ff', '#ff9a60', '#8ad0ff'][Math.floor(hash(c, r, 780) * 6)] }); } burst(s.goalP.x, s.goalP.y - 14, 30, ['#ffe070', '#ffffff'], 3, 50, { add: true }); }

  function tick(s) {
    frame++; foefall.tick(); const p = s.p;
    for (const q of parts) { q.t++; q.x += q.vx; q.y += q.vy; q.vy += q.g; q.vx *= q.rain ? 1 : 0.94; q.vy *= q.g || q.rain ? 1 : 0.94; }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t >= parts[i].life) parts.splice(i, 1);
    for (const l of lines) l.t++; for (let i = lines.length - 1; i >= 0; i--) if (lines[i].t >= lines[i].life) lines.splice(i, 1);
    for (const x of texts) x.t++; for (let i = texts.length - 1; i >= 0; i--) if (texts[i].t >= texts[i].life) texts.splice(i, 1);
    for (const [k, v] of pops) if (++v.t > 24) pops.delete(k); akari.step(s.towers, t => { pops.set(t.uid, { t: 0, kind: 'yay' }); burst(t.x, t.y - 4, 5, ['#fff2b0', '#ffd0dc'], 1.2, 26, { add: true }); }); fuda.step(); iri.step(s.towers, t => pops.set(t.uid, { t: 0, kind: 'yay' })); if (winT) { winT++; for (const b of blooms) b.t++; }
    if (goalShake > 0) goalShake--; if (shake > 0) shake--; if (flash > 0) flash--; if (selSeen !== s.sel) { selT = selSeen < 0 ? 0 : 110; selSeen = s.sel; } else if (selT > 0) selT--;
    for (const c of clouds) { c.x += c.v; if (c.x > WW + 60) { c.x = -c.w * 2; c.y = 20 + Math.random() * 260; } }
    // カメラ: こよみを追い、向いている先を少し広く見せる
    const tx = Math.max(0, Math.min(WW - CW, p.x + cos(p.face) * 14 - CW / 2)), bq = s.boss && !s.boss.dead && Math.abs(s.boss.x - p.x) < CW * 0.7 ? s.boss.y - 82 : 1e9, ty = Math.max(-TOP, Math.min(WH - CH, Math.min(p.y + sin(p.face) * 9 - CH / 2 - 4, Math.max(bq, p.y + 36 - CH)))); /* 主がいるあいだは、頭が上の札にかからない高さまで */ if (!cam.on) { cam.x = tx; cam.y = ty; cam.on = true; } cam.x += (tx - cam.x) * 0.085; cam.y += (ty - cam.y) * 0.085;
    if (p.dash > 0) { trail.push({ x: p.x, y: p.y, t: 0, n: frame }); } for (const q of trail) q.t++; while (trail.length && trail[0].t > 14) trail.shift();
    if (p.run && frame % 9 === 0) P({ x: p.x, y: p.y + 2, vx: (Math.random() - 0.5) * 0.5, vy: -0.3, life: 16, color: 'rgba(226,240,190,0.55)', size: 1.6 });
    for (const t of s.towers) if (t.cheer > 0.5 && (frame + t.uid * 9) % 26 === 0) texts.push({ x: t.x + 6, y: t.y - 10, s: '♪', t: 0, life: 32, c: '#ffd0e0' });
    const V = () => [cam.x + Math.random() * CW, cam.y + Math.random() * CH];
    if (s.rainT > 0) for (let i = 0; i < 3; i++) P({ x: cam.x + Math.random() * (CW + 20), y: cam.y - 6, vx: -0.6, vy: 5.5, life: 46, color: 'rgba(200,220,255,0.55)', size: 1, rain: true });
    if ((s.st.theme === 'night' || s.endless) && frame % 15 === 0) { const [x, y] = V(); P({ x, y, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, life: 200, size: 1, firefly: true }); }
    if (season() === 2 && frame % 9 === 0) { const [x, y] = V(); P({ x, y: y - 40, vx: 0.18, vy: 0.42, life: 190, color: 'rgba(255,255,255,0.9)', size: 0.8 + (frame % 5) * 0.2, g: 0 }); }
    if (season() === 1 && frame % 26 === 0) { const [x, y] = V(); P({ x, y, vx: 0.35, vy: 0.3, life: 170, color: ['#e0502a', '#f08a30', '#f4bc48'][frame % 3], size: 1.9, leaf: true }); }
    if (s.st.theme === 'day' && season() % 3 === 0 && frame % 34 === 0) { const [x, y] = V(); P({ x, y, vx: 0.4, vy: 0.15, life: 160, color: ['#ffd0e0', '#ffffff', '#d8f0a0'][frame % 3], size: 1.6, leaf: true }); }
  }

  // ---------- 絵 ----------
  const vis = (x, y, m = 26) => x > eye2.x - m && x < eye2.x + CW + m && y > eye2.y - m && y < eye2.y + CH + m;
  let bossNow = null;
  function draw(s, cine = 0) {
    bossNow = s.boss && !s.boss.dead ? s.boss : null; if (!bossNow) rage.set('', false);
    if (!bg) { th = themeOf(s.st); bg = bakeGarden(s.st, RS).c; tufts = makeTufts(s); } if (s.endless) { const b0 = themeOf(s.st); th = { ...b0, dark: yoru.dark(s, b0.dark) }; } const p = s.p; wind = frame * 0.05;
    const bs = s.boss, tx = bs ? Math.max(0, Math.min(WW - CW, bs.x - CW / 2)) : 0, ty = bs ? Math.max(-TOP, Math.min(WH - CH, bs.y - CH / 2)) : 0; eye2.x = bs ? cam.x + (tx - cam.x) * cine : cam.x; eye2.y = bs ? cam.y + (ty - cam.y) * cine : cam.y; eye2.on = true; let ox = Math.round(eye2.x * RS) / RS, oy = Math.round(eye2.y * RS) / RS; if (shake > 0) { ox += snap((Math.random() - 0.5) * shake * 0.4); oy += snap((Math.random() - 0.5) * shake * 0.4); } ox = Math.max(0, Math.min(WW - CW, ox)); oy = Math.max(-TOP, Math.min(WH - CH, oy)); // 上は -TOP まで（上の段の札のぶん）。toScreen と同じ範囲にする
    ctx.save(); ctx.scale(Z, Z); ctx.imageSmoothingEnabled = true; if (oy >= 0) ctx.drawImage(bg, ox * RS, oy * RS, CW * RS, CH * RS, 0, 0, CW, CH); else { ctx.drawImage(bg, ox * RS, 0, CW * RS, (CH + oy) * RS, 0, -oy, CW, CH + oy); ctx.save(); ctx.translate(0, -oy); ctx.scale(1, -1); ctx.drawImage(bg, ox * RS, 0, CW * RS, -oy * RS, 0, 0, CW, -oy); ctx.restore(); } ctx.translate(-ox, -oy); ctx.lineCap = 'round';
    drawRiver(ctx, s.st, s.bridges || [], frame, !!th.dark, vis); if (s.sui) { if (vis(s.sui.x, s.sui.y, 50)) drawPool(ctx, s.sui, frame); drawSurge(ctx, s.sui, frame, s.bridges || []); } drawGrass(s); if (s.endless) yoru.moon(ctx, themeOf(s.st).dark, ox, oy);
    for (let i = falls.length - 1; i >= 0; i--) { const q = falls[i]; q.t++; if (q.t > 100) { falls.splice(i, 1); continue; } const [x, y] = flowAt(s.st, q.d + q.t * 0.55), k = Math.min(1, q.t / 14); ctx.save(); ctx.globalAlpha = Math.min(1, (100 - q.t) / 40); ctx.translate(q.x + (x - q.x) * k, q.y + (y - q.y) * k - sin(k * 3.14) * 9 + sin(q.t * 0.2) * 0.8); ctx.rotate(k * 6.28 + sin(q.t * 0.12) * 0.3); ctx.scale(0.86, 0.86); ctx.translate(-q.e.x, -q.e.y); drawBug(ctx, q.e, frame, () => {}); ctx.restore(); if (q.t === 14) { P({ ring: true, x, y, size: 3, grow: 0.9, life: 20, color: '#d8f0ff' }); burst(x, y, 12, ['#bfe4ff', '#ffffff'], 1.8, 24, { g: 0.09 }); } }
    for (const b of blooms) if (b.t > 0) { const k = Math.min(1, b.t / 12); flower(ctx, b.x, b.y, 1.9 * (k < 1 ? k * 1.25 : 1 + Math.max(0, 0.25 - (b.t - 12) * 0.03)), b.col); }
    if (!s.over) drawSpot(s);
    // 応援の輪
    if (!s.over && !s.fest && s.towers.length) { const R = cheerR(s), n = s.towers.filter(t => t.cheer > 0.5).length; ctx.save(); ctx.setLineDash([4, 5]); ctx.lineDashOffset = -frame * 0.15; oval(ctx, p.x, p.y, R, R); ctx.strokeStyle = n ? 'rgba(255,200,220,0.55)' : 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); if (n) glow(ctx, p.x, p.y, R, '#ffb0cc', 0.16); }
    for (const t of s.towers) if (t.id === 'mush' && t.cd > TOWERS.mush.rate * 0.5) { const R = stats(t, s).range, a = t.cd / TOWERS.mush.rate; for (let i = 0; i < 7; i++) { const q = i * 0.9 + frame * 0.008 * (i % 2 ? 1 : -1), d = R * (0.3 + (i % 3) * 0.24); puff(ctx, t.x + cos(q) * d, t.y + sin(q) * d, R * 0.42, '#c070f0', 0.3 * a, i % 4); } }
    for (const t of s.towers) if (t.id === 'scare' && t.dizzy <= 0) { ctx.save(); ctx.setLineDash([2, 4]); oval(ctx, t.x, t.y, stats(t, s).range); ctx.strokeStyle = 'rgba(255,230,170,0.22)'; ctx.lineWidth = 0.8; ctx.stroke(); ctx.restore(); }
    akari.draw(ctx, vis); iri.draw(ctx, vis); fuda.floor(ctx, s, frame); tell(s);
    foefall.draw(ctx, frame); for (const e of s.enemies) if (!e.fly && vis(e.x, e.y)) drawEnemy(e);
    for (const q of s.rolls) if (vis(q.x, q.y)) shell(q);
    for (const d of s.drops) { if (!vis(d.x, d.y, 10) || (d.t > 440 && (d.t >> 3) % 2)) continue; const hop = d.t < 20 ? Math.abs(sin(d.t / 20 * 3.14)) * 10 : sin(frame * 0.08 + d.x) * 1.2, y = d.y - 3 - hop; shadow(ctx, d.x, d.y + 2, 3.6, 1.6, 0.35); glow(ctx, d.x, y, 9, '#9ae4ff', 0.6); drawDew(ctx, d.x, y, 3.2, false); }
    // 露の首飾り: 糸でつながった玉。拾った玉は消え、つぎの玉が明るい
    if (s.beads && !s.over) { const B = s.beads, L = B.L; ctx.save(); ctx.setLineDash([2, 3]); ctx.lineDashOffset = -frame * 0.12; ctx.beginPath(); let on = false; for (const q of L) { if (q.got || B.f < 8 + q.i * 3) { on = false; continue; } if (on) ctx.lineTo(q.x, q.y - 3); else ctx.moveTo(q.x, q.y - 3); on = true; } ctx.strokeStyle = 'rgba(214,246,255,0.62)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); const nx = L.filter(q => !q.got).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; for (const q of L) { const k = Math.min(1, (B.f - 8 - q.i * 3) / 10); if (q.got || k <= 0) continue; const me = q === nx, y = q.y - 3 + sin(frame * 0.07 + q.i) * 1.1, out = s.cd < 120 && (frame >> 2) % 2; shadow(ctx, q.x, q.y + 3, 3.6, 1.5, 0.32); ctx.save(); if (out) ctx.globalAlpha *= 0.5; ctx.globalCompositeOperation = 'lighter'; glow(ctx, q.x, y, me ? 14 : 9, '#9ae4ff', me ? 0.85 : 0.55); ctx.globalCompositeOperation = 'source-over'; drawDew(ctx, q.x, y + 1, (me ? 4 : 3.3) * k * (k < 1 ? 1.2 : 1), false); ctx.restore(); } }
    // 畝と、花のかげの月見うり
    for (const q of s.crops) { const k = q.ripe ? 1 : Math.min(1, s.wave / q.at) * 0.55; oval(ctx, q.x, q.y + 3, 8, 3.6); ctx.fillStyle = 'rgba(70,42,24,0.62)'; ctx.fill(); for (const a of [-4, 0, 4]) { oval(ctx, q.x + a, q.y + 3, 1.5, 2.8); ctx.fillStyle = 'rgba(40,22,12,0.4)'; ctx.fill(); }
      if (q.ripe) { shadow(ctx, q.x, q.y + 3, 6, 2.2, 0.35); drawFood(ctx, q.x, q.y - 4 - (q.t < 20 ? Math.abs(sin(q.t / 20 * 3.14)) * 8 : 0), 7, q.k, frame); } else for (const a of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q.x, q.y + 3); ctx.quadraticCurveTo(q.x + a * 5 * k, q.y - 3 * k, q.x + a * 8 * k, q.y - 9 * k + sin(frame * 0.05 + q.x) * 0.5); ctx.quadraticCurveTo(q.x + a * 1.4, q.y - 5 * k, q.x, q.y + 3); body(ctx, '#7ac850', q.y - 9 * k, q.y + 3, { lw: 0.55 }); } }
    if (!s.uri.got && s.uri.mark) { const u = s.uri, y = u.y - 26 + 2.4 * sin(frame * 0.1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, u.x, y, 13, '#ffe48a', 0.6); ctx.restore(); poly(ctx, [u.x - 5, y - 4, u.x + 5, y - 4, u.x, y + 5]); body(ctx, '#ffe06a', y - 4, y + 5, { hi: 0.6, lw: 0.9 }); }
    if (!s.uri.got) { const u = s.uri, full = s.kagura >= kaguraNeed(s) ? 1 : 0.35; ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, u.x, u.y - 2, 15 + 3 * sin(frame * 0.05), '#ffe9a0', 0.42 * full); for (let i = 0; i < 4; i++) { const a = frame * 0.012 + i * 1.57, t = (frame * 0.008 + i * 0.25) % 1; glow(ctx, u.x + cos(a) * 9, u.y + 2 - t * 20, 2.6, '#fff6c8', full * sin(t * 3.14)); } ctx.restore(); if (full === 1) { ctx.save(); ctx.setLineDash([3, 5]); ctx.lineDashOffset = -frame * 0.2; oval(ctx, u.x, u.y, 30, 30); ctx.strokeStyle = 'rgba(255,240,170,0.5)'; ctx.lineWidth = 0.9; ctx.stroke(); ctx.restore(); } }
    // 縦の順に: 番人・社の灯・茂み・こよみ・実
    const L = s.towers.map(t => [t.y, () => tower(s, t)]); L.push([p.y, () => hero(s)], [s.goalP.y + 4, () => goal(s)]); if (s.bush) L.push([s.bush.y, () => bush(s.bush)]); if (s.shi) L.push([s.shi.y + 4, () => drawShi(ctx, s.shi, frame)]); if (s.sui && vis(s.sui.x, s.sui.y, 50)) L.push([s.sui.y + 4, () => drawSuimon(ctx, s.sui, frame, Math.hypot(p.x - s.sui.x, p.y - s.sui.y) < 50)]); if (s.saso && vis(s.saso.x, s.saso.y, 40)) L.push([s.saso.y + 4, () => drawSasoi(ctx, s.saso, frame, canLight(s), Math.hypot(p.x - s.saso.x, p.y - s.saso.y) < 58)]);
    for (const q of s.foods) L.push([q.y, () => { const b = q.t < 0 ? 0 : q.t < 20 ? Math.abs(sin(q.t / 20 * 3.14)) * 12 : 0, k = q.t < 0 ? (q.t + 40) / 40 : 1; shadow(ctx, q.x, q.y + 4, 5 * k, 2 * k, 0.4); drawFood(ctx, q.x, q.y - 4 - b, 7 * k + 0.1, q.k, frame); }]);
    for (const q of s.fruits) L.push([q.y, () => { const b = q.t < 20 ? Math.abs(sin(q.t / 20 * 3.14)) * 12 : sin(frame * 0.07) * 1.6; shadow(ctx, q.x, q.y + 4, 6, 2.4, 0.4); drawFruit(ctx, q.x, q.y - 5 - b, 5.4, kinds[q.i] || 'ki', frame); }]);
    L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1]();
    for (const k of s.stinks) { const a = Math.min(1, k.t / 40); for (let i = 0; i < 8; i++) { const q = i / 8 * 6.28 + frame * 0.015 * (i % 2 ? 1 : -1), r = 8 + (i % 3) * 7; puff(ctx, k.x + cos(q) * r, k.y + sin(q) * r * 0.75, 15 + (i % 3) * 3, i % 2 ? '#d8e070' : '#a8c848', 0.5 * a, i % 4); } }
    for (const e of s.enemies) if (e.fly && vis(e.x, e.y, 40)) { if (!e.hop && e.id !== 'batta') shadow(ctx, e.x, e.y + 10, e.r * 1.4, e.r * 0.55, 0.4); drawEnemy(e); }
    for (const q of s.shots) { glow(ctx, q.x, q.y, 7, '#ffe070', 0.5); bee(ctx, q.x, q.y, frame, 1, 0.95); }
    for (const q of s.bolts) add(() => { const a = Math.atan2(q.vy, q.vx); for (let i = 4; i >= 0; i--) glow(ctx, q.x - cos(a) * i * 3.4, q.y - sin(a) * i * 3.4, 9 - i * 1.4, i ? '#3c9cff' : '#d8f4ff', 0.8 - i * 0.12); oval(ctx, q.x, q.y, 2.2); ctx.fillStyle = '#f4fdff'; ctx.fill(); });
    for (const l of lines) l.kind === 'me' ? mySlash(l) : l.kind === 'flower' ? bigFlower(ctx, l.id, l.x, l.y, 52 * (1 - (1 - Math.min(1, l.t / 26)) ** 3), Math.min(1, (l.life - l.t) / 30) * 0.85, l.t * 0.012) : drawLine(l);
    for (const q of parts) if (!q.firefly) q.star ? spark(q) : drawPart(q, s.p);
    fuda.front(ctx, s); mono.draw(ctx, x => x, y => y, s.p); waza.draw(ctx, frame);
    if (!th.dark) for (const c of clouds) if (vis(c.x, c.y, 160)) ctx.drawImage(cloudM.c, c.x - c.w * 1.5, c.y - c.w * 0.7, c.w * 3.2, c.w * 1.5);
    ctx.restore();
    ctx.save(); ctx.scale(Z, Z); const X = x => x - ox, Y = y => y - oy;
    if (s.rainT > 0) { ctx.fillStyle = `rgba(40,60,110,${Math.min(0.2, s.rainT / 200)})`; ctx.fillRect(0, 0, CW, CH); }
    drawLight(s, X, Y); rage.stage(ctx, frame); if (s.saso) glowSasoi(ctx, s.saso, X(s.saso.x), Y(s.saso.y), frame, canLight(s)); if (s.fest) drawFest(ctx, s, X, Y, CW, CH, frame, !!th.dark);
    if (!th.dark && s.rainT <= 0 && !s.fest) add(() => { for (let i = 0; i < 4; i++) { const k = 0.1 + 0.05 * sin(frame * 0.008 + i * 1.7); ctx.save(); ctx.translate(-20 + i * 40 - ox * 0.2, -30); ctx.rotate(0.55 + i * 0.13 + sin(frame * 0.003 + i * 2) * 0.02); ctx.globalAlpha = Math.max(0, k); ctx.drawImage(rayM.c, 0, -30, 320, 60); ctx.restore(); } });
    add(() => { for (const q of parts) if (q.firefly) { const a = sin(Math.min(1, q.t / q.life) * 3.14) * (0.6 + 0.4 * sin(q.t * 0.1)); glow(ctx, X(q.x), Y(q.y), 7, '#d8ff70', a); oval(ctx, X(q.x), Y(q.y), 0.8); ctx.fillStyle = `rgba(250,255,210,${Math.max(0, a)})`; ctx.fill(); } });
    if (s.endless) { yoru.sky(ctx, frame); yoru.plate(ctx, X(p.x), Y(p.y), frame, (t, x, y) => { ctx.font = `bold 10.4px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#2a3478'; ctx.fillText(t, x, y); }); }
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    for (const { q: x, x: tx, y, a } of layText(texts.map(x => { const k = x.t / x.life, y = Math.max(x.big ? (s.boss ? 50 : 36) : s.boss ? 48 : 0, Y(x.y) - 12 * (1 - (1 - k) ** 2) * (x.life / 50)), hw = x.s.length * (x.big ? 4.4 : 3.4); return { q: x, x: x.big ? Math.max(28 + hw, Math.min((y > 40 && y < 84 ? 298 : CW - 4) - hw, X(x.x))) : Math.max(48, Math.min(CW - 24, X(x.x))), y, s: x.s, z: x.big ? 8.6 : 6.6, top: x.big ? 26 : s.boss ? 46 : 8 }; }), [X(s.p.x), Y(s.p.y + 4), 1.17])) { if (a <= 0) continue; const k = x.t / x.life, sc = x.t < 5 ? 0.6 + x.t * 0.12 : x.t < 9 ? 1.2 - (x.t - 5) * 0.05 : 1; ctx.globalAlpha = Math.min(1, (1 - k) * 2.4) * a; ctx.save(); ctx.translate(tx, y); ctx.scale(sc, sc); ctx.font = `bold ${x.big ? 8.6 : 6.6}px ${FONT}`; ctx.strokeStyle = 'rgba(42,24,10,0.92)'; ctx.lineWidth = x.big ? 2.6 : 2; ctx.strokeText(x.s, 0, 0); ctx.fillStyle = x.c; ctx.fillText(x.s, 0, 0); ctx.restore(); }
    ctx.globalAlpha = 1; if (flash > 0) { ctx.globalAlpha = flash / 50; ctx.fillStyle = flashC; ctx.fillRect(0, 0, CW, CH); ctx.globalAlpha = 1; }
    ctx.restore();
    if (!s.over && !s.fest && !cine) { arrows(s, ox, oy); map(s, ox, oy); ahead(s); thinTo('bar', under(s, ox, oy, BAR[0], BAR[1], BAR[0] + BAR[2], BAR[1] + 5 * (BAR[3] + 2))); bar(s); }
  }
  // 足もとのマス: 置けるなら影絵、番人がいるなら育てる値
  function drawSpot(s) {
    const q = s.spot, p = s.p; if (!q) return; const id = q.t ? q.t.id : TOWER_KEYS[s.sel], cost = q.t ? upCost(q.t.id, q.t.lv) : TOWERS[id].cost, ok = s.dew >= cost && !(q.t && !canGrow(s, q.t)), show = !p.atk && !p.stun && !p.dash && (s.calm || !p.run || q.t);
    rr(ctx, q.x - T / 2 + 0.7, q.y - T / 2 + 0.7, T - 1.4, T - 1.4, 3); ctx.fillStyle = ok ? 'rgba(220,255,200,0.26)' : 'rgba(255,240,220,0.1)'; if (!q.t) ctx.fill(); stroke(ctx, ok ? 'rgba(244,255,220,0.9)' : 'rgba(255,240,220,0.4)', 0.8); if (!show) return;
    const R = q.t ? stats(q.t, s).range : TOWERS[id].range; oval(ctx, q.x, q.y, R); ctx.fillStyle = ok ? 'rgba(180,255,170,0.09)' : 'rgba(255,220,200,0.05)'; ctx.fill(); ctx.save(); ctx.setLineDash([5, 3]); ctx.lineDashOffset = -frame * 0.12; stroke(ctx, ok ? 'rgba(220,255,210,0.65)' : 'rgba(255,220,200,0.35)', 0.9, 'butt'); ctx.restore();
    if (!q.t) { ctx.globalAlpha = ok ? 0.55 : 0.25; drawTower(ctx, { id, x: q.x, y: q.y, lv: 1, ang: -1.57, anim: 0, cd: 0, kills: 0 }, frame); ctx.globalAlpha = 1; }
  }
  function tell(s) { // 親玉の構え
    for (const q of reaps) { q.k++; const k = q.k / 13, a0 = q.a + (q.back ? 1 : -1) * 0.95, a1 = q.a + (q.back ? -1 : 1) * 0.95, h = a0 + (a1 - a0) * Math.min(1, k * 1.7); ctx.save(); ctx.globalAlpha = 1 - k; ctx.globalCompositeOperation = 'lighter'; for (const [r, w, c] of [[q.r - 4, 11, 'rgba(150,230,90,0.5)'], [q.r - 6, 5, 'rgba(240,255,200,0.9)']]) { ctx.beginPath(); ctx.arc(q.x, q.y, r, Math.min(a0, h), Math.max(a0, h)); ctx.lineCap = 'round'; stroke(ctx, c, w * (1 - k * 0.6)); } ctx.restore(); } for (let i = reaps.length - 1; i >= 0; i--) if (reaps[i].k > 13) reaps.splice(i, 1);
    for (const q of itos) { q.k++; const k = 1 - q.k / 16; ctx.save(); ctx.globalAlpha = k; for (const [w, c] of [[3, 'rgba(120,140,180,0.6)'], [1.5, '#ffffff']]) { ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.quadraticCurveTo((q.x + q.x2) / 2, (q.y + q.y2) / 2 + 12 * (1 - k) - 6, q.x2, q.y2); stroke(ctx, c, w); } ctx.restore(); } while (itos.length && itos[0].k > 15) itos.shift();
    const e = s.boss; if (e && (e.act === 'curl' || e.act === 'slide')) slidePath(s, e); if (!e || e.act !== 'tell') return;
    if (e.id === 'mino') { const T = e.how === 'ito' ? ITO_T : MAWARI_T, k = 1 - e.at / T, al = 0.82 + 0.18 * sin(frame * 0.5); if (e.how === 'ito') for (const q of e.aims || []) { ctx.save(); ctx.setLineDash([5, 4]); ctx.lineDashOffset = -frame * 0.8; ctx.beginPath(); ctx.moveTo(e.x, e.y - 8); ctx.lineTo(q.x, q.y); stroke(ctx, `rgba(60,20,10,${0.55 * al})`, 3.4); stroke(ctx, `rgba(255,236,214,${al})`, 1.8); ctx.restore(); oval(ctx, q.x, q.y, 13); ctx.fillStyle = 'rgba(255,60,30,0.16)'; ctx.fill(); stroke(ctx, `rgba(255,120,80,${al})`, 1.3); oval(ctx, q.x, q.y, 13 * k); ctx.fillStyle = 'rgba(255,80,40,0.26)'; ctx.fill(); } else { oval(ctx, e.x, e.y, MAWARI_R); ctx.fillStyle = 'rgba(255,60,30,0.16)'; ctx.fill(); stroke(ctx, `rgba(255,120,80,${al})`, 1.4); oval(ctx, e.x, e.y, MAWARI_R * k); ctx.fillStyle = 'rgba(255,80,40,0.26)'; ctx.fill(); } return; }
    if (e.id === 'kama' && e.how === 'leap') { const k = 1 - e.at / LEAP_T; oval(ctx, e.tx, e.ty, LEAP_R, LEAP_R); ctx.fillStyle = 'rgba(255,60,30,0.16)'; ctx.fill(); stroke(ctx, `rgba(255,120,80,${0.82 + 0.18 * sin(frame * 0.5)})`, 1.4); oval(ctx, e.tx, e.ty, LEAP_R * k, LEAP_R * k); ctx.fillStyle = 'rgba(255,80,40,0.26)'; ctx.fill(); ctx.save(); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.quadraticCurveTo((e.x + e.tx) / 2, (e.y + e.ty) / 2 - 30, e.tx, e.ty); stroke(ctx, 'rgba(255,220,150,0.7)', 1.2); ctx.restore(); }
    else if (e.id === 'kama') { const k = 1 - e.at / (e.back ? KAMA_BACK : KAMA_T), fan = (r, c) => { ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.arc(e.x, e.y, r, e.fa - KAMA_A, e.fa + KAMA_A); ctx.closePath(); if (c) { ctx.fillStyle = c; ctx.fill(); } }; fan(KAMA_R, 'rgba(255,60,30,0.18)'); stroke(ctx, `rgba(255,120,80,${0.82 + 0.18 * sin(frame * 0.5)})`, 1.4); fan(KAMA_R * k, 'rgba(255,80,40,0.28)'); }
    else if (e.id === 'slug') { const k = 1 - e.at / SLAM_T; oval(ctx, e.x, e.y, SLAM_R); ctx.fillStyle = 'rgba(255,60,30,0.16)'; ctx.fill(); stroke(ctx, `rgba(255,120,80,${0.82 + 0.18 * sin(frame * 0.5)})`, 1.4); oval(ctx, e.x, e.y, SLAM_R * k); ctx.fillStyle = 'rgba(255,80,40,0.26)'; ctx.fill(); }
    else { const k = 1 - e.at / DIVE_T, a = Math.atan2(e.ty - e.y, e.tx - e.x), L = 190; ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(a); const q = ctx.createLinearGradient(0, 0, L, 0); q.addColorStop(0, 'rgba(255,70,40,0.42)'); q.addColorStop(1, 'rgba(255,70,40,0)'); ctx.fillStyle = q; ctx.fillRect(0, -13, L, 26); ctx.fillStyle = `rgba(255,220,150,${0.3 + 0.3 * k})`; ctx.fillRect(0, -13 * k, L * k, 26 * k); ctx.restore(); }
  }
  function slidePath(s, e) { // すべりこむ道すじ: 灯までの道が赤く光り、光が灯のほうへ流れる
    const path = s.paths[e.path], k = e.act === 'curl' ? Math.min(1, (CURL_T - e.at) / 40) : 1, al = 0.7 + 0.18 * sin(frame * 0.4), end = e.d + (path.total - e.d) * k; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); for (let d = e.d; ; d += 5) { const q = posAt(path, Math.min(d, end)); ctx[d === e.d ? 'moveTo' : 'lineTo'](q.x, q.y); if (d >= end) break; }
    stroke(ctx, `rgba(255,60,30,${0.24 * al + 0.08})`, 15); stroke(ctx, `rgba(255,110,60,${0.4 * al})`, 9); ctx.restore(); for (let d = e.d + 12 + (frame * 1.6) % 22; d < end; d += 22) { const q = posAt(path, d), c = cos(q.ang), n = sin(q.ang); ctx.beginPath(); ctx.moveTo(q.x - c * 3 - n * 4, q.y - n * 3 + c * 4); ctx.lineTo(q.x + c * 2.4, q.y + n * 2.4); ctx.lineTo(q.x - c * 3 + n * 4, q.y - n * 3 - c * 4); stroke(ctx, `rgba(255,226,170,${0.5 + 0.4 * al})`, 1.6); }
  }
  const acts = new WeakMap(); // 番人ごとの、ためと放ったあと
  function act(s, t) { let m = acts.get(t); if (!m) acts.set(t, m = { cd: t.cd, an: t.anim, pre: 0, since: 999, on: 0, f: s.f, idle: 0 }); const n = Math.min(6, Math.max(0, s.f - m.f)); if (!n) return m; m.f = s.f; if (t.cd > m.cd + 4) { m.since = 0; m.pre = 0; m.idle = 0; } else m.since += n; m.idle = t.cd <= 0 ? m.idle + n : 0; const go = t.dizzy > 0 ? 0 : t.cd < 11 && m.idle < 3 && m.since > 12 ? 1 : 0; m.pre += (go - m.pre) * Math.min(1, 0.2 * n); if (m.pre < 0.01) m.pre = 0; m.on += ((t.id === 'scare' && t.anim !== m.an ? 1 : 0) - m.on) * Math.min(1, 0.12 * n); m.cd = t.cd; m.an = t.anim; return m; }
  function tower(s, t) {
    if (!vis(t.x, t.y, 30)) return; const pp = pops.get(t.uid); let sx = 1, sy = 1, dy = 0;
    if (winT) { const ph = winT - (t.uid % 7) * 4; if (ph > 0) dy = -Math.abs(sin(ph * 0.16)) * 4; }
    else if (pp) { const k = pp.t / 24; if (pp.kind === 'place') { if (pp.t < 6) { dy = -(1 - pp.t / 6) * 14; sy = 1.15; sx = 0.88; } else { const q = (pp.t - 6) / 18, w = sin(q * 6.9) * (1 - q); sx = 1 + w * 0.28; sy = 1 - w * 0.28; } } else if (pp.kind === 'yay') { const w = Math.abs(sin(k * 6.283)) * (1 - k * 0.45); dy = -9 * w; sy = 0.9 + 0.2 * w; sx = 1.1 - 0.2 * w; } else { const w = sin(k * 6.28) * (1 - k); sx = 1 - w * 0.18; sy = 1 + w * 0.22; } }
    else if (t.nem > 0) { const w = sin(frame * 0.05 + t.uid) * 0.03; sx = 1.09 + w; sy = 0.86 - w; }
    else if (t.cheer > 0.5 && t.dizzy <= 0) { const w = sin(frame * 0.3 + t.uid) * 0.05; sx = 1 - w; sy = 1 + w; }
    ctx.save(); ctx.translate(t.x, t.y + 8 + dy); ctx.scale(sx, sy); ctx.translate(-t.x, -(t.y + 8)); { const m = act(s, t); drawTower(ctx, { ...t, ...(t.nem > 0 ? { dizzy: 0 } : {}), pre: m.pre, since: m.since, on: m.on }, frame, false); } ctx.restore(); sleepy(ctx, t, frame);
    for (const b of t.buddy) for (const o of s.towers) if (o.id === b.need && Math.abs(o.c - t.c) <= 1 && Math.abs(o.r - t.r) <= 1) { const mx = (t.x + o.x) / 2, my = (t.y + o.y) / 2 + 7; for (const [w, c] of [[2.2, 'rgba(120,70,10,0.4)'], [1.1, 'rgba(255,240,150,0.8)']]) { ctx.beginPath(); ctx.moveTo(t.x, t.y + 5); ctx.quadraticCurveTo(mx, my + 3, o.x, o.y + 5); stroke(ctx, c, w); } flower(ctx, mx, my, 1.1, '#fff6c0'); break; }
    if (t.web > 0) { const X = t.x, Y = t.y - 3, w = t.web < 60 ? sin(frame * 0.6) * 0.8 : 0; for (let i = 0; i < 5; i++) for (const [z, c] of [[2.2, 'rgba(96,110,150,0.55)'], [1.2, '#ffffff']]) { ctx.beginPath(); ctx.moveTo(X - 9 + w, Y - 9 + i * 4.4); ctx.quadraticCurveTo(X, Y - 4 + i * 4.4 + (i % 2 ? 3 : -3), X + 9 + w, Y - 10 + i * 4.6); stroke(ctx, c, z); } const by = Y - 22 + sin(frame * 0.12) * 1.5; oval(ctx, X, by, 6.6); ctx.fillStyle = '#fff6e0'; ctx.fill(); stroke(ctx, '#7a3a1a', 1); ctx.fillStyle = '#c0392b'; ctx.font = 'bold 8px "Shippori Mincho","Yu Mincho",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('斬', X, by + 0.6); ctx.textBaseline = 'alphabetic'; } else if (t.dizzy > 0) for (let i = 0; i < 3; i++) { const a = frame * 0.12 + i * 2.09; star5(t.x + cos(a) * 7, t.y - 14 + sin(a) * 2.2, 2.1, '#ffe070'); }
    if (t.stunk) for (let i = 0; i < 2; i++) { const x = t.x - 3 + i * 6 + sin(frame * 0.1 + i) * 1.4; ctx.beginPath(); ctx.moveTo(x, t.y - 13); ctx.bezierCurveTo(x + 3, t.y - 15, x - 3, t.y - 18, x, t.y - 20); stroke(ctx, '#dcf078', 1.1); }
  }
  function star5(x, y, r, c) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.57 + i * 0.628, q = i % 2 ? r * 0.48 : r; ctx[i ? 'lineTo' : 'moveTo'](x + cos(a) * q, y + sin(a) * q); } ctx.closePath(); ctx.fillStyle = c; ctx.fill(); stroke(ctx, 'rgba(90,50,10,0.8)', 0.5); }
  function hero(s) {
    const p = s.p, a = p.face, x = snap(p.x), y = snap(p.y) + 4, o = { x, y, scale: HERO, f: frame, cx: cos(a), sy: sin(a), run: p.run && !p.dash, arts: s.eff.a || {}, alpha: p.inv > 0 && !p.stun && !p.dance && (p.inv >> 2) % 2 ? 0.55 : 1, low: s.lives <= s.maxLives * 0.3 };
    shadow(ctx, x, y, 7.4, 2.8, 0.5);
    for (const q of trail) { add(() => { glow(ctx, q.x, q.y - 6, 12, '#ffb060', 0.3 * (1 - q.t / 14)); }); if (q.n % 4 === 0) ghostHero(ctx, H, q.x, q.y + 4, 0.55 * (1 - q.t / 14), '#ffb45c'); }
    if (p.atk > 0) { const len = [15, 15, 22][p.atkN]; o.pose = 'slash'; o.k = (len - p.atk) / len * 1.5; o.aim = p.atkA; o.flip = p.atkN === 1; o.mood = 'fierce'; } else if (p.dash > 0) { o.pose = 'dash'; o.mood = 'fierce'; } else if (p.stun > 0) { o.pose = 'hurt'; o.mood = 'hurt'; } else if (p.dance > 0) { const q = (44 - p.dance) / 44; o.pose = 'up'; o.happy = true; o.cx = cos(q * 12.6); o.sy = sin(q * 12.6) * 0.5 + 0.4; } else if (p.throwT > 0) { o.pose = 'cast'; o.aim = a; } else if (p.eatT > 0) { o.pose = 'eat'; o.cx = (o.cx < 0 ? -1 : 1) * 0.5; o.sy = 0.9; }
    if (fuda.up && !o.pose && !o.run) { o.pose = 'up'; o.happy = true; o.cx = 0.35; o.sy = 0.95; o.low = false; }
    if (s.over === 'win') { o.pose = 'up'; o.happy = true; o.cx = 0.2; o.sy = 1; } if (s.over === 'lose') { o.pose = 'cry'; o.cx = 0.2; o.sy = 1; }
    if (p.dance > 0) add(() => { glow(ctx, x, y - 8, 44, '#c8a0ff', 0.5 * sin(p.dance / 44 * 3.14)); });
    drawHero(ctx, H, o); if (p.stun > 6) for (let i = 0; i < 3; i++) { const q = frame * 0.14 + i * 2.09; star5(x + cos(q) * 9, y - 25 + sin(q) * 2.6, 2.4, '#ffe070'); }
    const f = s.eff.frog; if (f) { if (Math.abs(cos(a)) > 0.3) hero.fs = cos(a) > 0 ? -1 : 1; const side = hero.fs ?? -1; hero.fx = (hero.fx ?? p.x - 16) + ((p.x + side * 16) - (hero.fx ?? p.x)) * 0.07; hero.fy = (hero.fy ?? p.y + 5) + ((p.y + 5) - (hero.fy ?? p.y)) * 0.09; const mv = Math.hypot(p.x - hero.fx, p.y - hero.fy) > 19; shadow(ctx, hero.fx, hero.fy + 3, 4.6, 1.8, 0.4); drawFrog(ctx, hero.fx, hero.fy + 3, { face: p.x >= hero.fx ? 1 : -1, hop: mv ? (frame % 20) / 20 : 0, f: frame, scale: 0.72, mood: s.over === 'win' ? 'happy' : '' }); }
  }
  function goal(s) { // 社の灯: 石畳・小さな玉垣・しめ縄と灯
    const { x, y } = s.goalP, sx = goalShake ? (Math.random() - 0.5) * 3 : 0, k = clamp01(s.lives / s.maxLives); ctx.save(); ctx.translate(x + sx, y);
    shadow(ctx, 0, 8, 22, 8, 0.45); oval(ctx, 0, 7, 19, 8.4); body(ctx, '#a8a89c', -1, 16, { hi: 0.4, lo: 0.4, lw: 0.8 }); oval(ctx, 0, 5.6, 14, 5.6); body(ctx, '#c4c2b4', 0, 12, { hi: 0.35, lo: 0.25, lw: 0.6 });
    for (const q of [-1, 1]) { rr(ctx, q * 15 - 1.4, -8, 2.8, 17, 0.8); body(ctx, '#d8452c', -8, 9, { lw: 0.6 }); rr(ctx, q * 15 - 2, -10, 4, 2.6, 0.8); body(ctx, '#3a2420', -10, -7, { lw: 0.5 }); }
    drawGuideLamp(ctx, 0, 6, 1.06, s.over === 'lose' ? 0 : 0.35 + 0.65 * k, 'niwa', frame);
    ctx.beginPath(); ctx.moveTo(-15, -6); ctx.quadraticCurveTo(0, 2, 15, -6); stroke(ctx, '#6a4a1c', 2.4); ctx.beginPath(); ctx.moveTo(-15, -6); ctx.quadraticCurveTo(0, 2, 15, -6); stroke(ctx, '#ecd890', 1.5); for (const q of [-9, -3, 3, 9]) { const yy = -2.4 - Math.abs(q) * 0.12; poly(ctx, [q, yy, q + 2.4, yy + 0.4, q + 1.3, yy + 2.6, q + 2.9, yy + 2.9, q + 0.6, yy + 6.2, q + 1, yy + 3.6, q - 0.5, yy + 3.2]); ctx.fillStyle = '#ffffff'; ctx.fill(); stroke(ctx, 'rgba(90,80,110,0.6)', 0.3); }
    if (s.endless) yoru.eaves(ctx, frame); ctx.restore(); if (goalShake) glow(ctx, x, y - 6, 38, '#ff3c2c', goalShake / 24);
  }
  function bush(b) { // 実を隠した茂み: 揺れて、ときどき光る
    const w = b.sh ? sin(b.sh * 1.3) * b.sh * 0.14 : sin(frame * 0.03) * 0.3; shadow(ctx, b.x, b.y + 6, 12, 4.4, 0.45); ctx.save(); ctx.translate(b.x + w, b.y);
    for (const [x, y, r, c] of [[-6, 2, 6.4, '#3f8c3c'], [6, 2, 6.6, '#3a8438'], [0, -2, 8, '#54a848'], [-3, 3.6, 5.4, '#62b650'], [4, 4, 5, '#5cb04c']]) { blob(ctx, Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, q = r * (0.92 + hash(i, r * 10 | 0, 5) * 0.18); return [x + cos(a) * q, y + sin(a) * q * 0.86]; }).flat()); body(ctx, c, y - r, y + r, { hi: 0.42, lo: 0.42, lw: 0.7 }); }
    for (let i = 0; i < 6; i++) { oval(ctx, -9 + i * 3.6, -3 + (i * 5) % 9, 1); ctx.fillStyle = '#ffe9a0'; ctx.fill(); } ctx.restore(); const k = Math.max(0, sin(frame * 0.045)); add(() => glow(ctx, b.x + 2, b.y - 4, 11, '#ffe890', 0.55 * k)); if (k > 0.9) P({ x: b.x + (Math.random() - 0.5) * 14, y: b.y - 6, vy: -0.4, life: 20, color: '#fff4c0', size: 1.2, add: true });
  }
  function shell(q) { // 転がる殻
    const X = q.x, Y = q.y - 1, a = -q.t * 0.42; for (let i = 4; i > 0; i--) glow(ctx, X + cos(q.ang) * i * q.v * 1.5, Y + sin(q.ang) * i * q.v * 1.5, 9 - i, '#ffe0a0', 0.4 - i * 0.07); shadow(ctx, X, Y + 5, 7, 3, 0.45); ctx.save(); ctx.translate(X, Y); ctx.rotate(a);
    const pill = q.id === 'pill'; oval(ctx, 0, 0, 6.4); body(ctx, pill ? '#7c8098' : '#d07a42', -6.4, 6.4, { hi: 0.5, lo: 0.4, lw: 0.9 });
    if (pill) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-7, 0, 3.4 + i * 2.9, -0.95, 0.95); ctx.strokeStyle = 'rgba(24,26,44,0.6)'; ctx.lineWidth = 0.8; ctx.stroke(); } else { ctx.beginPath(); for (let i = 0; i <= 34; i++) { const t = i * 0.42, r = 5.3 - i * 0.15; ctx[i ? 'lineTo' : 'moveTo'](cos(t) * r, sin(t) * r); } ctx.strokeStyle = '#ffe0b4'; ctx.lineWidth = 1.2; ctx.stroke(); } ctx.restore();
    if (q.t % 3 === 0) P({ x: X, y: Y + 5, vx: cos(q.ang) * 0.6 + (Math.random() - 0.5) * 0.6, vy: -0.5, g: 0.04, life: 18, color: '#d8c090', size: 1.5 });
  }
  function star(x, y) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.571 + i * 0.628, r = i % 2 ? 1.5 : 3.4; ctx[i ? 'lineTo' : 'moveTo'](x + cos(a) * r, y + sin(a) * r); } ctx.closePath(); ctx.fillStyle = '#ffe070'; ctx.fill(); stroke(ctx, '#7a4a10', 0.5); }
  function drawEnemy(e) {
    const X = snap(e.x), Y = snap(e.y), wild = e === bossNow; if (wild) { rage.set(e.id, e.hp < e.maxHp / 2); rage.back(ctx, X, Y - 12, 30, frame); }
    bugBack(ctx, e, frame); if (e.lead) { ctx.save(); ctx.translate(X, Y); ctx.scale(1.4, 1.4); ctx.translate(-X, -Y); drawBug(ctx, e, frame, P); ctx.restore(); } else drawBug(ctx, e, frame, P); bugFront(ctx, e, frame); if (e.id === 'slug' && (e.act === 'curl' || e.act === 'slide' || e.act === 'topple')) { const to = e.act === 'topple';
      if (e.act === 'slide' && frame % 2 === 0) P({ x: X - cos(e.ang) * 14, y: Y + 5, vx: -cos(e.ang) * 0.8 + (Math.random() - 0.5), vy: -0.5 - Math.random() * 0.5, g: 0.06, life: 22, color: Math.random() < 0.5 ? '#d8f0c0' : '#ffffff', size: 1.8 }); if (to && e.at > 14) for (let i = 0; i < 3; i++) { const a = frame * 0.11 + i * 2.094; star(X + cos(a) * 13, Y - 19 + sin(a) * 3.6); }
      if (!to) for (let i = 0; i < SLIDE_CUTS; i++) { oval(ctx, X - 9 + i * 9, Y - 40, 2.9); ctx.fillStyle = i < e.cut ? '#ffe070' : 'rgba(30,14,20,0.75)'; ctx.fill(); stroke(ctx, '#fff4d8', 0.8); } }
    if (wild) rage.front(ctx, X, Y - 12, 28, frame);
    if (e.under) return; if (e.rage) add(() => glow(ctx, X, Y, 24, '#ff5030', 0.3 + 0.1 * sin(frame * 0.2)));
    if (th.dark && !e.boss) for (const q of [-1, 1]) { const c = cos(e.ang), n = sin(e.ang), hx = X + c * (e.r + 0.6) - n * q * 1.7, hy = Y + n * (e.r + 0.6) + c * q * 1.7; glow(ctx, hx, hy, 3.4, '#ff6048', 0.8); }
    if (e.poison > 0 && frame % 10 === 0) P({ x: X + (Math.random() - 0.5) * 6, y: Y - 2, vy: -0.4, life: 16, color: 'rgba(200,120,240,0.8)', size: 1 }); if (e.slowNow > 0 && frame % 14 === 0) P({ x: X + (Math.random() - 0.5) * 6, y: Y + 2, vy: 0.1, life: 14, color: '#e8d090', size: 1 });
    if (e.hp < e.maxHp && !e.boss) { const w = 13, h = 2, y = Y - e.r - (e.fly ? 11 : 7), k = Math.max(0, e.hp / e.maxHp), c = k > 0.5 ? '#7ee04a' : k > 0.25 ? '#ffc83a' : '#ff6a3a'; rr(ctx, X - w / 2 - 0.7, y - 0.7, w + 1.4, h + 1.4, 1.4); ctx.fillStyle = 'rgba(30,18,8,0.88)'; ctx.fill(); if (k > 0) { rr(ctx, X - w / 2, y, Math.max(0.8, w * k), h, 0.9); ctx.fillStyle = c; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(X - w / 2, y + 0.2, w * k, 0.6); } }
  }
  function mySlash(l) { // 三日月の太刀筋
    const k = l.t / l.life, a0 = l.ang + l.d * (-1.7 + Math.min(1, k * 2.2) * 2.9), w = (l.n === 2 ? 2.7 : 2) * (1 - k * 0.35), R = l.r + 3, al = 1 - k ** 2; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(l.x, l.y); ctx.scale(1, 0.86);
    for (const [r0, c, q] of [[0.5, '#ff7a30', 0.5], [0.64, '#ffd070', 0.75], [0.82, '#ffffff', 1]]) { ctx.beginPath(); const N = 14; for (let i = 0; i <= N; i++) { const a = a0 - l.d * w * (i / N); ctx[i ? 'lineTo' : 'moveTo'](cos(a) * R, sin(a) * R); } for (let i = N; i >= 0; i--) { const a = a0 - l.d * w * (i / N), r = R * (1 - (1 - r0) * Math.pow(1 - i / N, 0.8) * (i / N < 0.06 ? i / N / 0.06 : 1)); ctx.lineTo(cos(a) * r, sin(a) * r); } ctx.closePath(); ctx.fillStyle = css(c, al * q * 0.8); ctx.fill(); }
    ctx.restore();
  }
  function spark(q) { const k = 1 - q.t / q.life; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.color; for (let i = 0; i < 2; i++) { ctx.rotate(1.57); poly(ctx, [-q.size * 1.3, 0, 0, -1.2 * k, q.size * 1.3, 0, 0, 1.2 * k]); ctx.fill(); } glow(ctx, 0, 0, q.size, '#ffd890', k * 0.8); ctx.restore(); }
  function drawLine(l) {
    const k = 1 - l.t / l.life, add = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
    if (l.kind === 'slash') { const r = l.r * (0.72 + 0.28 * (1 - k)); ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.ang); ctx.beginPath(); ctx.arc(0, 0, r, -1.15, 1.15); ctx.quadraticCurveTo(r * 0.72, 0, r * Math.cos(-1.15), r * Math.sin(-1.15)); ctx.closePath(); const q = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r); q.addColorStop(0, 'rgba(190,255,130,0)'); q.addColorStop(1, `rgba(246,255,214,${0.95 * k})`); ctx.fillStyle = q; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, r, -1.1, 1.1); stroke(ctx, `rgba(255,255,255,${k})`, 1.4 * k + 0.3); ctx.restore(); return; }
    if (l.kind === 'web') {
      const ext = Math.min(1, l.t / 4), x2 = l.x + (l.x2 - l.x) * ext, y2 = l.y + (l.y2 - l.y) * ext; for (const [w, a] of [[2.6, 0.3], [0.9, 1]]) { ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.quadraticCurveTo((l.x + x2) / 2, (l.y + y2) / 2 + 3 * k, x2, y2); stroke(ctx, `rgba(248,250,255,${a * k})`, w); }
      if (ext >= 1) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const q = i * 0.7854; ctx.moveTo(x2, y2); ctx.lineTo(x2 + Math.cos(q) * 8, y2 + Math.sin(q) * 8); } for (const r of [3.4, 6.6]) for (let i = 0; i <= 8; i++) { const q = i * 0.7854; ctx[i ? 'lineTo' : 'moveTo'](x2 + Math.cos(q) * r, y2 + Math.sin(q) * r); } stroke(ctx, `rgba(255,255,255,${k})`, 0.6); }
    } else if (l.kind === 'tongue') {
      const ext = l.t < 3 ? l.t / 3 : 1 - (l.t - 3) / (l.life - 3), x2 = l.x + (l.x2 - l.x) * ext, y2 = l.y + (l.y2 - l.y) * ext;
      for (const [w, c] of [[3.4, '#7a1c34'], [2.3, '#ff6a8c'], [0.8, '#ffc0cc']]) { ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(x2, y2); stroke(ctx, c, w); } oval(ctx, x2, y2, 2.6); body(ctx, '#ff7a98', y2 - 2.6, y2 + 2.6, { hi: 0.5, lw: 0.6 });
    } else add(() => { for (const [w, c, a] of [[l.w * 2 + 8, '#ff9a20', 0.28], [l.w * 1.3 + 3, '#ffd84a', 0.6], [l.w * 0.6 + 0.8, '#ffffff', 1]]) { ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(l.x2, l.y2); stroke(ctx, css(c, a * k), w * (0.5 + 0.5 * k)); } glow(ctx, l.x2, l.y2, 16 + l.w * 2, '#fff0a0', k); glow(ctx, l.x, l.y, 12, '#fff0a0', k * 0.8); });
  }
  function drawPart(q, him) {
    const a = (1 - q.t / q.life) * (q.ring || q.rain ? 1 : faceK(him, q.x, q.y)); if (a <= 0) return;
    if (q.ring) { ctx.globalAlpha = a; oval(ctx, q.x, q.y, q.size + q.t * (q.grow || 1)); ctx.strokeStyle = q.color; ctx.lineWidth = 0.5 + 2 * a; ctx.stroke(); ctx.globalAlpha = 1; return; }
    if (q.rain) { ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 1.5, q.y - q.vy * 1.6 - 2); ctx.strokeStyle = q.color; ctx.lineWidth = 0.6; ctx.stroke(); return; }
    if (q.leaf) { ctx.save(); ctx.globalAlpha = Math.min(1, a * 4) * 0.95; ctx.translate(q.x + Math.sin(q.t * 0.05 + q.x * 0.01) * 4, q.y); ctx.rotate(q.t * 0.04); ctx.scale(0.9, 0.35 + 0.55 * Math.abs(Math.sin(q.t * 0.06))); if (th.fallen) maple(ctx, q.color); else { oval(ctx, 0, 0, 2.6, 1.2); ctx.fillStyle = q.color; ctx.fill(); } ctx.restore(); return; }
    ctx.globalAlpha = Math.min(1, a * 1.8); if (q.add) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, q.x, q.y, q.size * 3, '#ffe28a', a); ctx.restore(); }
    oval(ctx, q.x, q.y, q.size * (0.42 + 0.34 * a)); ctx.fillStyle = q.color; ctx.fill(); ctx.globalAlpha = 1;
  }
  function makeTufts(s) { const q = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { if (s.grid[r][c] !== 0 || hash(c, r, 501) > 0.5) continue; q.push([OX + c * T + 3 + hash(c, r, 502) * 10, OY + r * T + 7 + hash(c, r, 503) * 8, hash(c, r, 504)]); } return q; }
  function drawGrass(s) {
    const t = frame * 0.05; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { ctx.beginPath(); for (const [x, y, h] of tufts) { if (s.grid[Math.floor((y - OY) / T)][Math.floor((x - OX) / T)] !== 0) continue; const sw = Math.sin(t + x * 0.05 + y * 0.03) * 1.5, L = 3.6 + h * 2.4; for (let i = k; i < 6; i += 3) { const a = (i - 2.5) * 0.9; ctx.moveTo(x + a * 0.5, y); ctx.quadraticCurveTo(x + a * 0.8, y - L * 0.5, x + a * 1.5 + sw, y - L * (1 - Math.abs(i - 2.5) * 0.12)); } } ctx.strokeStyle = [dark(th.g[1], 0.38), css(th.g[1]), css(th.g[2])][k]; ctx.lineWidth = 0.75; ctx.stroke(); } ctx.lineCap = 'butt';
  }
  function drawLight(s, X, Y) {
    if (!th.dark) return; const p = s.p;
    lctx.setTransform(LS, 0, 0, LS, 0, 0); lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, CW, CH); lctx.fillStyle = `rgba(8,12,44,${th.dark + 0.16})`; lctx.fillRect(0, 0, CW, CH); lctx.globalCompositeOperation = 'destination-out';
    const L = (x, y, r, a) => glow(lctx, X(x), Y(y), r, '#000000', a); L(p.x, p.y - 6, s.eff.lamp ? 92 : 54, 0.95); L(p.x, p.y - 6, 40, 0.6); for (const t of s.towers) L(t.x, t.y, t.id === 'lens' ? 60 : 44, 0.8); L(s.goalP.x, s.goalP.y - 8, 66, 0.95); for (const l of lines) if (l.kind === 'beam') L(l.x2, l.y2, 34, 0.8); for (const q of s.bolts) L(q.x, q.y, 30, 0.8); for (const q of s.fruits) L(q.x, q.y, 26, 0.8); if (s.boss) L(s.boss.x, s.boss.y, 46, 0.8); if (s.bush) L(s.bush.x, s.bush.y, 20, 0.5); if (s.st.river) { for (let i = 0; i < LAMPN; i++) { const [x, y] = lampAt(s.st, frame, i); L(x, y, 34, 0.85); } for (const b of s.bridges) L(b.x, b.y, 40, 0.6); } if (p.dance > 0) L(p.x, p.y, 180, 0.8); if (s.endless) yoru.lights(s, L, frame); for (const e of s.enemies) if (vis(e.x, e.y) && !e.under) L(e.x, e.y - 2, e.r * 2.8, 0.66); // 虫のまわりの月明かり: 柄まで見えて、どの虫か見分けられる
    ctx.drawImage(light, 0, 0, CW, CH);
    add(() => { glow(ctx, X(p.x), Y(p.y) - 8, 60, '#ffb060', 0.2); for (const t of s.towers) glow(ctx, X(t.x), Y(t.y) + 2, 26, t.id === 'lens' ? '#ffc850' : '#7ab0ff', 0.16); glow(ctx, X(s.goalP.x), Y(s.goalP.y) - 10, 52, '#a0e060', 0.3); }); if (s.endless) yoru.glows(ctx, s, X, Y, frame, rayM.c);
  }
  // ---------- 画面のしるし（寄せる前の座標） ----------
  const lab = (t, x, y, px, col, al = 'center') => { ctx.font = `bold ${px}px ${FONT}`; ctx.textAlign = al; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(22,10,14,0.92)'; ctx.lineWidth = px * 0.3; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); };
  function arrows(s, ox, oy) { // 画面の外の大事なもの
    const go = (x, y, col, t) => { const X = (x - ox) * Z, Y = (y - oy) * Z; if (X > 10 && X < 470 && Y > 36 && Y < 250) return; const cx = 240, cy = 140, a = Math.atan2(Y - cy, X - cx), k = Math.min(Math.abs(196 / (cos(a) || 1e-6)), Math.abs(92 / (sin(a) || 1e-6))), px = cx + cos(a) * k, py = cy + sin(a) * k, b = 1 + sin(frame * 0.2) * 0.1; ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.scale(b, b); poly(ctx, [9, 0, -5, -6.4, -2, 0, -5, 6.4]); body(ctx, col, -6, 6, { hi: 0.5, lw: 0.9 }); ctx.restore(); if (t) lab(t, px - cos(a) * 13, py - sin(a) * 11 + 2.4, 6.6, '#fff4dc'); };
    let near = null; for (const e of s.enemies) { const r = s.paths[e.path].total - e.d; if (e.id === 'gold') go(e.x, e.y, '#ffd84a', '金'); else if (r < 130 && (!near || r < near.r)) near = { r, e }; } if (near) go(near.e.x, near.e.y, '#ff5a40', '灯'); if (s.boss && (!near || near.e !== s.boss)) go(s.boss.x, s.boss.y, '#ff8a40', '主'); for (const q of s.fruits) go(q.x, q.y, '#ff9ac0', '実');
  }
  let mapM = null;
  function map(s, ox, oy) {
    const k = 2.75, W = COLS * k, HH = ROWS * k, X = 474 - W, Y = 57; if (!mapM) { mapM = mk(W, HH); const g = mapM.g; g.fillStyle = css(th.g[0]); g.fillRect(0, 0, W, HH); g.lineCap = g.lineJoin = 'round'; if (s.st.river) { g.beginPath(); riverLine(s.st.river).forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x - OX) / T * k, (y - OY) / T * k)); g.strokeStyle = '#4c8cd0'; g.lineWidth = k * 0.9; g.stroke(); } for (const [w, c] of [[k * 1.15, th.s[0]], [k * 0.8, th.s[2]]]) for (const q of s.st.paths) { g.beginPath(); q.forEach(([c1, r], i) => g[i ? 'lineTo' : 'moveTo']((c1 + 0.5) * k, (r + 0.5) * k)); g.strokeStyle = css(c); g.lineWidth = w; g.stroke(); } }
    const tk = thinTo('map', under(s, ox, oy, X - 2, Y - 2, X + W + 2, Y + HH + 2)); ctx.save(); ctx.globalAlpha = 0.86 * tk; rr(ctx, X - 2, Y - 2, W + 4, HH + 4, 2.4); ctx.fillStyle = 'rgba(20,10,18,0.9)'; ctx.fill(); stroke(ctx, 'rgba(226,180,96,0.8)', 0.6); ctx.drawImage(mapM.c, X, Y, W, HH); const mx = x => X + (x - OX) / T * k, my = y => Y + (y - OY) / T * k; ctx.globalAlpha = tk < 1 ? 0.35 + 0.65 * tk : 1; ctx.beginPath(); ctx.rect(X, Y, W, HH); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 0.5; ctx.strokeRect(mx(ox), my(oy), CW / T * k, CH / T * k); const dot = (x, y, r, c) => { oval(ctx, mx(x), my(y), r); ctx.fillStyle = c; ctx.fill(); };
    for (const t of s.towers) dot(t.x, t.y, 1.1, '#b8f080'); dot(s.goalP.x, s.goalP.y, 2 + sin(frame * 0.1) * 0.3, goalShake && frame % 8 < 4 ? '#ff4030' : '#ffe060'); for (const e of s.enemies) if (e.id !== 'gold') dot(e.x, e.y, e.boss ? 2 : 0.9, '#ff5040'); else dot(e.x, e.y, 1.4, '#ffe860'); if (s.saso && (s.saso.lit || s.saso.hot || (canLight(s) && frame % 40 < 28))) dot(s.saso.x, s.saso.y, 1.5, LIT); if (s.sui) { if (gateReady(s.sui)) { if (frame % 40 < 28) dot(s.sui.x, s.sui.y, 1.7, '#8ce4ff'); } else if (s.sui.d >= 0) { const [x, y] = flowPos(s.sui, s.sui.d); dot(x, y, 1.9, '#e8fbff'); } } if (s.bush && frame % 60 < 40) dot(s.bush.x, s.bush.y, 1.2, '#ffa0c8'); dot(s.p.x, s.p.y, 1.8, '#ffffff'); dot(s.p.x, s.p.y, 1.2, '#ff8a30'); ctx.restore();
  }
  // つぎの波の顔ぶれ（地図の下）。飛ぶ虫には「飛」、かかしや蜂の針が通りにくい虫には「殻」
  function ahead(s) {
    const L = nextWave(s); if (!L) return; const lit = s.saso && s.saso.lit && !L.some(q => q.lord), X = 400.5, W = 75.5, Y = 106, HH = 29, n = Math.max(3, L.length), cw = (W - 5) / n; ctx.save(); ctx.globalAlpha = (s.calm ? 0.94 : 0.62) * thin.map; rr(ctx, X, Y, W, HH, 2.4); ctx.fillStyle = 'rgba(20,10,18,0.86)'; ctx.fill(); stroke(ctx, lit ? LIT : 'rgba(226,180,96,0.7)', lit ? 1.1 : 0.6); lab(lit ? 'つぎは大群れ' : 'つぎの波', X + 3.6, Y + 7.2, 5.8, lit ? '#ecc8ff' : '#ffe0a8', 'left');
    L.forEach((q, i) => { const cx = X + 2.5 + cw * (i + 0.5), cy = Y + 18.6; if (q.lord) { oval(ctx, cx, cy, 6.6); ctx.fillStyle = '#8a1e26'; ctx.fill(); stroke(ctx, '#ffb070', 0.8); lab('主', cx, cy + 3, 8, '#fff0d8'); return; } ctx.save(); ctx.translate(cx, Y + 15.4); ctx.scale(0.74, 0.74); drawBug(ctx, { id: q.id, x: 0, y: 0, r: ENEMIES[q.id].r, fly: true, ang: 0, wob: 0, flash: 0, curl: 0, hp: 1, maxHp: 1 }, 9, () => {}); ctx.restore(); lab('×' + q.n, cx + cw / 2 - 1, Y + HH - 1.8, 6.6, '#fff4e0', 'right'); const m = q.fly ? ['飛', '#8fdcff'] : q.hard ? ['殻', '#e8c898'] : null; if (m) { rr(ctx, cx - cw / 2 + 0.6, Y + 9.8, 6.8, 6.8, 1.4); ctx.fillStyle = m[1]; ctx.fill(); ctx.font = `bold 5.4px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#241018'; ctx.fillText(m[0], cx - cw / 2 + 4, Y + 15.2); } }); ctx.restore();
  }
  const faces = {}, face = id => faces[id] || (faces[id] = (() => { const m = mk(32, 32, 4); m.g.translate(16, 16); m.g.scale(0.8, 0.8); drawTower(m.g, { id, x: 0, y: 0, lv: 1, ang: 0.6, anim: 0, cd: 0, kills: 0 }, 0); return m.c; })());
  // 主・こよみが番人の札や地図の下に入る間だけ、その札をうすくする
  const thin = { bar: 1, map: 1 }; const under = (s, ox, oy, x0, y0, x1, y1) => { const hit = (x, y, r, up) => { const X = (x - ox) * Z, Y = (y - oy) * Z; return X + r > x0 && X - r < x1 && Y > y0 && Y - up < y1; }; return hit(s.p.x, s.p.y, 9, 26) || (s.boss && !s.boss.dead && hit(s.boss.x, s.boss.y, 24, 52)); };
  const thinTo = (k, on) => { thin[k] += ((on ? 0.3 : 1) - thin[k]) * 0.16; if (Math.abs(thin[k] - 1) < 0.02 && !on) thin[k] = 1; return thin[k]; };
  function bar(s) { // 番人の札（左）
    const [x, , w, h] = BAR; TOWER_KEYS.forEach((id, i) => { const y = 45 + i * (h + 2), on = s.sel === i, ok = s.dew >= TOWERS[id].cost; ctx.save(); const al = thin.bar * (on ? 1 : 0.86); ctx.globalAlpha = al; rr(ctx, x, y, w, h, 3); const q = ctx.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, on ? '#fff0c8' : 'rgba(44,24,32,0.9)'); q.addColorStop(1, on ? '#e8c080' : 'rgba(22,10,20,0.9)'); ctx.fillStyle = q; ctx.fill(); stroke(ctx, on ? '#ff8a40' : 'rgba(226,180,96,0.55)', on ? 1.5 : 0.6); if (!ok) ctx.globalAlpha *= 0.45; ctx.drawImage(face(id), x + w / 2 - 16, y + 11.4 - 16, 32, 32); ctx.globalAlpha = 0.35 + 0.65 * thin.bar; lab(String(TOWERS[id].cost), x + w - 2, y + h - 1.6, 6.4, ok ? '#c8f4ff' : '#e0988a', 'right'); lab(String(i + 1), x + 2.6, y + 7.4, 5.6, on ? '#fff' : '#d8c8a8', 'left'); ctx.restore(); });
    if (selT > 0 || (s.calm && !s.wave)) { const d = TOWERS[TOWER_KEYS[s.sel]], y = 45 + s.sel * (h + 2); ctx.save(); ctx.globalAlpha = selT ? Math.min(1, selT / 20) : 0.95; ctx.font = `bold 6.6px ${FONT}`; const W = ctx.measureText(d.desc).width + 12; rr(ctx, x + w + 4, y + 1, W, 22, 3); ctx.fillStyle = 'rgba(28,14,24,0.9)'; ctx.fill(); stroke(ctx, 'rgba(226,180,96,0.8)', 0.6); lab(d.name, x + w + 10, y + 10, 7.4, '#ffd98a', 'left'); lab(d.desc, x + w + 10, y + 19, 6.6, '#fff4e0', 'left'); ctx.restore(); }
  }
  void maple; void lite; void dark; void flame; void reach; void ENEMIES; void wind;
  return { rankUp: s => (s.endless ? yoru.tick(s, frame) : 0), cam, draw, tick, onFx, slotAt: (x, y) => (x < BAR[0] || x > BAR[0] + BAR[2] || y < BAR[1] || y > BAR[1] + 5 * (BAR[3] + 2) ? 0 : 1 + Math.floor((y - BAR[1]) / (BAR[3] + 2))), toScreen: (x, y) => [(x - (eye2.on ? eye2 : cam).x) * Z, (y - (eye2.on ? eye2 : cam).y) * Z] };
}
