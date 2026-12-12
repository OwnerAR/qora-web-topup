-- name: ListActiveGames :many
SELECT id, slug, name, is_active, created_at, updated_at
FROM games
WHERE deleted_at IS NULL
  AND is_active = true
ORDER BY name ASC;