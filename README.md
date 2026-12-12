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

### 1. Database

```bash
docker compose up -d
```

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

## Next steps

- Admin JWT auth + RBAC endpoints in `backend/`
- Checkout & payment webhooks (see `topup-domain` rule)
- Optional: adopt [next-shadcn-dashboard-starter](https://github.com/Kiranism/next-shadcn-dashboard-starter) for `web-admin` UI