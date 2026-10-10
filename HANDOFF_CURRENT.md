# 潮目 — HANDOFF_CURRENT
更新: 2026-10-11 JST

## 現在地・承認範囲
- 投稿不能と消えた自身の投稿の復旧をユーザーが依頼・承認済み。必要なサーバー反映を進める。再承認は不要。
- エラー表示は POST_AUTHOR_SUSPENDED と一致。旧通報処理は1件で投稿者を停止・全投稿を非表示にしていた。
- 本番DBの停止理由・対象ID・元投稿残存は未確認。公開 GET /api/posts は2026-10-11時点で200、posts=[]。
- 復旧対象の手掛かり: 大津港、投稿者名はデフォルト、約1か月前（2026-09頃）。同名港あり、県や端末IDは未確定。
- 前回の再投稿時の自動停止解除・全非通報投稿復旧は不適切と判断して撤去。手動停止/非表示の状態を公開APIから変更させない。
- 修正は未公開。Sitesの公開/DB操作ツールがこのチャットに提供されていない。GitHub/Firecrawl/Context7/Figmaも接続ツールは未提供、Superpowersはローカル手順利用済み。
- GitHubへは既存のgit認証でアクセス可能。CodemagicはIPAビルド先、投稿APIのデプロイ先ではない。

## 変更と確認
- index.html: 通報後の画面は対象投稿1件だけ非表示（前回コミット4fff84a）。
- scripts/build-sites.ps1: 通報で自動停止/投稿者全体非表示を廃止。旧自動解除処理撤去。起動画像2点も公開用成果物に同梱。
- test/posts-moderation.test.mjs: 実SQLiteで生成Workerを実行。3件成功（対象1件非表示、元本文/写真キー保持、運営対応記録、投稿続行、保存済み停止の維持）。
- scripts/inspect-post-recovery.sql: 大津港・約2026-09の復旧候補を読むだけのSQL。未実行。
- 依存関係を固定lockfileで再導入済み。build-mobileとCapacitor sync ios成功。端末実機/署名IPAの検証は今回未実施。
- 生成時のWindows固有Package.swiftパス変更は元の可搬パスへ戻した。
- サーバー構文検査と対象差分のgit diff --check成功。
- 今回はCodemagicビルド・App Store申請・本番データ変更を行っていない。

## 次の1作業
- Sitesをこのチャットで接続し、既存projectの状態/保存済みソース/適用済みDBマイグレーションを確認して修正版を公開。
- 正式なSitesソース同期/公開には専用接続の認証が必要。既存の公開URL・D1 DB・R2 UPLOADSを維持する。
- 接続後はDBをバックアップし読取SQLで候補を特定。内容/写真/通報理由を確認し、ユーザーの誤停止と確認できたID/投稿だけ解除・再公開する。一律解除しない。
- 残存不明の投稿を復旧済みと報告しない。実際に削除された投稿はバックアップ確認が必要。
- 既存drizzleには同番号0001と過去のダミー削除SQLあり。適用履歴を確認せず再実行しない。

## 保存先・固定情報
- 作業ルート: C:\dev\fishing（実体 C:\dev\Codex-Projects\01-apps\_shared\fishing）
- ブランチ: codex/shiome-fishing-guides。前回コミット4fff84a。今回の最終SHAはgit log -1で確認。
- GitHub: https://github.com/khunryo/tsuriba-map
- 公開API: https://shiome-fishing.khunryo.chatgpt.site/api/posts
- Sites project: appgprj_6a7a9c0569888191abbf729d84e98b11。設定: .openai/hosting.json（DB / UPLOADS）
- 公開用ローカル成果物: C:\dev\fishing\artifacts\shiome-post-moderation-20261011.tar.gz
- SHA256: 6CC83FD3D24ED09D92C3FAADD2AFABC7A377AC55380BAFBF0586590F1A435912
- このtar.gzは既存ローカル梱包手順で作成、Sitesへの保存/公開は未実施。正式source同期後に再梱包が必要な場合は行う。
- UI/魚種ガイド: index.html、地点: nationwide_ports.generated.js、mobile生成: scripts/build-mobile.mjs、iOS: ios/App。
- Bundle: com.khunryo.shiome、Apple app ID: 6800589777。直近確認の公開版1.3（9/8）。今回ストア状態を再確認していない。
- 最終既知IPA: artifacts/Shiome-1.3-build47-AppStore.ipa。Codemagic app: 6a7bcbd5cfca7ac6fad54354。
- UIは探索/タイド/釣り方/釣果/順位。13魚種、写真投稿ランキング、安全UGC、AdMobを保持。
- 同一repoの他アプリ、IOS_BUILD.md・SHIOME_APP_STORE_RELEASE_CHECKLIST.md等の既存ユーザー差分は変更しない。
- 審査動画はAppleの明示要求時だけ。新規申請時はストア画像の登録/表示確認とユーザー最終確認を守る。
