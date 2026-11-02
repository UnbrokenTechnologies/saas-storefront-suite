import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3, Boxes, Building2, CreditCard, LayoutDashboard, Lock, Package, ShoppingCart,
  Store, Users, Wallet,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useFeatureAccess } from "@/hooks/use-subscription";
import { useUpgrade } from "@/contexts/upgrade-context";

type NavItem = {
  label: string;
  to: "/admin" | "/admin/products" | "/admin/billing" | "/admin/vendors" | "/admin/branches";
  icon: typeof LayoutDashboard;
  feature?: string;
};

const MAIN: NavItem[] = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
  { label: "Products", to: "/admin/products", icon: Package },
];
const SOON = [
  { label: "Orders", icon: ShoppingCart },
  { label: "Customers", icon: Users },
  { label: "Inventory", icon: Boxes, feature: "inventory" },
  { label: "Reports", icon: BarChart3 },
  { label: "Wallet & loyalty", icon: Wallet, feature: "wallet" },
];
const PREMIUM: NavItem[] = [
  { label: "Branches", to: "/admin/branches", icon: Building2, feature: "branches" },
  { label: "Vendor management", to: "/admin/vendors", icon: Store, feature: "multi_vendor" },
];

export function AdminSidebar({ businessName }: { businessName: string }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { hasFeature } = useFeatureAccess();
  const { openUpgrade } = useUpgrade();

  const renderItem = (item: NavItem) => {
    const locked = item.feature && !hasFeature(item.feature);
    return (
      <SidebarMenuItem key={item.label}>
        {locked ? (
          <SidebarMenuButton onClick={() => openUpgrade({ feature: item.feature })} tooltip={item.label}>
            <item.icon /> <span>{item.label}</span> <Lock className="ml-auto h-3.5 w-3.5 opacity-60" />
          </SidebarMenuButton>
        ) : (
          <SidebarMenuButton asChild isActive={path === item.to} tooltip={item.label}>
            <Link to={item.to}><item.icon /> <span>{item.label}</span></Link>
          </SidebarMenuButton>
        )}
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary font-display font-bold text-sidebar-primary-foreground">
            {businessName.charAt(0).toUpperCase()}
          </span>
          <span className="truncate font-display font-semibold group-data-[collapsible=icon]:hidden">{businessName}</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Store</SidebarGroupLabel>
          <SidebarMenu>
            {MAIN.map(renderItem)}
            {SOON.map((s) => (
              <SidebarMenuItem key={s.label}>
                <SidebarMenuButton
                  tooltip={s.label}
                  onClick={() => (s.feature && !hasFeature(s.feature) ? openUpgrade({ feature: s.feature }) : undefined)}
                  className="opacity-60"
                >
                  <s.icon /> <span>{s.label}</span>
                  <span className="ml-auto text-[10px] uppercase tracking-wide">Soon</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Advanced</SidebarGroupLabel>
          <SidebarMenu>{PREMIUM.map(renderItem)}</SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarMenu>
            {renderItem({ label: "Subscription", to: "/admin/billing", icon: CreditCard })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
