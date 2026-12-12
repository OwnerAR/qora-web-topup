package catalog

import (
	"context"
	"strings"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/web-topup/backend/internal/db/sqlc"
	"github.com/web-topup/backend/internal/service/svcerr"
)

type SKUService struct {
	Q *sqlc.Queries
}

type SKUInput struct {
	Code              string
	Name              string
	PriceMinor        int64
	Currency          string
	SupplierProductID string
	IsActive          bool
}

func (s *SKUService) ListByGame(ctx context.Context, gameID uuid.UUID) ([]sqlc.ListSkusByGameAdminRow, error) {
	if err := (&GameService{Q: s.Q}).EnsureExists(ctx, gameID); err != nil {
		return nil, err
	}
	return s.Q.ListSkusByGameAdmin(ctx, pgtype.UUID{Bytes: gameID, Valid: true})
}

func (s *SKUService) Create(ctx context.Context, gameID uuid.UUID, in SKUInput) (sqlc.CreateSkuRow, error) {
	if err := (&GameService{Q: s.Q}).EnsureExists(ctx, gameID); err != nil {
		return sqlc.CreateSkuRow{}, err
	}
	code, name, currency, err := normalizeSKUInput(in)
	if err != nil {
		return sqlc.CreateSkuRow{}, err
	}
	row, err := s.Q.CreateSku(ctx, sqlc.CreateSkuParams{
		GameID:            pgtype.UUID{Bytes: gameID, Valid: true},
		Code:              code,
		Name:              name,
		PriceMinor:        in.PriceMinor,
		Currency:          currency,
		SupplierProductID: nullableText(in.SupplierProductID),
		IsActive:          in.IsActive,
	})
	if err != nil {
		return sqlc.CreateSkuRow{}, svcerr.New("SKU_CREATE_FAILED", "could not create sku", 409)
	}
	return row, nil
}

func (s *SKUService) Update(ctx context.Context, gameID, skuID uuid.UUID, in SKUInput) (sqlc.UpdateSkuRow, error) {
	code, name, currency, err := normalizeSKUInput(in)
	if err != nil {
		return sqlc.UpdateSkuRow{}, err
	}
	row, err := s.Q.UpdateSku(ctx, sqlc.UpdateSkuParams{
		ID:                pgtype.UUID{Bytes: skuID, Valid: true},
		GameID:            pgtype.UUID{Bytes: gameID, Valid: true},
		Code:              code,
		Name:              name,
		PriceMinor:        in.PriceMinor,
		Currency:          currency,
		SupplierProductID: nullableText(in.SupplierProductID),
		IsActive:          in.IsActive,
	})
	if err != nil {
		if err == pgx.ErrNoRows {
			return sqlc.UpdateSkuRow{}, svcerr.New("SKU_NOT_FOUND", "sku not found", 404)
		}
		return sqlc.UpdateSkuRow{}, svcerr.New("SKU_UPDATE_FAILED", "could not update sku", 409)
	}
	return row, nil
}

func normalizeSKUInput(in SKUInput) (code, name, currency string, err error) {
	code = strings.TrimSpace(in.Code)
	name = strings.TrimSpace(in.Name)
	currency = strings.ToUpper(strings.TrimSpace(in.Currency))
	if currency == "" {
		currency = "IDR"
	}
	if code == "" || name == "" {
		return "", "", "", svcerr.New("VALIDATION_FAILED", "code and name are required", 400)
	}
	if in.PriceMinor < 0 {
		return "", "", "", svcerr.New("VALIDATION_FAILED", "price_minor must be non-negative", 400)
	}
	if len(currency) != 3 {
		return "", "", "", svcerr.New("VALIDATION_FAILED", "currency must be 3 characters", 400)
	}
	return code, name, currency, nil
}

func nullableText(s string) pgtype.Text {
	s = strings.TrimSpace(s)
	if s == "" {
		return pgtype.Text{}
	}
	return pgtype.Text{String: s, Valid: true}
}