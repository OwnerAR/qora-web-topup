package handler

import (
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/web-topup/backend/internal/db/sqlc"
)

type GameView struct {
	ID        string `json:"id"`
	Slug      string `json:"slug"`
	Name      string `json:"name"`
	IsActive  bool   `json:"is_active"`
	CreatedAt string `json:"created_at"`
	UpdatedAt string `json:"updated_at"`
}

type AdminUserView struct {
	ID    string `json:"id"`
	Email string `json:"email"`
	Role  string `json:"role"`
}

func uuidString(u pgtype.UUID) string {
	if !u.Valid {
		return ""
	}
	return uuid.UUID(u.Bytes).String()
}

func timeString(t pgtype.Timestamptz) string {
	if !t.Valid {
		return ""
	}
	return t.Time.UTC().Format(time.RFC3339)
}

func gameViewFromRow(id pgtype.UUID, slug, name string, isActive bool, createdAt, updatedAt pgtype.Timestamptz) GameView {
	return GameView{
		ID:        uuidString(id),
		Slug:      slug,
		Name:      name,
		IsActive:  isActive,
		CreatedAt: timeString(createdAt),
		UpdatedAt: timeString(updatedAt),
	}
}

func gameViewFromListRow(row sqlc.ListActiveGamesRow) GameView {
	return gameViewFromRow(row.ID, row.Slug, row.Name, row.IsActive, row.CreatedAt, row.UpdatedAt)
}

func gameViewFromAdminRow(row sqlc.ListGamesAdminRow) GameView {
	return gameViewFromRow(row.ID, row.Slug, row.Name, row.IsActive, row.CreatedAt, row.UpdatedAt)
}

func gameViewFromMutate(row sqlc.CreateGameRow) GameView {
	return gameViewFromRow(row.ID, row.Slug, row.Name, row.IsActive, row.CreatedAt, row.UpdatedAt)
}

func gameViewFromUpdate(row sqlc.UpdateGameRow) GameView {
	return gameViewFromRow(row.ID, row.Slug, row.Name, row.IsActive, row.CreatedAt, row.UpdatedAt)
}

func adminUserView(u sqlc.AdminUser) AdminUserView {
	return AdminUserView{
		ID:    uuidString(u.ID),
		Email: u.Email,
		Role:  u.Role,
	}
}