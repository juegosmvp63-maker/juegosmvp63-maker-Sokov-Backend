CREATE TABLE IF NOT EXISTS catalog_products (
  id SERIAL PRIMARY KEY,
  product_key VARCHAR(120) UNIQUE NOT NULL,
  product_id VARCHAR(120),
  sku VARCHAR(120),
  game VARCHAR(100) NOT NULL,
  name VARCHAR(200) NOT NULL,
  price_bs NUMERIC(12, 2) NOT NULL DEFAULT 0,
  reseller_price NUMERIC(12, 4),
  currency VARCHAR(10) NOT NULL DEFAULT 'USD',
  in_stock BOOLEAN NOT NULL DEFAULT TRUE,
  in_catalog BOOLEAN NOT NULL DEFAULT TRUE,
  available_for_sale BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_code VARCHAR(60) UNIQUE NOT NULL,
  product_key VARCHAR(120) NOT NULL,
  game VARCHAR(100) NOT NULL,
  package_name VARCHAR(200) NOT NULL,
  player_id VARCHAR(120) NOT NULL,
  zone_id VARCHAR(80),
  payment_ref VARCHAR(120) UNIQUE NOT NULL,
  receipt_url VARCHAR(255),
  reported_amount_bs NUMERIC(12, 2) NOT NULL,
  base_price_bs NUMERIC(12, 2) NOT NULL,
  coupon_code VARCHAR(60),
  discount_bs NUMERIC(12, 2) NOT NULL DEFAULT 0,
  expected_amount_bs NUMERIC(12, 2) NOT NULL,
  amount_mismatch BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(40) NOT NULL DEFAULT 'pending_review',
  central_one_order_id VARCHAR(120),
  central_one_response JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS webhook_events (
  id SERIAL PRIMARY KEY,
  event_id VARCHAR(160) UNIQUE NOT NULL,
  sequence_num BIGINT,
  event_type VARCHAR(120),
  payload JSONB,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS security_logs (
  id SERIAL PRIMARY KEY,
  event_type VARCHAR(100) NOT NULL,
  payment_ref VARCHAR(120),
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS balance_snapshots (
  id SERIAL PRIMARY KEY,
  balance_amount NUMERIC(14, 4),
  currency VARCHAR(20) DEFAULT 'USD',
  raw_payload JSONB,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
