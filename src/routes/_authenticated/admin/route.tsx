import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, LogOut, Sparkles } from "lucide-react";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AdminSidebar } from "@/layouts/admin-sidebar";
import { UpgradeProvider, useUpgrade } from "@/contexts/upgrade-context";
import { useSubscription, useTenant } from "@/hooks/use-subscription";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Dashboard — Vyapaar Cloud" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { data, isLoading } = useTenant();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !data) navigate({ to: "/onboarding" });
  }, [isLoading, data, navigate]);

  if (isLoading || !data) {
    return (
      <div className="flex min-h-screen gap-4 p-4">
        <Skeleton className="hidden h-[calc(100vh-2rem)] w-60 md:block" />
        <Skeleton className="h-64 flex-1" />
      </div>
    );
  }

  return (
    <UpgradeProvider>
      <SidebarProvider>
        <AdminSidebar businessName={data.tenant.business_name} />
        <SidebarInset>
          <AdminHeader />
          <ExpiryBanner />
          <main className="flex-1 p-4 md:p-6">
            <Outlet />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </UpgradeProvider>
  );
}

function AdminHeader() {
  const { subscription, daysLeft } = useSubscription();
  const { openUpgrade } = useUpgrade();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/90 px-3 backdrop-blur md:px-5">
      <SidebarTrigger />
      <div className="ml-auto flex items-center gap-2">
        {subscription && (
          <Link to="/admin/billing">
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {subscription.plan.name}
              {subscription.status === "trial" && ` · trial ${Math.max(daysLeft, 0)}d`}
            </Badge>
          </Link>
        )}
        <Button size="sm" variant="default" onClick={() => openUpgrade()}>
          <Sparkles className="mr-1 h-4 w-4" /> Upgrade
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="ghost">Account</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link to="/admin/billing">Subscription</Link></DropdownMenuItem>
            <DropdownMenuItem onClick={signOut}><LogOut className="mr-2 h-4 w-4" /> Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function ExpiryBanner() {
  const { isReadOnly } = useSubscription();
  const { openUpgrade } = useUpgrade();
  if (!isReadOnly) return null;
  return (
    <div className="flex flex-wrap items-center gap-3 border-b bg-warning/20 px-5 py-2.5 text-sm text-warning-foreground">
      <AlertTriangle className="h-4 w-4" />
      Your subscription expired. Renew your plan to continue using all features.
      <Button size="sm" variant="outline" className="ml-auto" onClick={() => openUpgrade()}>Renew plan</Button>
    </div>
  );
}
