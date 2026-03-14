-- Tiendas registradas
CREATE TABLE IF NOT EXISTS stores (
  id            VARCHAR(50) PRIMARY KEY,
  access_token  TEXT NOT NULL,
  owner_phone   VARCHAR(20),
  plan          VARCHAR(20) DEFAULT 'trial',
  created_at    TIMESTAMP DEFAULT NOW(),
  last_sync_at  TIMESTAMP
);

CREATE TABLE IF NOT EXISTS raw_orders (
  id            BIGSERIAL PRIMARY KEY,
  store_id      VARCHAR(50) REFERENCES stores(id),
  order_id      VARCHAR(100),
  data          JSONB,
  extracted_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS raw_products (
  id            BIGSERIAL PRIMARY KEY,
  store_id      VARCHAR(50) REFERENCES stores(id),
  product_id    VARCHAR(100),
  data          JSONB,
  extracted_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS metrics_cache (
  id            BIGSERIAL PRIMARY KEY,
  store_id      VARCHAR(50) REFERENCES stores(id),
  period_days   INT,
  metrics       JSONB,
  calculated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(store_id, period_days)
);

CREATE TABLE IF NOT EXISTS whatsapp_log (
  id            BIGSERIAL PRIMARY KEY,
  store_id      VARCHAR(50),
  phone_to      VARCHAR(20),
  message_type  VARCHAR(50),
  content       TEXT,
  sent_at       TIMESTAMP DEFAULT NOW(),
  status        VARCHAR(20) DEFAULT 'sent'
);

CREATE INDEX IF NOT EXISTS idx_raw_orders_store ON raw_orders(store_id, extracted_at);
CREATE INDEX IF NOT EXISTS idx_metrics_cache_store ON metrics_cache(store_id, calculated_at);
