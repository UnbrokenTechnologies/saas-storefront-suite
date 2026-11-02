import { createFileRoute } from "@tanstack/react-router";
import { FeatureGate } from "@/components/subscription/feature-gate";

export const Route = createFileRoute("/_authenticated/admin/vendors")({
  component: () => (
    <FeatureGate feature="multi_vendor">
      <div className="surface-panel p-8">
        <h1 className="text-2xl font-bold">Vendor management</h1>
        <p className="mt-2 text-muted-foreground">Vendor approvals, KYC, commissions and payouts arrive in Phase 9.</p>
      </div>
    </FeatureGate>
  ),
});
