package handler

import (
	"net/http"
	"strconv"

	"github.com/web-topup/backend/internal/db/sqlc"
	"github.com/web-topup/backend/internal/http/response"
	ordersvc "github.com/web-topup/backend/internal/service/order"
)

type AdminOrders struct {
	Svc *ordersvc.Service
}

func (h *AdminOrders) List(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	limit, _ := strconv.ParseInt(q.Get("limit"), 10, 32)
	offset, _ := strconv.ParseInt(q.Get("offset"), 10, 32)

	var statusPtr *sqlc.OrderStatus
	if s := q.Get("status"); s != "" {
		st := sqlc.OrderStatus(s)
		statusPtr = &st
	}

	rows, err := h.Svc.ListAdmin(r.Context(), ordersvc.ListParams{
		Status: statusPtr,
		Limit:  int32(limit),
		Offset: int32(offset),
	})
	if err != nil {
		response.Err(w, http.StatusInternalServerError, "ORDERS_LIST_FAILED", "could not list orders")
		return
	}
	out := make([]OrderListView, 0, len(rows))
	for _, row := range rows {
		out = append(out, orderViewFromList(row))
	}
	response.JSON(w, http.StatusOK, out)
}