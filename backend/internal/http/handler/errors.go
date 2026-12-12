package handler

import (
	"errors"
	"net/http"

	"github.com/web-topup/backend/internal/http/response"
	"github.com/web-topup/backend/internal/service/svcerr"
)

func writeServiceError(w http.ResponseWriter, err error) {
	var se *svcerr.Error
	if errors.As(err, &se) {
		response.Err(w, se.HTTPStatus, se.Code, se.Message)
		return
	}
	response.Err(w, http.StatusInternalServerError, "INTERNAL_ERROR", "unexpected error")
}