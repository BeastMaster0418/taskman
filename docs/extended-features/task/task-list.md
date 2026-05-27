# タスク一覧機能

## 概要

ユーザーが閲覧可能なタスクを一覧表示する。

## 画面 IF

| item | value |
| --- | --- |
| URL | `/tasks` |
| 認証 | ログイン必須 |
| 初期表示件数 | 20 件 |

## 表示項目

| 項目 | 内容 |
| --- | --- |
| タイトル | タスクタイトル |
| ステータス | `todo`、`doing`、`done` |
| 期限 | `YYYY-MM-DD` |
| 更新日時 | `YYYY-MM-DD HH:mm` |
| 詳細リンク | `/tasks/{taskId}` |
| 新規作成ボタン | `/tasks/new` |

## API IF

### Request

```http
GET /api/tasks/?page=1&pageSize=20&status=todo&keyword=foo
```

### Query

| name | type | required | description |
| --- | --- | --- | --- |
| `page` | number | no | 1 始まり |
| `pageSize` | number | no | 1 から 100 |
| `status` | string | no | `todo`、`doing`、`done` |
| `keyword` | string | no | タイトル部分一致 |

### Response 200

```json
{
  "items": [
    {
      "id": "tsk_01H00000000000000000000000",
      "title": "見積を作成する",
      "status": "todo",
      "dueDate": "2026-05-31",
      "updatedAt": "2026-05-05T09:00:00+09:00"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

## 状態 IF

- タスクが 0 件の場合は空状態を表示する
- 検索条件変更時は 1 ページ目に戻す
- API 取得失敗時は再取得ボタンを表示する
- `pageSize` は最大 100 に制限する

