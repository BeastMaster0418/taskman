# システム概要

## 構成

タスク管理サイトは Next.js frontend、Django backend、PostgreSQL database の 3 層構成とする。

```text
Browser
  |
  | HTTPS / HTTP for local
  v
Next.js / React
  |
  | JSON REST API
  v
Django REST Framework
  |
  v
PostgreSQL
```

## コンポーネント責務

| コンポーネント | 責務 |
| --- | --- |
| Next.js | 画面表示、フォーム制御、API 呼び出し、ルーティング |
| React | UI コンポーネント、状態管理 |
| Django | 認証、業務ロジック、API、権限制御 |
| PostgreSQL | 永続化 |
| docker compose | ローカル環境の一括起動 |

## ルーティング

| 種別 | パス | 概要 |
| --- | --- | --- |
| Frontend | `/login` | ログイン画面 |
| Frontend | `/` | ホーム画面 |
| Frontend | `/tasks` | タスク一覧 |
| Frontend | `/tasks/new` | タスク作成 |
| Frontend | `/tasks/{taskId}` | タスク詳細 |
| Frontend | `/tasks/{taskId}/edit` | タスク更新 |
| Backend | `/api/auth/login/` | ログイン API |
| Backend | `/api/auth/logout/` | ログアウト API |
| Backend | `/api/auth/me/` | ログインユーザー取得 API |
| Backend | `/api/tasks/` | タスク一覧、作成 API |
| Backend | `/api/tasks/{taskId}/` | タスク詳細、更新、削除 API |

## ID 方針

DB テーブル設計は別途人間が確定する。
ただし、トランザクション系テーブルの主キーは長い ID を前提にする。

- 例: UUID v7、ULID、または Snowflake 系 ID
- API 上の ID 型は文字列として扱う
- Frontend では数値変換しない

