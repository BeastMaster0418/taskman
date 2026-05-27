# ログイン機能

## 概要

登録済みユーザーがメールアドレスとパスワードでログインする。

## 画面 IF

| item | value |
| --- | --- |
| URL | `/login` |
| 認証 | 未ログイン時のみ表示 |
| 成功時遷移 | `/` |

## 表示項目

| 項目 | 内容 |
| --- | --- |
| メールアドレス | 入力欄 |
| パスワード | 入力欄、マスク表示 |
| ログインボタン | API 実行 |
| エラーメッセージ | 認証失敗、入力不備 |

## 入力バリデーション

| field | rule | message |
| --- | --- | --- |
| `email` | 必須、メール形式、最大 254 文字 | メールアドレスを正しく入力してください |
| `password` | 必須、8 文字以上、128 文字以下 | パスワードを入力してください |

## API IF

### Request

```http
POST /api/auth/login/
Content-Type: application/json
X-CSRFToken: {csrfToken}
```

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Response 200

```json
{
  "user": {
    "id": "usr_01H00000000000000000000000",
    "email": "user@example.com",
    "displayName": "山田 太郎"
  }
}
```

### Error

| status | code | message |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | 入力内容を確認してください |
| 401 | `INVALID_CREDENTIALS` | メールアドレスまたはパスワードが違います |
| 403 | `CSRF_FAILED` | 再読み込みして再度お試しください |
| 500 | `INTERNAL_SERVER_ERROR` | 時間をおいて再度お試しください |

## 状態 IF

- 送信中はログインボタンを disabled にする
- 成功時はホームへ遷移する
- 失敗時は入力値を保持し、パスワードのみクリアする
- ログイン済みで `/login` にアクセスした場合は `/` にリダイレクトする

