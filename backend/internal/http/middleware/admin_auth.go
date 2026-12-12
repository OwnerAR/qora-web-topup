package middleware

import (
	"context"
	"net/http"
	"strings"

	"github.com/web-topup/backend/internal/auth"
	"github.com/web-topup/backend/internal/http/response"
)

type adminCtxKey struct{}

type AdminPrincipal struct {
	UserID string
	Email  string
	Role   string
}

func AdminFromContext(ctx context.Context) (AdminPrincipal, bool) {
	p, ok := ctx.Value(adminCtxKey{}).(AdminPrincipal)
	return p, ok
}

type AdminAuth struct {
	Tokens auth.AdminToken
}

func (m AdminAuth) Require(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		token := bearerToken(r)
		if token == "" {
			if c, err := r.Cookie(m.Tokens.Cookie); err == nil {
				token = c.Value
			}
		}
		if token == "" {
			response.Err(w, http.StatusUnauthorized, "UNAUTHORIZED", "authentication required")
			return
		}

		claims, err := m.Tokens.Parse(token)
		if err != nil {
			response.Err(w, http.StatusUnauthorized, "UNAUTHORIZED", "invalid or expired session")
			return
		}

		principal := AdminPrincipal{
			UserID: claims.Subject,
			Email:  claims.Email,
			Role:   claims.Role,
		}
		next.ServeHTTP(w, r.WithContext(context.WithValue(r.Context(), adminCtxKey{}, principal)))
	})
}

func (m AdminAuth) RequireRoles(roles ...string) func(http.Handler) http.Handler {
	allowed := make(map[string]struct{}, len(roles))
	for _, role := range roles {
		allowed[role] = struct{}{}
	}
	return func(next http.Handler) http.Handler {
		return m.Require(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			p, ok := AdminFromContext(r.Context())
			if !ok {
				response.Err(w, http.StatusUnauthorized, "UNAUTHORIZED", "authentication required")
				return
			}
			if _, ok := allowed[p.Role]; !ok {
				response.Err(w, http.StatusForbidden, "FORBIDDEN", "insufficient role")
				return
			}
			next.ServeHTTP(w, r)
		}))
	}
}

func bearerToken(r *http.Request) string {
	const prefix = "Bearer "
	h := r.Header.Get("Authorization")
	if !strings.HasPrefix(h, prefix) {
		return ""
	}
	return strings.TrimSpace(strings.TrimPrefix(h, prefix))
}