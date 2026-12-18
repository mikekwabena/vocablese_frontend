"use client";

import { Menu } from "lucide-react";
import { useState } from "react";

import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Sidebar, type DevToggleProps } from "@/components/navigation/sidebar";

export const MobileSidebar = ({
  devToggle,
}: {
  devToggle?: DevToggleProps;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger aria-label="Open menu">
        <Menu aria-hidden="true" />
      </SheetTrigger>
      <SheetContent
        className="learning-app z-[100] bg-sidebar p-0 text-sidebar-foreground"
        side="left"
      >
        <Sidebar
          devToggle={
            devToggle && {
              open: devToggle.open,
              toggle: () => {
                devToggle.toggle();
                setOpen(false);
              },
            }
          }
        />
      </SheetContent>
    </Sheet>
  );
};
