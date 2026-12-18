import { MobileSidebar } from "@/components/navigation/mobile-sidebar";
import type { DevToggleProps } from "@/components/navigation/sidebar";
import type { ReactNode } from "react";

export const MobileHeader = ({
  status,
  devToggle,
}: {
  status?: ReactNode;
  devToggle?: DevToggleProps;
}) => {
  return (
    <nav className="fixed top-0 z-50 flex h-[50px] w-full items-center border-b border-border bg-sidebar px-4 text-card-foreground lg:hidden">
      <MobileSidebar devToggle={devToggle} />
      {status && <div className="ml-auto min-w-0">{status}</div>}
    </nav>
  );
};
