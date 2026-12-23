// render.js — 掘り場の絵: 地層・こよみ・明かり・粒。480×270 の画面に Z 倍へ寄せて描く（ここでの座標は寄る前のます目の単位）
import { beat, arrows } from './tellview.js';
import { playerRow, lightR, target, FALL_SHAKE, FOOD_SUB } from './sim.js';
import { drawYado, yadoTell } from './yadoview.js';
import { drawKomori, komoriTell } from './komoriview.js';
import { drawMukade, mukadeTell } from './mukadeview.js';
import { createWall } from './okukabe.js';
import { T, W, H, SURF, VW, VH, Z, AIR, DIRT, ROCK, ORE, GAS, LAVA, CORE, WALL, TREASURE, HARD, SEAL, ORES, dep } from './data.js';
import { SS, css, glow, puff, shadow, oval, rr, poly, body, stroke, h2, blob, ball, flame, clamp01 } from '../../core/art.js';
import { drawWinds } from './urasoil.js';
import { createSoil, lavaTile, rockSprite, soilAt, gem } from './soil.js';
import { drawFest } from './festview.js';
import { drawFlyer } from './flyers.js';
import { tobiBack, embers } from './tobiview.js';
import { drawFolk, drawWorm, drawHoleDeco, drawSpring, drawDepot, drawBell } from './crew.js';
import { drawSky, drawTree, drawHouse, drawFlowerBed, drawBench, drawFlags, drawNobori, drawPine, kawara } from './village.js';
import { newHero, drawHero, ghostHero, feelBy } from '../../hero.js';
import { createFalls } from '../../foefall.js';
import { createRage } from '../../rage.js';
import { layText, textW } from '../../core/seat.js';
import { drawFruit, drawFrog, drawFood } from '../../things.js';
import { createBuried } from './buried.js';
import { hallBack, drawWeak } from './bellhall.js';
import { drawYoko, yokoLights, sporesOf } from './yokoview.js';
import { drawDial, shineDial } from './hidokeiview.js';
import { canDial } from './hidokei.js';
import { cartBack, cartFront, rails, fireRails, parked } from './cartview.js';

const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const LS = 0.8, FONT = '"BIZ UDPGothic","Hiragino Maru Gothic ProN","Yu Gothic UI","Meiryo",sans-serif', HERO = 0.56;
const rgb = (a, m = 1) => css([Math.min(255, a[0] * m), Math.min(255, a[1] * m), Math.min(255, a[2] * m)]), dirt = r => rgb(soilAt(dep(r))[2], 1.1);

// できごと → こよみの気持ち（顔と、その長さ）
const FEELS = { cartOn: ['joy', 200], cartEnd: ['joy', 70], polish: ['joy', 60], suzu: ['joy', 90], fruit: ['joy', 90], geode: ['joy', 60], cave: ['wow', 50], vein: ['joy', 60], quake: ['worry', 70], lava: ['wow', 40], boss: ['wow', 70], bossHit: ['happy', 40], gasLit: ['wow', 40], ready: ['happy', 40], oil: ['happy', 36] };
export function createRenderer(g) {
  const soil = createSoil(), buried = createBuried(), wall = createWall(), cam = { x: 0, y: 0, shake: 0, sx: 0, sy: 0, on: false }, hero = newHero(); let parts = [], floats = [], rings = [], slashes = [], trail = [], track = [], flash = 0, flashC = '#fff0be', glint = 0, winT = 0;
  const dark = document.createElement('canvas'); dark.width = Math.ceil(VW * LS); dark.height = Math.ceil(VH * LS); const dg = dark.getContext('2d');
  const add = f => { g.save(); g.globalCompositeOperation = 'lighter'; f(); g.restore(); };
  // 字の下端がこれより上へ行くと、左上の体力・持ち物や右上の札に重なる
  const ceil = (s, x, hw) => (x + hw > 230 ? 42 : x - hw < 128 ? 31 : s.boss ? 26 : 12);
  const label = (t, x, y, px, col, al = 'center') => { g.font = `bold ${px}px ${FONT}`; g.textAlign = al; g.lineJoin = 'round'; g.strokeStyle = 'rgba(28,12,10,0.92)'; g.lineWidth = px * 0.3; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
  const P = (x, y, n, col, sp = 1.5, life = 30, grav = 0.08, k = '') => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.4, life, max: life, col, grav, k, r: 0.5 + Math.random() * 0.6, a: Math.random() * 6 }); } };
  const ringAt = (x, y, col, life = 26, v = 2) => rings.push({ x, y, r: 3, life, max: life, col, v });
  const say = (x, y, text, col, big) => floats.push({ x, y, text, col, big, life: big ? 90 : 56, max: big ? 90 : 56, age: 0 });
  const shake = v => { cam.shake = Math.max(cam.shake, v); };

  const foefall = createFalls(), rage = createRage(VW, VH);
  function onFx(s, e) {
    const p = s.p; feelBy(FEELS, e.t);
    switch (e.t) {
      case 'cartOn': shake(4); say(e.x, e.y - 20, '出発進行！', '#ffe28a', true); ringAt(e.x, e.y, '#ffd080', 28, 2.4); track.push({ x: e.x, y: e.y + 6, t: 0, life: 100, cut: true }); break;
      case 'cartRun': track.push({ x: e.x, y: e.y, t: 0, life: 100 }); shake(1.7); for (let i = 0; i < 2; i++) parts.push({ x: e.x, y: e.y, vx: -e.d * (1 + Math.random() * 2), vy: -Math.random() * 1.6, life: 18, max: 18, col: i ? '#ffd060' : '#ff9030', grav: 0.08, k: 'g', r: 0.6, a: 0 }); break;
      case 'cartTurn': shake(7); say(e.x, e.y - 18, '折り返し！', '#ffe0a0', true); ringAt(e.x, e.y, '#ffffff', 24, 2.8); P(e.x, e.y, 22, '#ffe28a', 3, 30, 0.08, 'g'); break;
      case 'cartEnd': shake(6); ringAt(e.x, e.y, '#ffd080', 34, 2.6); P(e.x, e.y, 26, '#a8643a', 2.8, 44, 0.12); P(e.x, e.y, 14, '#ffe28a', 2.6, 40, 0, 'g'); say(e.x, e.y - 22, e.n ? `お宝 ×${e.n}` : '到着', '#ffe28a', true); break;
      case 'dust': { const col = dirt(e.r); P(e.c * T + 8 + (Math.random() - 0.5) * 8, e.r * T + 4 + Math.random() * 8, 2 + (p.combo >> 1), col, 1.2 + p.combo * 0.15, 20); if (p.zen > 0) P(e.x, e.y, 3, Math.random() < 0.5 ? '#ffd060' : '#ff8030', 2.4, 16, 0.02, 'g'); break; }
      case 'break': P(e.c * T + 8, e.r * T + 8, 9, e.v === ROCK || e.v === HARD ? '#9a98a8' : e.v === ORE ? ORES[e.k].color : e.v === LAVA ? '#ff8030' : dirt(e.r), 1.8, 28); if (e.v === HARD) { P(e.c * T + 8, e.r * T + 8, 6, '#ffd890', 2, 18, 0.05, 'g'); shake(1.5); } break;
      case 'got': for (let i = 0; i < e.n + 2; i++) parts.push({ x: e.x + (Math.random() - 0.5) * 8, y: e.y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 2.4, vy: -1.4 - Math.random(), life: 44, max: 44, col: e.col, grav: 0, k: 'gem', r: 1.5 + Math.random() * 0.7, a: Math.random() * 6 }); if (e.name) { say(e.x, e.y - 8, e.name, '#ffe9a0', true); ringAt(e.x, e.y, '#ffe080'); } break;
      case 'oil': if (e.add) say(e.x, e.y - 8, `油 +${e.add}`, '#ffcf70'); P(e.x, e.y, 12, '#ffb648', 1.6, 34, 0.02, 'g'); break;
      case 'polish': say(p.x, p.y - 18, e.name, e.col, true); ringAt(p.x, p.y, e.col, 34, 2.4); ringAt(p.x, p.y, '#ffffff', 22, 1.6); P(p.x, p.y, 22, e.col, 2.4, 40, -0.02, 'g'); break;
      case 'dialArm': ringAt(e.x, e.y, '#ffcf80', 24, 1.2); P(e.x, e.y, 10, '#ffc060', 1.2, 30, 0, 'g'); break;
      case 'dial': for (let i = 0; i < 3; i++) ringAt(e.x, e.y, i % 2 ? '#ffe0a0' : '#ff9a40', 30 + i * 12, 2 + i * 0.6); for (const [x, y] of e.L) { ringAt(x, y, '#ffd070', 34, 0.7); P(x, y, 8, '#ffc060', 1.4, 36, 0, 'g'); } flash = 12; flashC = '#ff9040'; break;
      case 'yoko': P(e.x, e.y, 9, '#fff0c0', 1.2, 36, -0.01, 'g'); ringAt(e.x, e.y, '#ffe6a0', 15, 1); break;
      case 'dialGot': say(e.x, e.y - 12, `夕映え ${e.n}/${e.of}`, '#ffe0a0', false); P(e.x, e.y, 16, '#ffc060', 2, 40, 0, 'g'); ringAt(e.x, e.y, '#ffd070', 24, 1.3); break;
      case 'dialAll': say(e.x, e.y - 30, `掘りつくした！ 大根 +${e.n}`, '#ffe28a', true); for (let i = 0; i < 3; i++) ringAt(e.x, e.y, '#ffd45a', 28 + i * 12, 1.8 + i * 0.5); P(e.x, e.y, 30, '#ffe28a', 2.6, 50, 0, 'g'); break;
      case 'dialGone': P(e.x, e.y, 8, '#8a5a40', 0.8, 26, 0, 'g'); break;
      case 'suzu': say(e.x, e.y - 14, ['一の鈴', '二の鈴', '三の鈴'][e.n - 1], '#ffe28a', true); for (let i = 0; i < 3; i++) ringAt(e.x, e.y, '#ffd45a', 26 + i * 12, 1.6 + i * 0.5); P(e.x, e.y, 26, '#ffe28a', 2.4, 46, 0, 'g'); flash = 9; flashC = '#ffe6a0'; if (e.n === 3) shake(7); break;
      case 'food': P(e.x, e.y, e.rare ? 26 : 9, e.rare ? '#ffe28a' : '#fff0c0', e.rare ? 2.6 : 1.5, 34, 0, 'g'); if (e.rare) ringAt(e.x, e.y, '#ffe9a0', 34, 2.4); break;
      case 'fruit': ringAt(e.x, e.y, '#ffffff', 34, 2.4); P(e.x, e.y, 26, '#fff0c0', 2.6, 44, 0, 'g'); flash = 8; flashC = '#fff6d8'; break;
      case 'eat': P(e.x, e.y - 6, 16, '#a8ffb8', 1.2, 40, -0.03, 'g'); break;
      case 'slash': slashes.push({ x: e.x, y: e.y, d: e.d, t: 0 }); break;
      case 'dash': trail.push({ t: 0, x: e.x, y: e.y, d: e.d, n: 0 }); P(e.x, e.y + 4, 8, '#e8dccb', 1.4, 24, -0.01, 'p'); break;
      case 'quake': shake(5); break;
      case 'festGoal': shake(3); ringAt(e.x, e.y, '#ffe28a', 60, 3); P(e.x, e.y, 40, '#ffe28a', 3, 50, 0.03, 'g'); break;
      case 'quakeOre': for (const [c, r] of e.tiles) P(c * T + 8, r * T + 8, 8, e.col, 1.4, 34, 0, 'g'); break;
      case 'geode': P(e.c * T + 8, e.r * T + 8, 18, '#b080f0', 2, 38, 0.04, 'gem'); say(e.c * T + 8, e.r * T, '晶洞', '#d0b0ff', true); break;
      case 'grit': P(e.x + (Math.random() - 0.5) * 12, e.y, 2, '#8a8478', 0.4, 24, 0.12); break;
      case 'loose': shake(1.5); P(e.c * T + 8, e.r * T + T, 5, '#8a8478', 0.6, 26, 0.12); break;
      case 'rockBreak': P(e.x, e.y, e.hit ? 16 : 11, '#9a98a8', 2.2, 30, 0.14); P(e.x, e.y + 5, 5, '#b8ae9c', 1, 34, -0.01, 'p'); shake(e.hit ? 6 : 2.5); break;
      case 'gasLit': P(e.c * T + 8, e.r * T + 8, 8, '#d8ff70', 1, 14, -0.02, 'g'); break;
      case 'gasChain': ringAt(e.x, e.y, '#d8ff70', 18); P(e.x, e.y, 12, '#a8e050', 2.4, 28, 0.02, 'g'); break;
      case 'boom': P(e.x, e.y, e.big ? 26 : 18, '#ffb040', 3, 34, 0.02, 'g'); P(e.x, e.y, 9, '#8a7a78', 1.6, 50, -0.02, 'p'); shake(e.big ? 7 : 5); ringAt(e.x, e.y, '#ffd080', 20, 2.6); if (e.fest) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, v = i % 2 ? 3 : 2; parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 36, max: 36, col: ['#ff6a5a', '#ffe070', '#7ad0ff', '#ff9ad0'][i % 4], grav: 0.03, k: 'g', r: 0.9, a: 0 }); } break;
      case 'lava': P(e.x, e.y, 20, '#ff6020', 2.4, 36, 0.08, 'g'); shake(4); break;
      case 'hurt': shake(4); say(e.x, e.y - 12, `-${e.dmg}`, '#ff8a80'); break;
      case 'down': shake(7); P(e.x, e.y, 20, '#ffb45a', 2, 50, -0.01, 'g'); break;
      case 'win': shake(9); flash = 22; flashC = '#ffe6a0'; winT = 1; { const x = s.coreAt.c * T + 8, y = s.coreAt.r * T; for (let i = 0; i < 5; i++) ringAt(x, y, '#ffe28a', 40 + i * 16, 2 + i * 0.6); P(x, y, 60, '#ffe28a', 4, 80, 0.02, 'g'); P(x, y, 30, '#c0904a', 3, 60, 0.1); } break;
      case 'land': P(e.x, e.y, 6, '#d8c8b0', 1, 20, -0.01, 'p'); break;
      case 'emberOut': P(e.x, e.y, 9, '#ffb050', 1.6, 20, 0.02); break;
      case 'emberBack': ringAt(e.x, e.y, '#a8e4ff', 16); P(e.x, e.y, 10, '#c8f0ff', 2, 20, 0); break;
      case 'tobiStop': ringAt(e.x, e.y, '#ffd0a0', 18); P(e.x, e.y, 14, '#8a7a90', 2, 28, 0.1); break;
      case 'batDie': if (e.m) { const m = { ...e.m, dead: false }; foefall.add(e.x, e.y, e.x < s.p.x ? -1 : 1, g => drawFlyer(g, 0, 0, m.t, false, m.kind, m)); } ringAt(e.x, e.y, '#ffd070', 18); P(e.x, e.y, 10, e.kind === 'ishi' ? '#8ae4ff' : e.kind === 'cho' ? '#ffb050' : '#8a78b0', 1.8, 26, 0.04); if (e.kind === 'ishi') P(e.x, e.y, 8, '#6c6680', 1.4, 30, 0.08); break;
      case 'wormEat': P(e.x, e.y, 5, '#8a6440', 1.2, 22); break;
      case 'wormPoke': P(e.x, e.y, 8, '#e8a8a8', 1.8, 20); break;
      case 'pupDig': P(e.x, e.y, 3, '#c8a070', 1.2, 18); break;
      case 'soak': for (let i = 0; i < 4; i++) parts.push({ x: e.x + (Math.random() - 0.5) * 12, y: e.y - 2, vx: 0, vy: -0.5, life: 34, max: 34, col: '#a8ffb8', grav: 0, k: 'g', r: 0.7, a: 0 }); break;
      case 'dugout': say(e.x, e.y - 14, '発掘！', '#ffe080', true); for (let i = 0; i < 3; i++) ringAt(e.x, e.y, '#ffe9a0', 50 + i * 26, 3); cam.shake = Math.max(cam.shake, 3); break;
      case 'cave': say(e.x, e.y - 34, '洞窟', '#a0e8ff', true); ringAt(e.x, e.y, '#a0e8ff', 34, 2.6); break;
      case 'popEnd': say(e.x, e.y - 10, `鉱脈くずし ×${e.n}`, e.col, e.n >= 5); ringAt(e.x, e.y + 8, e.col, 26, 1.8); shake(Math.min(4, e.n * 0.5)); break;
      case 'vein': shake(2.5); say(e.x, e.y - 14, `${e.name}の鉱脈`, e.col, true); for (const [c, r] of e.tiles) { ringAt(c * T + 8, r * T + 8, e.col, 20, 1); P(c * T + 8, r * T + 8, 5, e.col, 1.6, 30, 0.03, 'g'); } break;
      case 'ready': ringAt(e.x, e.y, '#ffb45a', 34, 2); say(e.x, e.y - 18, '狐掘りができる', '#ffd08a', true); break;
      case 'zen': shake(5); flash = 8; flashC = '#ffd08a'; say(e.x, e.y - 20, '狐掘り！', '#ffc060', true); ringAt(e.x, e.y, '#ffb040', 34, 2.8); P(e.x, e.y, 30, '#ffb040', 3, 40, -0.01, 'g'); break;
      case 'boss': shake(8); break;
      case 'bonk': shake(6); ringAt(e.x, e.y, '#ffe6b0', 22, 2.4); P(e.x, e.y, 12, '#a08a78', 2.4, 34, 0.12); break;
      case 'echo': shake(4); ringAt(e.x, e.y, '#8affe0', 20, 2.6); P(e.x, e.y, 14, '#c8fff0', 2.6, 24, 0, 'g'); break;
      case 'sing': ringAt(e.x, e.y, '#ffb0e0', 16, 1.6); break;
      case 'iceHit': ringAt(e.x, e.y, '#d8f4ff', 9, 1.4); P(e.x, e.y, 10, '#c0e8ff', 2, 26, 0.12); break;
      case 'bubPop': ringAt(e.x, e.y, '#c8f4ff', 11, 1.6); P(e.x, e.y, 8, '#d8f6ff', 1.6, 18, 0, 'g'); break;
      case 'coil': shake(5); ringAt(e.x, e.y + 20, '#5ae0b8', 44, 3); break;
      case 'coilHit': shake(4); P(e.x, e.y, 12, '#ffd050', 2.4, 28, 0.08, 'g'); P(e.x, e.y, 5, '#ff8436', 2, 26, 0.08); ringAt(e.x, e.y, '#fff2c0', 18, 2.2); if (e.n > 0) say(e.x, e.y - 14, `あと${e.n}`, '#ffe28a', true); break;
      case 'ember': shake(2.4); P(e.x, e.y, 12, '#ff8a2c', 2.2, 26, 0.08, 'g'); ringAt(e.x, e.y, '#ffb060', 16, 2); break;
      case 'bossTell': P(e.x + (e.d[1] ? (Math.random() - 0.5) * 20 : 0), e.y - (e.d[1] ? 3 : 0), 4, '#b89878', 1.6, 26, 0.06); P(e.x, e.y, 1, '#c8b098', 0.8, 34, -0.01, 'p'); shake(1.6); break;
      case 'bossOut': shake(6); P(e.x, e.y, 24, '#a08068', 3, 36, 0.1); P(e.x, e.y, 6, '#c8b098', 1.6, 40, -0.01, 'p'); break;
      case 'bossHit': shake(6); ringAt(e.x, e.y, '#ffffff', 24, 2.6); P(e.x, e.y, 20, '#ffd0c8', 2.8, 30, 0.06, 'g'); say(e.x, e.y - 14, 'ひるませた', '#ffe28a', true); break;
      case 'weakChip': P(e.x, e.y, 3, '#ffe070', 2.2, 20, 0.06, 'g'); break;
      case 'weakBreak': shake(8); flash = 6; flashC = '#ffe6a0'; for (let i = 0; i < 3; i++) ringAt(e.x, e.y, i ? '#ffd45a' : '#ffffff', 22 + i * 12, 2.4 + i * 0.5); P(e.x, e.y, 22, '#94808a', 3.4, 46, 0.14); P(e.x, e.y, 22, '#ffe28a', 3, 34, 0.02, 'g'); say(e.x + (e.side || 0) * 14, e.y - 24, '割れた！', '#ffe28a', true); break;
      case 'chip': P(e.x, e.y, 3, '#c8a878', 1.8, 24, 0.12); P(e.x, e.y, 2, '#ffe6a0', 1.6, 14, 0, 'g'); break;
      case 'ring': shake(e.big ? 4 : 3); for (let i = 0; i < 3; i++) ringAt(e.x, e.y, '#ffd45a', 26 + i * 12, 2 + i * 0.6); break;
      default:
    }
    if (parts.length > 420) parts.splice(0, parts.length - 420);
  }

  function tick(s) {
    foefall.tick();
    const p = s.p, tx = Math.max(0, Math.min(W * T - VW, p.x - VW / 2 + p.face * (p.cart ? 46 : 10))); let ty = Math.max(SURF ? -46 : 0, Math.min(H * T - VH, p.y - VH * 0.46)), kx = tx; if (s.boss || s.fest) { const q = s.hall; kx = (q.c0 + q.c1 + 1) / 2 * T - VW / 2; ty = (q.r1 + 2.4) * T - VH; }
    if (!cam.on) { cam.on = true; cam.x = kx; cam.y = ty; } else { cam.x += (kx - cam.x) * 0.1; cam.y += (ty - cam.y) * 0.13; }
    if (s.quakeT > 0) shake(s.quakeT > 100 ? 3 : 1.4); cam.sx = (Math.random() - 0.5) * cam.shake; cam.sy = (Math.random() - 0.5) * cam.shake; cam.shake *= 0.85; if (cam.shake < 0.2) cam.shake = 0;
    if (s.quakeT > 0 && s.f % 4 === 0) P(cam.x + Math.random() * VW, cam.y + Math.random() * VH * 0.5, 1, '#8a8478', 0.3, 40, 0.1);
    for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; if (q.k === 'gem' && q.life < 26) { const dx = p.x - q.x, dy = p.y - 6 - q.y, d = Math.hypot(dx, dy) || 1, v = 1 + (26 - q.life) * 0.24; q.vx = dx / d * v; q.vy = dy / d * v; if (d < 6) { glint = 10; parts.splice(i, 1); continue; } } q.x += q.vx; q.y += q.vy; q.vy += q.grav; q.vx *= 0.97; if (q.k === 'g') q.vy *= 0.97; if (--q.life <= 0) parts.splice(i, 1); }
    for (let i = rings.length - 1; i >= 0; i--) { const q = rings[i]; q.r += q.v; if (--q.life <= 0) rings.splice(i, 1); }
    for (let i = floats.length - 1; i >= 0; i--) { const q = floats[i]; q.age++; q.y -= 0.24; if (--q.life <= 0) floats.splice(i, 1); }
    for (let i = slashes.length - 1; i >= 0; i--) if (++slashes[i].t > 12) slashes.splice(i, 1);
    for (let i = track.length - 1; i >= 0; i--) if (++track[i].t > track[i].life) track.splice(i, 1);
    if (p.dash > 0 && s.f % 2 === 0) trail.push({ t: 0, x: p.x, y: p.y, d: p.face, n: s.f >> 1 }); for (let i = trail.length - 1; i >= 0; i--) if (++trail[i].t > 14) trail.splice(i, 1);
    if (p.thrust && s.f % 3 === 0) parts.push({ x: p.x + (Math.random() - 0.5) * 7, y: p.y + 9, vx: (Math.random() - 0.5) * 0.5, vy: 0.7, life: 22, max: 22, col: s.f % 2 ? '#7fd0ff' : '#e0f8ff', grav: -0.02, k: 'g', r: 0.9, a: 0 });
    if (flash > 0) flash--; if (glint > 0) glint--; if (winT) winT++;
  }

  function draw(s) {
    g.setTransform(SS * Z, 0, 0, SS * Z, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const p = s.p, f = s.f + winT, ox = Math.round((cam.x + cam.sx) * 5) / 5, oy = Math.round((cam.y + cam.sy) * 5) / 5, gy = SURF * T - oy, vis = (x, y, m) => x > -m && x < VW + m && y > -m && y < VH + m;
    g.fillStyle = '#0a0610'; g.fillRect(0, 0, VW, VH); if (SURF && gy > 0) surface(s, ox, oy);
    const r0 = Math.max(0, Math.floor(oy / T)), r1 = Math.min(H - 1, Math.floor((oy + VH) / T)), c0 = Math.max(0, Math.floor(ox / T)), c1 = Math.min(W - 1, Math.floor((ox + VW) / T)), rs = Math.max(r0, SURF);
    // 溶けた岩（土の下に敷く）
    { const L = lavaTile(); for (let r = Math.max(SURF, r0 - 1); r <= Math.min(H - 1, r1 + 1); r++) for (let c = c0; c <= c1; c++) if (s.g[r * W + c] === LAVA) { const x = c * T - ox, y = r * T - oy, u = ((c * T + Math.sin(f * 0.008) * 5) % L.w + L.w) % L.w, v = ((r * T + f * 0.03) % L.h + L.h) % L.h, up = s.g[(r - 1) * W + c] === AIR ? 0 : 4; g.save(); g.beginPath(); g.rect(x - 4, y - up, T + 8, T + 4 + up); g.clip(); for (const a of [-L.w, 0, L.w]) for (const b of [-L.h, 0, L.h]) if (a - u < T + 4 && b - v < T + 4 && a - u > -L.w - 4 && b - v > -L.h - 4) g.drawImage(L.c, x + a - u, y + b - v, L.w, L.h); g.restore(); if (!up) { g.beginPath(); for (let i = 0; i <= 8; i++) g[i ? 'lineTo' : 'moveTo'](x + i * 2, y + 0.8 + Math.sin(f * 0.07 + c * 2 + i) * 0.7); stroke(g, '#fff0a0', 1.4); } } }
    soil.draw(g, s, ox, oy); wall(g, s, ox, oy, VW, VH, f); buried(g, s, ox, oy, VW, VH, f); if (s.ura) drawWinds(g, s, ox, oy, VW, VH, f, T, add);
    const star = (x, y, L, col, a) => { glow(g, x, y, L * 1.7, col, a); g.fillStyle = '#ffffff'; poly(g, [x, y - L, x + 0.5, y - 0.5, x + L, y, x + 0.5, y + 0.5, x, y + L, x - 0.5, y + 0.5, x - L, y, x - 0.5, y - 0.5]); g.fill(); };
    for (let r = rs; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const v = s.g[r * W + c], x = c * T - ox, y = r * T - oy; if (v === AIR) { const dk = deco(s, c, r); if (dk) drawHoleDeco(g, dk, x, y, hash(c + 5, r + 7), f, c); continue; }
      const k = s.sub[r * W + c], ph = (f + Math.floor(hash(r, c) * 240)) % 130;
      if ((v === ORE || v === TREASURE || (v === ROCK && k === 1)) && ph < 26) { const a = Math.sin(ph / 26 * 3.14); add(() => star(x + 4 + hash(c + 1, r) * 8, y + 4 + hash(c, r + 1) * 8, (v === ORE && k < 2 ? 2.4 : 4) * a, v === ORE ? ORES[k].color : '#fff0b0', a)); }
      if (v === DIRT && FOOD_SUB[k]) { oval(g, x + 8, y + 9, 7.4, 6.4); g.fillStyle = 'rgba(255,224,160,0.2)'; g.fill(); drawFood(g, x + 8, y + 9, 6.2, FOOD_SUB[k], f, { bob: false }); g.fillStyle = 'rgba(60,34,22,0.5)'; blob(g, [x + 1, y + 11, x + 5, y + 10.4, x + 11, y + 11.4, x + 15, y + 10.6, x + 15, y + 15.6, x + 1, y + 15.6]); g.fill(); }
      if (v === SEAL && f % 60 < 40) add(() => glow(g, x + 8, y + 8, 13, '#ffb040', 0.24 * Math.sin(f % 60 / 40 * 3.14)));
    }
    // 小部屋
    s.yoko.forEach((q, i) => drawYoko(g, q, i, ox, oy, f, vis)); if (s.camp) camp(s, ox, oy, f); if (s.dial && vis(s.dial.x - ox, s.dial.y - oy, 60)) drawDial(g, s.dial, s.dial.x - ox, s.dial.y - oy, f, clamp01(s.f / s.limit), canDial(s));
    { const d = s.spring, x = d.c0 * T - ox, y = (d.r + 1) * T - oy; if (vis(x + 40, y, 90)) drawSpring(g, x, y, f); } { const d = s.depot, x = d.c0 * T - ox, y = (d.r + 1) * T - oy; if (vis(x + 56, y, 110)) drawDepot(g, x, y, f); }
    for (const b of s.suzu) { const x = b.c * T + 8 - ox, y = (b.r + 1) * T - oy; if (vis(x, y, 60)) suzuShrine(x, y, b.got, f + b.c * 7); }
    if (s.pond) { const d = s.pond, x = d.c0 * T - ox, y = (d.r + 1) * T - oy; if (vis(x + 24, y, 70)) { rr(g, x + 1, y - 7, T * 3 - 2, 8, 2); const w = g.createLinearGradient(0, y - 7, 0, y + 1); w.addColorStop(0, '#7ae0e0'); w.addColorStop(1, '#1c5a7a'); g.fillStyle = w; g.fill(); glow(g, x + 24, y - 6, 30, '#8af0e0', 0.35); for (let i = 0; i < 3; i++) { oval(g, x + 8 + i * 16, y - 6.6, 5 + Math.sin(f * 0.04 + i), 1.1); stroke(g, 'rgba(230,255,250,0.7)', 0.5); }
      for (const q of [[6, 1], [41, -1]]) { oval(g, x + q[0], y - 7, 5.4, 1.8); body(g, '#5cb46a', y - 9, y - 5, { lw: 0.5 }); } g.beginPath(); g.moveTo(x + 36, y - 6); g.quadraticCurveTo(x + 38, y - 14, x + 36, y - 20); stroke(g, '#5cb46a', 1); for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) { g.save(); g.translate(x + 36, y - 19); g.rotate(a); oval(g, 0, -3.4, 1.7, 3.8); body(g, '#ffb0c8', -7, 1, { lw: 0.4 }); g.restore(); } if (!d.got) drawFood(g, x + 21, y - 12, 7.4, 'renkon', f); }
      if (!d.got && f % 150 < 40) { const a = Math.sin(f % 150 / 40 * 3.14); add(() => { for (const [cx0, cy0] of [[-6, 10], [54, 14], [24, -26]]) star(x + cx0, y - T + cy0 - 6, 4.4 * a, '#8af0e0', a); }); } }
    for (const b of s.fruits) { const x = b.c * T + 8 - ox, y = (b.r + 1) * T - oy; if (!vis(x, y, 40)) continue; glow(g, x, y, 14, '#9adf6a', b.got ? 0.15 : 0.4); for (const q of [-1, 1]) { blob(g, [x, y, x + q * 5, y - 4.4, x + q * 10, y - 1.8, x + q * 5, y + 0.4]); body(g, '#5ca048', y - 4, y, { lw: 0.6 }); } if (!b.got) drawFruit(g, x, y - 9 + Math.sin(f * 0.06) * 1.2, 4.4, b.kind, f); }
    for (const q of s.carts) { const x = q.c0 * T - ox, y = (q.r + 1) * T - oy; if (!vis(x + 32, y, 60)) continue; rails(g, x + 1, x + T * 4 - 1, y); if (!q.used) parked(g, q, q.c * T + 8 - ox, y, f); }
    fireRails(g, track, ox, oy, f);
    for (const v of s.caves) if (v.found && !v.done && v.got > 0.02 && !floats.some(q => q.text === '洞窟')) { const x = (v.c0 + v.w / 2) * T - ox, y0 = v.r0 * T + 5 - oy, y = Math.max(y0, ceil(s, x, 26) + 6); if (!vis(x, y0, 60)) continue; rr(g, x - 25, y - 3, 50, 6, 3); g.fillStyle = 'rgba(24,12,20,0.8)'; g.fill(); stroke(g, '#e0b060', 0.8); rr(g, x - 23.4, y - 1.5, Math.max(2, 46.8 * v.got), 3, 1.5); g.fillStyle = '#ffd45a'; g.fill(); label(`発掘 ${Math.floor(v.got * 100)}%`, x, y - 6, 7, '#ffe9b0'); }
    bellRoom(s, ox, oy, f); if (s.fest) drawFest(g, s, ox, oy, f);
    // 掘っている先のくぼみ
    if (p.drill) { const d = p.drill, x = p.x - ox, y = p.y - oy, sc = soilAt(dep(d.r))[0], px = []; for (let i = 0; i < 12; i++) { const a = i * 0.5236, q = 8.8 + hash(i, d.c * 7 + d.r) * 2.2; px.push(x + Math.cos(a) * q, y + 0.5 + Math.sin(a) * q * 0.88); } g.save(); g.beginPath(); g.rect(-4, gy, VW + 8, VH + 60); g.clip(); blob(g, px); g.fillStyle = css([sc[0] * 0.42, sc[1] * 0.42, sc[2] * 0.5]); g.fill(); stroke(g, 'rgba(0,0,0,0.4)', 1); g.restore(); }
    if (foefall.n) { g.save(); g.translate(-ox, -oy); foefall.draw(g, f); g.restore(); }
    tobiBack(g, s, ox, oy, f, add);
    for (const m of s.mobs) if (!m.dead && vis(m.x - ox, m.y - oy, 16)) drawFlyer(g, m.x - ox, m.y - oy, m.t, m.cd === 0 && Math.hypot(p.x - m.x, p.y - m.y) < 96, m.kind, m);
    embers(g, s, ox, oy, f, add);
    for (const w of s.worms) if (vis(w.x - ox, w.y - oy, 80)) { drawWorm(g, w, ox, oy, DIR[w.dir], f); if (w.cd > 90) label('!', w.x - ox, w.y - oy - 9, 7, '#ffe070'); }
    const wb = s.boss, wid = wb && (wb.lord || 'worm'), wa = !wb || s.over || wb.x < 0 || wb.st === 'tell' && wid === 'worm' ? 0 : 1, wr = wid === 'yado' ? 26 : 20, wy = wid === 'yado' ? -16 : 0; rage.set(wid, !!wb && !s.over && s.shell < s.shellMax / 2); if (wb) rage.back(g, wb.x - ox, wb.y - oy + wy, wr, f, wa);
    if (s.boss && s.boss.lord === 'mukade') drawMukade(g, s, ox, oy, f, add); else if (s.boss && s.boss.lord === 'yado') drawYado(g, s, ox, oy, f, add); else if (s.boss && s.boss.lord === 'komori') drawKomori(g, s, ox, oy, f, add); else if (s.boss && s.boss.st !== 'wait' && s.boss.st !== 'tell') bigWorm(s, ox, oy, f);
    if (wb) rage.front(g, wb.x - ox, wb.y - oy + wy, wr, f, wa);
    for (const q of s.falls) { // 落石
      if (q.t < 0) continue; const x = q.c * T - ox + 8, y = (q.fall ? q.y : q.r * T) - oy + 8; if (!vis(x, y, 16)) continue; const j = q.fall ? 0 : Math.sin(q.t * 1.7) * (0.8 + q.t / FALL_SHAKE), on = !q.fall && (q.t >> 3) % 2; g.save(); g.translate(x + j, y); g.rotate(q.fall ? Math.sin(q.y * 0.05) * 0.25 : j * 0.04); if (on) glow(g, 0, 0, 20, '#ff5020', 0.75); g.drawImage(rockSprite(Math.floor(h2(q.c, q.r, 1) * 6), dep(q.r), false).c, -12, -12, 24, 24); if (q.fall) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-5 + i * 5, -9); g.lineTo(-5 + i * 5, -15 - i % 2 * 4); stroke(g, 'rgba(230,214,190,0.55)', 1); } g.restore(); if (on) label('!', x, y - 9, 8, '#ff9a60');
      if (q.free && !q.fall) { const yy = (s.hall.r1 + 1) * T - oy; oval(g, x, yy - 1, 9, 2); g.fillStyle = `rgba(255,90,50,${0.3 + 0.25 * Math.sin(f * 0.5)})`; g.fill(); }
    }
    for (const b of s.bombs) { const x = b.x - ox, y = b.y - oy, k = b.t / 42; add(() => glow(g, x, y, 8 + 8 * k, '#ff9040', (b.t >> 2) % 2 ? 0.9 : 0.4)); ball(g, x, y, 3.6, (b.t >> 2) % 2 && k > 0.5 ? '#ffd0a0' : '#c8442c', { lw: 0.6 }); g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); stroke(g, '#ffe28a', 0.8); flame(g, x + 1.4, y - 3, 2.4, 4, f); }
    if (s.pup) { const q = s.pup, d = q.st === 'dig'; drawFrog(g, q.x - ox, q.y - oy + 5, { face: q.x < p.x ? 1 : -1, hop: d ? (f % 12) / 12 : q.st === 'follow' ? (Math.hypot(q.x - p.x, q.y - p.y) > 20 ? (f % 24) / 24 : 0) : (f % 18) / 18, f, scale: 0.55, mood: d ? 'happy' : '' }); if (q.carry != null) gem(g, q.x - ox, q.y - oy - 6, 1.8, 0.4, ORES[q.carry] ? ORES[q.carry].color : '#ffe080'); }
    koyomi(s, p, ox, oy, f);
    particles(ox, oy);
    light(s, p, ox, oy, rs, r1, c0, c1, f); rage.stage(g, f);
    for (const q of slashes) { const k = q.t / 12, x = q.x - ox + q.d * 6, y = q.y - oy - 1; g.save(); g.translate(x, y); g.scale(q.d, 1); g.globalAlpha = 1 - k; g.globalCompositeOperation = 'lighter'; const a0 = -1.7 + k * 1.5, a1 = a0 + 1.7; g.beginPath(); g.arc(0, 0, 14 + k * 3, a0, a1); g.arc(-3.5, 0, 12.5 + k * 3, a1, a0, true); g.closePath(); g.fillStyle = '#bfeaff'; g.fill(); g.beginPath(); g.arc(0, 0, 14.5 + k * 3, a0 + 0.3, a1); stroke(g, '#ffffff', 0.9); g.restore(); }
    for (const { q, x, y, a } of layText(floats.map(q => { const z = q.big ? 7.6 : 5.8, hw = textW(q.text, z) / 2 + 3; const x = Math.max(hw, Math.min(VW - hw, q.x - ox)), top = ceil(s, x, hw); return { q, x, y: Math.max(top, q.y - oy), s: q.text, z, top: top - 0.1 }; }))) { if (a <= 0) continue; const z = q.age < 6 ? 0.5 + q.age * 0.12 : q.age < 11 ? 1.22 - (q.age - 6) * 0.044 : 1; g.save(); g.globalAlpha = Math.min(1, q.life / 18) * a; g.translate(x, y); g.scale(z, z); label(q.text, 0, 0, q.big ? 7.6 : 5.8, q.col); g.restore(); }
    add(() => s.yoko.forEach((q, i) => sporesOf(g, q, i, ox, oy, f))); if (s.dial && !s.fest) shineDial(g, s.dial, ox, oy, f, canDial(s)); arrow(s, p, ox, oy, f);
    if (flash > 0) add(() => { g.globalAlpha = flash / 40; g.fillStyle = flashC; g.fillRect(0, 0, VW, VH); });
    if (p.hurt > 0 || s.dry) { const a = s.dry ? 0.34 + 0.14 * Math.sin(f * 0.1) : Math.min(1, p.hurt / 20) * 0.55, q = g.createRadialGradient(VW / 2, VH / 2, VH * 0.36, VW / 2, VH / 2, VH * 0.98); q.addColorStop(0, 'rgba(160,10,20,0)'); q.addColorStop(1, `rgba(${s.dry ? '30,6,40' : '190,14,24'},${a})`); g.fillStyle = q; g.fillRect(0, 0, VW, VH); }
  }

  // ---------- こよみ ----------
  function koyomi(s, p, ox, oy, f) {
    const x = p.x - ox, y = p.y - oy + p.h / 2 + 0.6, d = p.drill, down = d && d.r * T > d.y0, sc = p.scrape > 0, o = { x, y, f, scale: HERO, cx: p.face, sy: 0.3, arts: { claw: s.eff.hard }, staff: false, low: p.hp <= p.maxHp * 0.3 }; if (p.scrape > 0 && !s.pend) p.scrape--;
    if (p.zen > 0) add(() => { const k = p.zen < 90 && (f >> 3) & 1 ? 0.35 : 0.9; glow(g, x, y - 8, 26, '#ff9a30', k); for (let i = 0; i < 6; i++) { const a = f * 0.09 + i * 1.047; flame(g, x + Math.cos(a) * 12, y - 6 + Math.sin(a) * 9, 3.4, 6, f + i * 9); } });
    for (const q of trail) { g.save(); g.globalAlpha = (1 - q.t / 14) * 0.4; g.globalCompositeOperation = 'lighter'; glow(g, q.x - ox, q.y - oy - 1, 9, '#7fd0ff', 0.9, 6); g.restore(); if (q.n % 2 === 0) ghostHero(g, hero, q.x - ox, q.y - oy + p.h / 2 + 0.6, 0.5 * (1 - q.t / 14)); }
    if (p.cart) { const q = p.cart, a = q.ang * q.dir, by = y + 1 + Math.sin(f * 0.9) * 0.5 * Math.min(1, q.v / 3); add(() => { for (let i = 0; i < 9; i++) { const u = ((f * 9 + i * 53) % 260) / 260, yy = y - 60 + (i * 37 % 100); g.globalAlpha = 0.35 * Math.sin(u * 3.14) * Math.min(1, q.v / 4); g.beginPath(); g.moveTo(x + q.dir * (130 - u * 260), yy); g.lineTo(x + q.dir * (130 - u * 260) + q.dir * 26, yy); stroke(g, '#ffe8c0', 0.8); } glow(g, x, y - 6, 24, '#ff9a30', 0.4); }); cartBack(g, x, by, a, q.dir); drawHero(g, hero, { ...o, y: by - 3.6, cx: q.dir, sy: 0.3, pose: 'up', happy: true, low: false }); cartFront(g, x, by, a, q.dir, f, q.v); if (q.n) label(`×${q.n}`, x, y - 28, 6 + Math.min(3, q.n * 0.15), '#ffe28a'); return; }
    if (p.ground || d) shadow(g, x, y, 6.5, 1.7, 0.5);
    if (s.over && s.over !== 'win') { o.pose = 'hurt'; o.rot = -p.face * Math.min(1.35, 0.4); o.mood = 'down'; } else if (s.over === 'win') { o.pose = 'up'; o.cx = 0; o.sy = 1; o.happy = true; }
    else if (p.atk > 0) { o.pose = 'slash'; o.k = 1 - p.atk / 14; o.staff = true; o.aim = p.face > 0 ? 0 : Math.PI; } else if (d || sc) { o.pose = 'dig'; o.aim = down ? 1.45 : p.face > 0 ? 0.15 : Math.PI - 0.15; o.mood = p.zen > 0 ? 'fierce' : ''; if (down) { o.sy = 0.9; o.cx = p.face * 0.5; } else o.lean = p.face * 0.12; }
    else if (p.dash > 0) o.pose = 'dash'; else if (p.eat > 0) { o.pose = 'eat'; o.cx = p.face * 0.5; o.sy = 0.9; } else if (!p.ground) { o.air = true; o.vy = p.vy; if (p.thrust) o.pose = 'float'; } else if (Math.abs(p.vx) > 0.25) o.run = true;
    if (p.hurt > 14 && !s.over) o.mood = 'hurt'; if (p.land > 0) o.land = p.land; if (p.hurt > 0 && (f >> 2) % 2) o.alpha = 0.55;
    if (p.thrust) add(() => { for (const q of [-3, 3]) flame(g, x + q, y + 7, 4.4, 9 + Math.sin(f * 0.9 + q) * 2, f + q * 5, ['#2a7ae0', '#7cc8ff', '#f0fbff']); glow(g, x, y + 3, 14, '#3c9cff', 0.6); });
    drawHero(g, hero, o); if (glint > 0) add(() => glow(g, x, y - 8, 13, '#fff0c0', glint / 14));
    // 提灯: 肩の横に浮く。これがまわりを照らす
    if (!s.over || s.over === 'win') { const lx = x - p.face * 8, ly = y - 15 + Math.sin(f * 0.07) * 1, on = p.oil > 0; if (on) add(() => glow(g, lx, ly, 13 + Math.sin(f * 0.23), '#ffb848', 0.85)); g.beginPath(); g.moveTo(lx, ly - 4.4); g.lineTo(lx, ly - 6); stroke(g, '#3c2418', 0.7); oval(g, lx, ly, 2.9, 3.5); body(g, on ? '#ffd46a' : '#8a7a6a', ly - 3.5, ly + 3.5, { hi: on ? 0.7 : 0.2, lo: 0.25, lw: 0.55 }); for (const q of [-3.6, 3]) { rr(g, lx - 1.6, ly + q, 3.2, 1, 0.3); g.fillStyle = '#3c2418'; g.fill(); } }
    if (!s.over && p.oil < 25 && p.oil > 0) label('油がすくない', x, y - 23, 5, (f >> 4) % 2 ? '#ff9a7a' : '#ffd8c0');
  }
  // ---------- 粒と輪 ----------
  function particles(ox, oy) {
    for (const q of parts) {
      const k = q.life / q.max, x = q.x - ox, y = q.y - oy; if (x < -20 || x > VW + 20 || y < -20 || y > VH + 20) continue;
      if (q.k === 'p') puff(g, x, y, (1 - k) * 8 + 3, q.col, 0.55 * k, (q.a | 0) % 4); else if (q.k === 'gem') { gem(g, x, y, q.r, q.a + q.life * 0.1, q.col); } else if (q.k === 'g') add(() => { glow(g, x, y, q.r * 4.6, q.col, 0.7 * k); oval(g, x, y, q.r * (0.3 + k * 0.5)); g.fillStyle = '#fffbe8'; g.globalAlpha = k; g.fill(); });
      else { g.save(); g.globalAlpha = Math.min(1, k * 1.6); g.translate(x, y); g.rotate(q.a + q.life * 0.12); const r = q.r * (0.7 + k * 0.6); poly(g, [-r, -r * 0.6, r * 0.7, -r, r, r * 0.5, -r * 0.4, r]); g.fillStyle = q.col; g.fill(); g.restore(); }
    }
    for (const q of rings) { const a = q.life / q.max; add(() => { oval(g, q.x - ox, q.y - oy, q.r); g.globalAlpha = a; g.strokeStyle = q.col; g.lineWidth = 0.6 + a * 2; g.stroke(); g.globalAlpha = a * 0.3; g.lineWidth = 5 * a; g.stroke(); }); }
  }
  // ---------- 明かり ----------
  function light(s, p, ox, oy, rs, r1, c0, c1, f) {
    const under = Math.max(0, p.y / T - SURF), a = s.over === 'win' || s.fest ? Math.max(0.12, 0.8 - winT * 0.02) : SURF ? Math.min(0.86, 0.24 * Math.min(1, under / 3) + under * 0.013) : s.eff.lamp ? 0.84 : 0.95, eve = SURF ? clamp01((s.f / s.limit - 0.5) * 2) : 0, lx = p.x - ox, ly = p.y - oy, warm = []; if (a < 0.02) return;
    const rad = lightR(s) * (1 + 0.015 * Math.sin(f * 0.13) + 0.01 * Math.sin(f * 0.31)), gy = SURF * T - oy;
    dg.setTransform(LS, 0, 0, LS, 0, 0); dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, VW, VH); dg.fillStyle = `rgba(8,4,20,${a})`; dg.fillRect(0, SURF ? Math.max(0, gy) : 0, VW, VH); dg.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, k) => { if (x < -r || x > VW + r || y < -r || y > VH + r) return; const q = dg.createRadialGradient(x, y, r * 0.08, x, y, r); q.addColorStop(0, `rgba(0,0,0,${k})`); q.addColorStop(0.55, `rgba(0,0,0,${k * 0.7})`); q.addColorStop(1, 'rgba(0,0,0,0)'); dg.fillStyle = q; dg.fillRect(x - r, y - r, r * 2, r * 2); };
    hole(lx, ly, rad, 1); const dn = p.drill && p.drill.r * T > p.drill.y0; hole(lx + (dn ? 0 : p.face * rad * 0.4), ly + (dn ? rad * 0.4 : 0), rad * 0.6, 0.55); warm.push([lx - p.face * 8, ly - 8, rad * 0.75, '#ffb860', 0.17 * Math.min(1, a * 1.6)]);
    { const d = s.spring; hole(d.c0 * T + 40 - ox, d.r * T - oy, 70, 0.85); } { const d = s.depot, x = d.c0 * T + 56 - ox, y = d.r * T - 6 - oy; hole(x, y, 90, 0.98); warm.push([x, y, 80, '#ffa040', 0.18]); } if (s.camp) { const x = (s.camp.c0 + s.camp.w / 2) * T - ox, y = s.camp.r * T - oy; hole(x, y, 110, 0.9); warm.push([x, y, 90, '#ffa040', 0.16]); }
    for (const q of s.carts) if (!q.used) { const x = (q.c0 + 2) * T - ox, y = q.r * T - oy; hole(x, y, 48, 0.85); warm.push([x, y, 34, '#ffb050', 0.18]); } if (p.cart) hole(lx + p.face * 50, ly, 80, 0.8);
    for (const v of s.caves) if (v.found) { const x = (v.c0 + v.w / 2) * T - ox, y = (v.r0 + 1.4) * T - oy; hole(x, y, v.done ? 104 : 74, v.done ? 0.95 : 0.62); }
    s.yoko.forEach((q, i) => yokoLights(q, i, ox, oy, f, hole, warm)); if (s.dial) { hole(s.dial.x - ox, s.dial.y - 20 - oy, 62, 0.9); if (s.dial.t) for (const q of s.dial.L) if (!q.got) hole(q.c * T + 8 - ox, q.r * T + 8 - oy, 34, 0.95); }
    if (s.pond) hole((s.pond.c + 0.5) * T - ox, s.pond.r * T - oy, 40, 0.8);
    for (const b of s.suzu) if (!b.got) { hole(b.c * T + 8 - ox, b.r * T - oy, 46, 0.95); warm.push([b.c * T + 8 - ox, b.r * T - 4 - oy, 34, '#ffd45a', 0.3]); } for (const b of s.fruits) if (!b.got) hole(b.c * T + 8 - ox, b.r * T + 2 - oy, 30, 0.9);
    if (s.boss || s.fest || s.over === 'win') { const q = s.hall; hole((q.c0 + q.c1 + 1) / 2 * T - ox, (q.r1 - 1) * T - oy, 170, 0.95); hole((q.c0 + q.c1 + 1) / 2 * T - ox, (q.r1 - 1) * T - oy, 170, 0.6); }
    for (const b of s.bombs) hole(b.x - ox, b.y - oy, 40, 0.7);
    const shine = s.eff.lamp || (s.lv.lantern || 0) > 0;
    for (let r = rs; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const v = s.g[r * W + c], x = c * T + 8 - ox, y = r * T + 8 - oy, k = s.sub[r * W + c]; if (v === AIR) { const dk = deco(s, c, r); if (dk === 2 || dk === 3) glow(dg, x, y + (dk === 2 ? 4 : -5), 28 + Math.sin(f * 0.05 + c) * 2, '#000000', 0.85); continue; }
      if (v === LAVA) { glow(dg, x, y, 38, '#000000', 0.9); warm.push([x, y, 28, '#ff6a1c', 0.26]); } else if (v === SEAL) glow(dg, x, y, 30, '#000000', 0.9);
      else if ((v === ORE && (k >= 5 || shine)) || v === TREASURE || (v === ROCK && k === 1)) { glow(dg, x, y, 19, '#000000', shine ? 0.85 : 0.6); if (v === ORE) warm.push([x, y, 12, ORES[k].color, 0.24]); }
    }
    g.drawImage(dark, 0, 0, VW, VH); add(() => { for (const [x, y, r, c, k] of warm) glow(g, x, y, r, c, k); }); tells(s, ox, oy, f);
    if (eve > 0 && gy > 0) { g.fillStyle = `rgba(255,96,40,${eve * 0.16})`; g.fillRect(0, 0, VW, gy + 2); }
    add(() => { for (let i = 0; i < 22; i++) { const x = ((h2(i, 71) * 520 + f * (0.06 + h2(i, 72) * 0.1) - ox * 0.6) % (VW + 20) + VW + 20) % (VW + 20) - 10, y = ((h2(i, 73) * 300 + Math.sin(f * 0.01 + i) * 8 - oy * 0.6) % (VH + 20) + VH + 20) % (VH + 20) - 10, d = Math.hypot(x - lx, y - ly); if (y < gy) continue; const k = Math.max(0, 1 - d / 100) * (0.35 + 0.25 * Math.sin(f * 0.03 + i * 2)); if (k > 0.02) { g.fillStyle = `rgba(255,232,190,${k})`; oval(g, x, y, 0.35 + h2(i, 74) * 0.4); g.fill(); } } });
  }
  // ---------- 地上 ----------
  function surface(s, ox, oy) {
    const gy = SURF * T - oy, f = s.f, k = s.f / s.limit, dusk = clamp01((k - 0.4) * 1.8), mixc = (a, b, q) => { const m = z => parseInt(z.slice(1), 16); return '#' + [16, 8, 0].map(h => Math.round(((m(a) >> h) & 255) * (1 - q) + ((m(b) >> h) & 255) * q).toString(16).padStart(2, '0')).join(''); };
    drawSky(g, gy, ox, [mixc('#6fa8dc', '#8a4a6a', dusk), mixc('#d4ecf4', '#ffb070', dusk)], { night: 0, dusk, ph: 0.2 + k * 0.38, f, rk: 0, bow: 0, tt: f / 60 });
    const X = c => c * T - ox; for (const c of [1.4, 23.8]) drawTree(g, X(c), gy, c, f); for (const c of [9.4, 31.8]) drawPine(g, X(c), gy, f); drawNobori(g, X(10.6), gy, f, '掘り場', '#c8402c'); drawNobori(g, X(25), gy, f, '名物', '#2f6a9c'); drawHouse(g, X(26), gy); drawFlowerBed(g, X(11), X(13.6), gy, 7); drawBench(g, X(21.4), gy); drawFlags(g, X(12), X(16.2), gy, f); drawFlags(g, X(18.8), X(23), gy, f);
    // やぐらと滑車（掘り場の口）
    { const x = X(W / 2 | 0) + 8; for (const q of [-1, 1]) { poly(g, [x + q * 22 - 1.6, gy, x + q * 15 - 1.6, gy - 46, x + q * 15 + 1.6, gy - 46, x + q * 22 + 1.6, gy]); body(g, '#a4602c', gy - 46, gy, { lw: 0.8 }); } for (const y of [-46, -30]) { rr(g, x - 20, gy + y, 40, 3.2, 0.6); body(g, '#b8743a', gy + y, gy + y + 3, { lw: 0.7 }); } kawara(g, x - 26, x + 26, gy - 58, gy - 46, 13, '#8a4438'); { const by = gy - 22 + Math.sin(f * 0.03) * 0.6; g.beginPath(); g.moveTo(x, gy - 33); g.lineTo(x, by - 5); stroke(g, '#d8c090', 0.9); } rr(g, x - 13, gy - 43.4, 26, 10, 0.8); body(g, '#f8e8c4', gy - 43, gy - 33, { lo: 0.15, lw: 0.7 }); g.font = 'bold 7px "Shippori Mincho","Yu Mincho",serif'; g.textAlign = 'center'; g.fillStyle = '#5a2010'; g.fillText('掘り場', x, gy - 36); }
    drawFolk(g, X(12.6), gy, 1, '#ec5a40', f, { cloth: '#f0c860', wave: s.f < 500 }); drawFolk(g, X(24.6) + Math.sin(f * 0.01) * 14, gy, Math.cos(f * 0.01) > 0 ? 1 : -1, '#4a90dc', f + 40, { cloth: '#e87a5a', walk: true, tool: true });
    for (const [c, w] of [['#3c7a2c', 1.2], ['#8ad04c', 0.8]]) { g.beginPath(); for (let i = Math.floor(ox / 4) - 1; i < (ox + VW) / 4 + 1; i++) { const col = Math.floor(i * 4 / T); if (col < 0 || col >= W || s.g[SURF * W + col] === AIR) continue; const h = 3 + hash(i, 3) * 3, x = i * 4 - ox, sw = Math.sin(f * 0.03 + i) * 0.8; g.moveTo(x, gy + 1); g.quadraticCurveTo(x, gy - h * 0.5, x + sw + (hash(i, 4) - 0.5) * 2, gy - h); } stroke(g, c, w); }
  }
  // 深い闇の野営地
  function camp(s, ox, oy, f) {
    const q = s.camp, x0 = q.c0 * T - ox, yb = (q.r + 1) * T - oy; if (yb < -20 || yb > VH + 90) return; const xm = x0 + q.w * 8; glow(g, xm, yb - 20, 100, '#ffb050', 0.3, 60);
    for (const a of [4, q.w * T - 9]) { rr(g, x0 + a, yb - 64, 5, 64, 0.6); body(g, '#8a5a32', yb - 64, yb, { lw: 0.8 }); } rr(g, x0, yb - 64, q.w * T, 5, 0.8); body(g, '#a46c3c', yb - 64, yb - 59, { lw: 0.8 });
    g.beginPath(); g.moveTo(xm, yb - 90); g.lineTo(xm, yb - 38); stroke(g, '#5a3c20', 1.2); poly(g, [x0 + 28, yb - 2, x0 + 31, yb - 14, x0 + 49, yb - 14, x0 + 52, yb - 2]); body(g, '#a86a3a', yb - 14, yb - 2, { lw: 0.8 }); for (let i = 0; i < 4; i++) gem(g, x0 + 33 + i * 4.6, yb - 15.4 - (i % 2), 2.4, i, ORES[3 + i].color, 1); for (const a of [33, 47]) ball(g, x0 + a, yb - 1.8, 2, '#5a4a48', { lw: 0.5 });
    for (const a of [16, q.w * T - 18]) { const sw = Math.sin(f * 0.04 + a) * 1; glow(g, x0 + a + sw, yb - 48, 20, '#ffa040', 0.7); oval(g, x0 + a + sw, yb - 48, 4.4, 5.6); body(g, '#ff7a44', yb - 54, yb - 42, { hi: 0.6, lw: 0.7 }); }
    drawFolk(g, x0 + q.w * T - 34, yb, -1, '#ec5a40', f, { cloth: '#f0c860', wave: s.f < 500 });
  }
  function suzuShrine(x, y, got, f) { // 鈴の祠
    for (const q of [-1, 1]) { rr(g, x + q * 17 - 1.5, y - 34, 3, 34, 0.5); body(g, '#d2402c', y - 34, y, { hi: 0.35, lw: 0.7 }); } blob(g, [x - 25, y - 38, x, y - 35.4, x + 25, y - 38, x + 24, y - 33.4, x, y - 31.6, x - 24, y - 33.4]); body(g, '#d2402c', y - 38, y - 32, { hi: 0.35, lw: 0.8 }); rr(g, x - 19, y - 28, 38, 2.6, 0.5); body(g, '#b8301e', y - 28, y - 25, { lw: 0.6 });
    rr(g, x - 9, y - 4, 18, 4, 0.6); body(g, '#8e93a6', y - 4, y, { lw: 0.6 }); rr(g, x - 6, y - 8, 12, 4.4, 0.6); body(g, '#a4a9bc', y - 8, y - 4, { lw: 0.6 });
    if (got) { add(() => glow(g, x, y - 12, 12, '#ffd45a', 0.2)); return; } const b = Math.sin(f * 0.07) * 1.2, yy = y - 17 + b, sw = Math.sin(f * 0.09) * 0.14; add(() => { glow(g, x, yy, 20, '#ffd45a', 0.6); g.save(); g.translate(x, yy); for (let i = 0; i < 6; i++) { g.rotate(1.047); poly(g, [6, -0.6, 17 + Math.sin(f * 0.06 + i) * 2, 0, 6, 0.6]); g.fillStyle = 'rgba(255,224,130,0.4)'; g.fill(); } g.restore(); });
    g.save(); g.translate(x, yy); g.rotate(sw); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(0, -5.6); g.quadraticCurveTo(q * 5, -11, q * 6, -5); g.quadraticCurveTo(q * 3, -5, 0, -5.6); body(g, '#e23b3a', -10, -5, { lw: 0.5 }); } ball(g, 0, 0, 5.6, '#ffc83c', { hi: 0.75, lw: 0.8 }); g.beginPath(); g.moveTo(-5.4, 0.8); g.quadraticCurveTo(0, 2.8, 5.4, 0.8); stroke(g, '#8a5410', 0.8); oval(g, 0, 3, 1.1); g.fillStyle = '#4a2808'; g.fill(); rr(g, -0.5, 3, 1, 2.4, 0.2); g.fill(); g.restore();
  }
  // ---------- 鐘の間 ----------
  function bellRoom(s, ox, oy, f) {
    const q = s.hall, x0 = q.c0 * T - ox, x1 = (q.c1 + 1) * T - ox, y0 = q.r0 * T - oy, yb = (q.r1 + 1) * T - oy; if (y0 > VH + 30 || yb < -20) return; const xm = (x0 + x1) / 2, won = s.over === 'win' || !!s.fest, k = s.shell / s.shellMax;
    hallBack(g, s.stage, x0, y0, x1 - x0, yb - y0, f, add);
    if (s.stage) {
    g.beginPath(); g.moveTo(x0, y0 + 8); g.quadraticCurveTo(xm, y0 + 24, x1, y0 + 8); stroke(g, '#6a5030', 4.4); g.beginPath(); g.moveTo(x0, y0 + 7.4); g.quadraticCurveTo(xm, y0 + 23.4, x1, y0 + 7.4); stroke(g, '#e8d4a0', 2.6);
    for (let i = 1; i < 8; i++) { const u = i / 8, x = x0 + (x1 - x0) * u, y = y0 + 8 + 32 * u * (1 - u), sw = Math.sin(f * 0.05 + i) * 1; poly(g, [x, y, x + 4, y, x + 2 + sw, y + 4, x + 5 + sw, y + 4, x + 1.4 + sw, y + 10, x + 2.6 + sw, y + 5.6, x - 0.6, y + 5.6]); g.fillStyle = '#fffaf0'; g.fill(); }
    }
    // 鐘
    const j = s.p.scrape > 0 && !won ? Math.sin(f * 1.9) * 0.5 : 0, top = (s.coreAt.r - 1) * T - oy; g.save(); g.translate(xm + j, top - 1); g.scale(1.12, 1.05); if (won) g.rotate(Math.sin(f * 0.1) * 0.2);
    drawBell(g, f, won ? 0.9 : 0.1 + 0.4 * (1 - k)); if (!won) shell(k); g.restore(); if (!won && s.weak && s.weak.age > 0) drawWeak(g, s.weak, xm, top, f, add);
    if (won) add(() => { for (let i = 0; i < 4; i++) { const u = (f * 0.012 + i / 4) % 1; oval(g, xm, top + 16, 16 + u * 130); g.strokeStyle = `rgba(255,222,130,${(1 - u) * 0.6})`; g.lineWidth = 2; g.stroke(); } });
  }
  function tells(s, ox, oy, f) { // 予告。暗がりの層のあとに描いて、色を沈ませない
    const b = s.boss; if (b && b.lord === 'mukade') mukadeTell(g, s, ox, oy, f, add, label); else if (b && b.lord === 'yado') yadoTell(g, s, ox, oy, f, add, label); else if (b && b.lord === 'komori') komoriTell(g, s, ox, oy, f, add, label); else if (b && b.st === 'tell') { const x = b.tx - ox, y = b.ty - oy, a = beat(f); add(() => { glow(g, x, y, 24, '#ff5a30', a); if (b.kind === 'up') { const q2 = g.createLinearGradient(0, y - 90, 0, y); q2.addColorStop(0, 'rgba(255,80,40,0)'); q2.addColorStop(1, `rgba(255,80,40,${a * 0.5})`); g.fillStyle = q2; g.fillRect(x - 12, y - 90, 24, 90); } else { const q2 = g.createLinearGradient(x, 0, x + b.dir[0] * 150, 0); q2.addColorStop(0, `rgba(255,80,40,${a * 0.5})`); q2.addColorStop(1, 'rgba(255,80,40,0)'); g.fillStyle = q2; g.fillRect(Math.min(x, x + b.dir[0] * 150), y - 11, 150, 22); } }); if (b.kind !== 'up') arrows(g, x, y, b.dir[0], a, f); label('!', x + b.dir[0] * 12, y - 12 + (b.kind === 'up' ? -4 : 0), 12, '#ffd060'); }
  }
  function shell(k) { // 鐘をおおう岩の殻。割れるほど少なくなる
    for (let i = 0; i < 17; i++) { if (i / 17 >= k) continue; const a = h2(i, 5, 2), y = -1 + (i * 11.9) % 31, x = (-17 + (i * 7.3) % 34) * (0.45 + 0.55 * (y + 1) / 31), r = 4.8 + a * 2.6; blob(g, [x - r, y + r * 0.3, x - r * 0.5, y - r * 0.8, x + r * 0.5, y - r, x + r, y, x + r * 0.5, y + r * 0.8, x - r * 0.4, y + r]); body(g, i % 3 ? '#7a6470' : '#94808a', y - r, y + r, { hi: 0.4, lo: 0.45, lw: 0.8 }); }
    g.beginPath(); g.moveTo(-9, 2); g.lineTo(-3, 9); g.lineTo(-7, 16); g.moveTo(6, 0); g.lineTo(3, 12); g.lineTo(9, 21); stroke(g, `rgba(255,214,110,${0.25 + (1 - k) * 0.75})`, 0.9);
  }
  function bigWorm(s, ox, oy, f) {
    const b = s.boss, q = s.hall; g.save(); g.beginPath(); g.rect(q.c0 * T - ox - 3, q.r0 * T - oy - 3, (q.c1 - q.c0 + 1) * T + 6, (q.r1 - q.r0 + 1) * T + 5); g.clip(); const n = b.segs.length;
    for (let i = n - 1; i >= 0; i--) { const z = b.segs[i], r = (12 - i * 0.62) * (1 + Math.sin(f * 0.2 - i * 0.8) * 0.04), x = z.x - ox, y = z.y - oy; ball(g, x, y, r, i === 2 || i === 3 ? '#f0b0a4' : i % 2 ? '#a84a62' : '#c05e74', { hi: 0.4, lo: 0.5, lw: 1.1 }); g.beginPath(); g.arc(x, y, r * 0.62, 3.5, 5.1); stroke(g, 'rgba(255,226,226,0.5)', 1.1); if (i % 3 === 0) { poly(g, [x - 2.4, y - r + 1, x, y - r - 4, x + 2.4, y - r + 1]); body(g, '#ead8c0', y - r - 4, y - r, { lw: 0.5 }); } }
    const x = b.x - ox, y = b.y - oy, [dx, dy] = b.dir; ball(g, x, y, 13.4, '#cc6a80', { hi: 0.46, lo: 0.52, lw: 1.3 }); g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx)); if (dx < 0) g.scale(1, -1); const o = b.st === 'rush' ? 10 : 8.4 + Math.sin(f * 0.3) * 0.8; g.save(); g.translate(7.4, 0.6); ball(g, 0, 0, o * 0.72, '#d87a8c', { ry: o + 1.4, lw: 1 }); oval(g, 0.4, 0, o * 0.55, o); g.fillStyle = '#3a0814'; g.fill(); glow(g, 0.6, 0, o * 0.7, '#ff5a30', 0.8); for (let i = 0; i < 12; i++) { const a = i * 0.5236 + f * 0.02, ca = Math.cos(a), sa = Math.sin(a); poly(g, [0.4 + Math.cos(a - 0.2) * o * 0.55, Math.sin(a - 0.2) * o, 0.4 + ca * o * 0.24, sa * o * 0.5, 0.4 + Math.cos(a + 0.2) * o * 0.55, Math.sin(a + 0.2) * o]); g.fillStyle = '#fff6e4'; g.fill(); stroke(g, 'rgba(80,20,30,0.5)', 0.3); } g.restore(); const mad = b.st === 'rush'; oval(g, 1.4, -6.4, 3.2, 3); g.fillStyle = '#fff'; g.fill(); stroke(g, '#3a0814', 0.8); oval(g, 2.6, -6, 1.4, 1.6); g.fillStyle = mad ? '#c01020' : '#1c1420'; g.fill(); if (mad) { g.beginPath(); g.moveTo(-2, -10.4); g.lineTo(5, -7.8); stroke(g, '#5a1424', 1.6); } g.restore(); g.restore();
  }
  // めざす鈴の向き
  function arrow(s, p, ox, oy, f) {
    if (s.over || s.boss || s.fest) return; if (s.pond && s.pond.mark && !s.pond.got) point(p, { c: s.pond.c, r: s.pond.r }, '水', '#8af0f0', 46, ox, oy, f); const t = target(s); if (t) point(p, t, t.k === 'suzu' ? '鈴' : '底', '#ffd45a', 34, ox, oy, f);
  }
  function point(p, t, name, col, R0, ox, oy, f) {
    const mx = t.c * T + 8 - ox, my = t.r * T + 6 - oy; if (mx > 12 && mx < VW - 12 && my > 26 && my < VH - 16) return;
    const px = p.x - ox, py = p.y - oy - 4, a = Math.atan2(my - py, mx - px), R = R0 + Math.sin(f * 0.12) * 1.6, x = px + Math.cos(a) * R, y = py + Math.sin(a) * R, n = Math.round(Math.hypot(mx - px, my - py) / T); add(() => glow(g, x, y, 12, col, 0.5)); g.save(); g.translate(x, y); g.rotate(a); poly(g, [7, 0, -3.4, -5, -1.2, 0, -3.4, 5]); body(g, col, -5, 5, { hi: 0.6, lw: 0.8 }); g.restore(); label(`${name} ${n}`, x, y + 11, 5.2, '#fff0c0');
  }
  function deco(s, c, r) { // 掘った穴の飾り: 1=木の根 2=光るきのこ 3=水晶
    if (r - SURF < 2 || r >= H - 1 || r >= s.hall.r0 - 2 || s.yoko.some(q => q.caps.some(a => a.c === c && a.r === r))) return 0; const up = s.g[(r - 1) * W + c], dn = s.g[(r + 1) * W + c], sol = v => v !== AIR && v !== LAVA && v !== CORE, h = hash(c * 3 + 1, r * 5 + 2), d = dep(r);
    return sol(up) && d < 40 && h < 0.3 ? 1 : sol(dn) && d >= 70 && h < 0.24 ? 2 : sol(up) && d >= 130 && h > 0.82 ? 3 : 0;
  }
  const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  void DIRT; void GAS; void WALL; void playerRow;
  return { draw, onFx, tick, cam };
}
