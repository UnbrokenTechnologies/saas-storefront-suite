import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Movement = Database["public"]["Tables"]["inventory_movements"]["Row"] & {
  product: { name: string } | null;
};

export const MOVEMENT_TYPES = ["in", "out", "damage", "return", "adjustment"] as const;
export type MovementType = (typeof MOVEMENT_TYPES)[number];

export async function listMovements(tenantId: string, limit = 100): Promise<Movement[]> {
  const { data, error } = await supabase
    .from("inventory_movements")
    .select("*, product:products(name)")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as Movement[];
}

/**
 * Records a stock movement and keeps the product's current stock in sync.
 */
export async function adjustStock(input: {
  tenantId: string;
  productId: string;
  movementType: MovementType;
  quantity: number;
  note?: string;
}) {
  if (input.quantity <= 0) throw new Error("Quantity must be greater than zero");
  const { data: product, error: fetchErr } = await supabase
    .from("products")
    .select("stock")
    .eq("id", input.productId)
    .single();
  if (fetchErr) throw fetchErr;

  const delta = input.movementType === "in" || input.movementType === "return" ? input.quantity : -input.quantity;
  const newStock = Number(product.stock ?? 0) + delta;
  if (newStock < 0) throw new Error("Stock cannot go below zero");

  const { error: updErr } = await supabase.from("products").update({ stock: newStock }).eq("id", input.productId);
  if (updErr) throw updErr;

  const { error: movErr } = await supabase.from("inventory_movements").insert({
    tenant_id: input.tenantId,
    product_id: input.productId,
    movement_type: input.movementType,
    quantity: input.quantity,
    stock_after: newStock,
    note: input.note || null,
  });
  if (movErr) throw movErr;
}
