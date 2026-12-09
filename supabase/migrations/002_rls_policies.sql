-- =============================================================================
-- RATHORE SURGICAL — Row-Level Security & Storage Policies (Migration 002)
-- =============================================================================
-- Public (anon) clients may ONLY read active catalogue categories and products.
-- Customer enquiries, contact messages, admin users, and activity logs are locked
-- down so they are accessible exclusively via the authenticated Express backend
-- using SUPABASE_SERVICE_ROLE_KEY.
-- =============================================================================

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Public catalogue read policies
DROP POLICY IF EXISTS "Public read product categories" ON public.product_categories;
CREATE POLICY "Public read product categories"
  ON public.product_categories
  FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Public read active products" ON public.products;
CREATE POLICY "Public read active products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

-- Explicitly deny public direct table access to sensitive tables (defense-in-depth)
REVOKE ALL ON public.admin_users FROM anon, authenticated;
REVOKE ALL ON public.customer_enquiries FROM anon, authenticated;
REVOKE ALL ON public.enquiry_items FROM anon, authenticated;
REVOKE ALL ON public.contact_messages FROM anon, authenticated;
REVOKE ALL ON public.activity_logs FROM anon, authenticated;

-- Optional Supabase Storage Bucket for admin-uploaded product photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public view product images" ON storage.objects;
CREATE POLICY "Public view product images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'product-images');
