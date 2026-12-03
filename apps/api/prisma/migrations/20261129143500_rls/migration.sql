-- Tenant isolation helpers -------------------------------------------------
CREATE OR REPLACE FUNCTION app_current_user_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT CASE
    WHEN current_setting('app.user_id', true) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    THEN current_setting('app.user_id', true)::uuid
  END
$$;

CREATE OR REPLACE FUNCTION app_current_store_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT CASE
    WHEN current_setting('app.store_id', true) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    THEN current_setting('app.store_id', true)::uuid
  END
$$;

CREATE OR REPLACE FUNCTION app_is_platform_admin() RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT coalesce(current_setting('app.is_platform_admin', true), 'false') = 'true'
$$;

-- stores -------------------------------------------------------------------
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS stores_tenant ON stores;
CREATE POLICY stores_tenant ON stores
  USING (
    app_is_platform_admin()
    OR id = app_current_store_id()
    OR EXISTS (
      SELECT 1 FROM store_members m
      WHERE m.store_id = stores.id AND m.user_id = app_current_user_id() AND m.is_active
    )
  )
  WITH CHECK (app_is_platform_admin() OR id = app_current_store_id());

-- memberships --------------------------------------------------------------
ALTER TABLE store_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_members FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS members_tenant ON store_members;
CREATE POLICY members_tenant ON store_members
  USING (
    app_is_platform_admin()
    OR store_id = app_current_store_id()
    OR user_id = app_current_user_id()
  )
  WITH CHECK (app_is_platform_admin() OR store_id = app_current_store_id());

-- invitations --------------------------------------------------------------
ALTER TABLE store_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_invitations FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS invitations_tenant ON store_invitations;
CREATE POLICY invitations_tenant ON store_invitations
  USING (
    app_is_platform_admin()
    OR store_id = app_current_store_id()
    OR lower(email) = (
      SELECT lower(u.email) FROM users u WHERE u.id = app_current_user_id()
    )
  )
  WITH CHECK (app_is_platform_admin() OR store_id = app_current_store_id());

-- generic store-scoped tables ---------------------------------------------
DO $$
DECLARE
  t text;
  tables text[] := ARRAY[
    'categories',
    'products',
    'product_variants',
    'inventory_movements',
    'customers',
    'orders',
    'order_items',
    'payments',
    'invoices',
    'invoice_items',
    'expenses',
    'subscriptions',
    'usage_records'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %I', t);
    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %I USING (app_is_platform_admin() OR store_id = app_current_store_id()) WITH CHECK (app_is_platform_admin() OR store_id = app_current_store_id())',
      t
    );
  END LOOP;
END
$$;

-- notifications ------------------------------------------------------------
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS notifications_tenant ON notifications;
CREATE POLICY notifications_tenant ON notifications
  USING (
    app_is_platform_admin()
    OR store_id = app_current_store_id()
    OR user_id = app_current_user_id()
  )
  WITH CHECK (app_is_platform_admin() OR store_id = app_current_store_id());

-- files --------------------------------------------------------------------
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
ALTER TABLE files FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS files_tenant ON files;
CREATE POLICY files_tenant ON files
  USING (
    app_is_platform_admin()
    OR store_id = app_current_store_id()
    OR (store_id IS NULL AND uploaded_by_id = app_current_user_id())
  )
  WITH CHECK (
    app_is_platform_admin()
    OR store_id = app_current_store_id()
    OR (store_id IS NULL AND uploaded_by_id = app_current_user_id())
  );

-- audit logs (append-only, admin/tenant scoped reads) ----------------------
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS audit_logs_insert ON audit_logs;
CREATE POLICY audit_logs_insert ON audit_logs
  FOR INSERT
  WITH CHECK (app_is_platform_admin() OR store_id IS NULL OR store_id = app_current_store_id());
DROP POLICY IF EXISTS audit_logs_read ON audit_logs;
CREATE POLICY audit_logs_read ON audit_logs
  FOR SELECT
  USING (app_is_platform_admin() OR store_id = app_current_store_id());