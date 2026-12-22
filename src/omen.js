// omen.js — 空もようの読み方。里の者が、今夜の店の客筋を天気から言い当てる（DOM 非依存）
import { DISHES, FOODS, GATHER, have } from './foods.js';
import { likes, NIGHTS } from './calendar.js';
export const OMEN = {
  ame:     { short: '天気雨。今夜は雨の客', shokudo: '天気雨ですね。今夜は冷えたお客さんが、汁ものを頼みますよ。', niwa: 'ケロ！ 雨ケロ、いい日ケロ。夜は汁ものがしみるケロ。', kairou: 'ほっほ、狐の嫁入りじゃ。夜の客は、汁ものじゃろうな。', horiba: '雨で土がやわらかいぜ。今夜はあったかい汁が恋しくなるな！', koudou: '天気雨だね。こんな夜は、みんな汁ものを頼むんだ。' },
  kodomo:  { short: '凧と赤とんぼ。今夜は里の子', shokudo: '凧があがってますね。今夜は子どもたちが来ますよ。玉子と甘いものを！', niwa: '赤とんぼケロ。……食べないケロ。子らは花の蜜が好きケロ。', kairou: '子らの声がにぎやかじゃ。夜は玉子焼きで決まりかの。', horiba: 'ちびたちが凧をあげてらあ。甘いもん、用意しといてやれよ！', koudou: '凧が見えるかい？ 今夜は子どもたちが、玉子を食べに来るよ。' },
  daiku:   { short: 'つばめの低空。今夜は大工', shokudo: 'つばめが巣を直してますね。大工さんの打ち上げには、ごはんものです！', niwa: 'つばめがせわしいケロ。大工は米の飯をよく食うケロ。', kairou: 'つばめと大工は、よう働く。飯の炊ける匂いに弱いんじゃ。', horiba: '大工の連中と飲むんだ。米の飯をたのむぜ！', koudou: 'つばめが忙しそうだ。今夜の大工さんたちは、ごはんをたくさん食べるよ。' },
  tsukimi: { short: '蛍が舞う。今夜は月見の客', shokudo: '蛍が出ると、お月見のお客さんが来るんです。白いお豆腐の出番ですね。', niwa: '蛍ケロ。月見には、まるくて白いものケロ。', kairou: '月見酒には冷奴。これはもう、理屈ではないのう。', horiba: '蛍だ！ 今夜は月がよく見えるぜ。豆腐が売れるな。', koudou: '蛍の灯はやさしいね。月見のお客さんは、お豆腐を頼むよ。' },
  yama:    { short: '山から紅葉。今夜は山の衆', shokudo: '山の葉が飛んできました。山の衆は、焼きものと揚げものに目がないんです。', niwa: '山の風ケロ。茸と山菜の焼ける匂いが好きな連中ケロ。', kairou: '山の葉が舞うておる。茸でも魚でも、こんがり焼いてやりなされ。', horiba: '山の衆が下りてくるぞ。揚げたてをどんと出してやれ！', koudou: '紅葉だね。山の人たちは、焼いた魚や茸をよろこぶよ。' },
  matsuri: { short: '紙吹雪と風船。今夜は祭り', shokudo: 'お祭りです！ 何を出しても売れますよ。食材は多めにお願いします。', niwa: '風船ケロ！ 今夜は客がつぎつぎ来るケロ。', kairou: '祭りの日は、品数より手の早さじゃ。', horiba: '祭りだ祭りだ！ 食いもんはいくらあっても足りねえぞ！', koudou: 'にぎやかだね。今夜は、食材をたくさん持って帰るといいよ。' },
  tabi:    { short: '渡り鳥。今夜は旅の食通', shokudo: '渡り鳥の日は、旅の食通さんが来ます。まだ出していない料理をよろこびますよ。', niwa: '鳥が旅してるケロ。旅の者は、めずらしい味が好きケロ。', kairou: '旅の食通は、はじめての皿に目を細める。あたらしい食材を探しなされ。', horiba: '鳥が渡っていくぜ。旅人にゃ、とっておきを食わせてやりな！', koudou: '風が変わった。旅の人が来るよ。新しい料理を覚えておくといい。' },
};
export const omenOf = (sora, p) => (OMEN[sora] ? OMEN[sora][p] : null);
// 今夜よろこばれる料理によく使う、採ってくる食材を三つまで（蔵に足りているものは除く）。何でも喜ばれる夜は空
export function wanted(sv, sora) {
  const n = {}; if (!NIGHTS[sora] || sora === 'matsuri' || sora === 'shizuka') return new Set();
  for (const id in likes(sora, sv)) for (const k of DISHES[id].foods) if (GATHER.includes(k) && !FOODS[k].rare && have(sv, k) < 6) n[k] = (n[k] || 0) + (NIGHTS[sora].key?.includes(k) ? 4 : 1);
  return new Set(Object.keys(n).sort((a, b) => n[b] - n[a] || GATHER.indexOf(a) - GATHER.indexOf(b)).slice(0, 3));
}
