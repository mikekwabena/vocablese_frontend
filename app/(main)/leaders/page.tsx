import type { Metadata } from "next";

import { FeedWrapper, LearningViewport } from "@/components/feed-wrapper";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";

export const metadata: Metadata = { title: "Leaderboards | Vocablese" };

export default function LeaderboardsPage() {
  return (
    <LearningViewport>
      <div className="mx-auto grid min-h-full w-full max-w-6xl grid-cols-1 gap-4 px-3 pt-4 pb-16 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)]">
        <SetPageTitle title="Leaderboards" />
        <aside
          aria-label="Leaderboards feedback"
          data-learning-scroll
          className="hidden min-h-0 min-w-0 xl:col-start-2 xl:block xl:overflow-y-auto xl:overscroll-contain"
        >
          <FeedWrapper showStatus showPremiumPromo />
        </aside>
      </div>
    </LearningViewport>
  );
}
