# タスク詳細機能

## 概要

指定したタスクの詳細を表示する。

## 画面 IF

| item | value |
| --- | --- |
| URL | `/tasks/{taskId}` |
| 認証 | ログイン必須 |
| ID 型 | string |

## 表示項目

| 項目 | 内容 |
| --- | --- |
| タイトル | タスクタイトル |
| 説明 | タスク説明 |
| ステータス | `todo`、`doing`、`done` |
| 期限 | `YYYY-MM-DD` |
| 作成日時 | `YYYY-MM-DD HH:mm` |
| 更新日時 | `YYYY-MM-DD HH:mm` |
| 編集ボタン | `/tasks/{taskId}/edit` |
| 削除ボタン | 削除確認を表示 |

## API IF

### Request

```http
GET /api/tasks/{taskId}/
```

### Response 200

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
| 401 | `UNAUTHENTICATED` | ログインしてください |
| 403 | `FORBIDDEN` | このタスクを閲覧できません |
| 404 | `NOT_FOUND` | タスクが見つかりません |

## 状態 IF

- 取得中は skeleton を表示する
- 404 の場合は一覧へ戻る導線を表示する
- 削除後に詳細 API が 404 を返した場合は一覧へ遷移する

