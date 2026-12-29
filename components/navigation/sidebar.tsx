import {
  DASHBOARD_PATH,
  requiresLearnedVocabulary,
  SIDEBAR_NAVIGATION_ITEMS,
  VOCA_PATH,
} from "@/app/constants/modes-constants";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import { cn } from "@/lib/utils";
import { CircleArrowLeft, CircleArrowRight, CodeXml } from "lucide-react";
import Image from "next/image";

import miniLogo from "@/public/images/logo/v2/app-icon-and-favicon/Vocablese cockatoo on purple gradient-3.png";
import { SettingsMenu } from "./settings-menu";
import { SectionLink, SidebarItem } from "./sidebarItem";

export type DevToggleProps = {
  open: boolean;
  toggle: () => void;
};

type Props = {
  className?: string;
  collapsed?: boolean;
  onToggle?: () => void;
  devToggle?: DevToggleProps;
};

export const Sidebar = ({
  className,
  collapsed = false,
  onToggle,
  devToggle,
}: Props) => {
  const { masterUser } = useMasterUser();
  const { vocabularyModesAvailable } = useLearningLanguages();
  const toggleLabel = collapsed ? "Expand menu" : "Collapse menu";
  const ToggleIcon = collapsed ? CircleArrowRight : CircleArrowLeft;

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r-2 border-sidebar-border bg-sidebar text-sidebar-foreground",
        collapsed ? "px-2" : "px-4",
        className,
      )}
    >
      <SectionLink
        href={DASHBOARD_PATH}
        aria-label="Vocablese dashboard"
        className={cn(
          "flex h-25 shrink-0 items-center pt-8 pb-7",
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
            height={67}
            alt=""
            className="h-auto dark:brightness-0 dark:invert"
          />
        )}
      </SectionLink>
      <nav
        id={onToggle ? "desktop-sidebar-navigation" : undefined}
        aria-label="Main navigation"
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto py-1"
      >
        {SIDEBAR_NAVIGATION_ITEMS.map((item) => (
          <SidebarItem
            key={item.href}
            {...item}
            collapsed={collapsed}
            disabled={
              (item.href === VOCA_PATH && !masterUser.hasPathways) ||
              (!vocabularyModesAvailable &&
                requiresLearnedVocabulary(item.href))
            }
          />
        ))}
      </nav>
      <div className="shrink-0 py-4">
        <div className="flex flex-col gap-2 border-t border-sidebar-border pt-3">
          {process.env.NODE_ENV === "development" && devToggle && (
            <button
              type="button"
              aria-expanded={devToggle.open}
              aria-controls="dev-control-window"
              title={collapsed ? "Dev" : undefined}
              onClick={devToggle.toggle}
              className={cn(
                STYLING_CLASSES.sidebarRow,
                STYLING_CLASSES.sidebarLabel,
                "cursor-pointer rounded-lg bg-accent text-accent-foreground hover:brightness-95 focus-visible:outline-2 focus-visible:outline-sidebar-ring",
                devToggle.open &&
                  "border-[color:var(--sidebar-active-border)] bg-sidebar-primary text-sidebar-primary-foreground",
                collapsed && "justify-center gap-0 px-0",
              )}
            >
              <span
                className={cn(
                  STYLING_CLASSES.sidebarIcon,
                  "grid place-items-center",
                )}
              >
                <CodeXml
                  aria-hidden="true"
                  className={STYLING_CLASSES.sidebarFooterIcon}
                />
              </span>
              <span className={collapsed ? "sr-only" : undefined}>Dev</span>
            </button>
          )}
          <SettingsMenu
            collapsed={collapsed}
            side={onToggle ? "right" : "top"}
          />
          {onToggle && (
            <button
              type="button"
              aria-controls="desktop-sidebar-navigation"
              aria-expanded={!collapsed}
              title={collapsed ? toggleLabel : undefined}
              onClick={onToggle}
              className={cn(
                "cursor-pointer rounded-lg text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring",
                STYLING_CLASSES.sidebarRow,
                STYLING_CLASSES.sidebarLabel,
                collapsed && "justify-center gap-0 px-0",
              )}
            >
              <span
                className={cn(
                  STYLING_CLASSES.sidebarIcon,
                  "grid place-items-center",
                )}
              >
                <ToggleIcon
                  className={STYLING_CLASSES.sidebarFooterIcon}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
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
