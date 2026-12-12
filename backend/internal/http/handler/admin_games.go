package handler

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/web-topup/backend/internal/db/sqlc"
	"github.com/web-topup/backend/internal/http/middleware"
	"github.com/web-topup/backend/internal/http/response"
)

type AdminGames struct {
	Queries *sqlc.Queries
}

func (h *AdminGames) List(w http.ResponseWriter, r *http.Request) {
	rows, err := h.Queries.ListGamesAdmin(r.Context())
	if err != nil {
		response.Err(w, http.StatusInternalServerError, "GAMES_LIST_FAILED", "could not list games")
		return
	}

	out := make([]GameView, 0, len(rows))
	for _, row := range rows {
		out = append(out, gameViewFromAdminRow(row))
	}
	response.JSON(w, http.StatusOK, out)
}

type gameBody struct {
	Slug     string `json:"slug"`
	Name     string `json:"name"`
	IsActive *bool  `json:"is_active"`
}

func (h *AdminGames) Create(w http.ResponseWriter, r *http.Request) {
	if !hasRole(r, "super_admin") {
		response.Err(w, http.StatusForbidden, "FORBIDDEN", "insufficient role")
		return
	}

	var body gameBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_JSON", "invalid request body")
		return
	}
	slug := normalizeSlug(body.Slug)
	name := strings.TrimSpace(body.Name)
	if slug == "" || name == "" {
		response.Err(w, http.StatusBadRequest, "VALIDATION_FAILED", "slug and name are required")
		return
	}
	active := true
	if body.IsActive != nil {
		active = *body.IsActive
	}

	row, err := h.Queries.CreateGame(r.Context(), sqlc.CreateGameParams{
		Slug:     slug,
		Name:     name,
		IsActive: active,
	})
	if err != nil {
		response.Err(w, http.StatusConflict, "GAME_EXISTS", "could not create game")
		return
	}

	response.JSON(w, http.StatusCreated, gameViewFromMutate(row))
}

func (h *AdminGames) Update(w http.ResponseWriter, r *http.Request) {
	if !hasRole(r, "super_admin") {
		response.Err(w, http.StatusForbidden, "FORBIDDEN", "insufficient role")
		return
	}

	idParam := chi.URLParam(r, "id")
	id, err := uuid.Parse(idParam)
	if err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_ID", "invalid game id")
		return
	}

	var body gameBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_JSON", "invalid request body")
		return
	}
	slug := normalizeSlug(body.Slug)
	name := strings.TrimSpace(body.Name)
	if slug == "" || name == "" {
		response.Err(w, http.StatusBadRequest, "VALIDATION_FAILED", "slug and name are required")
		return
	}
	active := true
	if body.IsActive != nil {
		active = *body.IsActive
	}

	row, err := h.Queries.UpdateGame(r.Context(), sqlc.UpdateGameParams{
		ID:       pgtype.UUID{Bytes: id, Valid: true},
		Slug:     slug,
		Name:     name,
		IsActive: active,
	})
	if err != nil {
		response.Err(w, http.StatusNotFound, "GAME_NOT_FOUND", "game not found")
		return
	}

	response.JSON(w, http.StatusOK, gameViewFromUpdate(row))
}

func hasRole(r *http.Request, role string) bool {
	p, ok := middleware.AdminFromContext(r.Context())
	return ok && p.Role == role
}

func normalizeSlug(s string) string {
	return strings.Trim(strings.ToLower(strings.TrimSpace(s)), "/")
}