# 非機能要件: パフォーマンス

## 目標値

| 対象 | 条件 | 目標 |
| --- | --- | --- |
| ログイン API | p95 | 500ms 以下 |
| タスク一覧 API | 20 件取得、p95 | 700ms 以下 |
| タスク詳細 API | p95 | 500ms 以下 |
| タスク作成、更新 API | p95 | 800ms 以下 |
| タスク削除 API | p95 | 800ms 以下 |
| ホーム summary API | p95 | 700ms 以下 |
| Frontend 初期表示 | local build 相当 | LCP 2.5s 以下 |
| 画面操作応答 | 入力、クリック | 100ms 以下 |

## データ量前提

| 項目 | 初期想定 |
| --- | --- |
| ユーザー数 | 1,000 |
| タスク数 | 1 ユーザーあたり 10,000 |
| 一覧 page size | 標準 20、最大 100 |
| 同時利用者 | 100 |

## Backend 要件

- 一覧 API は必ずページネーションする
- 一覧 API では detail 用の長文本文を返さない
- owner、status、due date、updated at に index を検討する
- N+1 query を発生させない
- API response は gzip または br 圧縮を利用できる構成にする

## Frontend 要件

- 一覧取得中は skeleton を表示する
- 検索入力を追加する場合は debounce 300ms 以上にする
- 不要な再レンダリングを避け、一覧行コンポーネントを分離する
- 画像を利用する場合は Next.js Image 最適化を利用する

## DB 要件

- slow query log を確認できる構成にする
- `EXPLAIN ANALYZE` で主要一覧 query の index 利用を確認する
- migration により large table lock が発生しうる変更は事前レビューする

## キャッシュ

- MVP では明示的な業務キャッシュは不要
- ユーザーごとの summary が重くなる場合は短時間 cache を検討する
- CDN は本番配信時に静的 asset へ適用する

## 負荷試験

- MVP 完了後に主要 API の簡易負荷試験を実施する
- 目安: 同時 50、100、200 user の段階確認
- p95 latency、error rate、DB CPU、query count を確認する

