# Backend (Go)

REST API for game top-up: catalog, orders, payments, admin.

## Prerequisites

- Go 1.25+
- PostgreSQL
- [sqlc](https://docs.sqlc.dev/en/latest/overview/install.html) (`go install github.com/sqlc-dev/sqlc/cmd/sqlc@latest`)

## Setup

```bash
cp .env.example .env
# Edit DATABASE_URL

go mod tidy
sqlc generate
go run ./cmd/migrate up
go run ./cmd/api
```

- Health: `GET http://localhost:8080/health`
- Games: `GET http://localhost:8080/api/v1/games`

## Layout

- `cmd/api` — HTTP server
- `cmd/migrate` — goose migrations wrapper
- `migrations/` — SQL schema
- `queries/` — sqlc queries
- `internal/` — config, db, handlers, services (expand here)