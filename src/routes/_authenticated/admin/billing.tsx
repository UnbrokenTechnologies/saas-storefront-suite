import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { usePlanLimits, useSubscription } from "@/hooks/use-subscription";
import { useUpgrade } from "@/contexts/upgrade-context";
import { LIMIT_LABELS, formatINR, type LimitKey } from "@/modules/subscriptions/features";

export const Route = createFileRoute("/_authenticated/admin/billing")({
  component: Billing,
});

const KEYS: LimitKey[] = ["product_limit", "customer_limit", "staff_limit", "branch_limit", "warehouse_limit", "vendor_limit"];

function Billing() {
  const { subscription, daysLeft } = useSubscription();
  const { limitFor, usedFor } = usePlanLimits();
  const { openUpgrade } = useUpgrade();
  if (!subscription) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Subscription</h1>
      <div className="surface-panel flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">{subscription.plan.name}</h2>
            <Badge variant={subscription.status === "active" ? "default" : "secondary"} className="capitalize">
              {subscription.status.replace("_", " ")}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatINR(Number(subscription.plan.monthly_price))}/month · {subscription.status === "trial" ? "Trial ends" : "Renews"}{" "}
            {format(new Date(subscription.expires_at), "d MMM yyyy")} ({Math.max(daysLeft, 0)} days left)
          </p>
        </div>
        <Button onClick={() => openUpgrade()}>Change plan</Button>
      </div>
      <div className="surface-panel p-6">
        <h2 className="text-lg font-semibold">Usage & limits</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {KEYS.map((k) => {
            const lim = limitFor(k);
            const used = usedFor(k);
            return (
              <div key={k}>
                <div className="flex justify-between text-sm">
                  <span className="capitalize">{LIMIT_LABELS[k]}</span>
                  <span className="text-muted-foreground">{used} / {lim === null ? "Unlimited" : lim}</span>
                </div>
                <Progress className="mt-1.5" value={lim ? Math.min((used / lim) * 100, 100) : lim === 0 ? 100 : 2} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
