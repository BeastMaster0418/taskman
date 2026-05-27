# タスク作成機能

## 概要

新しいタスクを作成する。

## 画面 IF

| item | value |
| --- | --- |
| URL | `/tasks/new` |
| 認証 | ログイン必須 |
| 成功時遷移 | `/tasks/{taskId}` |

## 入力項目

| field | type | required | rule |
| --- | --- | --- | --- |
| `title` | string | yes | 1 から 100 文字 |
| `description` | string | no | 最大 5000 文字 |
| `status` | string | yes | `todo`、`doing`、`done` |
| `dueDate` | string | no | `YYYY-MM-DD` |

## API IF

### Request

```http
POST /api/tasks/
Content-Type: application/json
X-CSRFToken: {csrfToken}
```

```json
{
  "title": "見積を作成する",
  "description": "初期リリース範囲の見積を作成する",
  "status": "todo",
  "dueDate": "2026-05-31"
}
```

### Response 201

```json
{
  "id": "tsk_01H00000000000000000000000",
  "title": "見積を作成する",
  "description": "初期リリース範囲の見積を作成する",
  "status": "todo",
  "dueDate": "2026-05-31",
  "createdAt": "2026-05-05T09:00:00+09:00",
  "updatedAt": "2026-05-05T09:00:00+09:00"
}
```

## Error

| status | code | message |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | 入力内容を確認してください |
| 401 | `UNAUTHENTICATED` | ログインしてください |
| 403 | `CSRF_FAILED` | 再読み込みして再度お試しください |

## 状態 IF

- 送信中は保存ボタンを disabled にする
- 成功時は詳細画面へ遷移する
- 失敗時は入力値を保持する

