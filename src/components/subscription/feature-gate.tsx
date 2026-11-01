import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFeatureAccess } from "@/hooks/use-subscription";
import { useUpgrade } from "@/contexts/upgrade-context";
import { featureLabel } from "@/modules/subscriptions/features";

/** Renders children when the plan includes `feature`, otherwise an upgrade prompt. */
export function FeatureGate({ feature, children }: { feature: string; children: ReactNode }) {
  const { canUseFeature } = useFeatureAccess();
  const { openUpgrade } = useUpgrade();
  if (canUseFeature(feature)) return <>{children}</>;
  return (
    <div className="surface-panel mx-auto mt-10 max-w-lg p-8 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
        <Lock className="h-5 w-5 text-primary" />
      </div>
      <h2 className="text-xl font-semibold">{featureLabel(feature)} is a premium feature</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Upgrade your subscription to unlock {featureLabel(feature).toLowerCase()}.
      </p>
      <Button className="mt-6" onClick={() => openUpgrade({ feature })}>
        See plans
      </Button>
    </div>
  );
}
