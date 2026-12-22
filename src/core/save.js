// save.js — 保存。同じ Pages に置いた元の作品と混ざらないよう、koyomi.* だけを使う
import { newSave } from '../days.js';
const KEY = 'koyomi.save';
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) return Object.assign(newSave(), s); } catch (e) { /* 無視 */ } return null; }
export function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 無視 */ } }
export function wipe() { try { localStorage.removeItem(KEY); } catch (e) { /* 無視 */ } }
export function loadOpt() { try { return Object.assign({ slow: false, bloom: true, touch: null }, JSON.parse(localStorage.getItem('koyomi.opt') || '{}')); } catch (e) { return { slow: false, bloom: true, touch: null }; } }
export function storeOpt(o) { try { localStorage.setItem('koyomi.opt', JSON.stringify(o)); } catch (e) { /* 無視 */ } }
