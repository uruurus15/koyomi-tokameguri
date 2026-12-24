// save.js — 保存。同じ Pages に置いた元の作品と混ざらないよう、koyomi.* だけを使う
import { newSave } from '../days.js';
const KEY = 'koyomi.save';
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) return Object.assign(newSave(), s); } catch (e) { /* 無視 */ } return null; }
export function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 無視 */ } }
// 「はじめから」で消した記録は、ひとつだけ取っておく。まちがえて消しても、タイトルからもどせる
const PREV = 'koyomi.prev';
export function wipe() { try { const o = localStorage.getItem(KEY); if (o) { const s = JSON.parse(o); if (s && (s.loop > 1 || s.day > 1 || s.won || s.ichiya || (s.log && s.log.length))) localStorage.setItem(PREV, o); } localStorage.removeItem(KEY); } catch (e) { /* 無視 */ } }
export function prevSave() { try { const s = JSON.parse(localStorage.getItem(PREV) || 'null'); return s && s.v === 1 ? s : null; } catch (e) { return null; } }
export function restore() { try { const o = localStorage.getItem(PREV); if (!prevSave()) return false; localStorage.setItem(KEY, o); localStorage.removeItem(PREV); return true; } catch (e) { return false; } }
export function loadOpt() { try { return Object.assign({ slow: false, touch: null }, JSON.parse(localStorage.getItem('koyomi.opt') || '{}')); } catch (e) { return { slow: false, touch: null }; } }
export function storeOpt(o) { try { localStorage.setItem('koyomi.opt', JSON.stringify(o)); } catch (e) { /* 無視 */ } }
