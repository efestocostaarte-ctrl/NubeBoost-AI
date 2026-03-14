-- Seed demo store
INSERT INTO stores (id, access_token, owner_phone) VALUES ('demo_store_hackathon', 'demo_token', '+521234567890') ON CONFLICT DO NOTHING;

-- Products
DO $$
BEGIN
	IF NOT EXISTS (SELECT 1 FROM raw_products LIMIT 1) THEN
		-- create 20 products
		FOR i IN 1..20 LOOP
			INSERT INTO raw_products (store_id, product_id, data)
			VALUES ('demo_store_hackathon', 'p' || i, jsonb_build_object('id', 'p' || i, 'name', 'Producto ' || i, 'price', 10 + i, 'cost', 5 + i/2));
		END LOOP;
	END IF;
END$$;

-- Generate orders: 90 days of orders, approx 200 orders
DO $$
DECLARE
	d date;
	cnt int := 0;
BEGIN
	FOR d IN (SELECT generate_series(current_date - interval '89 days', current_date, '1 day')::date) LOOP
		FOR i IN 1..2 LOOP -- ~180 orders
			cnt := cnt + 1;
			INSERT INTO raw_orders (store_id, order_id, data)
			VALUES ('demo_store_hackathon', 'order_' || cnt, jsonb_build_object('order_id', 'order_' || cnt, 'created_at', now() - (random() * (90||' days'))::interval, 'total', (random()*100 + 10)::numeric, 'items', jsonb_build_array()));
		END LOOP;
	END LOOP;
END$$;

