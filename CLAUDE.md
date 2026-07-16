# 作業時の注意

- Bashやツールでコマンドを実行する際は、実行前に「何のために・何を実行するか」を簡潔に日本語で説明してから実行すること。

# プロジェクト概要

パチスロ実践用の「回転数・イベント発生回数カウンター」iPhoneアプリ。ビルド不要のVanilla HTML/CSS/JSで作られたPWA(Progressive Web App)で、Apple Developer Program登録・Xcode・App Store申請・TestFlightを一切使わずに、Vercelの無料枠でホスティングしてiPhoneのSafariから「ホーム画面に追加」する方式で配布する。

## 技術方針(重要な制約)

- **フレームワーク・ビルドツールなし**。素のHTML/CSS/JSのみ。npm installやビルドステップは存在しない(Vercelにゼロコンフィグでそのままデプロイできる)。
- **バックエンド・DBなし**。全データは端末のlocalStorageのみに保存される「ローカル完結」構成。
- **PWA化**してiPhoneでオフライン起動できるようにしている(`manifest.json` + `service-worker.js`)。Service WorkerがHTTPSを要求するため、ローカルWiFiのIPアドレス直アクセスではなく、HTTPSが標準で付くVercelへのデプロイを前提にしている。

## ファイル構成

| ファイル | 役割 |
|---|---|
| `index.html` | 単一ページ。「カウンター」タブと「収支」タブを持つ |
| `style.css` | iPhone向けの大きめタップ領域・ダーク配色・セーフエリア対応 |
| `app.js` | 状態管理・DOM描画・localStorage読み書き・Service Worker登録(全ロジックがここに集約) |
| `manifest.json` | PWAマニフェスト(アイコン・スタンドアロン表示設定) |
| `service-worker.js` | アプリシェルをcache-firstでキャッシュし、オフライン起動を可能にする |
| `icons/` | アプリアイコン(180/192/512px)。`scripts/generate-icons.js`で生成した静的PNG |
| `scripts/generate-icons.js` | zlibのみでPNGを直接エンコードするアイコン生成スクリプト(外部画像ライブラリ不使用) |
| `scripts/dev-server.js` | Node core moduleのみの簡易静的サーバー(ローカル動作確認用。本番はVercelを使うため必須ではない) |

## データモデル(localStorage)

- `slotcount.machines.v1`: `[{ id, name, buttons: [{ id, name }] }]` — 機種(プロファイル)ごとの名称とカスタムカウントボタン構成。**永続化される**。
- `slotcount.records.v1`: `[{ id, date, investment, payout, diff }]` — 収支タブの日別記録。**永続化される**。
- `slotcount.lastMachineId.v1`: 直近選択していた機種ID。
- **回転数・各カウントボタンの数値自体は永続化しない**(`app.js`内の`sessionState`というメモリ上オブジェクトのみで保持)。ページを完全リロードすると0に戻る仕様(ユーザー要望による意図的な設計)。「全リセット」ボタンは現在の機種の回転数・全カウントを一括0にする。

## UI操作の仕様

- カウントボタン: タップで+1、長押し(500ms)で-1(誤タップ修正用)。個別のリセットボタンは持たない。
- 機種・カウントボタンの追加/改名/削除は `window.prompt` / `confirm` を使ったネイティブダイアログで行う(独自モーダルは実装していない)。

## 開発・確認コマンド

```bash
# ローカルで動作確認(Node core moduleのみ、追加インストール不要)
node scripts/dev-server.js 5173
# → http://localhost:5173 をブラウザで開く

# アイコンを再生成する場合
node scripts/generate-icons.js
```

## デプロイ

`npx vercel` をこのディレクトリで実行(初回はブラウザでログインが必要、gitリポジトリ不要)。詳細は会話履歴またはユーザーに確認。Claude自身はVercelアカウント認証を代行できないため、デプロイはユーザーが手動で行う。
