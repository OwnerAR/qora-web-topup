package handler

import (
	"net/http"

	"github.com/web-topup/backend/internal/db/sqlc"
	"github.com/web-topup/backend/internal/http/response"
)

type Games struct {
	Queries *sqlc.Queries
}

func (h *Games) ListPublic(w http.ResponseWriter, r *http.Request) {
	games, err := h.Queries.ListActiveGames(r.Context())
	if err != nil {
		response.Err(w, http.StatusInternalServerError, "GAMES_LIST_FAILED", "could not list games")
		return
	}
	response.JSON(w, http.StatusOK, games)
}