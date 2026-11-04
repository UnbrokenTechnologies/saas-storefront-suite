import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type CustomerRow = Database["public"]["Tables"]["customers"]["Row"];

export type CustomerWithStats = CustomerRow & {
  wallet_balance: number;
  order_count: number;
  total_purchase: number;
  last_order_at: string | null;
};

export async function listCustomersWithStats(tenantId: string): Promise<CustomerWithStats[]> {
  const [custRes, orderRes, walletRes] = await Promise.all([
    supabase.from("customers").select("*").eq("tenant_id", tenantId).order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("customer_id, grand_total, status, created_at")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(2000),
    supabase.from("wallets").select("customer_id, balance").eq("tenant_id", tenantId),
  ]);
  if (custRes.error) throw custRes.error;
  if (orderRes.error) throw orderRes.error;
  if (walletRes.error) throw walletRes.error;

  const stats = new Map<string, { count: number; total: number; last: string | null }>();
  for (const o of orderRes.data ?? []) {
    if (!o.customer_id) continue;
    const cancelled = o.status === "cancelled" || o.status === "refunded";
    const s = stats.get(o.customer_id) ?? { count: 0, total: 0, last: null };
    if (!cancelled) {
      s.count += 1;
      s.total += Number(o.grand_total ?? 0);
    }
    if (!s.last) s.last = o.created_at;
    stats.set(o.customer_id, s);
  }
  const balances = new Map<string, number>();
  for (const w of walletRes.data ?? []) balances.set(w.customer_id, Number(w.balance ?? 0));

  return (custRes.data ?? []).map((c) => ({
    ...c,
    wallet_balance: balances.get(c.id) ?? 0,
    order_count: stats.get(c.id)?.count ?? 0,
    total_purchase: stats.get(c.id)?.total ?? 0,
    last_order_at: stats.get(c.id)?.last ?? null,
  }));
}

export async function createCustomer(input: {
  tenantId: string;
  fullName: string;
  phone?: string;
  email?: string;
  group?: string;
}) {
  const { error } = await supabase.from("customers").insert({
    tenant_id: input.tenantId,
    full_name: input.fullName,
    phone: input.phone || null,
    email: input.email || null,
    customer_group: input.group || "retail",
  });
  if (error) {
    if (error.message.includes("PLAN_LIMIT_REACHED")) {
      throw new Error(error.message.replace("PLAN_LIMIT_REACHED: ", ""));
    }
    throw error;
  }
}

export async function toggleCustomer(id: string, isActive: boolean) {
  const { error } = await supabase.from("customers").update({ is_active: isActive }).eq("id", id);
  if (error) throw error;
}
