-- name: ListSkusByGameAdmin :many
SELECT
  id,
  game_id,
  code,
  name,
  price_minor,
  currency,
  supplier_product_id,
  is_active,
  created_at,
  updated_at
FROM skus
WHERE game_id = $1
  AND deleted_at IS NULL
ORDER BY name ASC;

-- name: CreateSku :one
INSERT INTO skus (
  game_id,
  code,
  name,
  price_minor,
  currency,
  supplier_product_id,
  is_active
)
VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING
  id,
  game_id,
  code,
  name,
  price_minor,
  currency,
  supplier_product_id,
  is_active,
  created_at,
  updated_at;

-- name: UpdateSku :one
UPDATE skus
SET
  code = $3,
  name = $4,
  price_minor = $5,
  currency = $6,
  supplier_product_id = $7,
  is_active = $8,
  updated_at = now()
WHERE id = $1
  AND game_id = $2
  AND deleted_at IS NULL
RETURNING
  id,
  game_id,
  code,
  name,
  price_minor,
  currency,
  supplier_product_id,
  is_active,
  created_at,
  updated_at;