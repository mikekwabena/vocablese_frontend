"use client";

import { useRef, useSyncExternalStore } from "react";
import { useClerk } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import {
  LogOut,
  Monitor,
  Moon,
  Settings,
  SlidersHorizontal,
  Sun,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Hydration changes the snapshot without an external subscription. */
const subscribe = () => () => {};

export function SettingsMenu({
  collapsed = false,
  side = "right",
}: {
  collapsed?: boolean;
  side?: "right" | "top";
}) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={menuContainerRef}>
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={!mounted}
          render={
            <button
              ref={triggerRef}
              type="button"
              title={collapsed ? "Settings" : undefined}
              className={cn(
                "rounded-lg text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                STYLING_CLASSES.sidebarRow,
                STYLING_CLASSES.sidebarLabel,
                collapsed && "justify-center gap-0 px-0",
              )}
            />
          }
        >
          <span
            className={cn(
              STYLING_CLASSES.sidebarIcon,
              "grid place-items-center",
            )}
          >
            <Settings
              className={STYLING_CLASSES.sidebarFooterIcon}
              strokeWidth={2}
              aria-hidden="true"
            />
          </span>
          <span className={collapsed ? "sr-only" : undefined}>Settings</span>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          container={side === "top" ? menuContainerRef : undefined}
          side={side}
          align={side === "right" ? "end" : "start"}
          sideOffset={({ side: placedSide }) => {
            const trigger = triggerRef.current;
            if (placedSide !== "right" || !trigger) return 8;

            // Start beyond the sidebar edge, including padding around the trigger.
            const triggerRight = trigger.getBoundingClientRect().right;
            const sidebarRight =
              trigger.closest("aside")?.getBoundingClientRect().right ??
              triggerRight;
            return 8 + sidebarRight - triggerRight;
          }}
          className="learning-app w-52 rounded-xl"
        >
          <SettingsMenuItems />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** Share appearance and account actions between desktop and mobile menus. */
export function SettingsMenuItems() {
  const { theme, setTheme } = useTheme();
  const { signOut } = useClerk();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  function openUserPreferences(): void {
    // Placeholder for the preferences view.
  }

  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuLabel>Appearance</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuRadioGroup
          value={mounted ? (theme ?? "system") : "system"}
          onValueChange={(value) => setTheme(value)}
        >
          <DropdownMenuRadioItem value="light" className="gap-2">
            <Sun className="size-4" aria-hidden="true" />
            Light
          </DropdownMenuRadioItem>

          <DropdownMenuRadioItem value="dark" className="gap-2">
            <Moon className="size-4" aria-hidden="true" />
            Dark
          </DropdownMenuRadioItem>

          <DropdownMenuRadioItem value="system" className="gap-2">
            <Monitor className="size-4" aria-hidden="true" />
            System
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={openUserPreferences} className="gap-2">
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        User preferences
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        onClick={() => void signOut({ redirectUrl: "/" })}
        className="gap-2"
      >
        <LogOut className="size-4" aria-hidden="true" />
        Sign out
      </DropdownMenuItem>
    </>
  );
}
