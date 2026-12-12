-- +goose Up
INSERT INTO admin_users (email, password_hash, role, is_active)
VALUES (
  'admin@example.com',
  '$2b$10$TGjf3A3hh.FORydfFyshyOAOG2AxOMDm1BkvyyTQAnnK.JX4IJ/tS',
  'super_admin',
  true
)
ON CONFLICT (email) DO NOTHING;

-- +goose Down
DELETE FROM admin_users WHERE email = 'admin@example.com';