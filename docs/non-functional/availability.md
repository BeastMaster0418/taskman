# 非機能要件: 可用性

## 目標

MVP の初期目標は営業時間内利用を想定し、厳密な SLA は別途定義する。

| 項目 | 初期目標 |
| --- | --- |
| 月間稼働率 | 99.5% 以上 |
| RTO | 4 時間以内 |
| RPO | 24 時間以内 |

## Backup

- DB backup は日次で取得する
- backup restore 手順を検証する
- local 環境では volume 削除によりデータが消える点を README に明記する

## Health Check

Backend は以下を提供する。

```http
GET /api/health/
```

```json
{
  "status": "ok"
}
```

DB 接続確認を含める詳細 health check は、内部向け endpoint として別途検討する。

