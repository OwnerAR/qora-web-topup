# web-topup

Monorepo top-up game (Codashop-style): **Go API**, **PostgreSQL**, **Next.js** storefront & admin.

## Structure

| Folder | Purpose |
|--------|---------|
| `backend/` | REST API, migrations, sqlc |
| `web-member/` | Public storefront (port 3000) |
| `web-admin/` | Internal admin (port 3001) |

AI/project conventions: [`.cursor/rules/`](.cursor/rules/).

## Quick start

### 1. Database (PostgreSQL lokal)

Pasang client `psql` jika belum ada (Ubuntu: `sudo apt install postgresql-client`).

Buat database & user aplikasi (idempotent):

```bash
cp scripts/create-postgres-db.env.example scripts/create-postgres-db.env
# Sesuaikan PGHOST, PGPORT, PGADMIN_* lalu:
./scripts/create-postgres-db.sh --generate-password
```

Salin `DATABASE_URL` yang ditampilkan ke `backend/.env`, lalu jalankan migrasi.

Opsional: `docker compose up -d` hanya jika Anda memakai Postgres via Docker (`docker-compose.yml`).

### 2. Backend

```bash
cd backend
cp .env.example .env
go mod tidy
go run ./cmd/migrate up
go run ./cmd/api
```

- Health: http://localhost:8080/health  
- Games: http://localhost:8080/api/v1/games  

Regenerate sqlc after editing `queries/` or `migrations/`:

```bash
go install github.com/sqlc-dev/sqlc/cmd/sqlc@latest
sqlc generate
```

### 3. web-member

```bash
cd web-member
cp .env.example .env.local
npm install
npm run dev
```

http://localhost:3000

### 4. web-admin

```bash
cd web-admin
cp .env.example .env.local
npm install
npm run dev
```

http://localhost:3001

## Admin demo login

After migrations (`00003_seed_demo_admin.sql`):

| Email | Password |
|-------|----------|
| `admin@example.com` | `changeme` |

Sign in at http://localhost:3001/login — the Next.js BFF stores the JWT in an httpOnly cookie on port 3001 and calls the Go API with `Authorization: Bearer`.

## Admin panel (web-admin)

Setelah login: **Games** (CRUD `super_admin`), **SKU per game**, **Orders** (list + filter status). Mutasi dari browser lewat BFF `/api/admin-proxy/...` ke Go API.

## Next steps

- Order detail & admin override (audit log)
- Checkout & payment webhooks (see `topup-domain` rule)