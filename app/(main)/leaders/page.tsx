import type { Metadata } from "next";

import { FeedWrapper } from "@/components/feed-wrapper";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";

export const metadata: Metadata = { title: "Leaderboards | Vocablese" };

export default function LeaderboardsPage() {
  return (
    <div className="mx-auto grid w-full max-w-6xl items-start gap-4 px-3 pt-4 pb-4 sm:px-6 sm:pb-6 lg:px-8 xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)]">
      <SetPageTitle title="Leaderboards" />
      <aside
        aria-label="Leaderboards feedback"
        className="hidden min-w-0 xl:col-start-2 xl:block"
      >
        <FeedWrapper showStatus showPremiumPromo />
      </aside>
    </div>
  );
}
