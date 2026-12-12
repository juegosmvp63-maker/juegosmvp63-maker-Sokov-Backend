CREATE TABLE IF NOT EXISTS central_one_webhook_events (
  event_id UUID PRIMARY KEY,
  event_name TEXT NOT NULL,
  sequence BIGINT,
  occurred_at TIMESTAMPTZ,
  payload JSONB NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS central_one_orders (
  id SERIAL PRIMARY KEY,
  local_order_ref TEXT UNIQUE NOT NULL,
  idempotency_key TEXT UNIQUE NOT NULL,
  co_order_id TEXT,
  co_reference_code TEXT,
  game TEXT,
  sku TEXT,
  player_id TEXT,
  server_id TEXT,
  quantity INTEGER DEFAULT 1,
  final_price_bs NUMERIC(12, 2),
  coupon_code TEXT,
  payment_reference TEXT,
  receipt_notes TEXT,
  payment_status TEXT NOT NULL DEFAULT 'awaiting_payment',
  verified_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending',
  total_sale_amount NUMERIC(12, 4),
  currency TEXT DEFAULT 'USD',
  codes JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_co_orders_payment_ref
  ON central_one_orders (payment_reference);

CREATE TABLE IF NOT EXISTS central_one_products (
  sku TEXT PRIMARY KEY,
  product_id TEXT,
  name TEXT,
  currency TEXT DEFAULT 'USD',
  reseller_price NUMERIC(12, 4),
  in_stock BOOLEAN NOT NULL DEFAULT TRUE,
  available_stock INTEGER,
  in_catalog BOOLEAN NOT NULL DEFAULT TRUE,
  price_updated_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
