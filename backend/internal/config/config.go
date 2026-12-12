package config

import (
	"fmt"
	"os"
	"strings"
)

type Config struct {
	HTTPAddr   string
	AppEnv     string
	DatabaseURL string
	JWTSecret  string
	CORSOrigins []string
}

func Load() (Config, error) {
	_ = os.Setenv("TZ", "UTC")

	cfg := Config{
		HTTPAddr:    envOr("HTTP_ADDR", ":8080"),
		AppEnv:      envOr("APP_ENV", "development"),
		DatabaseURL: os.Getenv("DATABASE_URL"),
		JWTSecret:   os.Getenv("JWT_SECRET"),
	}

	if cfg.DatabaseURL == "" {
		return Config{}, fmt.Errorf("DATABASE_URL is required")
	}
	if cfg.JWTSecret == "" && cfg.AppEnv != "development" {
		return Config{}, fmt.Errorf("JWT_SECRET is required outside development")
	}
	if cfg.JWTSecret == "" {
		cfg.JWTSecret = "dev-only-insecure-secret"
	}

	for _, o := range strings.Split(envOr("CORS_ORIGINS", "http://localhost:3000,http://localhost:3001"), ",") {
		o = strings.TrimSpace(o)
		if o != "" {
			cfg.CORSOrigins = append(cfg.CORSOrigins, o)
		}
	}

	return cfg, nil
}

func envOr(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}