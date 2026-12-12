-- name: ListActiveGames :many
SELECT id, slug, name, is_active, created_at, updated_at
FROM games
WHERE deleted_at IS NULL
  AND is_active = true
ORDER BY name ASC;

-- name: ListGamesAdmin :many
SELECT id, slug, name, is_active, created_at, updated_at
FROM games
WHERE deleted_at IS NULL
ORDER BY name ASC;

-- name: CreateGame :one
INSERT INTO games (slug, name, is_active)
VALUES ($1, $2, $3)
RETURNING id, slug, name, is_active, created_at, updated_at;

-- name: GetGameByID :one
SELECT id, slug, name, is_active, created_at, updated_at
FROM games
WHERE id = $1
  AND deleted_at IS NULL;

-- name: UpdateGame :one
UPDATE games
SET
  slug = $2,
  name = $3,
  is_active = $4,
  updated_at = now()
WHERE id = $1
  AND deleted_at IS NULL
RETURNING id, slug, name, is_active, created_at, updated_at;