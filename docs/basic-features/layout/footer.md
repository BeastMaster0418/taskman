# フッター機能

## 概要

認証済み画面に共通表示する補助領域。

## 画面 IF

| item | value |
| --- | --- |
| 表示対象 | `/login` 以外の認証済み画面 |
| 表示位置 | ページ末尾 |

## 表示項目

| 項目 | 内容 |
| --- | --- |
| copyright | `© {year} Task Management` |
| version | frontend build version |

## 非機能 IF

- フッター表示に API 呼び出しを発生させない
- 画面内容が少ない場合でもフッターが極端に上に浮かないレイアウトにする

