-- name: ListOrdersAdmin :many
SELECT
  id,
  public_id,
  status,
  member_email,
  total_minor,
  currency,
  created_at,
  updated_at
FROM orders
WHERE (
    sqlc.narg('status')::order_status IS NULL
    OR status = sqlc.narg('status')::order_status
  )
ORDER BY created_at DESC
LIMIT sqlc.arg('limit') OFFSET sqlc.arg('offset');