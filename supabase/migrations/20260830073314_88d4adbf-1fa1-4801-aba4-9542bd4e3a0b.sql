
-- separate anon/authenticated plan read so anon never needs is_super_admin()
DROP POLICY "plans public read" ON public.subscription_plans;
CREATE POLICY "plans anon read" ON public.subscription_plans FOR SELECT TO anon USING (is_active);
CREATE POLICY "plans auth read" ON public.subscription_plans FOR SELECT TO authenticated USING (is_active OR public.is_super_admin());

DO $$
DECLARE fn text;
  fns text[] := ARRAY[
    'public.is_super_admin()',
    'public.is_tenant_member(uuid)',
    'public.get_current_tenant_id()',
    'public.has_tenant_role(uuid, public.staff_role[])',
    'public.tenant_active_plan(uuid)',
    'public.tenant_has_feature(uuid, text)',
    'public.tenant_limit(uuid, text)',
    'public.tenant_subscription_active(uuid)',
    'public.is_my_customer(uuid)',
    'public.is_my_vendor(uuid)',
    'public.create_tenant_with_trial(text, text, text)'
  ];
BEGIN
  FOREACH fn IN ARRAY fns LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon;', fn);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role;', fn);
  END LOOP;
END $$;

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_plan_limit() FROM PUBLIC, anon, authenticated;
