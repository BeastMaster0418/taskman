# 見積時の懸念点

## 要件未確定

- ユーザー登録を含めるか
- パスワードリセットを含めるか
- タスクをユーザー個人所有にするか、チーム共有にするか
- 論理削除か物理削除か
- ステータス、優先度、期限通知などを MVP に含めるか

## 技術リスク

- Django session と Next.js の origin 分離による Cookie、CSRF 設定
- docker compose 上での frontend、backend 間通信
- Next.js の Server Components と Client Components の分担
- API エラー形式の統一不足
- DB ID 採番方式の未確定

## 工数リスク

- UI デザインの要求水準により frontend 工数が増える
- テスト範囲が広がると 2 から 5 人日程度増える
- チーム機能や権限ロールが入ると DB、API、画面の全体設計が変わる
- 本番運用要件を含めるとインフラ、監視、CI/CD 工数が別途必要

## 見積バッファ

- MVP でも 20% から 30% のバッファを推奨する
- 認証、認可、CSRF、Cookie 周辺は早期に spike 実装する
- DB 設計確定後に再見積する

