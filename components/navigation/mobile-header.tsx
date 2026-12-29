import type { ReactNode } from "react";

/** Distribute the three learning status controls across the mobile header. */
export function MobileHeader({ status }: { status: ReactNode }) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-[var(--app-header-height)] items-center justify-center border-b border-border bg-sidebar px-2 text-card-foreground lg:hidden">
      <div className="w-full min-w-0 max-w-lg">{status}</div>
    </header>
  );
}
