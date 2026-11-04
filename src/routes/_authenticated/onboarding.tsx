import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { usePlans, useTenant, tenantQueryKey } from "@/hooks/use-subscription";
import { createTenant } from "@/services/subscription.service";
import { formatINR } from "@/modules/subscriptions/features";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [{ title: "Create your store — Vyapaar Cloud" }] }),
  component: Onboarding,
});

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

function Onboarding() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: tenant, isLoading } = useTenant();
  const { data: plans } = usePlans();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [plan, setPlan] = useState("starter");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem("vc_plan");
    if (saved) setPlan(saved);
  }, []);
  useEffect(() => {
    if (tenant) navigate({ to: "/admin" });
  }, [tenant, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await createTenant({ businessName: name, slug: slug || slugify(name), planCode: plan });
      sessionStorage.removeItem("vc_plan");
      await qc.invalidateQueries({ queryKey: tenantQueryKey });
      toast.success("Your store is ready — 14-day trial started");
      navigate({ to: "/admin" });
    } catch (err) {
      const raw = err instanceof Error ? err.message : (err as { message?: string })?.message;
      const msg = raw || "Could not create store";
      toast.error(msg.includes("duplicate") ? "That store address is taken" : msg);
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) return null;

  return (
    <div className="gradient-hero min-h-screen px-4 py-12">
      <form onSubmit={submit} className="surface-panel mx-auto max-w-3xl space-y-8 p-8">
        <div>
          <h1 className="text-3xl font-bold">Create your store</h1>
          <p className="mt-1 text-muted-foreground">Takes 30 seconds. You can change everything later.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bn">Business name</Label>
            <Input id="bn" required value={name} onChange={(e) => { setName(e.target.value); setSlug(slugify(e.target.value)); }} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="slug">Store address</Label>
            <div className="flex items-center rounded-md border bg-background pr-3 text-sm">
              <Input id="slug" required className="border-0 shadow-none focus-visible:ring-0" value={slug} onChange={(e) => setSlug(slugify(e.target.value))} />
              <span className="text-muted-foreground">.vyapaar.app</span>
            </div>
          </div>
        </div>
        <div>
          <Label>Choose a plan to trial</Label>
          <div className="mt-2 grid gap-2 sm:grid-cols-5">
            {plans?.map((p) => (
              <button
                type="button"
                key={p.code}
                onClick={() => setPlan(p.code)}
                className={cn(
                  "rounded-xl border p-3 text-left transition-colors",
                  plan === p.code ? "border-primary bg-secondary" : "hover:bg-muted",
                )}
              >
                <div className="text-sm font-semibold">{p.name}</div>
                <div className="text-xs text-muted-foreground">{formatINR(Number(p.monthly_price))}/mo</div>
              </button>
            ))}
          </div>
        </div>
        <Button size="lg" className="w-full" disabled={busy}>{busy ? "Creating…" : "Create store & start trial"}</Button>
      </form>
    </div>
  );
}
