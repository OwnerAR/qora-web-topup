package handler

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/web-topup/backend/internal/auth"
	"github.com/web-topup/backend/internal/db/sqlc"
	"github.com/web-topup/backend/internal/http/response"
)

type AdminAuth struct {
	Queries *sqlc.Queries
	Tokens  auth.AdminToken
	Secure  bool
}

type adminLoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type adminLoginResponse struct {
	User  AdminUserView `json:"user"`
	Token string        `json:"token"`
}

func (h *AdminAuth) Login(w http.ResponseWriter, r *http.Request) {
	var body adminLoginRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		response.Err(w, http.StatusBadRequest, "INVALID_JSON", "invalid request body")
		return
	}

	email := strings.TrimSpace(strings.ToLower(body.Email))
	if email == "" || body.Password == "" {
		response.Err(w, http.StatusBadRequest, "VALIDATION_FAILED", "email and password are required")
		return
	}

	user, err := h.Queries.GetAdminUserByEmail(r.Context(), email)
	if err != nil || !user.IsActive || !auth.CheckPassword(user.PasswordHash, body.Password) {
		response.Err(w, http.StatusUnauthorized, "INVALID_CREDENTIALS", "invalid email or password")
		return
	}

	userID := uuid.UUID(user.ID.Bytes)
	token, err := h.Tokens.Issue(userID, user.Email, user.Role)
	if err != nil {
		response.Err(w, http.StatusInternalServerError, "AUTH_FAILED", "could not create session")
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     h.Tokens.Cookie,
		Value:    token,
		Path:     "/",
		HttpOnly: true,
		Secure:   h.Secure,
		SameSite: http.SameSiteLaxMode,
		MaxAge:   int(h.Tokens.TTL.Seconds()),
	})

	response.JSON(w, http.StatusOK, adminLoginResponse{User: adminUserView(user), Token: token})
}

func (h *AdminAuth) Me(w http.ResponseWriter, r *http.Request) {
	token := bearerFromRequest(r, h.Tokens.Cookie)
	if token == "" {
		response.Err(w, http.StatusUnauthorized, "UNAUTHORIZED", "authentication required")
		return
	}

	claims, err := h.Tokens.Parse(token)
	if err != nil {
		response.Err(w, http.StatusUnauthorized, "UNAUTHORIZED", "invalid or expired session")
		return
	}

	userID, err := uuid.Parse(claims.Subject)
	if err != nil {
		response.Err(w, http.StatusUnauthorized, "UNAUTHORIZED", "invalid session")
		return
	}

	user, err := h.Queries.GetAdminUserByID(r.Context(), pgtype.UUID{Bytes: userID, Valid: true})
	if err != nil || !user.IsActive {
		response.Err(w, http.StatusUnauthorized, "UNAUTHORIZED", "invalid session")
		return
	}

	response.JSON(w, http.StatusOK, adminUserView(user))
}

func (h *AdminAuth) Logout(w http.ResponseWriter, r *http.Request) {
	http.SetCookie(w, &http.Cookie{
		Name:     h.Tokens.Cookie,
		Value:    "",
		Path:     "/",
		HttpOnly: true,
		Secure:   h.Secure,
		SameSite: http.SameSiteLaxMode,
		MaxAge:   -1,
	})
	response.JSON(w, http.StatusOK, map[string]bool{"ok": true})
}

func bearerFromRequest(r *http.Request, cookieName string) string {
	const prefix = "Bearer "
	if h := r.Header.Get("Authorization"); strings.HasPrefix(h, prefix) {
		return strings.TrimSpace(strings.TrimPrefix(h, prefix))
	}
	if c, err := r.Cookie(cookieName); err == nil {
		return c.Value
	}
	return ""
}