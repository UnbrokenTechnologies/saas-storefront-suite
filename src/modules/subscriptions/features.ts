/**
 * Feature catalogue. Feature *access* is decided by the plan's `features`
 * JSON in the database (editable by super admins) — this file only maps
 * feature keys to human labels and the minimum plan that marketing copy
 * should point to.
 */
export type PlanCode = "starter" | "business" | "professional" | "enterprise" | "marketplace";

export const PLAN_ORDER: PlanCode[] = ["starter", "business", "professional", "enterprise", "marketplace"];

export const FEATURE_LABELS: Record<string, string> = {
  orders_basic: "Order management",
  products: "Product management",
  categories: "Category management",
  coupons: "Coupons",
  dashboard_basic: "Basic dashboard",
  reports_sales_basic: "Basic sales reports",
  cod: "Cash on delivery",
  online_payments: "Online payments",
  storefront: "Customer website",
  seo_basic: "Basic SEO",
  email_notifications: "Email notifications",
  dashboard_advanced: "Advanced dashboard",
  inventory: "Inventory management",
  low_stock_alerts: "Low stock alerts",
  product_variants: "Product variants",
  multiple_images: "Multiple product images",
  reviews: "Customer reviews",
  wishlist: "Wishlist",
  abandoned_cart: "Abandoned cart tracking",
  discount_rules: "Discount rules",
  advanced_coupons: "Advanced coupons",
  invoices: "Invoice generation",
  order_tracking: "Order status tracking",
  reports_customers: "Customer reports",
  whatsapp_notifications: "WhatsApp order notifications",
  homepage_sections: "Custom homepage sections",
  inventory_advanced: "Advanced inventory",
  purchases: "Purchase management",
  suppliers: "Supplier management",
  returns: "Returns & refunds",
  wallet: "Customer wallet",
  cashback: "Cashback",
  loyalty: "Loyalty points",
  referrals: "Referral program",
  analytics_advanced: "Advanced analytics",
  reports_profit: "Profit & loss reports",
  reports_custom: "Custom reports",
  rbac: "Role-based access",
  staff_permissions: "Staff permissions",
  shipping_zones: "Shipping zones",
  delivery_charges: "Delivery charges",
  pincode_delivery: "Pincode-based delivery",
  import_export: "Product import/export",
  bulk_updates: "Bulk product updates",
  marketing_campaigns: "Marketing campaigns",
  facebook_pixel: "Facebook Pixel",
  google_analytics: "Google Analytics",
  gtm: "Google Tag Manager",
  seo_advanced: "Advanced SEO controls",
  branches: "Multiple branches",
  warehouses: "Multiple warehouses",
  stock_transfer: "Inter-warehouse stock transfer",
  accounting_reports: "Accounting reports",
  tax_reports: "Tax & GST reports",
  gst_settings: "Custom GST settings",
  b2b_pricing: "B2B customer pricing",
  wholesale_pricing: "Wholesale pricing",
  customer_groups: "Customer groups",
  credit_limits: "Credit limits",
  salesperson: "Sales person management",
  api_access: "API access",
  webhooks: "Webhooks",
  priority_support: "Priority support",
  custom_branding: "Custom branding",
  white_label: "White-label",
  custom_domain: "Custom domain",
  enterprise_analytics: "Enterprise analytics",
  multi_vendor: "Vendor management",
  vendor_kyc: "Vendor KYC",
  vendor_dashboard: "Vendor dashboard",
  vendor_wallet: "Vendor wallet",
  vendor_commission: "Vendor commission",
  vendor_withdrawals: "Vendor withdrawals",
  split_orders: "Split vendor orders",
  vendor_reviews: "Vendor reviews",
  vendor_stores: "Vendor store pages",
  vendor_coupons: "Vendor coupons",
  vendor_approval: "Vendor approval workflow",
  product_approval: "Product approval workflow",
  seller_analytics: "Seller analytics",
};

export type LimitKey =
  | "product_limit"
  | "customer_limit"
  | "staff_limit"
  | "branch_limit"
  | "warehouse_limit"
  | "vendor_limit";

export const LIMIT_LABELS: Record<LimitKey, string> = {
  product_limit: "products",
  customer_limit: "customers",
  staff_limit: "staff users",
  branch_limit: "branches",
  warehouse_limit: "warehouses",
  vendor_limit: "vendors",
};

export function featureLabel(key: string): string {
  return FEATURE_LABELS[key] ?? key.replace(/_/g, " ");
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Features newly added by a plan compared to the previous plan in order. */
export function newFeaturesForPlan(
  plan: { features: string[] },
  previous: { features: string[] } | undefined,
): string[] {
  if (!previous) return plan.features;
  const prev = new Set(previous.features);
  return plan.features.filter((f) => !prev.has(f));
}

/** Pure limit check shared by UI and tests. `null` limit = unlimited. */
export function isAtLimit(limit: number | null | undefined, used: number): boolean {
  if (limit === null || limit === undefined) return false;
  return used >= limit;
}
