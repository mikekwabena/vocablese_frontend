"use client";

import { CodeXml, EllipsisVertical, Settings } from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  MOBILE_NAVIGATION_PATHS,
  requiresLearnedVocabulary,
  SIDEBAR_NAVIGATION_ITEMS,
  VOCA_PATH,
} from "@/app/constants/modes-constants";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { SettingsMenuItems } from "@/components/navigation/settings-menu";
import type { DevToggleProps } from "@/components/navigation/sidebar";
import { SectionLink, SidebarItem } from "@/components/navigation/sidebarItem";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const mobileItems = MOBILE_NAVIGATION_PATHS.flatMap((href) =>
  SIDEBAR_NAVIGATION_ITEMS.filter((item) => item.href === href),
);

const overflowItems = SIDEBAR_NAVIGATION_ITEMS.filter(({ href }) =>
  mobileItems.every((item) => item.href !== href),
);

/** Expose the remaining destinations and account controls from the mobile bar. */
function MobileMoreMenu({ devToggle }: { devToggle?: DevToggleProps }) {
  const pathname = usePathname();
  const { masterUser } = useMasterUser();
  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const active = overflowItems.some(({ href }) => isCurrent(href));

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label="More navigation options"
        data-active={active}
        className="grid size-11 max-w-full cursor-pointer place-items-center rounded-lg border-2 border-transparent text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-ring data-[active=true]:border-[color:var(--sidebar-active-border)] data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground data-popup-open:bg-sidebar-accent"
      >
        <EllipsisVertical aria-hidden="true" className="size-6" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="end"
        sideOffset={8}
        className="learning-app w-48 rounded-xl lg:hidden"
      >
        {overflowItems.map(({ href, label, iconSrc }) => {
          const disabled = href === VOCA_PATH && !masterUser.hasPathways;
          const current = isCurrent(href);
          return (
            <DropdownMenuItem
              key={href}
              disabled={disabled}
              label={label}
              render={
                disabled ? undefined : (
                  <SectionLink
                    href={href}
                    aria-current={current ? "page" : undefined}
                  />
                )
              }
              className="min-h-10 gap-2 px-2 font-semibold aria-[current=page]:bg-sidebar-primary aria-[current=page]:text-sidebar-primary-foreground data-disabled:grayscale"
            >
              <Image
                src={iconSrc}
                alt=""
                width={28}
                height={28}
                className="size-7 shrink-0"
              />
              {label}
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="min-h-10 gap-2 px-2 font-semibold">
            <Settings aria-hidden="true" className="size-5" />
            Settings
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            side="top"
            align="end"
            sideOffset={8}
            className="learning-app w-44 lg:hidden"
          >
            <SettingsMenuItems />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        {process.env.NODE_ENV === "development" && devToggle && (
          <DropdownMenuItem
            aria-controls={devToggle.open ? "dev-control-window" : undefined}
            onClick={devToggle.toggle}
            className="min-h-10 gap-2 px-2 font-semibold"
          >
            <CodeXml aria-hidden="true" className="size-5" />
            Dev
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Keep the primary destinations in an evenly spaced mobile icon bar. */
export function MobileNavigation({
  devToggle,
}: {
  devToggle?: DevToggleProps;
}) {
  const { vocabularyModesAvailable } = useLearningLanguages();

  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-50 flex h-[var(--learning-bottom-nav-height)] justify-center border-t border-sidebar-border bg-sidebar px-1 pb-[env(safe-area-inset-bottom)] text-sidebar-foreground lg:hidden"
    >
      <div className="grid w-full max-w-lg grid-cols-7 items-center justify-items-center">
        {mobileItems.map((item) => (
          <SidebarItem
            key={item.href}
            {...item}
            compact
            disabled={
              !vocabularyModesAvailable && requiresLearnedVocabulary(item.href)
            }
          />
        ))}
        <MobileMoreMenu devToggle={devToggle} />
      </div>
    </nav>
  );
}
