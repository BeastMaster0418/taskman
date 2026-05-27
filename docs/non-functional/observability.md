# 非機能要件: 監視、ログ

## ログ

| 対象 | 内容 |
| --- | --- |
| Backend access log | method、path、status、duration |
| Backend application log | error、warning、業務イベント |
| Frontend log | 重大な client error |
| DB log | slow query |

## ログ禁止項目

- パスワード
- session id
- CSRF token
- 個人情報の過剰出力
- stack trace の公開レスポンス返却

## メトリクス

- API request count
- API latency p50、p95、p99
- API error rate
- DB connection count
- DB slow query count
- frontend error count

## アラート候補

- 5xx error rate が 5 分間で 5% を超過
- DB 接続失敗
- p95 latency が継続して目標値を超過
- disk 使用率 80% 超過

