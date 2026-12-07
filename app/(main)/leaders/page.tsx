import type { Metadata } from "next";

import { LEADERS_PATH } from "@/app/constants/modes-constants";
import { FeedWrapper } from "@/components/feed-wrapper";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";

export const metadata: Metadata = { title: "Leaderboards | Vocablese" };

export default function LeaderboardsPage() {
  return (
    <div className="mx-auto grid w-full max-w-[105rem] items-start gap-4 px-4 py-6 sm:px-6 sm:py-8 xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)]">
      <SetPageTitle title="Leaderboards" />
      <aside
        aria-label="Leaderboards feedback"
        className="hidden min-w-0 xl:col-start-2 xl:block"
      >
        <FeedWrapper statusFor={LEADERS_PATH} />
      </aside>
    </div>
  );
}
