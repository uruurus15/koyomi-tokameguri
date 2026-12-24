// scene.js — いまの場面から、鳴らす曲を決める（DOM 非依存。tests/music_scene.mjs）。null = いまの曲のまま / id:null = 静かにする
// 合図の音。鳴る瞬間だけ、曲が一歩下がる（player.js の duck）
export const CUE = { koudou: ['hurt', 'growl', 'charge', 'crack', 'crumble', 'kage', 'quake', 'chgFull'], kairou: ['hurt', 'tame', 'taiko', 'clashlamp', 'spike', 'summon', 'bell'], niwa: ['tongue', 'buzz', 'boss', 'wave', 'naruko', 'leak', 'no'], horiba: ['hurt', 'creak', 'rumble', 'low', 'hidokei', 'rattle'], shokudo: ['warn', 'hanjo', 'taiko', 'furi', 'furiall', 'tick', 'rush', 'cat', 'vip', 'burn', 'fire', 'kaminari'] };
const LEAD = { kairou: 'fue', koudou: 'shaku', niwa: 'fue', horiba: 'shami' }, step3 = k => (k < 0.34 ? 0 : k < 0.67 ? 1 : 2);
// q: { mode, talk 語りの名, lit 灯の数, fin 最後の夜の前か, cur, s 遊びの中身, prog 道のり 0-1, phase 主の段階, fest, intro: { t, calm, cut, slam 名が叩きつけられるこま } }
export function songFor(q) {
  const { mode, cur: c, s } = q;
  switch (mode) {
    case 'title': return { id: 'sato', lv: q.lit };
    case 'village': case 'place': return q.fin ? { id: 'yoru11', fade: 1.4 } : { id: 'sato', lv: q.lit, fade: 1.2 };
    case 'card': return { id: null, fade: 1.8 }; // 日めくりのあいだは静かに
    case 'talk': return q.talk === 'yabure' ? { id: null, fade: 1.4 } : q.talk === 'ending' || q.talk === 'kachi' ? { id: 'musubi', fade: 1.2 } : q.talk === 'final' || q.talk === 'hajime' ? { id: 'yoru11', fade: 1.4 } : q.talk === 'modoru' || q.talk === 'title' ? { id: 'sato', lv: 0 } : { id: 'yoi', lv: q.talk === 'najimi' ? 1 : 0, fade: 1.4 };
    case 'eve': return { id: 'yoi', lv: 0, fade: 1.4 };
    case 'credits': return { id: 'musubi', fade: 1.2 };
    case 'result': return c && c.final ? (!s || s.over === 'win' ? { id: null, fade: 1 } : { id: 'yoru11', fade: 1.6 }) : { id: 'yoi', lv: 0, fade: 1.6 };
    case 'play': return s && c ? inPlay(q) : null;
    default: return null; // 読みこみ・術や灯を授かる画面
  }
}
function inPlay(q) {
  const { cur: c, s, intro: it } = q, b = s.boss, lord = c.lord && (it || (b && !b.dead));
  if (it && it.calm) return { id: null, fade: 0.5 }; // 主が鎮まる: 音がやむ
  if (it && !it.cut && it.t < (it.slam || 26)) return { id: null, fade: 0.3 }; // 登場の「しん」とした間。名前が叩きつけられる所で、主の曲が始まる
  if (s.over && s.over !== 'win') return { id: null, fade: 1.2 };
  if (lord && !s.over) {
    if (c.lord === 'yoko') { if (s.hen) return { id: null, fade: 0.4 }; const f2 = s.boss && s.boss.form === 2, p3 = q.phase >= 3 || f2, w = { id: 'yoko', lv: q.phase >= 2 ? 1 : 0, fast: f2 ? 1.12 : p3 ? 1.06 : 1, up: f2 ? 3 : p3 ? 2 : 0, hard: 1, fade: 0.3 }; if (s.clash) return { ...w, sec: 'K', lamps: [0, 1, 2, 3, 4, 5].map(i => i < s.clash.lit || (i === 5 && s.clash.lit >= 5)) }; if (s.eclipse) return { ...w, sec: 'E', lamps: [0, 1, 2, 3, 4].map(i => (s.props || []).some(o => o.lamp === i && o.lit)).concat(false) }; return w; }
    return { id: 'nushi', lead: LEAD[c.place] && !c.final ? LEAD[c.place] : 'shami', lv: q.phase >= 2 ? 1 : 0, fast: q.phase >= 2 ? 1.05 : 1, hard: 1, fade: 0.3 };
  }
  if (q.still || (s.over === 'win' && c.place !== 'shokudo')) return { id: null, fade: 0.8 }; // しずめた余韻
  if (c.final) return { id: 'okunoin', lv: Math.min(3, Math.floor(q.prog * 4 + (c.mid ? 0.5 : 0))), fade: 1.2 };
  if (c.place === 'shokudo') { const busy = s.last || s.rush, half = s.st && s.timeLeft < s.st.time * 30, lv = busy || c.feast || c.endless || q.fest ? 2 : half ? 1 : 0; return c.night ? { id: 'yoi', lv, fast: busy ? 1.18 : 1.1, fade: 1.2 } : { id: 'shokudo', lv, fast: s.last ? 1.06 : q.fest ? 1.08 : c.feast ? 1.04 : 1, fade: 1.2 }; }
  const lv = q.fest ? 9 : c.place === 'horiba' ? s.bells || 0 : c.place === 'koudou' ? Math.min(2, c.stage + (q.prog > 0.5 ? 1 : 0)) : step3(q.prog);
  return { id: c.place, lv, fast: q.fest ? 1.06 : 1, fade: 1.2 };
}
