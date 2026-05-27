# ログアウト機能

## 概要

ログイン中のユーザーがセッションを終了する。

## 画面 IF

| item | value |
| --- | --- |
| 操作箇所 | ヘッダーのログアウトボタン |
| 認証 | ログイン必須 |
| 成功時遷移 | `/login` |

## API IF

### Request

```http
POST /api/auth/logout/
X-CSRFToken: {csrfToken}
```

### Response 204

レスポンス body なし。

### Error

| status | code | message |
| --- | --- | --- |
| 401 | `UNAUTHENTICATED` | ログインしてください |
| 403 | `CSRF_FAILED` | 再読み込みして再度お試しください |
| 500 | `INTERNAL_SERVER_ERROR` | 時間をおいて再度お試しください |

## 状態 IF

- 送信中はログアウトボタンを disabled にする
- 401 の場合も frontend 側の認証状態を破棄して `/login` に遷移する
- API 失敗時は画面上部にエラーを表示する

