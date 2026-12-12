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

type SKUView struct {
	ID                string `json:"id"`
	GameID            string `json:"game_id"`
	Code              string `json:"code"`
	Name              string `json:"name"`
	PriceMinor        int64  `json:"price_minor"`
	Currency          string `json:"currency"`
	SupplierProductID string `json:"supplier_product_id,omitempty"`
	IsActive          bool   `json:"is_active"`
	CreatedAt         string `json:"created_at"`
	UpdatedAt         string `json:"updated_at"`
}

type OrderListView struct {
	ID          string `json:"id"`
	PublicID    string `json:"public_id"`
	Status      string `json:"status"`
	MemberEmail string `json:"member_email,omitempty"`
	TotalMinor  int64  `json:"total_minor"`
	Currency    string `json:"currency"`
	CreatedAt   string `json:"created_at"`
	UpdatedAt   string `json:"updated_at"`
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

func pgUUIDFromString(s string) (pgtype.UUID, error) {
	id, err := uuid.Parse(s)
	if err != nil {
		return pgtype.UUID{}, err
	}
	return pgtype.UUID{Bytes: id, Valid: true}, nil
}

func textString(t pgtype.Text) string {
	if !t.Valid {
		return ""
	}
	return t.String
}

func gameViewFromListRow(row sqlc.ListActiveGamesRow) GameView {
	return gameViewFromRow(row.ID, row.Slug, row.Name, row.IsActive, row.CreatedAt, row.UpdatedAt)
}

func gameViewFromAdminRow(row sqlc.ListGamesAdminRow) GameView {
	return gameViewFromRow(row.ID, row.Slug, row.Name, row.IsActive, row.CreatedAt, row.UpdatedAt)
}

func gameViewFromRow(id pgtype.UUID, slug, name string, isActive bool, createdAt, updatedAt pgtype.Timestamptz) GameView {
	return GameView{
		ID: uuidString(id), Slug: slug, Name: name, IsActive: isActive,
		CreatedAt: timeString(createdAt), UpdatedAt: timeString(updatedAt),
	}
}

func gameViewFromCreate(row sqlc.CreateGameRow) GameView {
	return gameViewFromRow(row.ID, row.Slug, row.Name, row.IsActive, row.CreatedAt, row.UpdatedAt)
}

func gameViewFromUpdate(row sqlc.UpdateGameRow) GameView {
	return gameViewFromRow(row.ID, row.Slug, row.Name, row.IsActive, row.CreatedAt, row.UpdatedAt)
}

func skuViewFromRow(row sqlc.ListSkusByGameAdminRow) SKUView {
	return SKUView{
		ID: uuidString(row.ID), GameID: uuidString(row.GameID), Code: row.Code, Name: row.Name,
		PriceMinor: row.PriceMinor, Currency: row.Currency,
		SupplierProductID: textString(row.SupplierProductID), IsActive: row.IsActive,
		CreatedAt: timeString(row.CreatedAt), UpdatedAt: timeString(row.UpdatedAt),
	}
}

func skuViewFromCreate(row sqlc.CreateSkuRow) SKUView {
	return SKUView{
		ID: uuidString(row.ID), GameID: uuidString(row.GameID), Code: row.Code, Name: row.Name,
		PriceMinor: row.PriceMinor, Currency: row.Currency,
		SupplierProductID: textString(row.SupplierProductID), IsActive: row.IsActive,
		CreatedAt: timeString(row.CreatedAt), UpdatedAt: timeString(row.UpdatedAt),
	}
}

func skuViewFromUpdate(row sqlc.UpdateSkuRow) SKUView {
	return SKUView{
		ID: uuidString(row.ID), GameID: uuidString(row.GameID), Code: row.Code, Name: row.Name,
		PriceMinor: row.PriceMinor, Currency: row.Currency,
		SupplierProductID: textString(row.SupplierProductID), IsActive: row.IsActive,
		CreatedAt: timeString(row.CreatedAt), UpdatedAt: timeString(row.UpdatedAt),
	}
}

func orderViewFromList(row sqlc.ListOrdersAdminRow) OrderListView {
	return OrderListView{
		ID: uuidString(row.ID), PublicID: row.PublicID, Status: string(row.Status),
		MemberEmail: textString(row.MemberEmail), TotalMinor: row.TotalMinor, Currency: row.Currency,
		CreatedAt: timeString(row.CreatedAt), UpdatedAt: timeString(row.UpdatedAt),
	}
}

func adminUserView(u sqlc.AdminUser) AdminUserView {
	return AdminUserView{ID: uuidString(u.ID), Email: u.Email, Role: u.Role}
}