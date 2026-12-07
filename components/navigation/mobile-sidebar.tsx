import { Menu } from "lucide-react";

import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Sidebar } from "@/components/navigation/sidebar";

export const MobileSidebar = () => {
  return (
    <Sheet>
      <SheetTrigger aria-label="Open menu">
        <Menu aria-hidden="true" />
      </SheetTrigger>
      <SheetContent
        className="learning-app z-[100] bg-sidebar p-0 text-sidebar-foreground"
        side="left"
      >
        <Sidebar />
      </SheetContent>
    </Sheet>
  );
};
