import { cn } from "@/lib/utils";
import { CircleArrowLeft, CircleArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import miniLogo from "@/public/images/logo/v2/app icon and favicon/Vocablese cockatoo on purple gradient-3.png";
import { SettingsMenu } from "./settings-menu";
import { SidebarItem } from "./sidebarItem";

/** Primary navigation shared by the desktop sidebar and mobile drawer. */
const navigationItems = [
  { label: "Dashboard", href: "/journey", icon: "house" },
  { label: "Card Matcher", href: "/card-matcher", icon: "layers" },
  { label: "Word Stacker", href: "/word-stacker", icon: "blocks" },
  { label: "Train & Review", href: "/train-review", icon: "target" },
  { label: "LeaderBoards", href: "/leaders", icon: "trophy" },
  { label: "Explore Dictionary", href: "/dictionary", icon: "book" },
] as const;

type Props = {
  className?: string;
  collapsed?: boolean;
  onToggle?: () => void;
};

export const Sidebar = ({ className, collapsed = false, onToggle }: Props) => {
  const toggleLabel = collapsed ? "Expand menu" : "Collapse menu";
  const ToggleIcon = collapsed ? CircleArrowRight : CircleArrowLeft;

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r-2 bg-[#F9F8FE]",
        collapsed ? "px-2" : "px-4",
        className,
      )}
    >
      <Link
        href="/journey"
        aria-label="Vocablese dashboard"
        className={cn(
          "flex shrink-0 items-center pt-8 pb-7",
          collapsed ? "justify-center" : "pl-4",
        )}
      >
        {collapsed ? (
          <Image
            src={miniLogo}
            width={40}
            height={40}
            alt=""
            className="size-10 rounded-xl"
          />
        ) : (
          <Image
            src="/images/logo/v2/vocablese-text-only.png"
            width={200}
            height={40}
            alt=""
          />
        )}
      </Link>
      <nav
        id={onToggle ? "desktop-sidebar-navigation" : undefined}
        aria-label="Main navigation"
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto"
      >
        {navigationItems.map((item) => (
          <SidebarItem key={item.href} {...item} collapsed={collapsed} />
        ))}
      </nav>
      <div className={cn("shrink-0 py-4", !collapsed && "px-4")}>
        <div
          className={cn(
            "flex flex-col gap-1 border-t border-violet-200 pt-3 dark:border-violet-800",
            !collapsed && "px-3",
          )}
        >
          <SettingsMenu collapsed={collapsed} />
          {onToggle && (
            <button
              type="button"
              aria-controls="desktop-sidebar-navigation"
              aria-expanded={!collapsed}
              title={collapsed ? toggleLabel : undefined}
              onClick={onToggle}
              className={cn(
                "flex w-full cursor-pointer items-center gap-3 rounded-lg py-3 text-sm font-semibold text-[#200162] transition-colors hover:bg-violet-100 focus-visible:outline-2 focus-visible:outline-violet-500",
                collapsed ? "justify-center" : "px-3",
              )}
            >
              <ToggleIcon className="size-5" aria-hidden="true" />
              <span className={collapsed ? "sr-only" : undefined}>
                {toggleLabel}
              </span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
