import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type PlanRow = Database["public"]["Tables"]["subscription_plans"]["Row"];
export type SubscriptionRow = Database["public"]["Tables"]["tenant_subscriptions"]["Row"];
export type TenantRow = Database["public"]["Tables"]["tenants"]["Row"];
export type StaffRow = Database["public"]["Tables"]["tenant_users"]["Row"];

export type Plan = Omit<PlanRow, "features"> & { features: string[] };

function normalizePlan(p: PlanRow): Plan {
  return { ...p, features: Array.isArray(p.features) ? (p.features as string[]) : [] };
}

export async function fetchPlans(): Promise<Plan[]> {
  const { data, error } = await supabase
    .from("subscription_plans")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return (data ?? []).map(normalizePlan);
}

export interface TenantContextData {
  membership: StaffRow;
  tenant: TenantRow;
  subscription: (SubscriptionRow & { plan: Plan }) | null;
}

export async function fetchMyTenant(): Promise<TenantContextData | null> {
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) return null;

  const { data: membership, error } = await supabase
    .from("tenant_users")
    .select("*")
    .eq("user_id", userId)
    .eq("is_active", true)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!membership) return null;

  const [{ data: tenant, error: tErr }, { data: sub, error: sErr }] = await Promise.all([
    supabase.from("tenants").select("*").eq("id", membership.tenant_id).single(),
    supabase
      .from("tenant_subscriptions")
      .select("*, plan:subscription_plans(*)")
      .eq("tenant_id", membership.tenant_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (tErr) throw tErr;
  if (sErr) throw sErr;

  return {
    membership,
    tenant,
    subscription: sub
      ? { ...sub, plan: normalizePlan(sub.plan as unknown as PlanRow) }
      : null,
  };
}

export async function createTenant(input: { businessName: string; slug: string; planCode: string }) {
  const { data, error } = await supabase.rpc("create_tenant_with_trial", {
    _business_name: input.businessName,
    _slug: input.slug,
    _plan_code: input.planCode,
  });
  if (error) throw error;
  return data as string;
}

export async function fetchUsageCounts(tenantId: string) {
  const count = async (table: "products" | "customers" | "tenant_users" | "branches" | "warehouses" | "vendors") => {
    const { count: c, error } = await supabase
      .from(table)
      .select("id", { count: "exact", head: true })
      .eq("tenant_id", tenantId);
    if (error) throw error;
    return c ?? 0;
  };
  const [products, customers, staff, branches, warehouses, vendors] = await Promise.all([
    count("products"),
    count("customers"),
    count("tenant_users"),
    count("branches"),
    count("warehouses"),
    count("vendors"),
  ]);
  return {
    product_limit: products,
    customer_limit: customers,
    staff_limit: staff,
    branch_limit: branches,
    warehouse_limit: warehouses,
    vendor_limit: vendors,
  };
}
