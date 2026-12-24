INSERT INTO plans (name, api_call_limit, token_limit)
VALUES
('Free', 1000, 100000),
('Pro', 10000, 1000000)
ON CONFLICT (name) DO NOTHING;