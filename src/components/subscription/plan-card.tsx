import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { featureLabel, formatINR } from "@/modules/subscriptions/features";
import type { Plan } from "@/services/subscription.service";

interface PlanCardProps {
  plan: Plan;
  highlights: string[];
  isCurrent?: boolean;
  isTarget?: boolean;
  ctaLabel?: string | undefined;
  onSelect?: (plan: Plan) => void;
}

function limitText(v: number | null, label: string) {
  return v === null ? `Unlimited ${label}` : `Up to ${v.toLocaleString("en-IN")} ${label}`;
}

export function PlanCard({ plan, highlights, isCurrent, isTarget, ctaLabel, onSelect }: PlanCardProps) {
  return (
    <div
      className={cn(
        "relative flex h-full flex-col rounded-2xl border bg-card p-5 transition-shadow hover:shadow-[var(--shadow-lift)]",
        plan.is_recommended && "border-primary ring-1 ring-primary",
        isTarget && "border-accent ring-2 ring-accent",
      )}
    >
      <div className="mb-3 flex flex-wrap gap-1.5">
        {isCurrent && <Badge variant="secondary">Current plan</Badge>}
        {plan.is_recommended && <Badge>Recommended</Badge>}
      </div>
      <h3 className="text-lg font-semibold">{plan.name}</h3>
      <p className="mt-1 min-h-10 text-sm text-muted-foreground">{plan.tagline}</p>
      <div className="mt-4 flex items-baseline gap-1">
        <span className="font-display text-3xl font-bold">
          {formatINR(Number(plan.monthly_price))}
          {plan.contact_sales && "+"}
        </span>
        <span className="text-sm text-muted-foreground">/month</span>
      </div>

      <ul className="mt-4 space-y-1.5 text-sm">
        <li className="font-medium">{limitText(plan.product_limit, "products")}</li>
        <li className="text-muted-foreground">{limitText(plan.customer_limit, "customers")}</li>
        <li className="text-muted-foreground">{limitText(plan.staff_limit, "staff users")}</li>
      </ul>

      <ul className="mt-4 flex-1 space-y-2 border-t pt-4 text-sm">
        {highlights.slice(0, 8).map((f) => (
          <li key={f} className="flex gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>{featureLabel(f)}</span>
          </li>
        ))}
        {highlights.length > 8 && (
          <li className="pl-6 text-muted-foreground">+ {highlights.length - 8} more</li>
        )}
      </ul>

      {onSelect && (
        <Button
          className="mt-5 w-full"
          variant={isCurrent ? "outline" : plan.is_recommended ? "default" : "secondary"}
          disabled={isCurrent}
          onClick={() => onSelect(plan)}
        >
          {isCurrent ? "Your plan" : (ctaLabel ?? (plan.contact_sales ? "Contact sales" : "Choose plan"))}
        </Button>
      )}
    </div>
  );
}
