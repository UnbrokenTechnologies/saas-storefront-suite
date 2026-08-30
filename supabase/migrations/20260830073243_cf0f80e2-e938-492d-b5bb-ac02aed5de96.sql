
-- ============ ENUMS ============
CREATE TYPE public.tenant_status AS ENUM ('active','suspended','pending','cancelled');
CREATE TYPE public.subscription_status AS ENUM ('trial','active','past_due','cancelled','expired','suspended');
CREATE TYPE public.staff_role AS ENUM ('owner','admin','store_manager','order_manager','inventory_manager','accountant','marketing','support','custom');
CREATE TYPE public.order_status AS ENUM ('pending','confirmed','processing','packed','shipped','out_for_delivery','delivered','cancelled','return_requested','returned','refund_pending','refunded');
CREATE TYPE public.payment_status AS ENUM ('unpaid','paid','failed','refunded','partially_refunded');
CREATE TYPE public.wallet_txn_type AS ENUM ('credit','debit','cashback','refund','referral','adjustment');
CREATE TYPE public.vendor_status AS ENUM ('pending','approved','rejected','suspended');
CREATE TYPE public.return_status AS ENUM ('requested','approved','rejected','pickup_scheduled','received','refund_processing','refunded');

-- ============ SHARED TRIGGER ============
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- ============ PROFILES ============
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  email text,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============ PLATFORM ADMINS ============
CREATE TABLE public.platform_admins (
  user_id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.platform_admins TO authenticated;
GRANT ALL ON public.platform_admins TO service_role;
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.platform_admins WHERE user_id = auth.uid());
$$;

CREATE POLICY "admins read self" ON public.platform_admins FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_super_admin());

-- ============ PLANS ============
CREATE TABLE public.subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  tagline text,
  monthly_price numeric(10,2) NOT NULL DEFAULT 0,
  sort_order int NOT NULL DEFAULT 0,
  product_limit int,
  customer_limit int,
  staff_limit int,
  branch_limit int,
  warehouse_limit int,
  vendor_limit int,
  store_limit int NOT NULL DEFAULT 1,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  is_recommended boolean NOT NULL DEFAULT false,
  contact_sales boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.subscription_plans TO anon, authenticated;
GRANT ALL ON public.subscription_plans TO service_role;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "plans public read" ON public.subscription_plans FOR SELECT TO anon, authenticated USING (is_active OR public.is_super_admin());
CREATE POLICY "plans admin write" ON public.subscription_plans FOR ALL TO authenticated USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());
CREATE TRIGGER t_plans_upd BEFORE UPDATE ON public.subscription_plans FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ TENANTS ============
CREATE TABLE public.tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  slug text NOT NULL UNIQUE,
  custom_domain text UNIQUE,
  logo_url text,
  favicon_url text,
  email text,
  phone text,
  address text,
  gstin text,
  status public.tenant_status NOT NULL DEFAULT 'active',
  owner_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.tenants TO authenticated;
GRANT SELECT ON public.tenants TO anon;
GRANT ALL ON public.tenants TO service_role;
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER t_tenants_upd BEFORE UPDATE ON public.tenants FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ STAFF ============
CREATE TABLE public.tenant_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role public.staff_role NOT NULL DEFAULT 'admin',
  permissions text[] NOT NULL DEFAULT '{}',
  branch_id uuid,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, user_id)
);
CREATE INDEX idx_tenant_users_user ON public.tenant_users(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tenant_users TO authenticated;
GRANT ALL ON public.tenant_users TO service_role;
ALTER TABLE public.tenant_users ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER t_tenant_users_upd BEFORE UPDATE ON public.tenant_users FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- helper functions (SECURITY DEFINER to avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.is_tenant_member(_tenant_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tenant_users
    WHERE tenant_id = _tenant_id AND user_id = auth.uid() AND is_active
  ) OR public.is_super_admin();
$$;

CREATE OR REPLACE FUNCTION public.get_current_tenant_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT tenant_id FROM public.tenant_users
  WHERE user_id = auth.uid() AND is_active
  ORDER BY created_at LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.has_tenant_role(_tenant_id uuid, _roles public.staff_role[])
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tenant_users
    WHERE tenant_id = _tenant_id AND user_id = auth.uid() AND is_active AND role = ANY(_roles)
  ) OR public.is_super_admin();
$$;

CREATE POLICY "tenants member read" ON public.tenants FOR SELECT TO authenticated USING (public.is_tenant_member(id) OR owner_id = auth.uid());
CREATE POLICY "tenants public read" ON public.tenants FOR SELECT TO anon USING (status = 'active');
CREATE POLICY "tenants owner insert" ON public.tenants FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "tenants owner update" ON public.tenants FOR UPDATE TO authenticated USING (public.has_tenant_role(id, ARRAY['owner','admin']::public.staff_role[])) WITH CHECK (true);

CREATE POLICY "tenant_users read" ON public.tenant_users FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_tenant_member(tenant_id));
CREATE POLICY "tenant_users manage" ON public.tenant_users FOR ALL TO authenticated
  USING (public.has_tenant_role(tenant_id, ARRAY['owner','admin']::public.staff_role[]))
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner','admin']::public.staff_role[]));

-- ============ SUBSCRIPTIONS ============
CREATE TABLE public.tenant_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.subscription_plans(id),
  status public.subscription_status NOT NULL DEFAULT 'trial',
  started_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  next_billing_date timestamptz,
  auto_renew boolean NOT NULL DEFAULT true,
  payment_provider text,
  payment_reference text,
  limit_overrides jsonb NOT NULL DEFAULT '{}'::jsonb,
  feature_overrides jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_subs_tenant ON public.tenant_subscriptions(tenant_id);
GRANT SELECT, INSERT, UPDATE ON public.tenant_subscriptions TO authenticated;
GRANT ALL ON public.tenant_subscriptions TO service_role;
ALTER TABLE public.tenant_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "subs member read" ON public.tenant_subscriptions FOR SELECT TO authenticated USING (public.is_tenant_member(tenant_id));
CREATE POLICY "subs owner insert" ON public.tenant_subscriptions FOR INSERT TO authenticated WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner','admin']::public.staff_role[]));
CREATE POLICY "subs admin update" ON public.tenant_subscriptions FOR UPDATE TO authenticated USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());
CREATE TRIGGER t_subs_upd BEFORE UPDATE ON public.tenant_subscriptions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- active plan resolution
CREATE OR REPLACE FUNCTION public.tenant_active_plan(_tenant_id uuid)
RETURNS public.subscription_plans LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.* FROM public.tenant_subscriptions s
  JOIN public.subscription_plans p ON p.id = s.plan_id
  WHERE s.tenant_id = _tenant_id AND s.status IN ('trial','active','past_due')
  ORDER BY s.created_at DESC LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.tenant_has_feature(_tenant_id uuid, _feature text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((
    SELECT (p.features ? _feature) OR (s.feature_overrides ? _feature)
    FROM public.tenant_subscriptions s
    JOIN public.subscription_plans p ON p.id = s.plan_id
    WHERE s.tenant_id = _tenant_id AND s.status IN ('trial','active','past_due')
    ORDER BY s.created_at DESC LIMIT 1
  ), false);
$$;

CREATE OR REPLACE FUNCTION public.tenant_limit(_tenant_id uuid, _key text)
RETURNS int LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v int; ov jsonb; rec record;
BEGIN
  SELECT s.limit_overrides,
         p.product_limit, p.customer_limit, p.staff_limit,
         p.branch_limit, p.warehouse_limit, p.vendor_limit
    INTO rec
  FROM public.tenant_subscriptions s
  JOIN public.subscription_plans p ON p.id = s.plan_id
  WHERE s.tenant_id = _tenant_id AND s.status IN ('trial','active','past_due')
  ORDER BY s.created_at DESC LIMIT 1;
  IF NOT FOUND THEN RETURN 0; END IF;
  ov := rec.limit_overrides;
  IF ov ? _key THEN RETURN (ov->>_key)::int; END IF;
  v := CASE _key
    WHEN 'product_limit' THEN rec.product_limit
    WHEN 'customer_limit' THEN rec.customer_limit
    WHEN 'staff_limit' THEN rec.staff_limit
    WHEN 'branch_limit' THEN rec.branch_limit
    WHEN 'warehouse_limit' THEN rec.warehouse_limit
    WHEN 'vendor_limit' THEN rec.vendor_limit
    ELSE NULL END;
  RETURN v; -- NULL = unlimited
END; $$;

CREATE OR REPLACE FUNCTION public.tenant_subscription_active(_tenant_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tenant_subscriptions
    WHERE tenant_id = _tenant_id AND status IN ('trial','active','past_due') AND expires_at > now()
  );
$$;

-- ============ CATALOGUE ============
CREATE TABLE public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name text NOT NULL, slug text NOT NULL, logo_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, slug)
);
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  name text NOT NULL, slug text NOT NULL, description text, image_url text,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, slug)
);
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  vendor_id uuid,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  brand_id uuid REFERENCES public.brands(id) ON DELETE SET NULL,
  name text NOT NULL, slug text NOT NULL, sku text, barcode text,
  short_description text, description text,
  regular_price numeric(12,2) NOT NULL DEFAULT 0,
  sale_price numeric(12,2),
  purchase_price numeric(12,2),
  tax_rate numeric(5,2) NOT NULL DEFAULT 0,
  hsn_code text,
  stock int NOT NULL DEFAULT 0,
  low_stock_threshold int NOT NULL DEFAULT 5,
  weight numeric(10,3), dimensions jsonb,
  tags text[] NOT NULL DEFAULT '{}',
  images text[] NOT NULL DEFAULT '{}',
  seo_title text, seo_description text,
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  approval_status text NOT NULL DEFAULT 'approved',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, slug)
);
CREATE INDEX idx_products_tenant ON public.products(tenant_id);
CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name text NOT NULL, sku text, attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  price numeric(12,2), stock int NOT NULL DEFAULT 0, image_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ CUSTOMERS ============
CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id uuid,
  full_name text NOT NULL, email text, phone text,
  customer_group text NOT NULL DEFAULT 'retail',
  referral_code text, referred_by uuid,
  loyalty_points int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_customers_tenant ON public.customers(tenant_id);
CREATE INDEX idx_customers_user ON public.customers(user_id);

CREATE TABLE public.addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  label text, full_name text, phone text,
  line1 text, line2 text, city text, state text, pincode text,
  country text NOT NULL DEFAULT 'India',
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ ORDERS ============
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  parent_order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  vendor_id uuid,
  branch_id uuid,
  order_number text NOT NULL,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  status public.order_status NOT NULL DEFAULT 'pending',
  payment_status public.payment_status NOT NULL DEFAULT 'unpaid',
  payment_method text NOT NULL DEFAULT 'cod',
  payment_reference text,
  subtotal numeric(12,2) NOT NULL DEFAULT 0,
  discount_total numeric(12,2) NOT NULL DEFAULT 0,
  tax_total numeric(12,2) NOT NULL DEFAULT 0,
  shipping_total numeric(12,2) NOT NULL DEFAULT 0,
  wallet_used numeric(12,2) NOT NULL DEFAULT 0,
  points_used int NOT NULL DEFAULT 0,
  grand_total numeric(12,2) NOT NULL DEFAULT 0,
  coupon_code text,
  shipping_address jsonb,
  billing_address jsonb,
  tracking_number text, courier text, notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, order_number)
);
CREATE INDEX idx_orders_tenant ON public.orders(tenant_id);
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  vendor_id uuid,
  name text NOT NULL, sku text,
  unit_price numeric(12,2) NOT NULL DEFAULT 0,
  quantity int NOT NULL DEFAULT 1,
  tax_amount numeric(12,2) NOT NULL DEFAULT 0,
  total numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ COUPONS ============
CREATE TABLE public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  code text NOT NULL, description text,
  discount_type text NOT NULL DEFAULT 'percentage',
  discount_value numeric(12,2) NOT NULL DEFAULT 0,
  min_purchase numeric(12,2) NOT NULL DEFAULT 0,
  max_discount numeric(12,2),
  free_shipping boolean NOT NULL DEFAULT false,
  first_order_only boolean NOT NULL DEFAULT false,
  usage_limit int, per_customer_limit int, used_count int NOT NULL DEFAULT 0,
  category_ids uuid[] NOT NULL DEFAULT '{}',
  product_ids uuid[] NOT NULL DEFAULT '{}',
  starts_at timestamptz, expires_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code)
);

-- ============ WALLET / LOYALTY ============
CREATE TABLE public.wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  balance numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, customer_id)
);
CREATE TABLE public.wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  wallet_id uuid NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
  type public.wallet_txn_type NOT NULL,
  amount numeric(12,2) NOT NULL,
  balance_after numeric(12,2) NOT NULL,
  reference text, note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.loyalty_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  points int NOT NULL, balance_after int NOT NULL,
  reason text, order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ INVENTORY / STRUCTURE ============
CREATE TABLE public.branches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name text NOT NULL, address text, phone text, manager_name text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.warehouses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  branch_id uuid REFERENCES public.branches(id) ON DELETE SET NULL,
  name text NOT NULL, address text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.inventory_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  warehouse_id uuid REFERENCES public.warehouses(id) ON DELETE SET NULL,
  movement_type text NOT NULL,
  quantity int NOT NULL, stock_after int,
  reference text, note text, created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ RETURNS ============
CREATE TABLE public.return_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  order_item_id uuid REFERENCES public.order_items(id) ON DELETE SET NULL,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  reason text NOT NULL, comments text, images text[] NOT NULL DEFAULT '{}',
  status public.return_status NOT NULL DEFAULT 'requested',
  refund_amount numeric(12,2),
  requested_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============ VENDORS ============
CREATE TABLE public.vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id uuid,
  business_name text NOT NULL, slug text NOT NULL, owner_name text,
  email text, phone text, address text,
  gst text, pan text, bank_account text, ifsc text,
  logo_url text, banner_url text, documents jsonb NOT NULL DEFAULT '[]'::jsonb,
  commission_rate numeric(5,2) NOT NULL DEFAULT 10,
  status public.vendor_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, slug)
);
CREATE TABLE public.vendor_wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  vendor_id uuid NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  balance numeric(12,2) NOT NULL DEFAULT 0,
  lifetime_earnings numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (vendor_id)
);
CREATE TABLE public.vendor_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  vendor_id uuid NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  entry_type text NOT NULL,
  gross_amount numeric(12,2) NOT NULL DEFAULT 0,
  commission_rate numeric(5,2) NOT NULL DEFAULT 0,
  commission_amount numeric(12,2) NOT NULL DEFAULT 0,
  net_amount numeric(12,2) NOT NULL DEFAULT 0,
  balance_after numeric(12,2) NOT NULL DEFAULT 0,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.vendor_withdrawals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  vendor_id uuid NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  amount numeric(12,2) NOT NULL,
  method text, account_details text,
  status text NOT NULL DEFAULT 'requested',
  admin_note text, processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ SETTINGS / NOTIFICATIONS / AUDIT ============
CREATE TABLE public.store_settings (
  tenant_id uuid PRIMARY KEY REFERENCES public.tenants(id) ON DELETE CASCADE,
  primary_color text NOT NULL DEFAULT '#0f766e',
  secondary_color text NOT NULL DEFAULT '#f59e0b',
  hero jsonb NOT NULL DEFAULT '{}'::jsonb,
  homepage_sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  contact jsonb NOT NULL DEFAULT '{}'::jsonb,
  footer_text text,
  seo jsonb NOT NULL DEFAULT '{}'::jsonb,
  policies jsonb NOT NULL DEFAULT '{}'::jsonb,
  loyalty_config jsonb NOT NULL DEFAULT '{"earn_per_100":1,"redeem_value":0.5,"min_redeem":100}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id uuid,
  title text NOT NULL, body text, type text NOT NULL DEFAULT 'info',
  link text, is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id uuid, action text NOT NULL, entity text, entity_id uuid,
  old_data jsonb, new_data jsonb, ip text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ GRANTS + RLS for tenant-scoped tables ============
DO $$
DECLARE t text;
  tenant_tables text[] := ARRAY[
    'brands','categories','products','product_variants','customers','addresses',
    'orders','order_items','coupons','wallets','wallet_transactions','loyalty_transactions',
    'branches','warehouses','inventory_movements','return_requests',
    'vendors','vendor_wallets','vendor_ledger','vendor_withdrawals',
    'store_settings','notifications','audit_logs'
  ];
BEGIN
  FOREACH t IN ARRAY tenant_tables LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated;', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role;', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format($p$CREATE POLICY "tenant members manage" ON public.%I FOR ALL TO authenticated
      USING (public.is_tenant_member(tenant_id)) WITH CHECK (public.is_tenant_member(tenant_id));$p$, t);
  END LOOP;
END $$;

-- storefront public reads
GRANT SELECT ON public.products, public.categories, public.brands, public.product_variants, public.store_settings, public.vendors TO anon;
CREATE POLICY "public products" ON public.products FOR SELECT TO anon USING (is_active AND approval_status = 'approved');
CREATE POLICY "public categories" ON public.categories FOR SELECT TO anon USING (is_active);
CREATE POLICY "public brands" ON public.brands FOR SELECT TO anon USING (is_active);
CREATE POLICY "public variants" ON public.product_variants FOR SELECT TO anon USING (is_active);
CREATE POLICY "public settings" ON public.store_settings FOR SELECT TO anon USING (true);
CREATE POLICY "public vendors" ON public.vendors FOR SELECT TO anon USING (status = 'approved');
CREATE POLICY "auth public products" ON public.products FOR SELECT TO authenticated USING (is_active AND approval_status = 'approved');
CREATE POLICY "auth public categories" ON public.categories FOR SELECT TO authenticated USING (is_active);
CREATE POLICY "auth public brands" ON public.brands FOR SELECT TO authenticated USING (is_active);
CREATE POLICY "auth public variants" ON public.product_variants FOR SELECT TO authenticated USING (is_active);
CREATE POLICY "auth public settings" ON public.store_settings FOR SELECT TO authenticated USING (true);

-- customer self-service
CREATE POLICY "customer self" ON public.customers FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "customer self update" ON public.customers FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE OR REPLACE FUNCTION public.is_my_customer(_customer_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.customers WHERE id = _customer_id AND user_id = auth.uid());
$$;
CREATE POLICY "own addresses" ON public.addresses FOR ALL TO authenticated USING (public.is_my_customer(customer_id)) WITH CHECK (public.is_my_customer(customer_id));
CREATE POLICY "own orders read" ON public.orders FOR SELECT TO authenticated USING (public.is_my_customer(customer_id));
CREATE POLICY "own wallet read" ON public.wallets FOR SELECT TO authenticated USING (public.is_my_customer(customer_id));
CREATE POLICY "own loyalty read" ON public.loyalty_transactions FOR SELECT TO authenticated USING (public.is_my_customer(customer_id));
CREATE POLICY "own returns" ON public.return_requests FOR ALL TO authenticated USING (public.is_my_customer(customer_id)) WITH CHECK (public.is_my_customer(customer_id));
CREATE POLICY "own notifications" ON public.notifications FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- vendor self-service
CREATE OR REPLACE FUNCTION public.is_my_vendor(_vendor_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.vendors WHERE id = _vendor_id AND user_id = auth.uid());
$$;
CREATE POLICY "vendor self" ON public.vendors FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "vendor self update" ON public.vendors FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "vendor own wallet" ON public.vendor_wallets FOR SELECT TO authenticated USING (public.is_my_vendor(vendor_id));
CREATE POLICY "vendor own ledger" ON public.vendor_ledger FOR SELECT TO authenticated USING (public.is_my_vendor(vendor_id));
CREATE POLICY "vendor own withdrawals" ON public.vendor_withdrawals FOR ALL TO authenticated USING (public.is_my_vendor(vendor_id)) WITH CHECK (public.is_my_vendor(vendor_id));

-- profiles policies
CREATE POLICY "profiles self" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid() OR public.is_super_admin());
CREATE POLICY "profiles self update" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "profiles self insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

-- ============ BACKEND LIMIT ENFORCEMENT ============
CREATE OR REPLACE FUNCTION public.enforce_plan_limit()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE lim int; cnt int; key text; label text;
BEGIN
  IF TG_TABLE_NAME = 'products' THEN key := 'product_limit'; label := 'products';
  ELSIF TG_TABLE_NAME = 'customers' THEN key := 'customer_limit'; label := 'customers';
  ELSIF TG_TABLE_NAME = 'tenant_users' THEN key := 'staff_limit'; label := 'staff users';
  ELSIF TG_TABLE_NAME = 'branches' THEN key := 'branch_limit'; label := 'branches';
  ELSIF TG_TABLE_NAME = 'warehouses' THEN key := 'warehouse_limit'; label := 'warehouses';
  ELSIF TG_TABLE_NAME = 'vendors' THEN key := 'vendor_limit'; label := 'vendors';
  ELSE RETURN NEW; END IF;

  lim := public.tenant_limit(NEW.tenant_id, key);
  IF lim IS NULL THEN RETURN NEW; END IF;
  EXECUTE format('SELECT count(*) FROM public.%I WHERE tenant_id = $1', TG_TABLE_NAME)
    INTO cnt USING NEW.tenant_id;
  IF cnt >= lim THEN
    RAISE EXCEPTION 'PLAN_LIMIT_REACHED: your current plan supports up to % %. Upgrade your subscription to add more.', lim, label
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER t_limit_products BEFORE INSERT ON public.products FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit();
CREATE TRIGGER t_limit_customers BEFORE INSERT ON public.customers FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit();
CREATE TRIGGER t_limit_staff BEFORE INSERT ON public.tenant_users FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit();
CREATE TRIGGER t_limit_branches BEFORE INSERT ON public.branches FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit();
CREATE TRIGGER t_limit_warehouses BEFORE INSERT ON public.warehouses FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit();
CREATE TRIGGER t_limit_vendors BEFORE INSERT ON public.vendors FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit();

CREATE TRIGGER t_products_upd BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER t_orders_upd BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER t_customers_upd BEFORE UPDATE ON public.customers FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER t_vendors_upd BEFORE UPDATE ON public.vendors FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER t_returns_upd BEFORE UPDATE ON public.return_requests FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ ONBOARDING RPC ============
CREATE OR REPLACE FUNCTION public.create_tenant_with_trial(_business_name text, _slug text, _plan_code text DEFAULT 'starter')
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _tenant_id uuid; _plan_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT id INTO _plan_id FROM public.subscription_plans WHERE code = _plan_code AND is_active;
  IF _plan_id IS NULL THEN RAISE EXCEPTION 'Unknown plan %', _plan_code; END IF;

  INSERT INTO public.tenants (business_name, slug, owner_id, email)
  VALUES (_business_name, _slug, auth.uid(), (SELECT email FROM public.profiles WHERE id = auth.uid()))
  RETURNING id INTO _tenant_id;

  INSERT INTO public.tenant_users (tenant_id, user_id, role, permissions)
  VALUES (_tenant_id, auth.uid(), 'owner', ARRAY['*']);

  INSERT INTO public.tenant_subscriptions (tenant_id, plan_id, status, expires_at, next_billing_date)
  VALUES (_tenant_id, _plan_id, 'trial', now() + interval '14 days', now() + interval '14 days');

  INSERT INTO public.store_settings (tenant_id) VALUES (_tenant_id);
  RETURN _tenant_id;
END; $$;
GRANT EXECUTE ON FUNCTION public.create_tenant_with_trial(text, text, text) TO authenticated;

-- ============ SEED PLANS ============
INSERT INTO public.subscription_plans
 (code, name, tagline, monthly_price, sort_order, product_limit, customer_limit, staff_limit, branch_limit, warehouse_limit, vendor_limit, is_recommended, contact_sales, features)
VALUES
('starter','Starter','For small businesses getting online',999,1,100,1000,3,1,1,0,false,false,
 '["orders_basic","products","categories","coupons","dashboard_basic","reports_sales_basic","cod","online_payments","storefront","seo_basic","email_notifications"]'::jsonb),
('business','Business','Growing stores that need more control',1999,2,500,5000,10,1,1,0,true,false,
 '["orders_basic","products","categories","coupons","dashboard_basic","reports_sales_basic","cod","online_payments","storefront","seo_basic","email_notifications","dashboard_advanced","inventory","low_stock_alerts","product_variants","multiple_images","reviews","wishlist","abandoned_cart","discount_rules","advanced_coupons","invoices","order_tracking","reports_customers","whatsapp_notifications","homepage_sections"]'::jsonb),
('professional','Professional','Full operations, loyalty and analytics',4999,3,5000,50000,25,1,3,0,false,false,
 '["orders_basic","products","categories","coupons","dashboard_basic","reports_sales_basic","cod","online_payments","storefront","seo_basic","email_notifications","dashboard_advanced","inventory","low_stock_alerts","product_variants","multiple_images","reviews","wishlist","abandoned_cart","discount_rules","advanced_coupons","invoices","order_tracking","reports_customers","whatsapp_notifications","homepage_sections","inventory_advanced","purchases","suppliers","returns","wallet","cashback","loyalty","referrals","analytics_advanced","reports_profit","reports_custom","rbac","staff_permissions","shipping_zones","delivery_charges","pincode_delivery","import_export","bulk_updates","marketing_campaigns","facebook_pixel","google_analytics","gtm","seo_advanced"]'::jsonb),
('enterprise','Enterprise','Multi-branch, multi-warehouse and B2B',9999,4,NULL,NULL,NULL,NULL,NULL,0,false,true,
 '["orders_basic","products","categories","coupons","dashboard_basic","reports_sales_basic","cod","online_payments","storefront","seo_basic","email_notifications","dashboard_advanced","inventory","low_stock_alerts","product_variants","multiple_images","reviews","wishlist","abandoned_cart","discount_rules","advanced_coupons","invoices","order_tracking","reports_customers","whatsapp_notifications","homepage_sections","inventory_advanced","purchases","suppliers","returns","wallet","cashback","loyalty","referrals","analytics_advanced","reports_profit","reports_custom","rbac","staff_permissions","shipping_zones","delivery_charges","pincode_delivery","import_export","bulk_updates","marketing_campaigns","facebook_pixel","google_analytics","gtm","seo_advanced","branches","warehouses","stock_transfer","accounting_reports","tax_reports","gst_settings","b2b_pricing","wholesale_pricing","customer_groups","credit_limits","salesperson","api_access","webhooks","priority_support","custom_branding","white_label","custom_domain","enterprise_analytics"]'::jsonb),
('marketplace','Multi-Vendor Marketplace','Run a full marketplace with sellers',14999,5,NULL,NULL,NULL,NULL,NULL,NULL,false,true,
 '["orders_basic","products","categories","coupons","dashboard_basic","reports_sales_basic","cod","online_payments","storefront","seo_basic","email_notifications","dashboard_advanced","inventory","low_stock_alerts","product_variants","multiple_images","reviews","wishlist","abandoned_cart","discount_rules","advanced_coupons","invoices","order_tracking","reports_customers","whatsapp_notifications","homepage_sections","inventory_advanced","purchases","suppliers","returns","wallet","cashback","loyalty","referrals","analytics_advanced","reports_profit","reports_custom","rbac","staff_permissions","shipping_zones","delivery_charges","pincode_delivery","import_export","bulk_updates","marketing_campaigns","facebook_pixel","google_analytics","gtm","seo_advanced","branches","warehouses","stock_transfer","accounting_reports","tax_reports","gst_settings","b2b_pricing","wholesale_pricing","customer_groups","credit_limits","salesperson","api_access","webhooks","priority_support","custom_branding","white_label","custom_domain","enterprise_analytics","multi_vendor","vendor_kyc","vendor_dashboard","vendor_wallet","vendor_commission","vendor_withdrawals","split_orders","vendor_reviews","vendor_stores","vendor_coupons","vendor_approval","product_approval","seller_analytics"]'::jsonb);
