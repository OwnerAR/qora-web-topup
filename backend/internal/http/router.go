package httpapi

import (
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/web-topup/backend/internal/auth"
	"github.com/web-topup/backend/internal/db/sqlc"
	"github.com/web-topup/backend/internal/http/handler"
	httpmw "github.com/web-topup/backend/internal/http/middleware"
	"github.com/web-topup/backend/internal/service/catalog"
	ordersvc "github.com/web-topup/backend/internal/service/order"
)

type Deps struct {
	Pool        *pgxpool.Pool
	CORSOrigins []string
	JWTSecret   string
	AppEnv      string
}

func NewRouter(deps Deps) http.Handler {
	r := chi.NewRouter()
	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)
	r.Use(middleware.Recoverer)
	r.Use(middleware.Timeout(60 * time.Second))

	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   deps.CORSOrigins,
		AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-Request-ID"},
		ExposedHeaders:   []string{"X-Request-ID"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	q := sqlc.New(deps.Pool)
	tokens := auth.NewAdminToken(deps.JWTSecret)
	secureCookie := deps.AppEnv != "development"

	gameSvc := &catalog.GameService{Q: q}
	skuSvc := &catalog.SKUService{Q: q}
	orderSvc := &ordersvc.Service{Q: q}

	health := &handler.Health{Pool: deps.Pool}
	games := &handler.Games{Queries: q}
	adminAuth := &handler.AdminAuth{Queries: q, Tokens: tokens, Secure: secureCookie}
	adminGames := &handler.AdminGames{Svc: gameSvc}
	adminSKUs := &handler.AdminSKUs{Svc: skuSvc}
	adminOrders := &handler.AdminOrders{Svc: orderSvc}
	adminMW := httpmw.AdminAuth{Tokens: tokens}

	r.Get("/health", health.ServeHTTP)

	r.Route("/api/v1", func(r chi.Router) {
		r.Get("/games", games.ListPublic)

		r.Route("/admin", func(r chi.Router) {
			r.Post("/auth/login", adminAuth.Login)
			r.Post("/auth/logout", adminAuth.Logout)
			r.Get("/auth/me", adminAuth.Me)

			r.Group(func(r chi.Router) {
				r.Use(adminMW.Require)

				r.Get("/games", adminGames.List)
				r.With(adminMW.RequireRoles("super_admin")).Post("/games", adminGames.Create)
				r.With(adminMW.RequireRoles("super_admin")).Patch("/games/{id}", adminGames.Update)

				r.Route("/games/{gameId}/skus", func(r chi.Router) {
					r.With(adminMW.RequireRoles("super_admin", "support")).Get("/", adminSKUs.List)
					r.With(adminMW.RequireRoles("super_admin")).Post("/", adminSKUs.Create)
					r.With(adminMW.RequireRoles("super_admin")).Patch("/{skuId}", adminSKUs.Update)
				})

				r.With(adminMW.RequireRoles("super_admin", "finance", "support")).Get("/orders", adminOrders.List)
			})
		})
	})

	return r
}