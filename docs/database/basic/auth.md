# DB 設計: 基本機能 認証

## 方針

DB の最終テーブル設計は人間が行う。
本書では機能仕様から必要になるデータ領域と IF 上の前提を整理する。

## 利用想定テーブル

| table | kind | description |
| --- | --- | --- |
| `users` | master | ログインユーザー |
| `sessions` | transaction | Django session |

## users

| column | type example | note |
| --- | --- | --- |
| `id` | long string | ユーザー ID。API では string |
| `email` | varchar | 一意 |
| `password_hash` | varchar | Django 標準ハッシュ |
| `display_name` | varchar | 画面表示名 |
| `is_active` | boolean | 無効ユーザー制御 |
| `created_at` | datetime | 作成日時 |
| `updated_at` | datetime | 更新日時 |

## sessions

Django 標準 session table の利用を想定する。
本番では Redis session store も検討対象とする。

## 懸念

- ユーザー登録機能を今回範囲に含めるか未確定
- パスワードリセットを今回範囲に含めるか未確定
- ID 採番方式を UUID v7、ULID、DB generated のどれにするか未確定

