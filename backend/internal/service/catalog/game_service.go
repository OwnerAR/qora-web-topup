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

type GameService struct {
	Q *sqlc.Queries
}

type GameInput struct {
	Slug     string
	Name     string
	IsActive bool
}

func (s *GameService) ListAdmin(ctx context.Context) ([]sqlc.ListGamesAdminRow, error) {
	return s.Q.ListGamesAdmin(ctx)
}

func (s *GameService) Create(ctx context.Context, in GameInput) (sqlc.CreateGameRow, error) {
	slug, name, err := normalizeGameInput(in.Slug, in.Name)
	if err != nil {
		return sqlc.CreateGameRow{}, err
	}
	row, err := s.Q.CreateGame(ctx, sqlc.CreateGameParams{Slug: slug, Name: name, IsActive: in.IsActive})
	if err != nil {
		return sqlc.CreateGameRow{}, svcerr.New("GAME_CREATE_FAILED", "could not create game", 409)
	}
	return row, nil
}

func (s *GameService) Update(ctx context.Context, id uuid.UUID, in GameInput) (sqlc.UpdateGameRow, error) {
	slug, name, err := normalizeGameInput(in.Slug, in.Name)
	if err != nil {
		return sqlc.UpdateGameRow{}, err
	}
	row, err := s.Q.UpdateGame(ctx, sqlc.UpdateGameParams{
		ID:       pgtype.UUID{Bytes: id, Valid: true},
		Slug:     slug,
		Name:     name,
		IsActive: in.IsActive,
	})
	if err != nil {
		if err == pgx.ErrNoRows {
			return sqlc.UpdateGameRow{}, svcerr.New("GAME_NOT_FOUND", "game not found", 404)
		}
		return sqlc.UpdateGameRow{}, svcerr.New("GAME_UPDATE_FAILED", "could not update game", 409)
	}
	return row, nil
}

func (s *GameService) EnsureExists(ctx context.Context, id uuid.UUID) error {
	_, err := s.Q.GetGameByID(ctx, pgtype.UUID{Bytes: id, Valid: true})
	if err != nil {
		if err == pgx.ErrNoRows {
			return svcerr.New("GAME_NOT_FOUND", "game not found", 404)
		}
		return err
	}
	return nil
}

func normalizeGameInput(slug, name string) (string, string, error) {
	slug = strings.Trim(strings.ToLower(strings.TrimSpace(slug)), "/")
	name = strings.TrimSpace(name)
	if slug == "" || name == "" {
		return "", "", svcerr.New("VALIDATION_FAILED", "slug and name are required", 400)
	}
	return slug, name, nil
}