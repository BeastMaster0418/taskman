# AI プロンプト集

## 目的

このドキュメントは、本プロジェクトで AI に依頼した内容を再利用しやすい形に整理したプロンプト集です。

仕様書から Issue を作成する、Issue をもとに実装する、Git 操作や PR 文面を作る、といった作業を一定の品質で依頼できるように、用途別に分類しています。

## 仕様整理・実装ステップ作成

### 確定済み仕様から実装ステップを作成する

```text
現在の確定済みの docs 仕様をもとに、このサイトを実装するためのステップを作成してください。

作成したステップは GitHub Issue 化する予定です。
各ステップには、Issue タイトルと概要を含めてください。
```

### 特定ステップの詳細 Issue を作成する

```text
「{ステップ名}」のための詳細な Issue テキストを作成してください。

出力は GitHub Issue にそのまま貼り付けられる Markdown 形式にしてください。
Issue には、概要、背景、対応内容、受入条件、対象外、参考仕様を含めてください。
```

## Issue テキスト作成

### backend 基盤 Issue

```text
「Django backend の初期設定と共通 API 基盤を整備する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

Django REST Framework、PostgreSQL 接続、Cookie session 認証、CSRF、CORS、共通エラーレスポンス、ログ、テスト基盤を含めてください。
```

### DB モデル Issue

```text
「DB モデルと migration を実装する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

ユーザー、セッション、タスク、ID 方針、index、migration、開発用初期ユーザー作成手順、model test を含めてください。
```

### 認証 API Issue

```text
「認証 API を実装する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

ログイン、ログアウト、ログインユーザー取得 API、Cookie session、CSRF、validation、共通エラー、rate limit 方針を含めてください。
```

### frontend API client Issue

```text
「Next.js frontend の初期設定と API クライアントを整備する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

環境変数、fetch wrapper、credentials、CSRF token、共通エラー型、認証 API client、ホーム API client、タスク API 型定義を含めてください。
```

### ログイン画面 Issue

```text
「ログイン画面を実装する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

メールアドレス、パスワード、入力バリデーション、送信中状態、認証失敗、CSRF エラー、ログイン成功時の遷移を含めてください。
```

### 認証済み共通レイアウト Issue

```text
「認証済み共通レイアウトを実装する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

認証ガード、ヘッダー、フッター、ログアウト、ユーザー情報取得、モバイルメニュー、レスポンシブ要件を含めてください。
```

### ホーム summary Issue

```text
「ホーム summary API とホーム画面を実装する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

タスク総数、未完了タスク数、期限切れタスク数、loading、error、再取得、タスク一覧・作成導線を含めてください。
```

### タスク一覧 Issue

```text
「タスク一覧画面を実装する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

一覧表示、ページネーション、ステータス絞り込み、キーワード検索、empty/error/loading state、詳細・新規作成導線を含めてください。
```

### タスク作成 Issue

```text
「タスク作成画面を実装する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

title、description、status、dueDate、validation、CSRF、保存中状態、作成成功時の詳細画面遷移を含めてください。
```

### タスク詳細 Issue

```text
「タスク詳細画面を実装する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

タスク詳細取得、表示項目、編集導線、削除導線、loading、404、403、再取得を含めてください。
```

### タスク更新 Issue

```text
「タスク更新画面を実装する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

既存値取得、編集フォーム、validation、CSRF、保存中状態、保存成功時の詳細画面遷移、403/404 対応、楽観ロック方針を含めてください。
```

### タスク削除 Issue

```text
「タスク削除 UI と削除処理を実装する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

削除確認ダイアログ、対象タイトル表示、DELETE API、CSRF、削除中状態、成功時一覧遷移、403/404/失敗時表示を含めてください。
```

### セキュリティ Issue

```text
「セキュリティ要件を実装・検証する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

HttpOnly Cookie、SameSite、CSRF 必須化、CORS 制限、rate limit、秘匿情報をログに出さない設定、未認証 401、権限不足 403 を確認対象にしてください。
```

### パフォーマンス Issue

```text
「パフォーマンス要件を確認・調整する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

タスク一覧のページネーション、一覧 API の長文本文除外、DB index、N+1 防止、主要 API の p95 目標、frontend LCP、操作応答を含めてください。
```

### 監視・ログ Issue

```text
「監視・ログ・health check を整備する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

`/api/health/`、backend access log、application log、frontend client error、DB slow query、metrics、alert 候補を含めてください。
```

### テスト・受入確認 Issue

```text
「テストと受入確認を実装する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

backend API test、frontend 主要画面 test、認証ガード、CSRF、タスク CRUD、エラー状態、レスポンシブ確認、手動受入チェックを含めてください。
```

### README・運用メモ Issue

```text
「README と運用メモを更新する」
のための Issue テキストを GitHub Markdown 形式で出力してください。

起動方法、環境変数、migration、初期ユーザー作成、テスト、health check、ログ確認、local volume の注意、既知の未確定事項を含めてください。
```

## 実装依頼

### Issue ファイルを読んで実装する

```text
`docs/issues/{issue_number}.md` を読んで、
「{Issue タイトル}」
を実装してください。

以下の条件で進めてください。

- `main` から最新ブランチを切って作業してください。
- 既存の未コミット差分がある場合は、内容を確認して壊さないようにしてください。
- 実装後に必要なテストと起動確認を行ってください。
- 最後にコミットメッセージと PR 用メッセージを出力してください。
```

### docker compose 基盤を実装する

```text
この Issue のために新しいブランチを切って、実装してください。

対象:
「プロジェクト基盤と docker compose 環境を構築する」

実装後は、`docker compose up --build`、`/api/health/`、`/login` の確認を行ってください。
```

### backend 共通 API 基盤を実装する

```text
`docs/issues/5.md` を読んで、
「Django backend の初期設定と共通 API 基盤を整備する」
を実装してください。

`main` から最新ブランチを切り、実装後に backend test、compose 起動、health check を確認してください。
最後にコミットメッセージと PR 用メッセージを出力してください。
```

### DB モデルと migration を実装する

```text
`docs/issues/6.md` を読んで、
「DB モデルと migration を実装する」
を実装してください。

`main` から最新ブランチを切り、model、migration、model test、README 手順を追加してください。
実装後に migration 実行、model test、compose 起動、health check を確認してください。
最後にコミットメッセージと PR 用メッセージを出力してください。
```

### 認証 API を実装する

```text
`docs/issues/7.md` を読んで、
「認証 API を実装する」
を実装してください。

`main` から最新ブランチを切り、ログイン、ログアウト、ログインユーザー取得 API を追加してください。
Cookie session、CSRF 必須化、validation、認証失敗、rate limit、認証 API test、README 更新も含めてください。
実装後に backend test、compose 起動、health check を確認してください。
最後にコミットメッセージと PR 用メッセージを出力してください。
```

### frontend API クライアントを実装する

```text
`docs/issues/8.md` を読んで、
「#8 Next.js frontend の初期設定と API クライアントを整備する」
を実装してください。

以下の条件で進めてください。

- `main` から最新ブランチを切って作業してください。
- 既存の未コミット差分がある場合は、内容を確認して壊さないようにしてください。
- 実装後に必要なテストと起動確認を行ってください。
- 最後にコミットメッセージと PR 用メッセージを出力してください。
- プロンプト内容をai_prompt.mdに追記してください。
```

### ログイン画面を実装する

```text
`docs/issues/9.md` を読んで、
「#9 ログイン画面を実装する」
を実装してください。

以下の条件で進めてください。

- `main` から最新ブランチを切って作業してください。
- 既存の未コミット差分がある場合は、内容を確認して壊さないようにしてください。
- 実装後に必要なテストと起動確認を行ってください。
- 最後にコミットメッセージと PR 用メッセージを出力してください。
- プロンプト内容をai_prompt.mdに追記してください。
```

### 認証済み共通レイアウトを実装する

```text
`docs/issues/10.md` を読んで、
「#10 認証済み共通レイアウトを実装する」
を実装してください。

以下の条件で進めてください。

- `main` から最新ブランチを切って作業してください。
- 既存の未コミット差分がある場合は、内容を確認して壊さないようにしてください。
- 実装後に必要なテストと起動確認を行ってください。
- 最後にコミットメッセージと PR 用メッセージを出力してください。
- プロンプト内容をai_prompt.mdに追記してください。
```

## Git・PR 作成

### コミットメッセージと PR メッセージを作成する

```text
今回の変更内容をもとに、コミットメッセージ、PR タイトル、PR 本文を作成してください。

Issue 番号は #{issue_number} です。
出力は日本語でお願いします。
PR 本文には、概要、変更内容、確認内容、補足を含めてください。
```
