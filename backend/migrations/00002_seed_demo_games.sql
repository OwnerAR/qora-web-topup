-- +goose Up
INSERT INTO games (slug, name, is_active)
VALUES
  ('mobile-legends', 'Mobile Legends', true),
  ('free-fire', 'Free Fire', true)
ON CONFLICT (slug) DO NOTHING;

-- +goose Down
DELETE FROM games WHERE slug IN ('mobile-legends', 'free-fire');