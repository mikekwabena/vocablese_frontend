"use client";

import {
  MOBILE_NAVIGATION_PATHS,
  requiresLearnedVocabulary,
  SIDEBAR_NAVIGATION_ITEMS,
} from "@/app/constants/modes-constants";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { SidebarItem } from "@/components/navigation/sidebarItem";

const mobileItems = MOBILE_NAVIGATION_PATHS.flatMap((href) =>
  SIDEBAR_NAVIGATION_ITEMS.filter((item) => item.href === href),
);

/** Keep the primary destinations in an evenly spaced mobile icon bar. */
export function MobileNavigation() {
  const { vocabularyModesAvailable } = useLearningLanguages();

  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-50 flex h-[var(--learning-bottom-nav-height)] justify-center border-t border-sidebar-border bg-sidebar px-2 pb-[env(safe-area-inset-bottom)] text-sidebar-foreground lg:hidden"
    >
      <div className="grid w-full max-w-lg grid-cols-6 items-center justify-items-center">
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
      </div>
    </nav>
  );
}
