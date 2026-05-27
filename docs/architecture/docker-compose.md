# docker compose 仕様

## 目的

開発者が 1 コマンドで frontend、backend、database を起動できるようにする。

## サービス構成

| service | image/build | port | 概要 |
| --- | --- | --- | --- |
| frontend | `./frontend` | `3000:3000` | Next.js |
| backend | `./backend` | `8000:8000` | Django |
| db | `postgres:16` | `5432:5432` | PostgreSQL |

## 環境変数

### frontend

| name | required | example | description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | yes | `http://localhost:8000` | Backend API の base URL |

### backend

| name | required | example | description |
| --- | --- | --- | --- |
| `DJANGO_SECRET_KEY` | yes | `local-secret` | Django secret key |
| `DJANGO_DEBUG` | yes | `true` | debug mode |
| `DATABASE_URL` | yes | `postgres://app:app@db:5432/app` | DB 接続 |
| `ALLOWED_HOSTS` | yes | `localhost,127.0.0.1,backend` | 許可 host |
| `CSRF_TRUSTED_ORIGINS` | yes | `http://localhost:3000` | CSRF 許可 origin |

### db

| name | required | example |
| --- | --- | --- |
| `POSTGRES_DB` | yes | `app` |
| `POSTGRES_USER` | yes | `app` |
| `POSTGRES_PASSWORD` | yes | `app` |

## 起動 IF

```bash
docker compose up --build
```

## 完了条件

- `http://localhost:3000/login` にアクセスできる
- `http://localhost:8000/api/health/` が `200 OK` を返す
- backend から db に接続できる

## 懸念

- 初回起動時の migration 実行方法を決める必要がある
- production 用 compose は secrets 管理、TLS、ログ出力先を別途設計する
- frontend から backend への Cookie 送受信設定に注意が必要

