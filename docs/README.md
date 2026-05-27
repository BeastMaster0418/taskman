# タスク管理サイト仕様

## 目的

Django、React、Next.js、docker compose を利用したタスク管理サイトの仕様を定義する。
ログイン、ホーム、タスク CRUD を最小リリース範囲とし、拡張機能を追加しやすい構成にする。

## 技術前提

- Backend: Django、Django REST Framework
- Frontend: Next.js、React、TypeScript
- DB: PostgreSQL
- Runtime: docker compose
- Auth: Cookie ベースのセッション認証、CSRF 保護
- API: JSON REST API

## ドキュメント構成

```text
docs/
  README.md
  architecture/
    system-overview.md
    docker-compose.md
  basic-features/
    auth/
      login.md
      logout.md
    layout/
      header.md
      footer.md
    home/
      home.md
  extended-features/
    task/
      task-list.md
      task-create.md
      task-detail.md
      task-update.md
      task-delete.md
  database/
    basic/
      auth.md
    extended/
      task.md
  non-functional/
    security.md
    performance.md
    availability.md
    observability.md
  estimation/
    effort.md
    risks.md
    issues.md
```

## リリース範囲

### MVP

- ログイン
- ログアウト
- ホーム
- ヘッダー
- フッター
- タスク一覧
- タスク作成
- タスク詳細
- タスク更新
- タスク削除
- docker compose によるローカル起動

### 今後の拡張候補

- タスク検索
- タスクステータス管理
- タスク優先度
- 期限通知
- チーム、担当者、コメント
- 監査ログ

## IF 設計方針

各機能仕様は以下の IF を明記する。

- 画面 IF: URL、表示項目、入力項目、操作、遷移
- API IF: メソッド、エンドポイント、リクエスト、レスポンス、エラー
- 権限 IF: 認証要否、操作可能条件
- 状態 IF: ローディング、空状態、エラー、成功
- バリデーション IF: 入力制約、エラーメッセージ

