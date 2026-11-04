import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];
export type OrderStatus = Database["public"]["Enums"]["order_status"];

export type OrderWithCustomer = Order & {
  customer: { full_name: string; phone: string | null } | null;
};

export const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "return_requested",
  "returned",
  "refund_pending",
  "refunded",
];

export async function listOrders(tenantId: string, limit = 300): Promise<OrderWithCustomer[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*, customer:customers(full_name, phone)")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as OrderWithCustomer[];
}

export async function listOrderItems(orderId: string): Promise<OrderItem[]> {
  const { data, error } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", orderId)
    .order("created_at");
  if (error) throw error;
  return data ?? [];
}

export async function updateOrder(
  id: string,
  patch: Partial<Pick<Order, "status" | "payment_status" | "tracking_number" | "courier" | "notes">>,
) {
  const { error } = await supabase.from("orders").update(patch).eq("id", id);
  if (error) throw error;
}

export type ManualOrderItem = { productId: string; quantity: number };

/**
 * Creates a walk-in / phone order. Prices, tax and totals are always
 * computed from the product records stored in the database — never from
 * values sent by the browser form.
 */
export async function createManualOrder(input: {
  tenantId: string;
  customerName: string;
  customerPhone?: string;
  paymentMethod: string;
  notes?: string;
  items: ManualOrderItem[];
}) {
  const ids = [...new Set(input.items.map((i) => i.productId))];
  if (ids.length === 0) throw new Error("Add at least one product");

  const { data: products, error: prodErr } = await supabase
    .from("products")
    .select("id, name, sku, sale_price, regular_price, tax_rate, stock")
    .eq("tenant_id", input.tenantId)
    .in("id", ids);
  if (prodErr) throw prodErr;

  let subtotal = 0;
  let taxTotal = 0;
  const lines = input.items.map((i) => {
    const p = (products ?? []).find((row) => row.id === i.productId);
    if (!p) throw new Error("A selected product no longer exists");
    const unit = Number(p.sale_price ?? p.regular_price ?? 0);
    const line = unit * i.quantity;
    const tax = Math.round(line * Number(p.tax_rate ?? 0)) / 100;
    subtotal += line;
    taxTotal += tax;
    return { product: p, quantity: i.quantity, unit_price: unit, total: line };
  });
  const grandTotal = subtotal + taxTotal;

  const orderNumber = `ORD-${Date.now().toString().slice(-9)}`;
  const shippingAddress = {
    name: input.customerName,
    phone: input.customerPhone || null,
  };

  // Attach an existing customer when the phone matches, otherwise try to
  // create one (the plan-limit trigger may refuse — the order still stands).
  let customerId: string | null = null;
  if (input.customerPhone) {
    const { data: existing } = await supabase
      .from("customers")
      .select("id")
      .eq("tenant_id", input.tenantId)
      .eq("phone", input.customerPhone)
      .limit(1);
    customerId = existing?.[0]?.id ?? null;
  }
  if (!customerId) {
    const { data: created } = await supabase
      .from("customers")
      .insert({ tenant_id: input.tenantId, full_name: input.customerName, phone: input.customerPhone || null })
      .select("id");
    customerId = created?.[0]?.id ?? null;
  }

  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      tenant_id: input.tenantId,
      order_number: orderNumber,
      customer_id: customerId,
      status: "confirmed",
      payment_status: input.paymentMethod === "cod" ? "unpaid" : "paid",
      payment_method: input.paymentMethod,
      subtotal,
      tax_total: taxTotal,
      grand_total: grandTotal,
      shipping_address: shippingAddress,
      notes: input.notes || null,
    })
    .select("id")
    .single();
  if (orderErr) throw orderErr;

  const { error: itemsErr } = await supabase.from("order_items").insert(
    lines.map((l) => ({
      tenant_id: input.tenantId,
      order_id: order.id,
      product_id: l.product.id,
      name: l.product.name,
      sku: l.product.sku,
      unit_price: l.unit_price,
      quantity: l.quantity,
      tax_amount: Math.round(l.total * Number(l.product.tax_rate ?? 0)) / 100,
      total: l.total,
    })),
  );
  if (itemsErr) throw itemsErr;

  // Reduce stock and write inventory movements so stock stays truthful.
  for (const l of lines) {
    const newStock = Math.max(0, Number(l.product.stock ?? 0) - l.quantity);
    await supabase.from("products").update({ stock: newStock }).eq("id", l.product.id);
    await supabase.from("inventory_movements").insert({
      tenant_id: input.tenantId,
      product_id: l.product.id,
      movement_type: "out",
      quantity: l.quantity,
      stock_after: newStock,
      reference: orderNumber,
      note: "Order",
    });
  }

  return orderNumber;
}
