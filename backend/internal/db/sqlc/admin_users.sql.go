package sqlc

import (
	"context"

	"github.com/jackc/pgx/v5/pgtype"
)

const getAdminUserByEmail = `-- name: GetAdminUserByEmail :one
SELECT id, email, password_hash, role, is_active, created_at, updated_at
FROM admin_users
WHERE email = $1
`

func (q *Queries) GetAdminUserByEmail(ctx context.Context, email string) (AdminUser, error) {
	row := q.db.QueryRow(ctx, getAdminUserByEmail, email)
	var i AdminUser
	err := row.Scan(&i.ID, &i.Email, &i.PasswordHash, &i.Role, &i.IsActive, &i.CreatedAt, &i.UpdatedAt)
	return i, err
}

const getAdminUserByID = `-- name: GetAdminUserByID :one
SELECT id, email, password_hash, role, is_active, created_at, updated_at
FROM admin_users
WHERE id = $1
`

func (q *Queries) GetAdminUserByID(ctx context.Context, id pgtype.UUID) (AdminUser, error) {
	row := q.db.QueryRow(ctx, getAdminUserByID, id)
	var i AdminUser
	err := row.Scan(&i.ID, &i.Email, &i.PasswordHash, &i.Role, &i.IsActive, &i.CreatedAt, &i.UpdatedAt)
	return i, err
}