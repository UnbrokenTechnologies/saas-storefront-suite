import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Product = Database["public"]["Tables"]["products"]["Row"];

export async function listProducts(tenantId: string): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createProduct(input: {
  tenantId: string;
  name: string;
  sku?: string | undefined;
  regularPrice: number;
  salePrice?: number | undefined;
  stock: number;
}) {
  const slug = `${input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${Math.random().toString(36).slice(2, 6)}`;
  const { error } = await supabase.from("products").insert({
    tenant_id: input.tenantId,
    name: input.name,
    slug,
    sku: input.sku || null,
    regular_price: input.regularPrice,
    sale_price: input.salePrice ?? null,
    stock: input.stock,
  });
  if (error) {
    // Server-side plan limit trigger raises PLAN_LIMIT_REACHED
    if (error.message.includes("PLAN_LIMIT_REACHED")) {
      throw new Error(error.message.replace("PLAN_LIMIT_REACHED: ", ""));
    }
    throw error;
  }
}

export async function toggleProduct(id: string, isActive: boolean) {
  const { error } = await supabase.from("products").update({ is_active: isActive }).eq("id", id);
  if (error) throw error;
}

export async function deleteProduct(id: string) {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}
