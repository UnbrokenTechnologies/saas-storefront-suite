import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { PlanCard } from "./plan-card";
import { usePlans, useSubscriptionPlan } from "@/hooks/use-subscription";
import { featureLabel, newFeaturesForPlan } from "@/modules/subscriptions/features";
import type { Plan } from "@/services/subscription.service";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  feature?: string | undefined;
  reason?: string | undefined;
}

export function UpgradeModal({ open, onOpenChange, feature, reason }: Props) {
  const { data: plans, isLoading } = usePlans();
  const { plan: current } = useSubscriptionPlan();

  const target = feature ? plans?.find((p) => p.features.includes(feature)) : undefined;

  const title = feature && target
    ? `${featureLabel(feature)} is available with the ${target.name} plan`
    : "Upgrade your plan";

  const handleSelect = (p: Plan) => {
    if (p.contact_sales) {
      toast.info(`Our team will reach out about the ${p.name} plan.`);
    } else {
      toast.info("Online plan checkout is coming in the payments phase.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-7xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{title}</DialogTitle>
          <DialogDescription>
            {reason ?? "Pick the plan that fits your business. Change or cancel any time."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {isLoading &&
            Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-96 rounded-2xl" />)}
          {plans?.map((p, i) => (
            <PlanCard
              key={p.id}
              plan={p}
              highlights={newFeaturesForPlan(p, plans[i - 1])}
              isCurrent={current?.id === p.id}
              isTarget={target?.id === p.id}
              ctaLabel={target?.id === p.id ? `View ${p.name} plan` : undefined}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
