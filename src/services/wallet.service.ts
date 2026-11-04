import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type WalletRow = Database["public"]["Tables"]["wallets"]["Row"] & {
  customer: { full_name: string; phone: string | null; loyalty_points: number } | null;
};
export type WalletTxn = Database["public"]["Tables"]["wallet_transactions"]["Row"] & {
  wallet: { customer: { full_name: string } | null } | null;
};

export const WALLET_TXN_TYPES = ["credit", "debit", "cashback", "refund", "referral", "adjustment"] as const;
export type WalletTxnType = (typeof WALLET_TXN_TYPES)[number];

export async function listWallets(tenantId: string): Promise<WalletRow[]> {
  const { data, error } = await supabase
    .from("wallets")
    .select("*, customer:customers(full_name, phone, loyalty_points)")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as WalletRow[];
}

export async function listWalletTransactions(tenantId: string, limit = 100): Promise<WalletTxn[]> {
  const { data, error } = await supabase
    .from("wallet_transactions")
    .select("*, wallet:wallets(customer:customers(full_name))")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as WalletTxn[];
}

/**
 * Adjusts a customer wallet through the `wallet_adjust` database function so
 * the balance change and the immutable ledger entry happen in one atomic
 * transaction on the server.
 */
export async function adjustWallet(input: {
  tenantId: string;
  customerId: string;
  type: WalletTxnType;
  amount: number;
  note?: string;
}) {
  const { data, error } = await supabase.rpc("wallet_adjust", {
    _tenant_id: input.tenantId,
    _customer_id: input.customerId,
    _type: input.type,
    _amount: input.amount,
    _note: input.note || null,
  });
  if (error) {
    if (error.message.includes("PLAN_LIMIT_REACHED")) {
      throw new Error(error.message.replace("PLAN_LIMIT_REACHED: ", ""));
    }
    throw error;
  }
  return data as number;
}
