import type { Metadata } from "next";

import { DashboardPageBackground } from "@/components/dashboard/dashboard-page-background";
import { DashboardScene } from "@/components/dashboard/dashboard-scene";
import { DashboardFeed, LearningViewport } from "@/components/feed-wrapper";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";

export const metadata: Metadata = { title: "Dashboard | Vocablese" };

/** Dashboard: layered island scene beside the shared learning feed. */
export default function DashboardPage() {
  return (
    <LearningViewport>
      <SetPageTitle title="Dashboard" />
      <DashboardPageBackground />
      <div className="relative mx-auto grid min-h-full w-full max-w-6xl grid-cols-1 gap-4 px-3 pb-4 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)]">
        <div
          data-learning-scroll
          className="scrollbar-hide flex h-[calc(100dvh-var(--app-header-height)-1rem)] min-h-0 min-w-0 flex-col pt-4 xl:h-full xl:overflow-y-auto xl:overscroll-contain"
        >
          <DashboardScene />
        </div>
        <DashboardFeed />
      </div>
    </LearningViewport>
  );
}
