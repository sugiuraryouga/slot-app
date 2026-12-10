# 作業時の注意

- Bashやツールでコマンドを実行する際は、実行前に「何のために・何を実行するか」を簡潔に日本語で説明してから実行すること。

# プロジェクト概要

パチスロ実践用の「回転数・イベント発生回数カウンター」iPhoneアプリ。TypeScript + React + Vite構成のPWA(Progressive Web App)で、Apple Developer Program登録・Xcode・App Store申請・TestFlightを一切使わずに、Vercelの無料枠でホスティングしてiPhoneのSafariから「ホーム画面に追加」する方式で配布する。

## 技術方針(重要な制約)

- **TypeScript + React + Vite**。`npm run build`で静的ファイル一式(`dist/`)を生成し、Vercelにゼロコンフィグでデプロイする。
- **バックエンド・DBなし**。全データは端末のlocalStorageのみに保存される「ローカル完結」構成(以前あったチャット機能と`api/chat.ts`は削除済み)。
- **PWA化**して`vite-plugin-pwa`(Workboxベース)によりiPhoneでオフライン起動できるようにしている。Service WorkerがHTTPSを要求するため、ローカルWiFiのIPアドレス直アクセスではなく、HTTPSが標準で付くVercelへのデプロイを前提にしている。
- **テスト**: Vitest + React Testing Libraryでユニットテスト・コンポーネントテストを行う。
- **Lint/Format**: Biome(eslint+prettierではない)。

## ファイル構成

| ファイル/ディレクトリ | 役割 |
|---|---|
| `index.html` | Viteのエントリーポイント。`/src/main.tsx`を読み込む |
| `src/main.tsx` | Reactのマウント、Service Worker登録(`virtual:pwa-register`) |
| `src/App.tsx` | トップレベル状態(アクティブタブ・セッション状態)の集約、各storeフックの呼び出し |
| `src/components/` | UIコンポーネント。`counter/`(カウンタータブ)、`balance/`(収支タブ)、`settings/`(設定画面)、`modal/`(カスタムモーダル)に分割 |
| `src/hooks/` | `useMachinesStore`(機種CRUD)、`useRecordsStore`(収支記録CRUD)、`useDialog`(モーダル状態管理)、`useTapOrLongPress`(タップ/長押し判定) |
| `src/lib/` | 純粋ロジック。`storage.ts`(localStorage読み書き)、`date.ts`、`format.ts`、`diff.ts`、`id.ts`、`exportData.ts` |
| `src/types/domain.ts` | `Machine`/`BalanceRecord`/`SessionSlice`などの型定義 |
| `src/styles/index.css` | グローバルCSS。iPhone向けの大きめタップ領域・白基調のリッチデザイン・セーフエリア対応 |
| `public/icons/` | アプリアイコン(180/192/512px)。`scripts/generate-icons.js`で生成した静的PNG |
| `scripts/generate-icons.js` | zlibのみでPNGを直接エンコードするアイコン生成スクリプト(外部画像ライブラリ不使用)。出力先は`public/icons/` |
| `scripts/fetch-slolab-machines.mjs` / `src/data/slolabMachines.json` | すろらぼ(slolaboratory.com)のWP REST APIから機種解析記事の一覧を取得し、`{ name, url }`の静的スナップショットJSONを生成するスクリプト(`npm run slolab:update`、デプロイ前に手動実行)。JSONは`src/lib/slolab.ts`が機種名の照合に使い、機種追加/改名モーダルの候補表示とカウンター・設定画面の「すろらぼで見る」リンクに利用する(実行時の通信なし・localStorageには保存しない) |
| `vite.config.ts` | Vite本体設定 + `vite-plugin-pwa`(マニフェスト・Service Worker自動生成)+ Vitest設定 |

## データモデル(localStorage)

- `slotcount.machines.v1`: `[{ id, name, buttons: [{ id, name }] }]` — 機種(プロファイル)ごとの名称とカスタムカウントボタン構成。**永続化される**。
- `slotcount.records.v1`: `[{ id, date, investment, payout, diff }]` — 収支タブの日別記録。**永続化される**。
- `slotcount.lastMachineId.v1`: 直近選択していた機種ID(JSON化しない生文字列)。
- `slotcount.dailyHours.v1`: `{ "YYYY-MM-DD": 時間 }` — 以前の日別稼働時間。現在は入力UIがなく、累計稼働の合計にだけ含める。**永続化される**。
- `slotcount.addedHours.v1`: 数値 — 収支タブのカレンダー下の＋/−ボタン(15分/30分/1時間)で増減した稼働時間の合計。**永続化される**。
- `slotcount.baseline.v1`: `{ hours, diff }` — アプリ導入前までの累計稼働時間・累計収支(設定画面で入力、未設定時`{ hours: 452.5, diff: 0 }`)。累計収支・稼働に加算される。累計稼働＝初期値＋日別の合計＋増減分、時給＝累計収支÷累計稼働。**永続化される**。
- **回転数・各カウントボタンの数値自体は永続化しない**(`App.tsx`内の`sessionState`というReactのuseStateのみで保持)。ページを完全リロードすると0に戻る仕様(ユーザー要望による意図的な設計)。「全リセット」ボタンは現在の機種の回転数・全カウントを一括0にする。

これらのlocalStorageキーの名称・データ形状は`src/lib/storage.ts`で厳密に維持しており、変更時は既存ユーザーのデータ互換性に注意すること。

## UI操作の仕様

- カウントボタン: タップで+1、長押し(500ms)で-1(誤タップ修正用)。個別のリセットボタンは持たない。カウントは0未満にならない。
- 機種・カウントボタンの追加/改名/削除、収支記録の削除、全リセットは`src/components/modal/`のカスタムモーダル(`PromptModal`/`ConfirmModal`)で行う。ネイティブの`window.prompt`/`confirm`/`alert`は使用しない。
- 名前入力で空文字列/空白のみを送信した場合は、モーダル内にインラインエラーを表示して送信をブロックする(常にユーザーへ通知する挙動で統一)。

## 開発・確認コマンド

```bash
npm install        # 初回のみ

npm run dev         # ローカル開発サーバー(Vite)。api/配下のServerless Functionは動かない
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

