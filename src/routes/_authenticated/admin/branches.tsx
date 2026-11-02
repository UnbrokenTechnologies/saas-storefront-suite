import { createFileRoute } from "@tanstack/react-router";
import { FeatureGate } from "@/components/subscription/feature-gate";

export const Route = createFileRoute("/_authenticated/admin/branches")({
  component: () => (
    <FeatureGate feature="branches">
      <div className="surface-panel p-8">
        <h1 className="text-2xl font-bold">Branches & warehouses</h1>
        <p className="mt-2 text-muted-foreground">Branch-wise inventory and stock transfers arrive in Phase 8.</p>
      </div>
    </FeatureGate>
  ),
});
