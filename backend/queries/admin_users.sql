-- name: GetAdminUserByEmail :one
SELECT id, email, password_hash, role, is_active, created_at, updated_at
FROM admin_users
WHERE email = $1;

-- name: GetAdminUserByID :one
SELECT id, email, password_hash, role, is_active, created_at, updated_at
FROM admin_users
WHERE id = $1;