// render.js — 並べる順・粒・文字・店の空気（座標は 480×270 のまま、3倍の細かさで描く）
import { T, OX, OY, VW, VH, CHOP_TIME, COOK, BURN, STAGES, RECIPES, ING } from './data.js';
import { facing, ZEP_T, left, plates, servable } from './sim.js';
import { tsuraOf } from './pile.js';
import { isStaple } from '../../foods.js';
import { SS, mk, css, glow, puff, flame, shadow, oval, rr, poly, blob, body, ball, stroke, h2, vignette } from '../../core/art.js';
import { drawItem } from './food.js';
import { chimes, drawRiver } from './kawaview.js';
import { LOOK, bakeKitchen, drawCrate, knife, potBack } from './kitchen.js';
import { bakeScene, drawWall, lantern, L } from './scene.js';
import { drawGuest, drawBubble, drawCat } from './people.js';
import { createTemono } from '../../core/temono.js';
import { createDaruma } from './daruma.js';
import { newHero, drawHero, ghostHero, feelBy } from '../../hero.js';
import { FURI_DUR, FURI_WIN, furiH, furiOk, inWin } from './furi.js';
import { drawFruit } from '../../things.js';
import { drawHibashira } from './hibashira.js';
export { drawItem };

const CHIPCOL = { tofu: '#fffdf4', onion: '#6cc850', aona: '#5cc048', yamaimo: '#fff4dc', kurumi: '#c08040', uri: '#ffe878' };
const FONT = '"Hiragino Maru Gothic ProN","BIZ UDPGothic","Yu Gothic UI","Meiryo",sans-serif', MIN = '"Yu Mincho","Hiragino Mincho ProN","BIZ UDPMincho",serif', LS = 0.5;

// できごと → こよみの気持ち（顔と、その長さ）
const FEELS = { festGoal: ['joy', 80], festTake: ['happy', 30], juuDone: ['joy', 100], hot: ['happy', 40], asa: ['happy', 60], furiAll: ['joy', 80], furi: ['happy', 30], served: ['happy', 50], zep: ['joy', 45], miss: ['sad', 60], fire: ['wow', 60], smoke: ['worry', 50], catSteal: ['wow', 60], hpUp: ['joy', 60], fruit: ['joy', 90], dish: ['joy', 60], soldout: ['joy', 120], tsuu: ['wow', 45], vip: ['wow', 45], last: ['fierce', 60] };
import { mealBack, mealFront } from './mealview.js';
import { createFestView } from './festview.js';
import { createTemoto } from './temoto.js';
import { guestFloor, guestBack, guestFront } from './kyaku.js';
import { createFuda } from './fudayuki.js';
import { yoiBack, yoiMid, yoiFront, yoiEvent } from './yoi.js';
import { season } from '../../season.js';
import { falling } from './shiki.js';
import { createKurai } from './kurai.js';
import { createPiyo } from './piyo.js';
import { createNoren } from './noren.js';
export function createRenderer(g) {
  const H = newHero(), piyo = createPiyo(g), fest = createFestView(g), kurai = createKurai((...a) => label(...a)), noren = createNoren(g);
  const mono = createTemono(), pops = [], steam = [], chips = [], floats = [], trail = [], drops = [];
  const confetti = []; let hanjo = null;
  const flyers = []; // 出した料理が受け渡し口からお客さんの手へ飛ぶ
  const fuda = createFuda(), guests = new Map(), daru = createDaruma(); let shakeT = 0, yoro = 0, vig = null;
  let bg = null, scn = null, bgStage = -1;
  const dark = document.createElement('canvas'); dark.width = VW * LS; dark.height = VH * LS; const dg = dark.getContext('2d');
  const begin = () => { g.setTransform(SS, 0, 0, SS, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; };
  const add = f => { g.save(); g.globalCompositeOperation = 'lighter'; f(); g.restore(); };
  function label(t, x, y, size, col, font = FONT, line = 'rgba(44,14,8,0.95)') { g.font = `bold ${size}px ${font}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = line; g.lineWidth = size * 0.32; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
  function buildBg(s) { bg = bakeKitchen(s); drawWall(bg.g, s.stage, s.ura); scn = bakeScene(s.stage, s.ev, undefined, !!s.ura); bgStage = s.stage + ':' + s.seedTag; }
  const hands = createTemoto(g, { add, chips, steam, floats, chipCol: CHIPCOL }); // 取る・置く・切る・盛るの手ごたえ
  // 進みの棒
  function bar(x, y, w, k, col) { k = Math.max(0, Math.min(1, k)); rr(g, x - 0.8, y - 0.8, w + 1.6, 4, 1.8); g.fillStyle = 'rgba(30,12,10,0.92)'; g.fill(); if (k > 0.02) { rr(g, x, y, w * k, 2.4, 1.1); body(g, col, y, y + 2.4, { hi: 0.5, lo: 0.2, lw: 0 }); } }

  let fxq = null; // 1コマに何回か進んでも、間の効果を落とさないようにためておく（push を使わないときは s.fx をそのまま）
  const push = fx => { (fxq || (fxq = [])).push(...fx); };
  // こんろの向こう側に、こよみが立っているか（顔が鍋のすぐ上にくる）。そのときは、品もかけらも字も顔をよけて通す
  const oku = (s, x, y) => { const hx = OX + s.p.x, hy = OY + s.p.y; return hy < y && y - hy < 46 && Math.abs(x - hx) < 24; };
  const yokeA = (a, on) => (on ? a + (Math.cos(a) < 0 ? -0.75 : 0.75) : a); // 上へ散る向きを、左右へ開く
  function events(s) {
    for (const e of fxq ? fxq.splice(0) : s.fx) {
      feelBy(FEELS, e.t); yoiEvent(s, e); if (e.t === 'served') piyo.joy(); if (s.fest) fest.onFx(e);
      if (e.t === 'catch') { pops.push({ x: OX + e.c * T + 12, y: OY + e.r * T + 4, life: 30 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; chips.push({ x: OX + e.c * T + 12, y: OY + e.r * T + 10, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4 - 1, life: 16, col: i % 2 ? '#fff4c0' : '#ffffff' }); } }
      if (e.t === 'toss') for (let i = 0; i < 4; i++) chips.push({ x: OX + e.x + (Math.random() - 0.5) * 6, y: OY + e.y + 6, vx: -s.p.fx * (0.6 + Math.random()), vy: -s.p.fy * (0.6 + Math.random()) - 0.3, life: 14, col: 'rgba(255,255,255,0.8)' });
      if (e.t === 'furi' || e.t === 'furiAll') for (const p of floats) if (p.fu) p.life = Math.min(p.life, 5); if (e.t === 'served') for (const p of floats) if (p.sv) p.life = Math.min(p.life, 6);
      if (e.t === 'furi' && e.n) { const x = OX + e.c * T + 12, y = OY + e.r * T + 8; pillars.push({ x, y, t: 0, n: 22, w: 18, h: 26 + e.n * 8 }); for (let i = 0; i < 6 + e.n * 4; i++) { const a = yokeA(-1.57 + (Math.random() - 0.5) * 1.8, oku(s, x, y)), v = 1.4 + Math.random() * 1.8; chips.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 26, col: i % 2 ? '#ffd45a' : '#ff8a3a' }); } }
      if (e.t === 'furiEnd' && !e.n && e.why) floats.push({ x: OX + e.c * T + 26, y: s.p.y < e.r * T + 7 ? OY + e.r * T + 40 : OY + e.r * T - 6, text: e.why, col: '#d8c8d8', life: 36, big: 0 });
      if (e.t === 'furiAll') { const x = OX + e.c * T + 12, y = OY + e.r * T + 8; pillars.push({ x, y, t: 0, n: 56, w: 34, h: 96 }); floats.push({ x: x + 14, y: y - (oku(s, x, y) ? 60 : 44), text: '絶品', col: '#fff0a0', life: 80, big: 1, all: 1 }); for (let i = 0; i < 40; i++) { const a = yokeA(-1.57 + (Math.random() - 0.5) * 2.4, oku(s, x, y)), v = 1.5 + Math.random() * 3.2; chips.push({ x, y: y - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 40 + Math.random() * 20, col: ['#ffd45a', '#ff8a3a', '#fff4c8'][i % 3] }); } }
      if (e.t === 'zep' && !floats.some(p => p.all && p.life > 50)) floats.push({ x: OX + e.c * T + 12, y: OY + e.r * T - (oku(s, OX + e.c * T + 12, OY + e.r * T + 8) ? 50 : 2), text: '絶品', col: e.hi ? '#ffb040' : '#ffe070', life: 60, big: 1, fu: 1 });
      if (e.t === 'juuPut' || e.t === 'juuDone' || e.t === 'hot') { const x = OX + (e.t === 'hot' ? e.c * T + 12 : (e.c + 1) * T), y = OY + 6 * T + 6, big = e.t === 'juuDone'; for (let i = 0; i < (big ? 36 : 9); i++) { const a = i / (big ? 36 : 9) * 6.28, v = big ? 1.4 + Math.random() * 2 : 1.2; chips.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: big ? 46 : 20, col: i % 2 ? '#fff0a0' : '#ff9a50' }); } floats.push({ x, y: y - 18, text: big ? `お重ができた！ +${e.pts}` : e.t === 'hot' ? (e.id === 'yakko' ? '湯どうふ' : 'あつあつ') : `${'〇一二三'[e.n]}の品 +${e.pts}`, col: big ? '#ffe070' : '#ffd0a0', life: big ? 90 : 44, big: big ? 1 : 0 }); }
      if (e.t === 'catShoo') { const x = OX + e.x, y = OY + e.y; mono.ke(x, y - 4, 7, ['#f0a04c', '#ffd8a8', '#e08838']); for (let i = 0; i < 5; i++) chips.push({ x: x + (i - 2) * 3, y: y + 5, vx: (i - 2) * 0.4, vy: -0.4 - Math.random() * 0.4, life: 18, col: 'rgba(240,230,210,0.8)' }); }
      if (e.t === 'pop') pops.push({ x: OX + e.c * T + 12, y: OY + e.r * T + 4, life: 30 });
      else if (e.t === 'chip') { const col = CHIPCOL[e.k] || '#fff'; for (let i = 0; i < 4; i++) chips.push({ x: OX + e.c * T + 12, y: OY + e.r * T + 9, vx: (Math.random() - 0.5) * 2.2, vy: -1 - Math.random() * 1.4, life: 22 + Math.random() * 10, col }); }
      else if (e.t === 'hpUp') floats.push({ x: OX + e.c * T + 12, y: OY + e.r * T - 16, text: '信用がもどった', col: '#ffb0c0', life: 70, big: 0 });
      else if (e.t === 'shake') shakeT = Math.max(shakeT, e.n);
      else if (e.t === 'dash') for (let i = 0; i < 6; i++) chips.push({ x: OX + s.p.x + (Math.random() - 0.5) * 8, y: OY + s.p.y + 6, vx: -s.p.fx * Math.random() * 1.2, vy: -Math.random() * 0.6, life: 16, col: 'rgba(240,230,210,0.8)' });
      else if (e.t === 'kasane') { const x = OX + s.p.x, y = OY + s.p.y; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; chips.push({ x: x + s.p.fx * 9, y: y - 4, vx: Math.cos(a) * 1.3, vy: Math.sin(a) * 0.8 - 0.6, life: 18, col: i % 2 ? '#fff0a0' : '#ffffff' }); } }
      else if (e.t === 'tsura') { const x = OX + e.c * T + 12, y = OY + e.r * T + 6; for (let i = floats.length - 1; i >= 0; i--) if (floats[i].tsura) floats.splice(i, 1); floats.push({ x: x - 34, y: y - 26, tsura: 1, text: '+' + e.v, col: e.n >= 3 ? '#ffd84a' : '#ffe9a8', life: 84, big: 1 }); const m = e.n >= 3 ? 34 : 18; for (let i = 0; i < m; i++) { const a = i / m * 6.28, v = 1.6 + (i % 3) * 0.8; chips.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 44, col: ['#ffe070', '#ff9a5a', '#fff6d0'][i % 3] }); } }
      else if (e.t === 'served') {
        const x = OX + e.c * T + 12, y = OY + e.r * T + 6;
        floats.push({ x, y, text: '+' + (e.pts + e.tip + e.bonus + (e.oka || 0) + (e.hot || 0) + (e.show || 0) + (e.zep || 0) + (e.furi || 0) + (e.last || 0) + (e.like || 0) + Math.max(0, e.tsuu || 0)), col: '#ffe070', life: 70, big: 1, sv: 1 });
        if (e.streak >= 2) floats.push({ x, y: y + 12, text: e.streak + '連続', col: '#ff9a5a', life: 70, big: 0, sv: 1 });
        if (e.naj) floats.push({ x: x - 44, y: y + 2, text: '♥', col: '#ff7aa8', life: 80, big: 1 });
        if (e.like) floats.push({ x: x - 26, y: y + 2, text: '好', col: '#ffb0c8', life: 70, big: 0 });
        if (e.zep) floats.push({ x, y: y + 24, text: '絶品 +' + e.zep, col: '#fff0a0', life: 70, big: 0, sv: 1 });
        if (e.hot) floats.push({ x: x - 50, y: y + 14, text: 'あつあつ +' + e.hot, col: '#ffb070', life: 70, big: 0 });
        if (e.tsuu > 0) { floats.push({ x: x - 78, y: y + 2, text: 'うむ、見事！', col: '#e8d0ff', life: 90, big: 1 }); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; chips.push({ x, y, vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 2.4 - 0.5, life: 40, col: i % 2 ? '#c8a8ff' : '#fff0a0' }); } }
        else if (e.tsuu < 0) floats.push({ x, y: y - 14, text: 'ふむ…', col: '#b8b0c8', life: 70, big: 0 });
        for (let i = 0; i < 18; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 2; chips.push({ x, y: y + 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 30 + Math.random() * 20, col: ['#ffe070', '#ff8a5a', '#8ad0ff', '#a8e870'][i % 4] }); }
        fuda.mark(e.n, 'done'); const gst = guests.get(e.n); if (gst) { gst.state = 'happy'; gst.t = 0; if (RECIPES[e.id]) flyers.push({ gst, item: { plate: true, parts: [...RECIPES[e.id].parts].sort() }, x0: x, y0: y + 4, t: 0 }); }
        if (e.streak >= 5 && e.streak % 5 === 0) {
          const lv = Math.min(3, e.streak / 5);
          hanjo = { t: 0, text: lv >= 3 ? '千客万来' : lv === 2 ? '大繁盛' : '好調', n: e.streak, lv };
          for (let i = 0; i < 30 + lv * 25; i++) confetti.push({ x: Math.random() * VW, y: -10 - Math.random() * 80, vx: (Math.random() - 0.5) * 0.6, vy: 0.6 + Math.random() * 0.8, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.3, life: 200 + Math.random() * 80, col: ['#ff8aa0', '#ffe070', '#ffffff', '#ffb0c8', '#f07a50'][i % 5] });
        }
      }
      else if (e.t === 'leave') { fuda.mark(e.n, 'torn'); const gst = guests.get(e.n); if (gst) { gst.state = 'angry'; gst.t = 0; if (gst.o.kind !== 'offer' && gst.o.kind !== 'najimi') fuda.broke(gst.x - 2, Math.min(VH - 34, gst.y - 22)); } }
      else if (e.t === 'fire') { for (let i = 0; i < 14; i++) steam.push({ big: 1, x: OX + e.c * T + 4 + Math.random() * 16, y: OY + e.r * T + 6, vy: -0.5 - Math.random() * 0.5, life: 50 + Math.random() * 30, col: '40,36,36' }); }
      else if (e.t === 'pat') { for (let i = 0; i < 6; i++) steam.push({ x: OX + e.c * T + 6 + Math.random() * 12, y: OY + e.r * T + 4, vy: -0.6 - Math.random() * 0.3, life: 26, col: '120,110,100' }); }
      else if (e.t === 'smoke') for (let i = 0; i < 10; i++) steam.push({ x: OX + e.c * T + 8 + Math.random() * 8, y: OY + e.r * T + 6, vy: -0.3 - Math.random() * 0.4, life: 60 + Math.random() * 30, col: '60,56,56' });
    }
  }


  function draw(s) {
    events(s); hands.track(s); begin(); if (bgStage !== s.stage + ':' + s.seedTag) buildBg(s);
    const f = s.f, K = LOOK[s.stage % LOOK.length]; g.save();
    if (shakeT > 0) { g.translate((Math.random() - 0.5) * shakeT * 0.6, (Math.random() - 0.5) * shakeT * 0.6); shakeT--; }
    g.drawImage(bg.c, 0, 0, VW, VH); g.drawImage(scn.c, 0, 0, VW, VH); ambienceBack(s); if (s.ura) { chimes(g, f); drawRiver(g, s, add, s.over || s.fest ? null : facing(s)); } if (s.fest) fest.back(s); yoiBack(g, s, add); mealBack(g, s, add, label); kurai.floor(g, s, add);
    // 設備の中身
    const ft0 = s.over ? null : facing(s);
    for (const t of s.tiles) {
      if (t.kind === 'floor' || t.kind === 'kawa') continue; const x = OX + t.c * T, y = OY + t.r * T, cx = x + 12, cy = y + 7, heat = t.kind === 'pot' || t.kind === 'pan' || t.kind === 'fry';
      if (t.fire) { fire(cx, cy + 5, f + t.c * 9); if (f % 5 === 0) steam.push({ big: 1, x: cx - 6 + Math.random() * 12, y: cy - 12, vy: -0.6, life: 60, col: '40,36,36' }); for (let i = 0; i < t.fire.hp; i++) ball(g, x + 5 + i * 5, y - 7, 1.9, '#ff7a3c', { hi: 0.7, lw: 0.6 }); continue; }
      if (t.kind === 'crate') { const n = left(s, t.ing); drawCrate(g, t.ing, x, y, n === Infinity ? 9 : n); if (n !== Infinity) stockTag(x + 12, y + 16.4, n, f); continue; }
      if (!t.item) { if (t.kind === 'board') knife(g, x + 18.4, y + 7, 0.24); continue; }
      const it = t.item;
      if (heat) {
        const cooked = it.st === 'cook' || it.st === 'soup'; if (it.st !== 'burn') flames(t.kind === 'pan' ? cx - 0.4 : cx, y + (t.kind === 'fry' ? 11.4 : 12), f + t.c * 7, t.high, t.kind === 'fry' ? 7 : 8);
        if (t.toss) { if (t.kind === 'pot') potFill(x, y, { ...it, k: '' }, f, t); add(() => glow(g, cx, cy, 24, '#ff8a30', 0.7)); for (let i = 0; i < 5; i++) flame(g, cx - 9 + i * 4.5, y + 13, 6, 9 + t.toss.n * 5 + Math.sin(f * 0.5 + i * 2) * 3, f + i * 13); continue; }
        if (furiOk(t) && ft0 === t) { const k = Math.abs(Math.sin(f * 0.09)) * 2; label('振る', cx, y - 9 - k, 7, '#ffe9a0'); }
        if (t.kind === 'pot') potFill(x, y, it, f, t); else if (t.kind === 'fry') fryFill(x, y, it, f, t); else { g.save(); g.translate(x + 11.6, y + 6.2 + (it.st === 'raw' ? Math.sin(f * 0.6) * 0.25 : 0)); g.scale(1, 0.86); drawItem(g, it, 0, 0, 0.92); g.restore(); if (it.st !== 'burn') for (let i = 0; i < 4; i++) { const k = ((f * 0.05 + i * 0.27 + t.c) % 1); oval(g, x + 5 + h2(i, (f * 0.05 + i * 0.27 + t.c) | 0) * 13, y + 10 - k * 5, 0.55 * (1 - k) + 0.2); g.fillStyle = `rgba(255,226,130,${1 - k})`; g.fill(); } }
        if (it.st !== 'burn' && f % 12 === 0) steam.push({ x: cx - 4 + Math.random() * 8, y: cy - 5, vy: -0.4, life: 46, col: '255,255,255' });
        if (it.st === 'burn' && f % 6 === 0) steam.push({ big: 1, x: cx - 3 + Math.random() * 6, y: cy - 4, vy: -0.5, life: 60, col: '50,46,46' });
        if (cooked && t.t < ZEP_T) { const k = 1 - t.t / ZEP_T; add(() => { glow(g, cx, cy, 19, '#ffd050', 0.42 + 0.3 * k * ((f >> 2) & 1)); g.beginPath(); g.ellipse(cx, cy, 11.4 + Math.sin(f * 0.3) * 0.6, 8.6 + Math.sin(f * 0.3) * 0.5, 0, 0, 6.283); stroke(g, `rgba(255,224,120,${0.6 + 0.4 * k})`, 1.4); }); if (f % 6 === 0) pops.push({ x: cx - 7 + Math.random() * 14, y: cy - 9 + Math.random() * 8, life: 18, gold: true }); }
        if (it.st !== 'burn') { if (!cooked) bar(x + 3, y - 4.4, T - 6, t.t / COOK[t.kind], '#6cdc54'); else if (t.t > BURN[t.kind] * 0.45) { const on = (f >> 3) & 1; bar(x + 3, y - 4.4, T - 6, 1 - t.t / BURN[t.kind], on ? '#ff4830' : '#ffb030'); g.save(); g.translate(x + T - 3.4, y - 7); g.scale(on ? 1.15 : 1, on ? 1.15 : 1); ball(g, 0, 0, 4.4, on ? '#ff4830' : '#ffc040', { hi: 0.5, lw: 0.8 }); g.font = `bold 7px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('!', 0, 2.5); g.restore(); } else { ball(g, x + T - 4, y - 2.6, 3.4, '#58c84c', { hi: 0.5, lw: 0.7 }); L(g, '#ffffff', 1.1, x + T - 5.6, y - 2.6, x + T - 4.4, y - 1.3, x + T - 2.3, y - 4); } }
      }
      else { hands.onTile(s, t, it, cx, cy + (t.kind === 'board' ? 0 : 0.6), 1.04); if (t.kind === 'board') { if (!(s.p.chopping && facing(s) === t)) knife(g, x + 20.4, y + 7, 0.24); if (it.st === 'raw' && t.t > 0) bar(x + 3, y - 4.4, T - 6, t.t / CHOP_TIME, '#5cb0ff'); } }
    }
    for (const t of s.tiles) if (t.high && !t.fire && (t.kind === 'pot' || t.kind === 'pan' || t.kind === 'fry')) { const x = OX + t.c * T, y = OY + t.r * T; rr(g, x - 0.4, y + T - 12, 9.4, 9.4, 1.6); body(g, '#dc3420', y + T - 12, y + T - 2, { hi: 0.4, lw: 0.8 }); g.font = `bold 7px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#fff6e0'; g.fillText('強', x + 4.3, y + T - 4.8); }
    // 向いている台: 角のかぎ
    const ft = s.over ? null : facing(s);
    if (ft) { const x = OX + ft.c * T, y = OY + ft.r * T - 1.6, w = T, h = T - 3.6, p = Math.sin(f * 0.12) * 0.7 + 0.4; add(() => { g.fillStyle = 'rgba(255,240,190,0.13)'; rr(g, x, y, w, h, 2); g.fill(); }); for (const [lw, c] of [[2.8, 'rgba(70,24,10,0.9)'], [1.4, '#fff2b8']]) { g.beginPath(); for (const [a, b, sx, sy] of [[x - p, y - p, 1, 1], [x + w + p, y - p, -1, 1], [x - p, y + h + p, 1, -1], [x + w + p, y + h + p, -1, -1]]) { g.moveTo(a, b + sy * 5.4); g.lineTo(a, b); g.lineTo(a + sx * 5.4, b); } g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = lw; g.stroke(); } }
    if (s.teach && !s.over) { const t = s.teach.t, x = OX + t.c * T + T / 2, y = OY + t.r * T - 5 + Math.sin(f * 0.14) * 2.4, wt = s.teach.wait; add(() => glow(g, x, OY + t.r * T + 9, 22, '#ffd860', 0.4 + 0.15 * Math.sin(f * 0.14))); g.beginPath(); g.moveTo(x - 6.5, y - 8); g.lineTo(x - 2.6, y - 8); g.lineTo(x - 2.6, y - 14); g.lineTo(x + 2.6, y - 14); g.lineTo(x + 2.6, y - 8); g.lineTo(x + 6.5, y - 8); g.lineTo(x, y); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = '#4a1c10'; g.lineWidth = 2.6; g.stroke(); g.fillStyle = wt ? '#c8d8e8' : '#ffd23c'; g.fill(); } // 手引きの矢じるし
    if (s.cat) { const k = s.cat, x = OX + k.x, y = OY + k.y; g.save(); if (k.mode === 'run') g.globalAlpha = Math.max(0.15, 1 - k.t / 40); drawCat(g, x, y, k, f); if (k.mode === 'eye') { bar(x - 9, y - 19, 18, k.t / 75, '#ff6040'); label('!', x, y - 21, 11, '#ffe040'); } g.restore(); }
    if (s.ikioi > 0) { const px = OX + s.p.x, py = OY + s.p.y, k = Math.min(1, s.ikioi / 60); add(() => { glow(g, px, py + 5, 24, '#ffa830', 0.75 * k, 13); glow(g, px, py - 8, 18, '#ffc050', 0.3 * k); }); if (f % 3 === 0) steam.push({ hot: 1, x: px - 6 + Math.random() * 12, y: py + 6, vy: -0.6, life: 26, col: '255,200,90' }); }
    if (s.fest) fest.floor(s); yoiMid(g, s, add); daru.draw(g, s, s.stage > 2); piyo.update(s); piyo.draw(s, false); drawPillars(s, true); chef(s); piyo.draw(s, true); mealFront(g, s, add);
    // 投げた材料: 弧を描いて飛ぶ（影は床に）
    if (s.flying) for (const q of s.flying) { const k = q.t / q.n, tx = (q.c + 0.5) * T, ty = (q.r + 0.5) * T, x = OX + q.x0 + (tx - q.x0) * k, y = OY + q.y0 + (ty - q.y0) * k, hgt = Math.sin(k * Math.PI) * (10 + q.n * 0.8); shadow(g, x, y + 6, 6 * (1 - k * 0.3), 2.2, 0.45); g.save(); g.translate(x, y - hgt - 4); g.rotate(q.t * 0.35 * (s.p.fx || 1)); drawItem(g, q.it, 0, 0, 1.05); g.restore(); }
    drawFuri(s, f); particles(s); board(s); drawGuests(s); tickets(s); ambienceFront(s); yoiFront(g, s, add, k => drawItem(g, { k, st: 'raw' }, 0, 0, 1)); if (s.fest) fest.front(s); kurai.front(g, s); g.restore();
    if (s.p.pile && s.p.pile.length && !s.tsura) { const q = tsuraOf(s); if (q.n > 1) { const x = OX + 14 * T - 13, y = OY + 1.5 * T + Math.sin(f * 0.12) * 1.2; add(() => glow(g, x + 6, y, 30, '#ffc860', 0.4 + 0.15 * Math.sin(f * 0.12))); rr(g, x - 27, y - 7.4, 52, 14.8, 7.4); body(g, '#fff4d4', y - 7.4, y + 7.4, { hi: 0.3, lo: 0.14, lw: 1 }); g.beginPath(); g.moveTo(x + 24, y - 4); g.lineTo(x + 31, y); g.lineTo(x + 24, y + 4); g.closePath(); g.fillStyle = '#d8402c'; g.fill(); g.font = `bold 8px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#b03020'; g.fillText('まとめ +' + q.pts, x - 1, y + 2.9); } }
    for (let i = floats.length - 1; i >= 0; i--) { const p = floats[i]; p.life--; if (p.life <= 0) { floats.splice(i, 1); continue; } p.age = (p.age || 0) + 1; const z = p.age < 6 ? 0.5 + p.age * 0.13 : p.age < 11 ? 1.28 - (p.age - 6) * 0.056 : 1, rise = Math.min(14, (70 - p.life) * 0.6); g.save(); g.globalAlpha = Math.min(1, p.life / 20); g.translate(p.x - 14, p.y - rise); g.scale(z, z); label(p.text, 0, 0, p.big ? 13 : 9, p.col); g.restore(); }
    // お祝い: 花びらと帯
    for (let i = confetti.length - 1; i >= 0; i--) { const c = confetti[i]; c.x += c.vx + Math.sin((f + i * 13) * 0.05) * 0.3; c.y += c.vy; c.a += c.va; c.life--; if (c.life <= 0 || c.y > VH + 10) { confetti.splice(i, 1); continue; } g.save(); g.globalAlpha = Math.min(1, c.life / 30); g.translate(c.x, c.y); g.rotate(c.a); g.scale(1, 0.4 + Math.abs(Math.sin(c.a * 2)) * 0.6); g.beginPath(); g.moveTo(0, 2.8); g.bezierCurveTo(-3.4, 0.4, -2, -3, 0, -1.7); g.bezierCurveTo(2, -3, 3.4, 0.4, 0, 2.8); g.fillStyle = c.col; g.fill(); g.restore(); }
    if (hanjo) {
      const h = hanjo; h.t++; if (h.t > 130) hanjo = null; else {
        const k = Math.min(1, h.t / 10), o = h.t > 105 ? (h.t - 105) / 25 : 0, y = 0, w = 218 * (1 - Math.pow(1 - k, 3)), cx = VW / 2; g.save(); g.globalAlpha = Math.max(0, 1 - o) * 0.9; g.translate(cx, 81); g.scale(0.7, 0.7); g.translate(-cx, 0); glow(g, cx, y, 150, '#ffc040', 0.5, 40); for (const s0 of [-1, 1]) { poly(g, [cx + s0 * w / 2, y - 11, cx + s0 * (w / 2 + 15), y - 11, cx + s0 * (w / 2 + 9), y + 2, cx + s0 * (w / 2 + 15), y + 15, cx + s0 * w / 2, y + 15]); body(g, '#8c1c18', y - 11, y + 15, { lw: 0.9 }); } rr(g, cx - w / 2, y - 17, w, 34, 2); body(g, '#d03424', y - 17, y + 17, { hi: 0.3, lo: 0.36, lw: 1.2 }); for (const a of [-14, 13]) { g.fillStyle = '#ffd870'; g.fillRect(cx - w / 2 + 3, y + a, w - 6, 1); }
        if (k >= 1) { const z = h.t < 18 ? 1 + (18 - h.t) * 0.06 : 1; g.save(); g.translate(cx - 14, y + 7.4); g.scale(z, z); label(h.text, 0, 0, h.lv >= 2 ? 21 : 19, h.lv >= 2 ? '#ffe270' : '#fff8e0', MIN, 'rgba(76,8,8,0.95)'); g.restore(); label(h.n + ' 連続', cx + 74, y + 5, 10.4, '#ffe9a8'); label('勢い！ 足と包丁が速くなる', cx, y + 31, 11.4, '#fff4d8'); } g.restore();
      }
    }
    if (!vig) vig = vignette(VW, VH, '#160608', 0.42); g.drawImage(vig.c, 0, 0, VW, VH); noren.draw(s.f); void K;
  }
  // 食材箱の残りの数
  function stockTag(x, y, n, f) { const low = n <= 1, on = n === 0 && (f >> 4) & 1; rr(g, x - 6.4, y - 4, 12.8, 7.4, 2.4); body(g, n === 0 ? (on ? '#c03020' : '#5a4a48') : low ? '#e0602c' : '#fff6dc', y - 4, y + 3.4, { hi: 0.3, lo: 0.12, lw: 0.7 }); g.font = `bold 6.4px ${FONT}`; g.textAlign = 'center'; g.fillStyle = low ? '#fff6e4' : '#5a2414'; g.fillText(n === 0 ? '切れ' : '×' + n, x, y + 2, 11); }
  // 品書きの木札: 左の軒先に下がる。残りの皿の数が小さな丸
  function board(s) {
    if (s.st.feast) return; const M = s.menu, n = M.length, h = Math.min(33, 150 / n), y0 = 44; L(g, '#4a2c18', 2.4, 1, y0 - 3, 44, y0 - 3); L(g, '#b8864c', 1.2, 1, y0 - 3.4, 44, y0 - 3.4);
    M.forEach((id, i) => { const y = y0 + i * (h + 2.4), sw = Math.sin(s.f * 0.02 + i) * 0.4, k = plates(s, id), done = s.dishCount[id], out = !servable(s, id) && !s.orders.some(o => o.id === id); for (const a of [9, 35]) L(g, '#c8a060', 0.7, a, y - 3, a + sw, y + 1); g.save(); g.translate(sw, 0); shadow(g, 22, y + h, 18, 2, 0.3); rr(g, 2.6, y, 39, h, 2); body(g, out ? '#8c7c70' : done ? '#ffe9ae' : '#f0d8a4', y, y + h, { hi: 0.3, lo: 0.16, lw: 0.8 }); g.globalAlpha = out ? 0.45 : 1; drawItem(g, { plate: true, parts: RECIPES[id].parts }, 15, y + h * 0.4, Math.min(0.92, h / 30)); g.globalAlpha = 1;
      g.font = `bold 5.2px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#4a2010'; g.fillText(RECIPES[id].name, 22, y + h - 2.6, 36); if (out) { g.save(); g.translate(32, y + h * 0.36); g.rotate(-0.2); rr(g, -8, -4, 16, 8, 1.4); stroke(g, '#b02818', 1); g.font = `bold 5.6px ${FONT}`; g.fillStyle = '#b02818'; g.fillText('売切', 0, 2); g.restore(); } else if (k < 50) for (let j = 0; j < 2; j++) ball(g, 29 + j * 6.4, y + h * 0.36, 2.2, j < k ? '#f0a030' : '#b89c78', { hi: j < k ? 0.6 : 0.1, lw: 0.55 }); else { g.font = `bold 6px ${FONT}`; g.fillStyle = '#8a4a20'; g.fillText('いつも', 32.4, y + h * 0.42, 15); } g.restore(); });
  }
  // こんろの火: 鍋の下からのぞく青い炎（強火は橙）
  // 鍋ふり: 宙を舞う品と、ちぢむ輪（金になったら振る）。火柱は決まったあとのひととき
  const pillars = [];
  function drawFuri(s, f) {
    for (const t of s.tiles) { const q = t.toss; if (!q) continue; const cx = OX + t.c * T + 12, cy = OY + t.r * T + 7, h = furiH(q), d = FURI_DUR[q.n - 1], on = inWin(q), k = Math.max(0, (d - q.t) / d), ix = cx + (oku(s, cx, cy) ? (q.n % 2 ? 1 : -1) * Math.sin(Math.min(1, q.t / d) * Math.PI) * 27 : 0); // 顔の横を、右・左・右と弧で通す
      add(() => { glow(g, ix, cy - h, 17, '#ffb040', 0.7); for (let i = 1; i < 5; i++) glow(g, ix + (cx - ix) * i * 0.12, cy - h + i * 5 * (q.t < d / 2 ? 1 : -0.6), 7 - i, '#ff8a30', 0.4 - i * 0.07); });
      g.save(); g.translate(ix, cy - h); g.rotate(q.t / d * 6.283 * (q.n % 2 ? 1 : -1)); drawItem(g, t.item, 0, 0, 1.15); g.restore();
      g.beginPath(); g.ellipse(cx, cy + 1, 13, 9.4, 0, 0, 6.283); stroke(g, on ? '#fff2a0' : 'rgba(255,255,255,0.55)', on ? 2.6 : 1.2);
      const z = 1 + k * 1.5; g.beginPath(); g.ellipse(cx, cy + 1, 13 * z, 9.4 * z, 0, 0, 6.283); stroke(g, on ? '#ffc83a' : 'rgba(255,190,110,0.85)', 1.6);
      if (on) label('今！', cx + 25, cy + 3, 10, '#ffe45a'); }
    for (let i = pillars.length - 1; i >= 0; i--) if (++pillars[i].t > pillars[i].n) pillars.splice(i, 1); drawPillars(s, false);
  }
  // 火柱: こんろの向こうに立つこよみは隠さない。後ろに炎をまるごと立て、手前には鍋からこぼれる低い火だけを重ねる
  function drawPillars(s, back) {
    const hx = OX + s.p.x, hy = OY + s.p.y; for (const p of pillars) { const near = Math.abs(p.x - hx) < p.w * 0.5 + 16 && hy < p.y && p.y - hy < 46; if (back && !near) continue; const k = p.t / p.n, up = Math.min(1, p.t / 6) * (1 - k * k); g.save(); g.globalAlpha = Math.min(1, (1 - k) * 2);
      if (back || !near) add(() => { glow(g, p.x, p.y - p.h * 0.4, p.h * 0.9, '#ff8a30', 0.6 * (1 - k)); });
      if (back) drawHibashira(g, p.x, p.y + 1, p.w * 1.3, p.h * 1.14 * up, p.t + 40); else drawHibashira(g, p.x, p.y + 4, near ? p.w * 0.62 : p.w, (near ? Math.min(15, p.h * 0.3) : p.h) * up, p.t + 40); g.restore(); }
  }
  function flames(cx, cy, f, high, r) { add(() => { glow(g, cx, cy, high ? 19 : 14, high ? '#ff8030' : '#4c90ff', high ? 0.75 : 0.5, high ? 11 : 8); for (let i = 0; i < 9; i++) { const a = (i / 8) * 2 - 1, h = (high ? 7.4 : 4.4) * (0.75 + 0.35 * Math.sin(f * 0.5 + i * 2.1)), x = cx + a * r, y = cy + Math.sqrt(1 - a * a) * 2.4; for (const [w, k, c] of high ? [[1.8, 1, 'rgba(255,100,30,0.95)'], [1, 0.65, 'rgba(255,226,120,1)']] : [[1.5, 1, 'rgba(60,130,255,0.95)'], [0.8, 0.6, 'rgba(210,240,255,1)']]) { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.7, y - h * k * 0.5, x + a * 1.4, y - h * k); g.quadraticCurveTo(x + w * 0.7, y - h * k * 0.5, x + w, y); g.closePath(); g.fillStyle = c; g.fill(); } } }); }
  function potFill(x, y, it, f, t) { potBack(g, x, y); const c = it.st === 'burn' ? '#2c1c18' : it.k === 'rice' ? '#f8f4e6' : it.k === 'tofu' ? (it.st === 'soup' ? '#c07c38' : '#e4cfa0') : it.k === 'daikon' ? (it.st === 'cook' ? '#c88c44' : '#e0d0a4') : '#e8d8a0', cx = x + 12, cy = y + 5.4; g.save(); oval(g, cx, cy, 6.6, 3.6); g.clip(); g.fillStyle = c; g.fillRect(x, y, T, T); const q = g.createLinearGradient(0, cy - 4, 0, cy + 4); q.addColorStop(0, 'rgba(60,20,10,0.42)'); q.addColorStop(1, 'rgba(255,255,255,0.22)'); g.fillStyle = q; g.fillRect(x, y, T, T);
    if (it.k === 'takenoko' && it.st !== 'burn') for (const [a, b, r] of [[-2.6, 0.6, -0.4], [2.4, 0.2, 0.5], [0, 1.6, 0.1]]) { g.save(); g.translate(cx + a, cy + b + Math.sin(f * 0.1 + a) * 0.3); g.rotate(r); poly(g, [0, -2.8, 1.9, 1.4, -1.9, 1.4]); body(g, it.st === 'cook' ? '#f0cc7c' : '#fff0c8', -3, 2, { lw: 0.45 }); L(g, 'rgba(150,100,40,0.7)', 0.35, -1, 0, 1, 0); g.restore(); } if (it.k === 'tofu' && it.st !== 'burn') for (const [a, b] of [[-3, 0], [1, -1.2], [2.6, 1.4], [-1, 2]]) { rr(g, cx + a - 1.1, cy + b - 0.9 + Math.sin(f * 0.1 + a) * 0.3, 2.3, 1.8, 0.3); body(g, '#fffdf2', cy + b - 1, cy + b + 1, { lw: 0.35 }); } if (it.k === 'daikon' && it.st !== 'burn') for (const [a, b] of [[-2.6, 0.2], [2.4, -0.4], [0.2, 1.8]]) { oval(g, cx + a, cy + b, 2.4, 1.5); body(g, it.st === 'cook' ? '#f0c478' : '#fffbe8', cy - 2, cy + 3, { lw: 0.45 }); } if (it.k === 'rice' && it.st !== 'burn') for (let i = 0; i < 20; i++) { oval(g, cx + (h2(i, 1) - 0.5) * 12, cy + (h2(i, 2) - 0.5) * 6, 0.6, 0.3, i); g.fillStyle = i % 2 ? '#fff' : 'rgba(190,176,140,0.8)'; g.fill(); }
    if (it.st !== 'burn') for (let i = 0; i < 5; i++) { const k = ((f * 0.04 + i * 0.23 + t.c * 0.3) % 1); oval(g, cx + (h2(i, 9 + t.c) - 0.5) * 10, cy + (h2(i, 11) - 0.5) * 4.6, 0.4 + k * 1.1, 0.3 + k * 0.8); g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - k)})`; g.lineWidth = 0.5; g.stroke(); } g.restore(); oval(g, cx, cy, 6.7, 3.7); stroke(g, 'rgba(30,20,30,0.6)', 0.5); }
  function fryFill(x, y, it, f, t) { const cx = x + 12, cy = y + 6; if (it.st === 'burn') { g.fillStyle = 'rgba(60,26,8,0.75)'; rr(g, x + 4.6, y + 2, T - 9.2, T - 12.6, 1); g.fill(); } g.save(); rr(g, x + 4, y - 3, T - 8, T - 8.4, 1); g.clip(); drawItem(g, it, cx, cy + Math.sin(f * 0.25) * 0.4, 0.84); if (it.st !== 'burn') for (let i = 0; i < 12; i++) { const k = ((f * 0.05 + i * 0.17 + t.c * 0.2) % 1); oval(g, x + 5.4 + h2(i, t.c) * 13.2, y + 3 + h2(i, 5) * 8, 0.4 + k * 0.9); g.fillStyle = `rgba(255,244,190,${0.95 * (1 - k)})`; g.fill(); } g.restore(); }
  function fire(cx, y, f) { add(() => glow(g, cx, y - 6, 36, '#ff8020', 0.9)); oval(g, cx, y + 1, 9, 3); g.fillStyle = 'rgba(30,8,4,0.7)'; g.fill(); for (const [dx, w, h, p] of [[-5.6, 5.4, 15, 0], [5.4, 5.6, 16, 40], [0, 7.4, 23, 90], [-2.8, 4.6, 12, 150], [3.4, 4.4, 11, 200]]) flame(g, cx + dx, y + 2, w, h * (0.86 + 0.16 * Math.sin(f * 0.21 + p)), f + p); add(() => { for (let i = 0; i < 6; i++) { const k = (f * 0.022 + i * 0.17) % 1; glow(g, cx + (h2(i, 3) - 0.5) * 16 + Math.sin(f * 0.1 + i) * 2, y - 6 - k * 26, 1.8 * (1 - k) + 0.4, '#ffc050', 1 - k); } }); }
  function chef(s) {
    const p = s.p, x = OX + p.x, y = OY + p.y, f = s.f;
    if (p.dash > 0) trail.push({ x, y, life: 12, d: p.fx || 1, n: f }); for (let i = trail.length - 1; i >= 0; i--) { const q = trail[i]; if (--q.life <= 0) { trail.splice(i, 1); continue; } add(() => glow(g, q.x, q.y - 5, 13, '#7fd0ff', q.life / 30)); if (q.n % 3 === 0) ghostHero(g, H, q.x, q.y + 8, q.life / 24, '#fff0d0'); }
    shadow(g, x, y + 7, 9, 3.2, 0.5); const moving = p.walk !== p.walk0; p.walk0 = p.walk; p.mv = moving ? 6 : Math.max(0, (p.mv || 0) - 1);
    const o = { x, y: y + 8, scale: 1.1, f, cx: p.fx, sy: p.fy, run: p.mv > 0, pace: 1.1, staff: false, arts: s.arts || {}, low: s.hp <= 2 };
    if (p.dash > 0) o.pose = 'dash'; else if (p.chopping) o.pose = 'chop'; else if (p.hold) o.pose = 'carry';
    if (s.won) { o.pose = 'up'; o.happy = true; o.cx = 0.2; o.sy = 1; o.run = false; } else if (s.hp <= 0) { o.pose = 'cry'; o.mood = 'down'; o.cx = 0.2; o.sy = 1; o.run = false; }
    const up = p.fy < 0 && !p.fx, hx = up ? x - 8.8 : x + p.fx * 9.6, hy = y + (up ? 0.4 : p.fx ? 1.6 : 3.4) + (p.mv ? -Math.abs(Math.sin(f * 0.3)) : 0); // 顔をかくさない所に持つ
    drawHero(g, H, o); if (p.hold) { const L = [...(p.pile || []), p.hold]; const sx = L.length > 1 && p.fy > 0 && !p.fx ? 11 : 0; if (L.length > 1) shadow(g, hx + sx, hy + 5, 9, 2.6, 0.3); L.forEach((q, i) => { const qx = hx + sx + Math.sin(f * 0.16 + i * 0.9) * i * (p.mv ? 0.8 : 0.25), qy = hy + (L.length - 1) * 1.6 - i * 5.8; if (q === p.hold) hands.inHand(s, q, qx, qy, 1.02); else drawItem(g, q, qx, qy, 1.02); }); }
    if (p.chopping) { const ft = facing(s); if (ft) knife(g, ...hands.blade(s, ft)); }
  }
  // 注文の札: 壁にかかる。料理・材料と手間・残りの時間
  const HOW = { cook: { pot: '煮', pan: '焼', fry: '揚' }, chop: '切', raw: '生', soup: '切煮' };
  const bornF = new WeakMap(); // 札が下りる動きは、出てからのコマで数える（はじめての店は残り時間を満タンに保つので、残り時間からは数えられない）
  function tickets(s) {
    const L0 = s.orders.slice().sort((a, b) => a.n - b.n), w = L0.length > 4 ? 47 : 60, P = fuda.place(L0, i => 135 + i * (w + 1.4), w); L0.forEach((o, i) => { const age = (bornF.has(o) || bornF.set(o, s.f), Math.max(0, s.f - bornF.get(o))); card(s, o, P[i].x, 4 - Math.max(0, 14 - age) * 2.4 + (o.left / o.max < 0.25 ? Math.sin(s.f * 0.5) * 0.5 : 0), P[i].w); }); fuda.draw(g, (o, x, y, w) => card(s, o, x, y, w));
  }
  function card(s, o, x, y, w) { // 札一枚
      const rc = RECIPES[o.id], r = Math.max(0, o.left / o.max), hot = r < 0.25, off = o.kind === 'offer';
      shadow(g, x + w / 2, y + 33, w * 0.46, 2.4, 0.35); rr(g, x, y, w, 32, 2.4); body(g, off ? '#ffe9a0' : hot ? '#ffd8c8' : '#fff8e6', y, y + 32, { hi: 0.4, lo: 0.1, lw: 0.8 }); rr(g, x, y, w, 8.6, 2.4); g.fillStyle = o.kind === 'najimi' ? '#d04a78' : off ? '#c88a1c' : o.vip ? '#b8862c' : hot ? '#d8402c' : '#8c3a24'; g.fill();
      g.font = `bold 6.2px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#fff8e0'; const who = o.vip ? ['・常連', '常'] : o.kind === 'najimi' ? ['・なじみ', '♥'] : o.kind === 'kid' ? ['・子ども', '子'] : o.kind === 'group' ? ['・二人', '二'] : o.kind === 'okawari' ? ['・おかわり', '+1'] : null, tight = who && g.measureText(rc.name + who[0]).width > w - 6; // 入りきらない時は、料理名をつぶさず小さな印にする
      if (tight) { oval(g, x + 5.2, y + 4.3, 3.6); g.fillStyle = '#fff8e0'; g.fill(); g.font = `bold 5px ${FONT}`; g.fillStyle = '#8c3a24'; g.fillText(who[1], x + 5.2, y + 6.1); g.font = `bold 6.2px ${FONT}`; g.fillStyle = '#fff8e0'; g.fillText(rc.name, x + w / 2 + 3.6, y + 6.4, w - 12); } else g.fillText(rc.name + (who ? who[0] : ''), x + w / 2 - (off ? 4 : 0), y + 6.4, w - 6);
      const n = rc.parts.length, pw = (w - 4) / Math.max(2, n); rc.parts.forEach((id, k) => { const [ing, st] = id.split(':'), px = x + w / 2 + (k - (n - 1) / 2) * pw, how = st === 'cook' ? HOW.cook[ING[ing].cook] : HOW[st]; const stk = n > 2; drawItem(g, { k: ing, st: 'raw' }, px - (how === '生' || stk ? 0 : 3.4), y + (stk ? 15 : 18), stk ? 0.62 : 0.72); if (how !== '生') { g.font = `bold ${stk ? 5.4 : how.length > 1 ? 5.6 : 7}px ${FONT}`; g.fillStyle = st === 'chop' ? '#2a6cc0' : '#c8401c'; g.fillText(how, px + (stk ? 0 : 6.4), y + (stk ? 26 : 20.6)); } });
      rr(g, x + 3, y + 27.4, w - 6, 2.6, 1.2); g.fillStyle = 'rgba(70,30,20,0.35)'; g.fill(); if (r > 0.02) { rr(g, x + 3, y + 27.4, (w - 6) * r, 2.6, 1.2); g.fillStyle = r > 0.5 ? '#58b848' : r > 0.25 ? '#f0a828' : '#e83c24'; g.fill(); }
      if (o.ready) { const k = Math.min(1, (o.rt = (o.rt || 0) + 1) / 9), z = k < 1 ? 1.7 - k * 0.7 : 1; g.save(); g.translate(x + w - 13, y + 23.4); g.rotate(-0.14); g.scale(z, z); rr(g, -9, -4.6, 18, 9.2, 1.6); g.fillStyle = '#fff8e6'; g.fill(); stroke(g, '#d8402c', 1.1); g.font = `bold 5.8px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#d8402c'; g.fillText('できた', 0, 2.1); g.restore(); } else o.rt = 0;
      if (off) drawFruit(g, x + w - 5, y + 3.6, 4.6, s.fruits[o.fr], s.f, { aura: false });
  }
  function particles(s) {
    for (let i = steam.length - 1; i >= 0; i--) { const p = steam[i]; p.y += p.vy; p.x += Math.sin((p.life + i) * 0.2) * 0.2; if (!p.m) { p.m = p.life; p.v = (Math.random() * 4) | 0; } p.life--; if (p.life <= 0) { steam.splice(i, 1); continue; } const k = 1 - p.life / p.m; if (p.hot || p.col === '255,200,90') add(() => glow(g, p.x, p.y, 3.4 * (1 - k * 0.6), '#ffc050', 1 - k)); else puff(g, p.x, p.y, (p.big || p.col[0] !== '2' ? 6 : 4) + k * (p.big ? 12 : 8), 'rgb(' + p.col + ')', (p.col[0] === '2' ? 0.6 : 0.7) * Math.sin(Math.min(1, k * 3 + 0.2) * 1.57) * (1 - k), p.v); }
    for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.life--; if (p.life <= 0) { pops.splice(i, 1); continue; } if (p.gold) { const a = p.life / 18, y = p.y - (18 - p.life) * 0.4, r = 3.2 * a; add(() => { glow(g, p.x, y, r * 2, '#ffd860', a); poly(g, [p.x, y - r, p.x + 0.5, y - 0.5, p.x + r, y, p.x + 0.5, y + 0.5, p.x, y + r, p.x - 0.5, y + 0.5, p.x - r, y, p.x - 0.5, y - 0.5]); g.fillStyle = '#fff'; g.fill(); }); continue; } const k = 1 - p.life / 30; add(() => { g.beginPath(); g.arc(p.x, p.y + 3, 4 + k * 13, 0, 6.283); g.strokeStyle = `rgba(255,236,150,${1 - k})`; g.lineWidth = 2.4 * (1 - k); g.stroke(); }); }
    for (let i = chips.length - 1; i >= 0; i--) { const p = chips[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.97; p.life--; if (p.life <= 0) { chips.splice(i, 1); continue; } if (!p.r) { p.r = 0.9 + Math.random() * 0.9; p.a = Math.random() * 6; } g.globalAlpha = Math.min(1, p.life / 10); g.save(); g.translate(p.x, p.y); g.rotate(p.a + p.life * 0.2); if (p.col.startsWith('rgba')) { oval(g, 0, 0, p.r); } else rr(g, -p.r, -p.r * 0.7, p.r * 2, p.r * 1.4, 0.4); g.fillStyle = p.col; g.fill(); g.restore(); g.globalAlpha = 1; }
    if (chips.length > 300) chips.splice(0, chips.length - 300); mono.draw(g, x => x, y => y, null);
  }
  // 受け渡し口の外に並ぶお客さん
  function drawGuests(s) {
    if (yoro > 0) yoro--;
    const serves = s.tiles.filter(t => t.kind === 'serve'), baseY = serves.length ? OY + serves[0].r * T + 10 : OY + 40, alive = new Set();
    s.orders.forEach((o, i) => { alive.add(o.n); let q = guests.get(o.n); if (!q) { q = { n: o.n, id: o.id, x: 461, y: Math.max(VH + 20, ...[...guests.values()].filter(z => z.state === 'wait').map(z => z.y + 26)), state: 'wait', t: 0, o }; guests.set(o.n, q); } q.o = o; q.ty = baseY + i * 26; });
    for (const q of guests.values()) { if (q.state === 'wait' && Math.abs(q.ty - q.y) <= 0.8) q.arr = (q.arr || 0) + 1; guestFloor(g, q); }
    for (const q of [...guests.values()].sort((a, b) => (b.state === 'angry') - (a.state === 'angry') || a.y - b.y)) { // 怒って帰る客は、並ぶ客のうしろを通る
      q.t++; const yo = q.state === 'wait' && yoro > 0 ? Math.abs(Math.sin((yoro + q.n * 5) * 0.19)) * 6 * Math.min(1, yoro / 20) : 0; if (q.state === 'wait') { if (!alive.has(q.n)) { q.state = 'happy'; q.t = 0; } q.y += Math.max(-2.5, Math.min(2.5, q.ty - q.y)); } else if (q.state === 'happy') { q.x += 0.6; q.y -= q.t < 12 ? 1.5 - q.t * 0.12 : 0; if (q.t > 50) { guests.delete(q.n); continue; } } else { q.y += 1.6; q.x += (472 - q.x) * 0.1; if (q.t > 60) { guests.delete(q.n); continue; } }
      const r = q.o.left / q.o.max, mood = q.state === 'happy' ? 2 : q.state === 'angry' ? 0 : r > 0.5 ? 2 : r > 0.25 ? 1 : 0, a = q.state === 'wait' ? 1 : Math.max(0, 1 - q.t / 60); g.save(); g.globalAlpha = a; guestBack(g, q, s.f); drawGuest(g, { x: q.x, y: q.y - yo, n: q.n, kind: q.o.kind, who: q.o.who, vip: q.o.vip, state: q.state === 'wait' ? (yo ? 'joy' : Math.abs(q.ty - q.y) > 0.8 ? 'come' : 'wait') : q.state === 'happy' ? (q.t < 14 ? 'joy' : q.carry ? 'carry' : 'happy') : q.state }, s.f, mood);
      guestFront(g, q, s.f, Math.max(0, r)); if (q.state === 'wait') { if (q.o.kind === 'offer') { add(() => glow(g, q.x, q.y + 6, 20, '#ffd860', 0.24 + 0.1 * Math.sin(s.f * 0.1))); drawFruit(g, q.x + 8, q.y - 22, 4.6, s.fruits[q.o.fr], s.f); } const rc = RECIPES[q.id]; drawBubble(g, q.x - 29.5, q.y - 13, 19.6, 17.4, 2.4, q.o.vip ? '#fff0b8' : mood === 0 ? '#ffe0d4' : '#fffdf2'); drawItem(g, { plate: true, parts: rc.parts }, q.x - 19.7, q.y - 4.6, 0.86); if (q.o.kind === 'okawari') { rr(g, q.x - 15, q.y + 1, 30, 8.4, 2.6); body(g, '#e0483c', q.y + 1, q.y + 9.4, { hi: 0.4, lw: 0.7 }); g.font = `bold 6.2px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('おかわり', q.x, q.y + 7.4); } }
      else if (q.state === 'happy') { const hy = q.y - 18 - q.t * 0.25, z = 1 + Math.sin(q.t * 0.3) * 0.12; g.save(); g.translate(q.x, hy); g.scale(z, z); g.beginPath(); g.moveTo(0, 3.6); g.bezierCurveTo(-6, -0.6, -3, -5, 0, -2); g.bezierCurveTo(3, -5, 6, -0.6, 0, 3.6); body(g, '#ff5c84', -4, 4, { hi: 0.5, lw: 0.6 }); g.restore(); }
      if (q.carry) { drawItem(g, q.carry, q.x, q.y + 2, 0.86); if ((s.f + q.n * 7) % 10 === 0 && a > 0.3) steam.push({ x: q.x - 2 + Math.random() * 4, y: q.y - 4, vy: -0.4, life: 26, col: '255,255,255' }); } g.restore();
    }
    for (let i = flyers.length - 1; i >= 0; i--) { const q = flyers[i]; q.t++; const k = Math.min(1, q.t / 16), tx = q.gst.x, ty = q.gst.y + 2, x = q.x0 + (tx - q.x0) * k, y = q.y0 + (ty - q.y0) * k - Math.sin(k * Math.PI) * 16; if (k >= 1 || !guests.has(q.gst.n)) { q.gst.carry = q.item; flyers.splice(i, 1); continue; } add(() => glow(g, x, y, 14, '#ffe080', 0.6)); drawItem(g, q.item, x, y, 0.9 + Math.sin(k * Math.PI) * 0.35); }
  }
  // 店ごとの空気（後ろ）: 左の景色の動くところ
  function ambienceBack(s) {
    const f = s.f, st = s.stage, ix = season(); falling(g, f, ix, st, s.ev, add); g.save(); g.beginPath(); g.rect(0, 0, OX - 3.4, VH); g.clip();
    if (st === 0) { const k = Math.min(1, f / (STAGES[0].time * 60)), y = 168 - 90 * k; glow(g, 22, y, 40, '#fff0b0', 0.95); ball(g, 22, y, 7.4, '#fff4c4', { lo: 0.05, lw: 0 }); for (let i = 0; i < 2; i++) { const ph = (f + i * 97) % 180, hop = ph < 40 ? Math.abs(Math.sin(ph * 0.24)) * 4 : 0, x = 14 + i * 20 + (ph < 40 ? ph * 0.15 : 6) * (i ? -1 : 1), yy = 254 + i * 8 - hop, d = i ? -1 : 1, pk = ph > 60 && ph % 30 < 8 ? 1.7 : 0; g.save(); g.translate(x, yy); g.scale(d, 1); shadow(g, 0, 3.4 + hop, 4, 1.2, 0.4); poly(g, [-3, -0.6, -7, -1.8, -6.4, 0.6]); body(g, '#6a4024', -2, 1, { lw: 0.45 }); oval(g, 0, 0, 3.9, 2.9, -0.1); body(g, '#a86c3c', -3, 3, { hi: 0.4, lw: 0.6 }); oval(g, 0.8, 1.1, 2.4, 1.5); g.fillStyle = '#f8e8cc'; g.fill(); ball(g, 3, -2.2 + pk, 2.2, '#8c5028', { lw: 0.55 }); oval(g, 3.7, -1.4 + pk, 1, 0.8); g.fillStyle = '#fff4e0'; g.fill(); oval(g, 3.6, -2.6 + pk, 0.4); g.fillStyle = '#1c0c08'; g.fill(); poly(g, [5, -2.4 + pk, 6.6, -1.7 + pk, 5, -1.3 + pk]); g.fillStyle = '#e0a030'; g.fill(); g.restore(); } }
    if (st === 1) { for (let i = 0; i < 2; i++) { const x = ((f * 0.1 + i * 34) % 74) - 14; puff(g, x, 30 + i * 14, 18, '#ffffff', 0.8, i, 9); } if (ix === 0 || ix === 3) for (let i = 0; i < 2; i++) { const x = 24 + Math.sin(f * 0.013 + i * 2.6) * 19, y = 222 + Math.sin(f * 0.031 + i * 1.7) * 14, w = Math.abs(Math.sin(f * 0.28 + i)); for (const d of [-1, 1]) { oval(g, x + d * 1.7 * w, y - 0.6, 1.7 * w + 0.3, 2, d * 0.5); g.fillStyle = i ? '#fff4a0' : '#ffffff'; g.fill(); } L(g, '#3c2c20', 0.6, x, y - 1.4, x, y + 1.4); } }
    if (st === 2) { for (let i = 0; i < 3; i++) { const x = ((f * 0.16 + i * 19) % 80) - 14, y = 98 + i * 9 + Math.sin(f * 0.02 + i) * 3, u = Math.sin(f * 0.14 + i) * 2.2; g.beginPath(); g.moveTo(x - 4.4, y - u); g.quadraticCurveTo(x - 1.6, y - 1.6, x, y); g.quadraticCurveTo(x + 1.6, y - 1.6, x + 4.4, y - u); stroke(g, '#3c2034', 1.1); } smoke(f); }
    if (st === 3 || st === 4) { if (ix === 0 || ix === 3) add(() => { for (let i = 0; i < 9; i++) { const x = 24 + Math.sin(f * 0.007 + i * 2.1) * 22, y = 224 + Math.sin(f * 0.011 + i * 1.3) * 32, k = 0.5 + 0.5 * Math.sin(f * 0.05 + i * 1.9); glow(g, x, y, 4.4, '#d8ff70', k * 0.9); oval(g, x, y, 0.7); g.fillStyle = `rgba(250,255,200,${k})`; g.fill(); } }); smoke(f); }
    if (st === 4 && ix === 0) { if (f % 6 === 0) drops.push({ x: Math.random() * 48, y: 40, v: 0.35 + Math.random() * 0.4, ph: Math.random() * 6, col: ['#ffc8dc', '#fff0f6', '#ff9cc0'][(Math.random() * 3) | 0] }); for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.y += d.v; d.x += Math.sin(d.y * 0.05 + (d.ph || 0)) * 0.55; if (d.y > VH) { drops.splice(i, 1); continue; } g.save(); g.translate(d.x, d.y); g.rotate(d.y * 0.06 + (d.ph || 0)); g.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(d.y * 0.08))); oval(g, 0, 0, 1.7, 1.1); g.fillStyle = d.col; g.fill(); g.restore(); } } else drops.length = 0;
    g.restore();
  }
  function smoke(f) { for (let i = 0; i < 4; i++) { const k = (f * 0.004 + i * 0.25) % 1; puff(g, 13 + Math.sin(k * 5 + i) * 3 + k * 6, 184 - k * 44, 3 + k * 8, '#e8dce8', 0.4 * Math.sin(k * 3.14), i); } } // 夕餉の煙
  // 店ごとの空気（前）
  function ambienceFront(s) {
    const f = s.f, st = s.stage, K = LOOK[st % LOOK.length], out = s.outT > 0;
    if (st === 0 || st === 1) add(() => { for (let i = 0; i < 4; i++) { g.save(); g.translate(70 + i * 96, 34); g.rotate(0.42 + Math.sin(f * 0.004 + i) * 0.03); const q = g.createLinearGradient(0, 0, 0, 250); q.addColorStop(0, 'rgba(255,238,190,0)'); q.addColorStop(0.2, 'rgba(255,238,190,0.13)'); q.addColorStop(1, 'rgba(255,238,190,0)'); g.fillStyle = q; g.fillRect(-13 - i % 2 * 6, 0, 26 + i % 2 * 12, 260); g.restore(); } for (let i = 0; i < 14; i++) { const k = (f * 0.0016 + h2(i, 40)) % 1; glow(g, 60 + h2(i, 41) * 360 + Math.sin(f * 0.01 + i) * 8, 250 - k * 200, 1.6 + h2(i, 42) * 1.4, '#fff0c0', Math.sin(k * 3.14) * 0.6); } });
    if (K.night > 0.05 || out) { // 夜・雨・停電: 明かりのまわりだけ明るい
      const el = out ? 600 - s.outT : 0, fl = out && (el < 24 ? (el >> 2) % 2 === 0 : s.outT < 24 ? (s.outT >> 2) % 2 === 1 : false), a = out ? (fl ? 0.25 : 0.86) : K.night;
      dg.setTransform(LS, 0, 0, LS, 0, 0); dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, VW, VH); dg.fillStyle = `rgba(14,6,34,${a})`; dg.fillRect(out ? 0 : OX, 0, out ? VW : VW - OX, VH); dg.globalCompositeOperation = 'destination-out'; const hole = (x, y, r, k) => { const q = dg.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(0,0,0,${k})`); q.addColorStop(0.5, `rgba(0,0,0,${k * 0.62})`); q.addColorStop(1, 'rgba(0,0,0,0)'); dg.fillStyle = q; dg.fillRect(x - r, y - r, r * 2, r * 2); }, warm = [];
      hole(OX + s.p.x, OY + s.p.y, out ? 62 + Math.sin(f * 0.21) * 2 : 80, 0.96); for (const t of s.tiles) { const x = OX + t.c * T + 12, y = OY + t.r * T; if ((t.kind === 'pot' || t.kind === 'pan' || t.kind === 'fry') && t.item && t.item.st !== 'burn') { hole(x, y + 9, 38 + Math.sin(f * 0.3 + t.c) * 2, 0.85); warm.push([x, y + 9, 30, 0.3]); } else if (t.kind === 'irori') { hole(x, y + 7, 44 + Math.sin(f * 0.2 + t.c) * 2, 0.8); warm.push([x, y + 8, 30, 0.22]); } else if (t.kind === 'serve') { hole(x, y + 10, 46, 0.72); if (!out) warm.push([x, y + 8, 34, 0.18]); } } if (!out) { hole(OX + 96, 130, 120, 0.6); hole(OX + 288, 130, 120, 0.6); hole(VW - 22, 130, 90, 0.6); } g.drawImage(dark, 0, 0, VW, VH); add(() => { for (const [x, y, r, k] of warm) glow(g, x, y, r, '#ff9c40', k); });
      if (out) { const x = OX + s.p.x, y = OY + s.p.y - 8; L(g, '#5a3a20', 1, x + 8, y - 4, x + 10, y); lantern(g, x + 10, y + 5, 4, '#ffb060', '', f); }
    }
    if (s.rush) { const k = 0.4 + 0.2 * Math.sin(f * 0.12); add(() => { for (const [x, y] of [[0, VH * 0.5], [VW, VH * 0.5], [VW * 0.3, VH], [VW * 0.7, VH]]) glow(g, x, y, 130, '#ff4820', k * 0.55, 90); }); }
  }
  void blob; void mk;
  // 三膳の評判が格に届いた: 達磨が起き、並ぶ客が跳ね、花びらが舞う
  const kaku = n => { if (n <= daru.lv) return; daru.rise(n); yoro = 110; piyo.joy(); for (let i = 0; i < 34 + n * 20; i++) confetti.push({ x: Math.random() * VW, y: -10 - Math.random() * 90, vx: (Math.random() - 0.5) * 0.6, vy: 0.7 + Math.random() * 0.8, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.3, life: 190 + Math.random() * 80, col: ['#ffb0c8', '#ffe070', '#ffffff', '#ffd0dc'][i % 4] }); };
  return { draw, push, kaku, noren, reset: () => { if (fxq) fxq.length = 0; hands.reset(); piyo.reset(); bgStage = -1; pops.length = 0; steam.length = 0; chips.length = 0; floats.length = 0; guests.clear(); fuda.clear(); trail.length = 0; drops.length = 0; shakeT = 0; } };
}
