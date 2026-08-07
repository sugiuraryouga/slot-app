# 作業時の注意

- Bashやツールでコマンドを実行する際は、実行前に「何のために・何を実行するか」を簡潔に日本語で説明してから実行すること。

# プロジェクト概要

パチスロ実践用の「回転数・イベント発生回数カウンター」iPhoneアプリ。TypeScript + React + Vite構成のPWA(Progressive Web App)で、Apple Developer Program登録・Xcode・App Store申請・TestFlightを一切使わずに、Vercelの無料枠でホスティングしてiPhoneのSafariから「ホーム画面に追加」する方式で配布する。

## 技術方針(重要な制約)

- **TypeScript + React + Vite**。`npm run build`で静的ファイル一式(`dist/`)を生成し、Vercelにゼロコンフィグでデプロイする。
- **バックエンド・DBなし**。全データは端末のlocalStorageのみに保存される「ローカル完結」構成。唯一の例外が`api/chat.ts`(Vercel Serverless Function)で、これはAnthropic APIキーをサーバー側だけに保持するための状態を持たない薄いプロキシであり、DBは追加していない(詳細は後述の「チャット機能(収支相談)」章を参照)。
- **PWA化**して`vite-plugin-pwa`(Workboxベース)によりiPhoneでオフライン起動できるようにしている。Service WorkerがHTTPSを要求するため、ローカルWiFiのIPアドレス直アクセスではなく、HTTPSが標準で付くVercelへのデプロイを前提にしている。
- **テスト**: Vitest + React Testing Libraryでユニットテスト・コンポーネントテストを行う。
- **Lint/Format**: Biome(eslint+prettierではない)。

## ファイル構成

| ファイル/ディレクトリ | 役割 |
|---|---|
| `index.html` | Viteのエントリーポイント。`/src/main.tsx`を読み込む |
| `src/main.tsx` | Reactのマウント、Service Worker登録(`virtual:pwa-register`) |
| `src/App.tsx` | トップレベル状態(アクティブタブ・セッション状態)の集約、各storeフックの呼び出し |
| `src/components/` | UIコンポーネント。`counter/`(カウンタータブ)、`balance/`(収支タブ)、`chat/`(チャットタブ)、`modal/`(カスタムモーダル)に分割 |
| `src/hooks/` | `useMachinesStore`(機種CRUD)、`useRecordsStore`(収支記録CRUD)、`useDialog`(モーダル状態管理)、`useTapOrLongPress`(タップ/長押し判定) |
| `src/lib/` | 純粋ロジック。`storage.ts`(localStorage読み書き)、`date.ts`、`format.ts`、`diff.ts`、`id.ts`、`summary.ts`(チャット用のデータ要約生成) |
| `api/chat.ts` | Vercel Serverless Function。ブラウザから収支要約(`src/lib/summary.ts`の出力)とメッセージを受け取り、サーバー側に保持した`ANTHROPIC_API_KEY`でAnthropic Claude APIを呼び出して返す |
| `src/types/domain.ts` | `Machine`/`BalanceRecord`/`SessionSlice`などの型定義 |
| `src/styles/index.css` | グローバルCSS。iPhone向けの大きめタップ領域・白基調のリッチデザイン・セーフエリア対応 |
| `public/icons/` | アプリアイコン(180/192/512px)。`scripts/generate-icons.js`で生成した静的PNG |
| `scripts/generate-icons.js` | zlibのみでPNGを直接エンコードするアイコン生成スクリプト(外部画像ライブラリ不使用)。出力先は`public/icons/` |
| `vite.config.ts` | Vite本体設定 + `vite-plugin-pwa`(マニフェスト・Service Worker自動生成)+ Vitest設定 |

## データモデル(localStorage)

- `slotcount.machines.v1`: `[{ id, name, buttons: [{ id, name }] }]` — 機種(プロファイル)ごとの名称とカスタムカウントボタン構成。**永続化される**。
- `slotcount.records.v1`: `[{ id, date, investment, payout, diff }]` — 収支タブの日別記録。**永続化される**。
- `slotcount.lastMachineId.v1`: 直近選択していた機種ID(JSON化しない生文字列)。
- **回転数・各カウントボタンの数値自体は永続化しない**(`App.tsx`内の`sessionState`というReactのuseStateのみで保持)。ページを完全リロードすると0に戻る仕様(ユーザー要望による意図的な設計)。「全リセット」ボタンは現在の機種の回転数・全カウントを一括0にする。

これら3つのlocalStorageキーの名称・データ形状は`src/lib/storage.ts`で厳密に維持しており、変更時は既存ユーザーのデータ互換性に注意すること。

## UI操作の仕様

- カウントボタン: タップで+1、長押し(500ms)で-1(誤タップ修正用)。個別のリセットボタンは持たない。カウントは0未満にならない。
- 機種・カウントボタンの追加/改名/削除、収支記録の削除、全リセットは`src/components/modal/`のカスタムモーダル(`PromptModal`/`ConfirmModal`)で行う。ネイティブの`window.prompt`/`confirm`/`alert`は使用しない。
- 名前入力で空文字列/空白のみを送信した場合は、モーダル内にインラインエラーを表示して送信をブロックする(常にユーザーへ通知する挙動で統一)。

## チャット機能(収支相談)

- 「チャット」タブから、収支や機種別成績についてAnthropicのClaude API(Messages API)へ日本語で質問できる。
- ブラウザ側のlocalStorageデータ(機種一覧・収支記録)は生のまま送信せず、`src/lib/summary.ts`の`buildDataSummary()`で合計・機種別集計・直近30日分の日別集計に要約してから`api/chat.ts`へ送る。
- `api/chat.ts`はAPIキーをサーバー側のみで保持する薄いプロキシで、状態は一切持たない(DB追加なし)。モデルは環境変数`CLAUDE_MODEL`(未設定時`claude-opus-5`)で切り替え可能。
- チャット履歴は他のセッション状態(回転数・カウント)と同様に永続化せず、ページリロードで消える仕様。
- `/api/chat`エンドポイントには認証を設けていない。URLが第三者に知られるとAPIコストが発生し得る点に留意。

## 開発・確認コマンド

```bash
npm install        # 初回のみ

npm run dev         # ローカル開発サーバー(Vite)。api/配下のServerless Functionは動かない
npx vercel dev      # Vite開発サーバー + api/chat.ts をまとめてローカル起動(チャット機能の動作確認に必要)
npm run build       # 型チェック + 本番ビルド(dist/生成)
npm run preview     # ビルド成果物をローカルでプレビュー

npm run test        # Vitestでユニット/コンポーネントテストを実行
npm run test:watch  # ウォッチモード

npm run lint         # Biome lint
npm run format       # Biome format(書き込み)
npm run check        # Biome lint+format
npm run typecheck    # 型チェックのみ

# アイコンを再生成する場合
node scripts/generate-icons.js
```

## デプロイ

`npx vercel` をこのディレクトリで実行(初回はブラウザでログインが必要、gitリポジトリ不要)。詳細は会話履歴またはユーザーに確認。Claude自身はVercelアカウント認証を代行できないため、デプロイはユーザーが手動で行う。

**注意**: localStorageはデプロイ先ドメインごとに独立している。既存ユーザーの機種構成・収支記録を引き継ぐには、前回と同じVercelドメインへのデプロイが必要。

**チャット機能を使う場合**: Vercelプロジェクトの環境変数に`ANTHROPIC_API_KEY`(必須)を設定すること。`CLAUDE_MODEL`(任意、未設定時`claude-opus-5`)でモデルを変更できる。ローカル開発では`vercel env pull`等で`.env.local`に取得するか、`npx vercel dev`実行時に入力する。
