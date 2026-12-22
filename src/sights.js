// sights.js — 名所帖。道中の景色を見つけるほど埋まる二十四景。十日めぐりの進み具合には関わらない（みな見つけると旅路の衣）
import { landmarkThumb } from './games/koudou/landmark.js';
import { ART as BURIED, LIGHT } from './games/horiba/buried.js';
import { getGround } from './games/kairou/ground.js';
import { bakeGarden } from './games/niwa/garden.js';
import { STAGES as NIWA } from './games/niwa/data.js';
import { bakeKitchen } from './games/shokudo/kitchen.js';
import { bakeScene, drawWall } from './games/shokudo/scene.js';
import { drawRiver } from './games/shokudo/kawaview.js';
import { newGame as newKitchen } from './games/shokudo/sim.js';
import { glow } from './core/art.js';

const k3 = (th, st, L) => L.map(([name, say], i) => ({ id: `k${st}.${i}`, place: 'koudou', st, name, say, how: '坑道を進むと見えてくる', draw: (g, w, h) => landmarkThumb(g, th, i, w, h) }));
const h4 = (st, L) => L.map(([name, say], i) => ({ id: `h${st}.${i}`, place: 'horiba', st, name, say, how: 'ほら穴のまわりを掘り広げる', draw: (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.6); q.addColorStop(0, '#5a4048'); q.addColorStop(1, '#1c1220'); g.fillStyle = q; g.fillRect(0, 0, w, h); glow(g, w / 2, h / 2, h * 0.7, LIGHT[st * 4 + i], 0.35); const k = h / 122; g.translate(w / 2 - 88 * k, 5 * k); g.scale(k, k); BURIED[st * 4 + i](g); } }));
const room = (id, st, th, v, name, say, y0 = 28) => ({ id, place: 'kairou', st, th, v, name, say, how: st === 9 ? '奥の院で足をふみ入れる' : '回廊で足をふみ入れる', draw: (g, w, h) => { const m = getGround(th, v), c = m.c || m, q = c.width / 480; g.drawImage(c, 16 * q, y0 * q, 430 * q, 242 * q, 0, 0, w, h); } });
const yard = (st, name, say) => ({ id: 'n' + st, place: 'niwa', st, win: true, name, say, how: '庭を守りぬく', draw: (g, w, h) => { const c = bakeGarden(NIWA[st], 1).c, q = c.width / 480; g.drawImage(c, 60 * q, 30 * q, 384 * q, 216 * q, 0, 0, w, h); } });
export const SIGHTS = [
  ...k3('moss', 0, [['苔むす大鳥居', '坑道がまだ参道だったころの門。しめ縄だけは、だれかが毎年かけかえている'], ['大蛙の石像', '雨ごいの蛙。口の中に、むかしの銭がたくさんつまっているという'], ['岩戸の滝', '里の井戸水のみなもと。石灯籠は、水をくむ人の足もとを照らしてきた']]),
  ...k3('forge', 1, [['大たたら', '里の鍋も鐘も、みなこの炉で生まれた。火は百年、消えたことがない'], ['吊られた大鐘', '鳴らす前に山がふるえたので、まだ一度もつかれていない'], ['火男の大面', '火を吹きつづけて、口がまがった。のぞきこむと少し熱い']]),
  ...k3('abyss', 2, [['闇の千本鳥居', 'くぐるほど遠くなる。十日目の夜だけ、向こうに出られる'], ['向かいあう大狐', '奥の院の番をする二匹。すずは、朝を呼ぶためのもの'], ['欠けた月の大鏡', '月がひび割れた夜、鏡も同じ形に割れた']]),
  ...h4(0, [['ねむる大土偶', '目をとじているのは、まぶしいからではなく、よく寝ているから'], ['竜の骨', '里の川は、この竜が通ったあとだといわれている'], ['沈んだ宝船', '海から遠い山の底に、なぜか船。荷は米と豆と、だれかの手紙'], ['地の底の月', '石の中で育った小さな月。欠けたことがない']]),
  ...h4(1, [['ねむる大鯰', '寝返りをうつと山がゆれる。起こさないように、そっと掘ろう'], ['水晶の樹', '一年に指一本ぶんのびる。いまの背になるまで、三千年'], ['からくり大時計', '針は十日目の夜をさしたまま、振り子だけが動いている'], ['落ちた星', 'ねがいごとを聞きつかれて、ひと休みしている星']]),
  room('r0', 0, 'bamboo', 2, '竹林の小川', 'ささ舟を流すと、里の橋の下まで三日でとどく'), room('r1', 1, 'grave', 3, '彼岸花の野', '花のさかりは一晩だけ。狐火は、この花の色をまねたもの'), room('r2', 1, 'shrine', 2, '宮の畳の間', '宮司が三十年かよった間。すみに、小さな足あとがある'), room('r3', 9, 'moon', 0, '月うつしの池', '空の月はひび割れても、水の月はまるいまま'),
  yard(0, '朝露の庭', '朝いちばんの露をのむと、その日は転ばないという'), yard(1, '月夜の庭', '虫たちも、ほんとうは灯のそばで眠りたいだけ'),
  { id: 's0', place: 'shokudo', st: 0, win: true, name: 'まかない食堂', say: '湯気のむこうに、いつもだれかがいる。旅のはじまりと、おわりの場所', how: '食堂の一日をやりきる', draw: (g, w, h) => { const m = bakeKitchen(newKitchen(0, 1)), c = bakeScene(0), A = m.c || m, D = c.c || c, q = A.width / 480; for (const z of [D, A]) g.drawImage(z, 0, 0, 432 * q, 243 * q, 0, 0, w, h); glow(g, w * 0.3, h * 0.2, h * 0.8, '#ffd890', 0.35); } },
];
// 裏十六景: 二周目から（偶数の周に）通れる、いつもと違う道の景色。二十四景には数えない
const u3 = (th, st, L) => k3(th, st, L).map((q, i) => ({ ...q, id: `u${st}.${i}`, how: '偶数の周の坑道で見えてくる' })), uy = (st, name, say) => ({ id: 'un' + st, place: 'niwa', st, name, say, how: '偶数の周に、裏の道へ入る', draw: (g, w, h) => { const c = bakeGarden({ ...NIWA[st], ...NIWA[st].ura }, 1).c, q = c.width / 480; g.drawImage(c, 60 * q, 30 * q, 384 * q, 216 * q, 0, 0, w, h); } });
export const URA = [
  ...u3('momiji', 0, [['峠の茶屋', '団子は三つで一串。三つめを人にゆずると、帰り道がすこし近くなる'], ['笠の六地蔵', '雪の晩に笠をもらってから、秋のうちにかぶって待つようになった'], ['もみじの大樹', '最後の一枚は、いつも夜中に、だれも見ていないときに落ちる']]),
  ...u3('crystal', 1, [['割れた大晶洞', '山がくしゃみをした日に割れて、中の空がこぼれ出た'], ['水晶の大樹', '根は地の底の月までとどくという。実は、風のない日にだけ鳴る'], ['巻き上げの櫓', '最後のひと籠は、まだ上がりきっていない。だれも急がせない']]),
  ...u3('dawn', 2, [['朝焼けの山門', 'ここをくぐれば里はもうすぐ。ちょうちんは、夜どおしともっている'], ['一番鶏の石像', '石になっても、朝がくるとすこし首がのびる'], ['日の出の石段', '百八段。のぼりきった人は、みな振りかえって手をふる']]),
  { ...room('uk0', 0, 'fuji', 1, '藤波の蓮池', '花が水にうつり、水がまた花にうつる。渡りきるまで、どちらが上かわからない', 4), how: '偶数の周の回廊で足をふみ入れる' }, { ...room('uk1', 1, 'nagisa', 3, '月の渚', '山の上の宮に、なぜか潮がみちる夜がある。貝がらは朝には消えている', 0), how: '偶数の周の回廊で足をふみ入れる' },
  uy(0, '朝露の裏道', '表の道がこむ日は、虫たちもこちらへまわる'), uy(1, '月夜の裏道', '橋の上でいちど立ちどまるのは、水にうつる灯を見るため'),
  ...h4(2, [['氷の中の大鯉', '冬のはじまりの日、およぎながら凍った。とけたら、つづきをおよぐつもり'], ['沈んだ竜宮の門', '山がまだ海の底だったころの門。あけると、いまも潮の音がする']]).map((q, i) => ({ ...q, id: 'uh' + i, st: i, how: '偶数の周の掘り場で、ほら穴のまわりを掘り広げる' })),
  { id: 'us0', place: 'shokudo', st: 0, name: '川床の出店', say: '川の音がいちばんのごちそう、と宮司はいう。おみつさんは、だまって大盛りにする', how: '偶数の周に、食堂の一日をはじめる', draw: (g, w, h) => { const k = newKitchen(1, 1, undefined, { ura: true }), m = bakeKitchen(k), c = bakeScene(1, null, undefined, true), A = m.c || m, D = c.c || c, q = A.width / 480; drawWall(m.g, 1, true); const o = document.createElement('canvas'); o.width = A.width; o.height = A.height; const z = o.getContext('2d'); z.drawImage(A, 0, 0); z.drawImage(D, 0, 0); z.setTransform(q, 0, 0, q, 0, 0); drawRiver(z, { f: 40, stage: 1, boats: [] }, f => f()); g.drawImage(o, 0, 27 * q, 432 * q, 243 * q, 0, 0, w, h); } },
];
export const uraCount = sv => URA.filter(q => (sv.sights || {})[q.id]).length;
export const SIGHT_N = SIGHTS.length, sightOf = id => SIGHTS.find(q => q.id === id) || URA.find(q => q.id === id);
export const hasSight = (sv, q) => !!(sv.sights || {})[q.id] || (!!q.win && (sv.clear[q.place] > q.st || !!sv.lit[q.place]));
export const sightCount = sv => SIGHTS.filter(q => hasSight(sv, q)).length;
export const roomSight = (th, v) => [...SIGHTS, ...URA].find(q => q.place === 'kairou' && q.th === th && q.v === v);
// 小さな絵。一度描いたら使い回す
const memo = new Map();
export function sightPic(q, w = 256, h = 144) { let c = memo.get(q.id); if (c) return c; c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.save(); q.draw(g, w, h); g.restore(); memo.set(q.id, c); return c; }
