package order

import (
	"context"

	"github.com/web-topup/backend/internal/db/sqlc"
)

type Service struct {
	Q *sqlc.Queries
}

type ListParams struct {
	Status *sqlc.OrderStatus
	Limit  int32
	Offset int32
}

func (s *Service) ListAdmin(ctx context.Context, p ListParams) ([]sqlc.ListOrdersAdminRow, error) {
	if p.Limit <= 0 {
		p.Limit = 50
	}
	if p.Limit > 200 {
		p.Limit = 200
	}
	var status sqlc.NullOrderStatus
	if p.Status != nil {
		status = sqlc.NullOrderStatus{OrderStatus: *p.Status, Valid: true}
	}
	return s.Q.ListOrdersAdmin(ctx, sqlc.ListOrdersAdminParams{
		Status: status,
		Limit:  p.Limit,
		Offset: p.Offset,
	})
}