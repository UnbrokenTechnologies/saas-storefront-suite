import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePlanLimits, useSubscription, useTenant } from "@/hooks/use-subscription";
import { useUpgrade } from "@/contexts/upgrade-context";
import { createProduct, deleteProduct, listProducts, toggleProduct } from "@/services/product.service";
import { formatINR } from "@/modules/subscriptions/features";

export const Route = createFileRoute("/_authenticated/admin/products")({
  component: ProductsPage,
});

function ProductsPage() {
  const { data: ctx } = useTenant();
  const tenantId = ctx!.tenant.id;
  const { subscription, isReadOnly } = useSubscription();
  const { reached, limitFor, refetch: refetchUsage } = usePlanLimits();
  const { openUpgrade } = useUpgrade();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const products = useQuery({ queryKey: ["products", tenantId], queryFn: () => listProducts(tenantId) });
  const atLimit = reached("product_limit");

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["products", tenantId] });
    refetchUsage();
  };

  const toggle = useMutation({
    mutationFn: ({ id, v }: { id: string; v: boolean }) => toggleProduct(id, v),
    onSuccess: refresh,
    onError: (e: Error) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => { toast.success("Product deleted"); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = (products.data ?? []).filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-sm text-muted-foreground">Manage your catalogue.</p>
        </div>
        <Button disabled={atLimit || isReadOnly} onClick={() => setOpen(true)}>
          <Plus className="mr-1 h-4 w-4" /> Add product
        </Button>
      </div>

      {atLimit && (
        <Alert>
          <AlertTitle>Product limit reached</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            Your {subscription?.plan.name} plan supports up to {limitFor("product_limit")} products. Upgrade your
            subscription to add more products.
            <Button size="sm" onClick={() => openUpgrade({ reason: "Upgrade to add more products." })}>Upgrade plan</Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="surface-panel overflow-hidden">
        <div className="flex items-center gap-2 border-b p-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} className="border-0 shadow-none focus-visible:ring-0" />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="hidden sm:table-cell">SKU</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="hidden md:table-cell">Stock</TableHead>
              <TableHead>Active</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.isLoading &&
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-6" /></TableCell></TableRow>
              ))}
            {!products.isLoading && rows.length === 0 && (
              <TableRow><TableCell colSpan={6} className="py-12 text-center text-muted-foreground">No products yet.</TableCell></TableRow>
            )}
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{p.sku ?? "—"}</TableCell>
                <TableCell>
                  {p.sale_price ? (
                    <span>{formatINR(Number(p.sale_price))} <s className="text-xs text-muted-foreground">{formatINR(Number(p.regular_price))}</s></span>
                  ) : formatINR(Number(p.regular_price))}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {p.stock <= p.low_stock_threshold ? <Badge variant="destructive">{p.stock}</Badge> : p.stock}
                </TableCell>
                <TableCell>
                  <Switch checked={p.is_active} disabled={isReadOnly} onCheckedChange={(v) => toggle.mutate({ id: p.id, v })} />
                </TableCell>
                <TableCell className="text-right">
                  <Button size="icon" variant="ghost" disabled={isReadOnly} onClick={() => remove.mutate(p.id)} aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AddProductDialog open={open} onOpenChange={setOpen} tenantId={tenantId} onCreated={refresh} />
    </div>
  );
}

function AddProductDialog({ open, onOpenChange, tenantId, onCreated }: {
  open: boolean; onOpenChange: (v: boolean) => void; tenantId: string; onCreated: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await createProduct({
        tenantId,
        name: String(f.get("name")),
        sku: String(f.get("sku") || ""),
        regularPrice: Number(f.get("price")),
        salePrice: f.get("sale") ? Number(f.get("sale")) : undefined,
        stock: Number(f.get("stock") || 0),
      });
      toast.success("Product added");
      onCreated();
      onOpenChange(false);
    } catch (err) {
      const raw = err instanceof Error ? err.message : (err as { message?: string })?.message;
      toast.error(raw || "Could not add product");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Add product</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="name">Name</Label><Input id="name" name="name" required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label htmlFor="sku">SKU</Label><Input id="sku" name="sku" /></div>
            <div className="space-y-1.5"><Label htmlFor="stock">Stock</Label><Input id="stock" name="stock" type="number" min={0} defaultValue={0} /></div>
            <div className="space-y-1.5"><Label htmlFor="price">Regular price (₹)</Label><Input id="price" name="price" type="number" min={0} step="0.01" required /></div>
            <div className="space-y-1.5"><Label htmlFor="sale">Sale price (₹)</Label><Input id="sale" name="sale" type="number" min={0} step="0.01" /></div>
          </div>
          <Button className="w-full" disabled={busy}>{busy ? "Saving…" : "Save product"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
