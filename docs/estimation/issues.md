# 課題、懸念事項

## 課題一覧

| id | category | 内容 | 優先度 |
| --- | --- | --- | --- |
| ISS-001 | 要件 | ユーザー登録の有無を決める | High |
| ISS-002 | 要件 | パスワードリセットの有無を決める | Medium |
| ISS-003 | 要件 | タスク共有、担当者、チーム機能の有無を決める | High |
| ISS-004 | DB | ID 採番方式を決める | High |
| ISS-005 | DB | 論理削除か物理削除かを決める | Medium |
| ISS-006 | UI | 画面デザインの品質ラインを決める | Medium |
| ISS-007 | Security | Cookie、CSRF、CORS の構成を検証する | High |
| ISS-008 | Performance | 想定データ量と page size を確定する | Medium |
| ISS-009 | Operation | 本番環境、CI/CD、監視の範囲を決める | Medium |
| ISS-010 | Test | 必須テスト範囲を決める | Medium |

## 早期に決めるべき事項

- MVP の厳密な機能範囲
- DB の ID 方針
- 認証方式
- タスクの所有、共有モデル
- 本番運用を今回見積に含めるか

## 推奨進め方

1. 要件確定ミーティングで MVP 範囲を確定する
2. DB 設計を確定する
3. 認証、CSRF、Cookie の技術検証を行う
4. API IF を固定する
5. frontend と backend を並行実装する

