package auth

import (
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

const AdminTokenCookie = "admin_token"

type AdminClaims struct {
	Email string `json:"email"`
	Role  string `json:"role"`
	jwt.RegisteredClaims
}

type AdminToken struct {
	Secret  []byte
	TTL     time.Duration
	Cookie  string
}

func NewAdminToken(secret string) AdminToken {
	return AdminToken{
		Secret: []byte(secret),
		TTL:    24 * time.Hour,
		Cookie: AdminTokenCookie,
	}
}

func (t AdminToken) Issue(userID uuid.UUID, email, role string) (string, error) {
	now := time.Now().UTC()
	claims := AdminClaims{
		Email: email,
		Role:  role,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   userID.String(),
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(t.TTL)),
		},
	}
	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(t.Secret)
}

func (t AdminToken) Parse(tokenStr string) (AdminClaims, error) {
	token, err := jwt.ParseWithClaims(tokenStr, &AdminClaims{}, func(token *jwt.Token) (any, error) {
		if token.Method != jwt.SigningMethodHS256 {
			return nil, fmt.Errorf("unexpected signing method")
		}
		return t.Secret, nil
	})
	if err != nil {
		return AdminClaims{}, err
	}
	claims, ok := token.Claims.(*AdminClaims)
	if !ok || !token.Valid {
		return AdminClaims{}, fmt.Errorf("invalid token")
	}
	return *claims, nil
}