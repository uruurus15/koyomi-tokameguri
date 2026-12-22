// kao.js — 食堂の客の顔ぶれ（十二の種）と、顔ぶれ帳の記録（DOM 非依存）。sv.kao[種] = 出した皿の数
export const KAO = {
  usagi: ['うさぎ', '長い耳は、湯の沸く音を聞くためにある'], neko: ['ねこ', '熱いのは苦手。でも、さめるまで待てない'], inu: ['いぬ', '三軒先から、においで品書きを当てる'],
  kuma: ['くま', '小さな椀では足りない。おかわりが早い'], saru: ['さる', '箸づかいは里でいちばん。豆もつまめる'], risu: ['りす', '漬物をこっそり、頬にしまって帰る'],
  yagi: ['やぎ', '品書きの紙を、じっと見つめている'], tanuki: ['たぬき', '葉っぱのお代は、あとで小判に替えに来る'], shika: ['しか', '角がのれんにかかるので、横歩きで入る'],
  uri: ['うり坊', '店までまっすぐ走ってくる。曲がれない'], fukurou: ['ふくろう', '夜が本番。宵の膳を、朝ごはんと呼ぶ'], hitsuji: ['ひつじ', '湯気にあたると、毛がふくらむ'],
};
export const KAO_KEYS = Object.keys(KAO), KAO_NEED = 5;
const POOL = [...KAO_KEYS, 'neko', 'usagi'];
export const speciesOf = (n, kind) => (kind === 'tsuu' ? 'yagi' : kind === 'okawari' ? 'kuma' : POOL[(n * 2654435761 >>> 0) % POOL.length]);
export const kaoOf = (sv, k) => (sv.kao || {})[k] || 0;
export const kaoCount = sv => KAO_KEYS.filter(k => kaoOf(sv, k)).length;
export const kaoDone = sv => KAO_KEYS.every(k => kaoOf(sv, k) >= KAO_NEED);
// 店じまいのあとに足す。返り値: はじめて来た種
export function kaoAdd(sv, add) { const K = sv.kao ||= {}, news = []; for (const k in add || {}) { if (!KAO[k]) continue; if (!K[k]) news.push(k); K[k] = (K[k] || 0) + add[k]; } return news; }
export const kaoNews = news => (news && news.length ? `<p><b class="new2">顔ぶれ帳に新しい顔</b>　${news.map(k => KAO[k][0]).join('・')}</p>` : '');
export function kaoPage(sv) { return `<h3>客の顔ぶれ　<small>${kaoCount(sv)} / ${KAO_KEYS.length}　どの客にも${KAO_NEED}皿ずつ出すと、抹茶の衣がひらく</small></h3><div class="kgrid">${KAO_KEYS.map(k => { const n = kaoOf(sv, k); return `<figure class="${n >= KAO_NEED ? 'ok' : ''}"><canvas width="150" height="150" data-kao="${k}"></canvas><figcaption><b>${n ? KAO[k][0] : '？？？'}</b><small>${n ? `${n}皿` : ''}</small><p>${n >= KAO_NEED ? KAO[k][1] : n ? `あと${KAO_NEED - n}皿で、ようすがわかる` : 'まだ来ていない'}</p></figcaption></figure>`; }).join('')}</div>`; }
