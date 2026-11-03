import { useQuery } from "@tanstack/react-query";
import { fetchMyTenant, fetchPlans, fetchUsageCounts } from "@/services/subscription.service";
import { isAtLimit, type LimitKey } from "@/modules/subscriptions/features";

export const tenantQueryKey = ["my-tenant"] as const;

export function useTenant() {
  return useQuery({ queryKey: tenantQueryKey, queryFn: fetchMyTenant, staleTime: 30_000 });
}

export function usePlans() {
  return useQuery({ queryKey: ["plans"], queryFn: fetchPlans, staleTime: 5 * 60_000 });
}

export function useSubscription() {
  const q = useTenant();
  const sub = q.data?.subscription ?? null;
  const expired =
    !sub ||
    ["expired", "cancelled", "suspended"].includes(sub.status) ||
    new Date(sub.expires_at).getTime() < Date.now();
  const daysLeft = sub
    ? Math.ceil((new Date(sub.expires_at).getTime() - Date.now()) / 86_400_000)
    : 0;
  return { ...q, subscription: sub, isReadOnly: expired, daysLeft };
}

export function useSubscriptionPlan() {
  const { subscription, ...rest } = useSubscription();
  return { plan: subscription?.plan ?? null, ...rest };
}

export function useFeatureAccess() {
  const { subscription, isReadOnly } = useSubscription();
  const features = new Set<string>([
    ...(subscription?.plan.features ?? []),
    ...((subscription?.feature_overrides as string[] | null) ?? []),
  ]);
  const canUseFeature = (feature: string) => !isReadOnly && features.has(feature);
  const hasFeature = (feature: string) => features.has(feature);
  return { canUseFeature, hasFeature, isReadOnly };
}

export function usePlanLimits() {
  const { data } = useTenant();
  const tenantId = data?.tenant.id;
  const usage = useQuery({
    queryKey: ["usage", tenantId],
    queryFn: () => fetchUsageCounts(tenantId!),
    enabled: !!tenantId,
  });
  const plan = data?.subscription?.plan;
  const overrides = (data?.subscription?.limit_overrides ?? {}) as Record<string, number>;

  const limitFor = (key: LimitKey): number | null => {
    if (key in overrides) return overrides[key] ?? null;
    return plan ? (plan[key] as number | null) : 0;
  };
  const usedFor = (key: LimitKey) => usage.data?.[key] ?? 0;
  const reached = (key: LimitKey) => isAtLimit(limitFor(key), usedFor(key));

  return { limitFor, usedFor, reached, isLoading: usage.isLoading, refetch: usage.refetch };
}
