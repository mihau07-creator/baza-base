-- Jednorazowy skrypt optymalizacji bazy PostgreSQL (Supabase SQL Editor)
-- Uruchom w Supabase -> SQL Editor, aby przyspieszyć sortowanie, JOIN-y oraz wyszukiwanie ILIKE '%...%'

-- 1. Kluczowe indeksy B-tree dla sortowania, filtrowania i JOIN-ów
CREATE INDEX IF NOT EXISTS ix_orders_date_desc ON orders (date DESC);
CREATE INDEX IF NOT EXISTS ix_orders_source ON orders (source);
CREATE INDEX IF NOT EXISTS ix_orders_source_date_desc ON orders (source, date DESC);
CREATE INDEX IF NOT EXISTS ix_items_order_id ON items (order_id);
CREATE INDEX IF NOT EXISTS ix_items_name ON items (name);

-- 2. Usunięcie zduplikowanych indeksów dublujących klucze główne
DROP INDEX IF EXISTS ix_orders_id;
DROP INDEX IF EXISTS ix_items_id;

-- 3. Rozszerzenie pg_trgm + indeksy GIN dla szybkiego wyszukiwania ILIKE '%fraza%'
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS ix_orders_client_name_trgm ON orders USING gin (client_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS ix_orders_email_trgm ON orders USING gin (email gin_trgm_ops);
CREATE INDEX IF NOT EXISTS ix_orders_phone_trgm ON orders USING gin (phone gin_trgm_ops);
CREATE INDEX IF NOT EXISTS ix_orders_nip_trgm ON orders USING gin (nip gin_trgm_ops);
CREATE INDEX IF NOT EXISTS ix_orders_address_trgm ON orders USING gin (address gin_trgm_ops);
CREATE INDEX IF NOT EXISTS ix_orders_id_trgm ON orders USING gin (id gin_trgm_ops);

CREATE INDEX IF NOT EXISTS ix_items_name_trgm ON items USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS ix_items_sku_trgm ON items USING gin (sku gin_trgm_ops);

-- 4. Odświeżenie statystyk planisty zapytań PostgreSQL
ANALYZE orders;
ANALYZE items;
