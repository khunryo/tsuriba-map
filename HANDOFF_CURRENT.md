# 潮目 — HANDOFF_CURRENT

更新: 2026-10-11 JST

## 1. アプリと現在工程

- アプリ名: 潮目（SHIOME / FISHING INTELLIGENCE）。公開中の1.2は旧名「潮先」。
- コンセプト: 魚種・潮・地形等から釣り場候補を示す。釣果保証なし、安全・立入規制・漁業権・施設ルール優先。
- 公開状態: App Storeのバージョン1.2が公開中。2026-09-06に公開ページでバージョン1.2、iPhoneのみ対応、18+を確認した。
- 現在工程: 2026-09-08、公開App Storeで「潮目」1.3を確認。
- 投稿不具合対応: 通報1件が投稿者全体の非表示・投稿停止へ誤って連動していた。`scripts/build-sites.ps1` を修正し、今後は通報対象の1件だけを即時非表示、運営24時間対応記録へ送る。既存の自動停止（理由 `User content report`）は、当該端末が再投稿した時に対象投稿を除く巻き添え分を復旧する。

## 2. 確定済み要件・UI方針

- 下部タブは「探索・タイド・釣り方・釣果・順位」の5項目。釣行記録は釣果ページ内から開く。
- おすすめカードから、選択魚種を保持して釣り方タブへ遷移する。
- 魚種は正式名称を優先し、クロダイには「通称チヌ」を併記する。
- 13魚種: マアジ、マイワシ、ヒラメ、マゴチ、マサバ、ブリ、シロギス、カサゴ、マダコ、アオリイカ、タチウオ、マダイ、クロダイ。
- 全魚種に基本仕掛け、狙う層、アクション、操作図、手順、反応がない場合、安全注意を持たせる。
- マアジ、マサバ、カサゴ、タチウオ、マダイ、クロダイは「ルアー／エサ」を選んで別内容を表示し、魚種ごとの選択を画面内で保持する。単一釣法の魚種には切替を出さない。
- 魚種別の釣り方・生態説明には、企業サイト・研究論文へのリンクや参考資料名を表示しない。一般的な説明はアプリ内で完結させる。
- 公的な一般情報として残す外部リンクは、水産研究・教育機構、気象庁潮位表、国土交通省の安全資料、国土地理院などに限定する。
- 潮は気象庁の天文潮位から上げ下げと変化量を推定する簡易モデル。実測潮流・3D流況解析ではないことを画面上で明示する。
- 生態・接岸・移動時期には地域差・年差があることを明示する。
- ヒートマップは拡大・移動可能。地点が密集する場合も選択できることを優先する。
- ランキングの点数・順位は選択魚種、日付、時刻、潮、場所条件で変化する。釣れる確率ではなく相対指標と明記する。
- 全国39沿岸都道府県の候補地点を扱い、港名掲載は釣りや立入りの許可を意味しない。
- UGCは投稿前同意、投稿、写真、通報、即時非表示、投稿者非表示、自分の投稿削除、運営24時間対応を実装・説明一致させる。
- 投稿者ランキングは独立した「順位」タブで上位20人を表示する。
- AdMobバナーはコンテンツと下部ナビを遮らない位置に置く。有料機能・IAPはない。
- 同一リポジトリの他アプリは潮先作業で変更しない。
- 次回版から表示名を「潮目」、英字を `SHIOME` に統一する。Bundle IDとApple App IDは維持する。
- 起動画面は既存 `og.png` の海・潮目背景を使い、「目」の内側を三本の波にした旧ロゴ表現を中央に表示する。
- サイドメニュー・スマホ上部は旧 `og.png` の実物ロゴ範囲を使う。起動画面は同じ実物ロゴから抽出した透過PNGを最大147pxで表示し、その直下にHTML文字「今日の釣り場を、科学する。」を置く。背景矩形・浮遊なし、短いフェードインだけにする。
- iPhone起動画面は専用縦長背景 `assets/launch-bg-portrait-v1.png` を使い、端末モックアップや文字を背景画像へ含めない。旧横長 `og.png` は幅700px以上だけで使う。

## 3. 作業場所・主要ファイル

- 作業ルート: `C:\dev\fishing`
- メイン画面・魚種モデル・ガイド: `C:\dev\fishing\index.html`
- 全国地点データ: `C:\dev\fishing\nationwide_ports.generated.js`
- モバイル生成: `C:\dev\fishing\scripts\build-mobile.mjs`
- Capacitor設定: `C:\dev\fishing\capacitor.config.json`
- iOSプロジェクト: `C:\dev\fishing\ios\App`
- Codemagic定義: `C:\dev\fishing\codemagic.yaml`

## 4. バージョン・識別子

- 公開バージョン: 1.2、App Store提出ビルド: 29（リリースチェックリスト記録）。
- Xcodeソース設定: `MARKETING_VERSION = 1.3`、`CURRENT_PROJECT_VERSION = 1`。Codemagic提出時はビルド番号を上書きする。
- Bundle ID / Capacitor appId: `com.khunryo.shiome`
- Apple App ID: `6800589777`
- AdMob iOS App ID: `ca-app-pub-6124353053548665~2267668708`
- AdMob iOS Banner ID: `ca-app-pub-6124353053548665/5394977614`
- IAP: なし

## 5. 公開先・成果物

- GitHub: https://github.com/khunryo/tsuriba-map
- 公開サイト: https://shiome-fishing.khunryo.chatgpt.site/
- App Store: https://apps.apple.com/jp/app/%E6%BD%AE%E5%85%88/id6800589777
- 最終署名ビルド: https://codemagic.io/app/6a7bcbd5cfca7ac6fad54354/build/6a9d74a1450bc4a2c069f655
- App Store Connect提出詳細: https://appstoreconnect.apple.com/apps/6800589777/distribution/reviewsubmissions/details/130657a6-2cd1-4c8e-8cf6-55b967ee5d0f
- 署名済みIPA: `C:\dev\fishing\artifacts\Shiome-1.3-build47-AppStore.ipa`
- build 47掲載画像: `C:\dev\fishing\app-store-screenshots\v1.3-build47\rgb\`（1284×2778、24bpp RGB PNG、5枚）
- IPAサイズ: 19,166,485 bytes
- SHA256: `EAA8B8D0CAE99667F2EB472D63A8BE4D65EB2960B587B5C8C2A77A6675E41EE6`

## 6. 完了済みと確認結果

- 企業・論文リンクと参考資料欄を廃止し、一般的な釣り方・生態説明、公的一般情報だけに整理した。
- 釣果上部は小さな利用規約リンクだけにし、「18歳以上向け・投稿の安全機能」はページ最下部に配置済み。
- タチウオ・マダイ・クロダイの魚アイコン、独立した順位タブ、魚種別ガイドとヒートマップ説明は維持されている。
- 全13魚種の釣り方に狙い時と初心者向け要点を追加。企業・論文リンクや参考資料名は再追加していない。
- 6魚種にルアー／エサ切替と、それぞれ独立した仕掛け・操作図・手順・注意点を追加。モバイル生成とiOS同期、JavaScript構文を確認した。
- 起動ロゴは旧 `og.png` 由来の透過PNG（470×242、表示最大147px）、背景は853×1844へ変更。浮遊・半円装飾・黒い矩形を除き、直下に「今日の釣り場を、科学する。」を追加。モバイル生成・iOS同期・JS構文を確認した。
- Codemagicの署名済みApp Storeビルドを正常完了。1.3 / build 47、Delivery UUID `9a8e2d09-c59a-4140-a1fe-a93e88890b6d`、アップロードエラー0件。
- IPA内部の起動素材・タグライン・魚種別釣り方を確認。TestFlightで1.3 / build 47の提出準備完了を確認した。
- 掲載画像は旧3枚から「ヒートマップ、釣り方、安全機能、生態説明、順位」の5枚へ更新。24bpp RGB PNG、アルファなし。
- App Reviewへ1.3 (47)を提出し「審査待ち」を確認した。提出ID: `130657a6-2cd1-4c8e-8cf6-55b967ee5d0f`。承認後は自動リリース設定。

## 7. 未解決・外部待ち・制約

- 今回変更はApp Store 1.2へ未反映。1.3は公開名「潮目」で審査待ち。
- 審査添付には `02-safety.png` を登録済み。
- 公開App StoreはiPhoneのみ対応。Android一般公開にはPlay Console、署名、ストア情報、広告・プライバシー申告が別途必要。
- ユーザー所有の未コミット変更 `IOS_BUILD.md` と `SHIOME_APP_STORE_RELEASE_CHECKLIST.md` は上書き・破棄しない。
- ルートには他アプリの未追跡成果物が多数ある。潮先のコミットへ混ぜない。
- 公開サイトは現時点で旧「潮先」画面を返しており、今回の修正は未デプロイ。Sites公開用の接続ツールがこのチャットで利用不可のため、公開反映と実データ復旧はホスティング操作の再接続が必要。

## 8. 次に行う作業

1. Sites公開接続を復旧し、`dist/server/index.js` を含むサイト成果物を既存プロジェクト `appgprj_6a7a9c0569888191abbf729d84e98b11` へデプロイする。
2. 公開後、該当端末から投稿を1件送信して旧自動停止を解除し、通報された1件を除く過去投稿が戻ることを確認する。
3. iOS同期は `node_modules/@capacitor/core/dist/capacitor.js` 不在で停止したため、依存関係を復旧してから実行する。

## 8a. マーケティング動画（2026-09-07）

- 最新: `C:\dev\fishing\marketing\character-direction-20260908\exports\shiome-ja-female-narration-v7.mp4`。v5映像維持、女性音声・標準速度へ改訂。
- 承認イラスト→釣り方→地図・走水港→潮位→出発。25.8秒、1080×1920/30fps/H.264/AAC。微細なカメラ移動で、全身アニメではない。
- 実操作画像と承認イラスト、ローカル音声・独自BGM。詳細は `marketing/character-direction-20260908/voice-v7/README.md`。
- v7は9/8承認でYouTube公開、TikTok投稿受付・審査中。Instagram対象外。詳細は `marketing/character-direction-20260908/POST_LOG_20260908.md`。

## 9. 固定運用ルール

- iOS/AndroidビルドはCodemagicを標準とする。
- iPhoneのデバッグ配布はunsigned IPAを作り、Sideloadlyで実機確認する。
- 審査用デモ動画はAppleから明示要求された場合だけ準備する。
- 完了報告では実ファイル名、絶対パスまたは直接URL、登録場所を明記する。

## 10. Git状態

- 現在cwd: `C:\dev\fishing`
- ブランチ: `codex/shiome-fishing-guides`
- 最新ローカルコミット: `157b2b0` (`style: add launch tagline`)
- origin状態: `origin/codex/shiome-fishing-guides` と `157b2b0` で一致。
- 1.3 / build 47とメタデータを提出済み、審査待ち。
- `HANDOFF_CURRENT.md` は引き継ぎ用の未追跡ファイルとして残す。
