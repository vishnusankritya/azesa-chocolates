-- Shared rate-limit buckets (backing the in-memory limiter across serverless instances)
CREATE TABLE IF NOT EXISTS rate_limits (
  key text PRIMARY KEY,
  count integer NOT NULL,
  reset_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS rate_limits_reset_at_idx ON rate_limits (reset_at);

-- Checkout idempotency: one order per client key
ALTER TABLE orders ADD COLUMN IF NOT EXISTS client_ref text;
CREATE UNIQUE INDEX IF NOT EXISTS orders_client_ref_key ON orders (client_ref) WHERE client_ref IS NOT NULL;

-- The legacy "Azu" chatbot API is not mounted on the new storefront — switch it off
UPDATE chatbot_settings SET enabled = false WHERE id = 'default';
