"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Settings, Sun } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Hydration changes the snapshot without an external subscription. */
const subscribe = () => () => {};

export function SettingsMenu({ collapsed = false }: { collapsed?: boolean }) {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={!mounted}
        render={
          <button
            type="button"
            title={collapsed ? "Settings" : undefined}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg py-3 text-sm font-semibold text-[#200162] transition-colors hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-violet-100 dark:hover:bg-violet-900/50",
              collapsed ? "justify-center" : "px-3",
            )}
          />
        }
      >
        <Settings className="size-5" aria-hidden="true" />
        <span className={collapsed ? "sr-only" : undefined}>Settings</span>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side="top"
        align="start"
        sideOffset={8}
        className="w-52 rounded-xl"
      >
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
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
