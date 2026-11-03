import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { UpgradeModal } from "@/components/subscription/upgrade-modal";

interface UpgradeRequest {
  feature?: string | undefined;
  reason?: string | undefined;
}

interface UpgradeContextValue {
  openUpgrade: (req?: UpgradeRequest) => void;
}

const UpgradeContext = createContext<UpgradeContextValue | null>(null);

export function UpgradeProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [req, setReq] = useState<UpgradeRequest>({});

  const openUpgrade = useCallback((r: UpgradeRequest = {}) => {
    setReq(r);
    setOpen(true);
  }, []);

  return (
    <UpgradeContext.Provider value={{ openUpgrade }}>
      {children}
      <UpgradeModal open={open} onOpenChange={setOpen} feature={req.feature} reason={req.reason} />
    </UpgradeContext.Provider>
  );
}

export function useUpgrade() {
  const ctx = useContext(UpgradeContext);
  if (!ctx) throw new Error("useUpgrade must be used inside UpgradeProvider");
  return ctx;
}
