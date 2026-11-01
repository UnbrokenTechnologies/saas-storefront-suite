import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Boxes, ShieldCheck, Store, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlanCard } from "@/components/subscription/plan-card";
import { usePlans } from "@/hooks/use-subscription";
import { useAuth } from "@/hooks/use-auth";
import { newFeaturesForPlan } from "@/modules/subscriptions/features";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vyapaar Cloud — Launch your online store from ₹999/month" },
      {
        name: "description",
        content:
          "Subscription e-commerce platform for Indian businesses: storefront, inventory, GST invoices, loyalty and multi-vendor marketplace.",
      },
      { property: "og:title", content: "Vyapaar Cloud — Launch your online store" },
      {
        property: "og:description",
        content: "Storefront, inventory, GST invoices, loyalty and marketplace — one monthly plan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const PILLARS = [
  { icon: Store, title: "Your branded storefront", body: "Logo, colours, homepage sections and SEO — no code." },
  { icon: Boxes, title: "Inventory that adds up", body: "Stock in/out, low stock alerts, warehouses and transfers." },
  { icon: Truck, title: "Orders to doorstep", body: "COD and online payments, GST invoices, courier tracking." },
  { icon: Users, title: "Customers who return", body: "Wallet, loyalty points, referrals and segmented coupons." },
  { icon: BarChart3, title: "Numbers you trust", body: "Sales, GST, profit and vendor commission reports." },
  { icon: ShieldCheck, title: "Isolated & secure", body: "Every business's data is walled off from every other." },
];

function Landing() {
  const { data: plans, isLoading } = usePlans();
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">V</span>
            Vyapaar Cloud
          </Link>
          <nav className="flex items-center gap-2">
            <a href="#pricing" className="hidden px-3 text-sm text-muted-foreground hover:text-foreground sm:block">
              Pricing
            </a>
            {user ? (
              <Button asChild size="sm">
                <Link to="/admin">Open dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/auth">Sign in</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/auth" search={{ mode: "signup" }}>Start free trial</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className="gradient-hero">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-16 md:pt-24">
          <p className="mb-5 inline-flex rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            14-day free trial · No card needed
          </p>
          <h1 className="max-w-4xl text-4xl font-bold leading-[1.05] md:text-6xl">
            Run your entire online business on <span className="text-primary">one monthly plan</span>.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            Storefront, orders, inventory, GST invoicing, loyalty and even a full multi-vendor
            marketplace — upgrade only when you grow.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/auth" search={{ mode: "signup" }}>
                Create your store <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#pricing">Compare plans</a>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.title} className="bg-card p-7">
              <p.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="border-t bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <h2 className="text-3xl font-bold md:text-4xl">Plans that grow with you</h2>
          <p className="mt-2 text-muted-foreground">Monthly billing in INR. Each plan includes everything before it.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {isLoading &&
              Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[30rem] rounded-2xl" />)}
            {plans?.map((p, i) => (
              <Link key={p.id} to="/auth" search={{ mode: "signup", plan: p.code }} className="block">
                <PlanCard plan={p} highlights={newFeaturesForPlan(p, plans[i - 1])} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="gradient-ink text-ink-foreground">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-10 text-sm md:flex-row md:justify-between">
          <span className="font-display font-semibold">Vyapaar Cloud</span>
          <span className="text-ink-muted">© {new Date().getFullYear()} · Made for Indian commerce</span>
        </div>
      </footer>
    </div>
  );
}
