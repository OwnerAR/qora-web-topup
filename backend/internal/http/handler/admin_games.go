package handler

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"github.com/web-topup/backend/internal/http/response"
	"github.com/web-topup/backend/internal/service/catalog"
)

type AdminGames struct {
	Svc *catalog.GameService
}

type gameBody struct {
	Slug     string `json:"slug"`
	Name     string `json:"name"`
	IsActive *bool  `json:"is_active"`
}

func (h *AdminGames) List(w http.ResponseWriter, r *http.Request) {
	rows, err := h.Svc.ListAdmin(r.Context())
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

func (h *AdminGames) Create(w http.ResponseWriter, r *http.Request) {
	var body gameBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_JSON", "invalid request body")
		return
	}
	active := true
	if body.IsActive != nil {
		active = *body.IsActive
	}
	row, err := h.Svc.Create(r.Context(), catalog.GameInput{Slug: body.Slug, Name: body.Name, IsActive: active})
	if err != nil {
		writeServiceError(w, err)
		return
	}
	response.JSON(w, http.StatusCreated, gameViewFromCreate(row))
}

func (h *AdminGames) Update(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_ID", "invalid game id")
		return
	}
	var body gameBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_JSON", "invalid request body")
		return
	}
	active := true
	if body.IsActive != nil {
		active = *body.IsActive
	}
	row, err := h.Svc.Update(r.Context(), id, catalog.GameInput{Slug: body.Slug, Name: body.Name, IsActive: active})
	if err != nil {
		writeServiceError(w, err)
		return
	}
	response.JSON(w, http.StatusOK, gameViewFromUpdate(row))
}