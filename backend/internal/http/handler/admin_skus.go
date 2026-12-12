package handler

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"github.com/web-topup/backend/internal/http/response"
	"github.com/web-topup/backend/internal/service/catalog"
)

type AdminSKUs struct {
	Svc *catalog.SKUService
}

type skuBody struct {
	Code              string `json:"code"`
	Name              string `json:"name"`
	PriceMinor        int64  `json:"price_minor"`
	Currency          string `json:"currency"`
	SupplierProductID string `json:"supplier_product_id"`
	IsActive          *bool  `json:"is_active"`
}

func parseSKUInput(body skuBody) catalog.SKUInput {
	active := true
	if body.IsActive != nil {
		active = *body.IsActive
	}
	return catalog.SKUInput{
		Code: body.Code, Name: body.Name, PriceMinor: body.PriceMinor,
		Currency: body.Currency, SupplierProductID: body.SupplierProductID, IsActive: active,
	}
}

func (h *AdminSKUs) List(w http.ResponseWriter, r *http.Request) {
	gameID, err := uuid.Parse(chi.URLParam(r, "gameId"))
	if err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_ID", "invalid game id")
		return
	}
	rows, err := h.Svc.ListByGame(r.Context(), gameID)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	out := make([]SKUView, 0, len(rows))
	for _, row := range rows {
		out = append(out, skuViewFromRow(row))
	}
	response.JSON(w, http.StatusOK, out)
}

func (h *AdminSKUs) Create(w http.ResponseWriter, r *http.Request) {
	gameID, err := uuid.Parse(chi.URLParam(r, "gameId"))
	if err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_ID", "invalid game id")
		return
	}
	var body skuBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_JSON", "invalid request body")
		return
	}
	row, err := h.Svc.Create(r.Context(), gameID, parseSKUInput(body))
	if err != nil {
		writeServiceError(w, err)
		return
	}
	response.JSON(w, http.StatusCreated, skuViewFromCreate(row))
}

func (h *AdminSKUs) Update(w http.ResponseWriter, r *http.Request) {
	gameID, err := uuid.Parse(chi.URLParam(r, "gameId"))
	if err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_ID", "invalid game id")
		return
	}
	skuID, err := uuid.Parse(chi.URLParam(r, "skuId"))
	if err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_ID", "invalid sku id")
		return
	}
	var body skuBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_JSON", "invalid request body")
		return
	}
	row, err := h.Svc.Update(r.Context(), gameID, skuID, parseSKUInput(body))
	if err != nil {
		writeServiceError(w, err)
		return
	}
	response.JSON(w, http.StatusOK, skuViewFromUpdate(row))
}