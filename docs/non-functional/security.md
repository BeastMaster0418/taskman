# 非機能要件: セキュリティ

## 認証、認可

- 全タスク API はログイン必須にする
- タスク操作は所有者または許可されたユーザーのみ可能にする
- 未認証 API アクセスは `401` を返す
- 権限不足は `403` を返す

## セッション、Cookie

- Cookie は `HttpOnly` を有効にする
- 本番は `Secure` を有効にする
- `SameSite=Lax` を基本とする
- セッション有効期限は 8 時間を初期値とする

## CSRF

- 状態変更 API は CSRF token を必須にする
- CSRF エラーは `403 CSRF_FAILED` を返す

## パスワード

- Django 標準 password hasher を利用する
- 平文パスワードをログに出力しない
- ログイン失敗回数による rate limit を導入する

## 入力、出力

- API 入力は serializer で型と長さを検証する
- XSS 対策として frontend は HTML を直接描画しない
- エラー詳細に stack trace、SQL、内部パスを含めない

## 通信

- 本番は HTTPS 必須
- CORS は frontend origin のみ許可する
- local では `http://localhost:3000` を許可する

## 監査

- ログイン成功、ログイン失敗、ログアウト、タスク削除は監査ログ候補とする
- 個人情報、パスワード、session id はログに出力しない

