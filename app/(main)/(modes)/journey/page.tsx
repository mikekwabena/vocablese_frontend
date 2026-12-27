"use client";

import Image from "next/image";

import { dashboardArtworkPath } from "@/app/constants/dashboard-constants";
import {
  JOURNEY_LANDSCAPE,
  JOURNEY_V2_ARTWORK,
} from "@/app/constants/game-constants";
import { useDashboardScene } from "@/app/providers/dashboard-scene-provider";
import { DashboardPageBackground } from "@/components/dashboard/dashboard-page-background";
import { DailyQuestsCard, FeedWrapper } from "@/components/feed-wrapper";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";

/** Show the original Journey landscape in the shared learning-page layout. */
export default function JourneyPage() {
  const { journeyBackground } = useDashboardScene();
  const artwork =
    journeyBackground === null
      ? JOURNEY_LANDSCAPE
      : dashboardArtworkPath("terrain", journeyBackground);

  return (
    <div className="relative isolate min-h-[calc(100dvh-var(--app-header-height))]">
      <SetPageTitle title="Journey" />
      <DashboardPageBackground
        page="journey"
        defaultArtwork={JOURNEY_V2_ARTWORK.page}
      />

      <div className="relative mx-auto grid w-full max-w-[105rem] items-start gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)]">
        <section
          aria-label="Journey"
          className="relative h-[calc(100dvh-var(--app-header-height)-2rem)] min-w-0 overflow-hidden rounded-2xl border border-border bg-card"
        >
          <Image
            src={artwork}
            alt=""
            fill
            sizes="(min-width: 1280px) 55vw, 100vw"
            className="pointer-events-none object-cover"
          />
        </section>

        <aside
          data-learning-scroll
          aria-label="Training feedback"
          className="scrollbar-hide hidden max-h-[calc(100dvh-var(--app-header-height)-2rem)] min-w-0 overflow-y-auto xl:block"
        >
          <FeedWrapper showStatus showPremiumPromo>
            <DailyQuestsCard />
          </FeedWrapper>
        </aside>
      </div>
    </div>
  );
}
