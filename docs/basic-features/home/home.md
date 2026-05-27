# ホーム画面

## 概要

ログイン後に表示するダッシュボード。タスク状況の概要と主要導線を提供する。

## 画面 IF

| item | value |
| --- | --- |
| URL | `/` |
| 認証 | ログイン必須 |
| 未ログイン時 | `/login` へリダイレクト |

## 表示項目

| 項目 | 内容 |
| --- | --- |
| ようこそ表示 | ログインユーザー名 |
| タスク総数 | 自分が閲覧可能なタスク件数 |
| 未完了タスク数 | `status != done` の件数 |
| 期限切れタスク数 | `dueDate < today` かつ未完了の件数 |
| タスク一覧リンク | `/tasks` へ遷移 |
| タスク作成リンク | `/tasks/new` へ遷移 |

## API IF

### Request

```http
GET /api/home/summary/
```

### Response 200

```json
{
  "taskTotal": 25,
  "taskOpen": 18,
  "taskOverdue": 3
}
```

### Error

| status | code | message |
| --- | --- | --- |
| 401 | `UNAUTHENTICATED` | ログインしてください |
| 500 | `INTERNAL_SERVER_ERROR` | ホーム情報を取得できませんでした |

## 状態 IF

- 初期表示時は summary API を呼び出す
- loading 中は数値領域に skeleton を表示する
- 取得失敗時は再取得ボタンを表示する

