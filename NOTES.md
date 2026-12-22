# 作業の覚え書き

設計は DESIGN.md。ここは手を動かすときに要ることだけ。

## 動かす・調べる
- 開発サーバー: ワークスペースの .claude/launch.json の `koyomi`（8786）
- 画面の試し: 開発者ツールの `__ky`。`__ky.enter('niwa')`、`__ky.M.s`（遊びの中身）、`__ky.bot = makeBot(Math.random, __ky.M)`（tests/bots/<場所>.js）。場所を替える前に `__ky.bot = null`
- 試験: days.mjs（即時）→ place.mjs（1場所20〜60秒、10並列なので同時に何か所も走らせない）→ campaign.mjs（2分弱）
- place.mjs は中身だけでなく、ときどき draw も呼ぶ。描画の書き間違いもここで見つかる

## 釣り合いの目安（自動プレイの勝率）
- 関門の術だけ 5〜8割 / ふつうに実を拾って 9割前後 / 全部そろえて ほぼ10割
- 奥の院: 術だけ 3割 / 実を半分 6割 / ほぼ全部 9割（いちばん難しい）
- 通し: 1周目の10日目で届くのが 5〜7割、届かなくても2周目の5日目前後で届く
- 数値の場所: 術と実の効き目は src/effects.js だけ。段の強さは各場所の data.js / mode.js

## 公開
- `node tools/bump.mjs 2026.12.22a` で版を上げ、コミットして main へ push（GitHub Pages が 1〜2分で切りかわる）
- コミットの名義は uruurus15（メールは users.noreply.github.com のもの）
