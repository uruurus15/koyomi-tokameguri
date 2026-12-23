// fall.js — 力尽きた日の「何に倒れたか」と、つぎの一手（絵のほかは DOM 非依存）。主なら、もののけ帖の見きわめをそのまま出す
import { BOSSES } from './foes.js';
const K = {
  koudou: { haz: ['とげや溶けた岩に落ちた', '落ちるとハートが減る。足場を見て跳べ'], knight: ['盾の騎士に倒された', '盾の正面は斬れない。後ろか上から'], jet: ['噴きあがる火にまかれた', '火が消えた間に通れ'], puff: ['胞子玉がはじけた', 'ふくらんだら離れて待て'], '': ['道中のあやかしに倒された', '見えたら狐火で先に減らせ'] },
  kairou: { spike: ['床の針をふんだ', '針の床へ敵を誘いこめ'], body: ['あやかしとぶつかった', '囲まれたら疾駆で抜けろ（無敵）'], '': ['弾や技を受けた', '当たる寸前の疾駆で「見切り」'] },
  horiba: { shell: ['鐘の殻を割りきるまえに、日が暮れた', '矢じるしのもろい所を掘れ'], dusk: ['鐘の間へ着くまえに、日が暮れた', '先に鈴を三つ集めろ'], 落石: ['落ちてきた岩にうたれた', '岩が震えたら横へよけろ'], ガス: ['ガスがはじけた', '黄みどりの泡は掘るな'], 熱: ['溶けた岩の熱にやられた', '赤い岩は掘るな'], 落ちた: ['高い所から落ちた', '落ちるときは浮け'], 暗やみ: ['油が切れて、暗やみで力尽きた', '油は油つぼか休み処で'], '': ['地の底のあやかしに倒された', '引きつけて斬るか、花火玉'] },
  niwa: { fly: ['飛ぶ虫が、灯をかじった', '飛ぶ虫にはカエル・ハチの巣・ひまわり'], hard: ['殻のかたい虫が、灯をかじった', 'かたい虫には毒キノコかひまわり'], '': ['虫が、灯をかじりつくした', '番人は曲がり角へ。露は育成に使え'] },
  shokudo: { goal: ['評判が、目あてにとどかなかった', '早く、続けて出せ'], '': ['待たせすぎて、客が帰ってしまった', '帯の赤い札から作れ'] },
};
// M は遊びおわった場所。返り値 { id 主のしるし, t 何に, tip つぎの一手 }。勝ち・途中でやめた時は null
export function causeOf(M) {
  if (!M || M.over === 'win' || M.over === 'quit') return null; const s = M.s || {}, T = K[M.place]; if (!T) return null;
  const id = M.over !== 'dusk' && s.boss && !s.boss.dead && (M.place !== 'niwa' || s.why === 'lord') ? (M.place === 'horiba' ? s.st.lord : BOSSES[s.boss.id] ? s.boss.id : s.boss.type) : null; if (id && BOSSES[id]) return { id, t: BOSSES[id].name + 'に敗れた', tip: BOSSES[id].tip };
  const w = M.place === 'horiba' && M.over === 'dusk' ? (s.boss ? 'shell' : 'dusk') : M.place === 'shokudo' ? (s.closed ? '' : 'goal') : String(s.why || ''), k = Object.keys(T).find(q => q && w.includes(q)) || ''; return { id: null, t: T[k][0], tip: T[k][1] };
}
export const FALL_LINES = K;
export const fallHtml = (q, pic) => (q ? `<div class="fall"${q.id ? ` style="--c:${BOSSES[q.id].c};--d:${BOSSES[q.id].d}"` : ''}>${q.id && pic ? `<img src="${pic(q.id)}" alt="">` : ''}<div><b>${q.t}</b><span>${q.tip}。</span></div></div>` : '');
