import { createFileRoute, Link } from "@tanstack/react-router";
import { IndianRupee, Package, ShoppingCart, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { usePlanLimits, useTenant } from "@/hooks/use-subscription";
import { LIMIT_LABELS, type LimitKey } from "@/modules/subscriptions/features";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const { data } = useTenant();
  const { limitFor, usedFor } = usePlanLimits();
  const stats = [
    { label: "Today's sales", value: "₹0", icon: IndianRupee },
    { label: "Orders", value: "0", icon: ShoppingCart },
    { label: "Products", value: String(usedFor("product_limit")), icon: Package },
    { label: "Customers", value: String(usedFor("customer_limit")), icon: Users },
  ];
  const limits: LimitKey[] = ["product_limit", "customer_limit", "staff_limit"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Namaste, {data?.tenant.business_name}</h1>
        <p className="text-muted-foreground">Here's how your store is doing.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="surface-panel p-5">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              {s.label} <s.icon className="h-4 w-4" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold">{s.value}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="surface-panel p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold">Get your store ready</h2>
          <ol className="mt-4 space-y-3 text-sm">
            <li className="flex items-center justify-between gap-3 rounded-lg border p-3">
              <span>1. Add your first products</span>
              <Button asChild size="sm" variant="secondary"><Link to="/admin/products">Add products</Link></Button>
            </li>
            <li className="rounded-lg border p-3 text-muted-foreground">2. Brand your storefront — coming next</li>
            <li className="rounded-lg border p-3 text-muted-foreground">3. Connect payments — coming next</li>
          </ol>
        </div>
        <div className="surface-panel p-6">
          <h2 className="text-lg font-semibold">Plan usage</h2>
          <div className="mt-4 space-y-4">
            {limits.map((k) => {
              const lim = limitFor(k);
              const used = usedFor(k);
              return (
                <div key={k}>
                  <div className="flex justify-between text-sm">
                    <span className="capitalize">{LIMIT_LABELS[k]}</span>
                    <span className="text-muted-foreground">{used} / {lim ?? "∞"}</span>
                  </div>
                  <Progress className="mt-1.5" value={lim ? Math.min((used / lim) * 100, 100) : 2} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
