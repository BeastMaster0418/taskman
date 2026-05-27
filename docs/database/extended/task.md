# DB 設計: 拡張機能 タスク

## 方針

DB の最終テーブル設計は人間が行う。
タスクはトランザクション系テーブルとして扱い、主キーは長い ID を前提にする。

## 利用想定テーブル

| table | kind | description |
| --- | --- | --- |
| `tasks` | transaction | タスク本体 |

## tasks

| column | type example | note |
| --- | --- | --- |
| `id` | long string | タスク ID。API では string |
| `owner_user_id` | long string | 所有ユーザー ID |
| `title` | varchar(100) | 必須 |
| `description` | text | 任意 |
| `status` | varchar | `todo`、`doing`、`done` |
| `due_date` | date | 任意 |
| `created_at` | datetime | 作成日時 |
| `updated_at` | datetime | 更新日時 |
| `deleted_at` | datetime | 論理削除時に利用 |

## Index 候補

| index | columns | purpose |
| --- | --- | --- |
| `idx_tasks_owner_updated` | `owner_user_id`, `updated_at` | 一覧表示 |
| `idx_tasks_owner_status` | `owner_user_id`, `status` | ステータス絞り込み |
| `idx_tasks_owner_due_date` | `owner_user_id`, `due_date` | 期限切れ集計 |

## 懸念

- 論理削除か物理削除かを決める必要がある
- 複数ユーザー共有、担当者、チームを入れる場合は正規化方針が変わる
- 検索要件が強い場合は PostgreSQL full text search または検索基盤の検討が必要

