# タスク更新機能

## 概要

既存タスクを更新する。

## 画面 IF

| item | value |
| --- | --- |
| URL | `/tasks/{taskId}/edit` |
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
PUT /api/tasks/{taskId}/
Content-Type: application/json
X-CSRFToken: {csrfToken}
```

```json
{
  "title": "見積を更新する",
  "description": "懸念点を追記する",
  "status": "doing",
  "dueDate": "2026-06-03"
}
```

### Response 200

```json
{
  "id": "tsk_01H00000000000000000000000",
  "title": "見積を更新する",
  "description": "懸念点を追記する",
  "status": "doing",
  "dueDate": "2026-06-03",
  "createdAt": "2026-05-05T09:00:00+09:00",
  "updatedAt": "2026-05-05T10:00:00+09:00"
}
```

## Error

| status | code | message |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | 入力内容を確認してください |
| 401 | `UNAUTHENTICATED` | ログインしてください |
| 403 | `FORBIDDEN` | このタスクを更新できません |
| 404 | `NOT_FOUND` | タスクが見つかりません |

## 状態 IF

- 初期表示時に詳細 API で既存値を取得する
- 送信中は保存ボタンを disabled にする
- 保存成功時は詳細画面へ遷移する
- 競合更新対策として `updatedAt` または version column による楽観ロックを検討する

