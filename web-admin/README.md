# web-admin

Internal admin for catalog, orders, and payments.

## Dev

```bash
cp .env.example .env.local
npm install
npm run dev
```

Runs on [http://localhost:3001](http://localhost:3001).

## UI starter (recommended)

For production-ready tables, forms, and layout, migrate this app onto
[next-shadcn-dashboard-starter](https://github.com/Kiranism/next-shadcn-dashboard-starter):

1. Clone or copy components into this folder.
2. Remove Clerk (and related billing) per project rule `web-admin-integrations`.
3. Wire login to `POST /api/v1/admin/auth/login` on the Go backend.

The current scaffold is a minimal sidebar shell until auth and admin APIs land in `backend/`.