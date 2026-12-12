# Backend (Go)

REST API for game top-up: catalog, orders, payments, admin.

## Prerequisites

- Go 1.22+ (see `go.mod`; `toolchain` may download newer Go)
- PostgreSQL
- [sqlc](https://docs.sqlc.dev/en/latest/overview/install.html)

## Setup

```bash
cp .env.example .env
# Edit DATABASE_URL

go mod tidy
sqlc generate
go run ./cmd/migrate up
go run ./cmd/api
```

## Public endpoints

| Method | Path |
|--------|------|
| GET | `/health` |
| GET | `/api/v1/games` |

## Admin endpoints (JWT / Bearer)

| Method | Path | RBAC |
|--------|------|------|
| POST | `/api/v1/admin/auth/login` | public |
| GET | `/api/v1/admin/auth/me` | token |
| GET | `/api/v1/admin/games` | any admin |
| POST/PATCH | `/api/v1/admin/games`, `/api/v1/admin/games/{id}` | `super_admin` |
| GET | `/api/v1/admin/games/{gameId}/skus` | `super_admin`, `support` |
| POST/PATCH | `/api/v1/admin/games/{gameId}/skus`, `.../{skuId}` | `super_admin` |
| GET | `/api/v1/admin/orders?status=&limit=&offset=` | `super_admin`, `finance`, `support` |

JSON envelope: `{ "data": ..., "error": { "code", "message" } }`.

## Layout

- `cmd/api` — HTTP server
- `cmd/migrate` — goose migrations wrapper
- `migrations/` — SQL schema
- `queries/` — sqlc queries
- `internal/http/handler` — thin HTTP layer
- `internal/service` — business rules (catalog, orders)
- `internal/db/sqlc` — generated queries

After editing `queries/` or migrations:

```bash
sqlc generate
```