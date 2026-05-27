# タスク削除機能

## 概要

既存タスクを削除する。
物理削除か論理削除かは DB 設計時に確定する。

## 画面 IF

| item | value |
| --- | --- |
| 操作箇所 | タスク詳細画面 |
| 認証 | ログイン必須 |
| 成功時遷移 | `/tasks` |

## 操作 IF

- 削除ボタン押下時に確認ダイアログを表示する
- 確認ダイアログには対象タスクタイトルを表示する
- キャンセル時は API を呼び出さない

## API IF

### Request

```http
DELETE /api/tasks/{taskId}/
X-CSRFToken: {csrfToken}
```

### Response 204

レスポンス body なし。

## Error

| status | code | message |
| --- | --- | --- |
| 401 | `UNAUTHENTICATED` | ログインしてください |
| 403 | `FORBIDDEN` | このタスクを削除できません |
| 404 | `NOT_FOUND` | タスクが見つかりません |

## 状態 IF

- 削除中は削除ボタンを disabled にする
- 404 の場合は削除済みとして一覧へ遷移してもよい
- 削除失敗時は詳細画面に戻してエラーを表示する

