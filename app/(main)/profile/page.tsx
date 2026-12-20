import { BookOpen, Flame, Zap, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";

import { LANGUAGES_PATH } from "@/app/constants/languages-map";
import {
  FeedWrapper,
  LearningLanguageTiles,
  LearningViewport,
  ProfileMainColumn,
  ProfileSocialPanels,
} from "@/components/feed-wrapper";
import { ProfileUpgradeBanner, CreditsBalanceCard } from "@/components/promo";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";

export const metadata: Metadata = { title: "Profile | Vocablese" };

const poppins = Poppins({
  subsets: ["latin"],
  weight: "900",
  display: "swap",
});

/** Display an unavailable value until the statistic has a data source. */
function Statistic({ label, icon: Icon }: { label: string; icon: LucideIcon }) {
  return (
    <div className="min-w-0 rounded-2xl border border-[color:var(--mode-border)] bg-card p-4 text-center sm:p-5">
      <dt className="text-sm font-bold sm:text-base">
        <Icon aria-hidden="true" className="mx-auto mb-3 size-8" />
        {label}
      </dt>
      <dd className="mt-1 wrap-anywhere text-3xl font-black tabular-nums">
        <span aria-hidden="true">—</span>
        <span className="sr-only">Unavailable</span>
      </dd>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <LearningViewport>
      <div className="mx-auto grid min-h-full w-full max-w-6xl grid-cols-1 gap-4 px-3 pt-4 pb-16 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)]">
        <SetPageTitle title="Profile" />
        <section
          aria-label="Profile content"
          data-learning-scroll
          className="scrollbar-hide min-w-0 xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
        >
          <h1 className="sr-only">Profile</h1>
          <ProfileMainColumn>
            <section
              aria-labelledby="profile-languages-title"
              className="min-w-0 rounded-2xl border border-[color:var(--mode-border)] bg-card p-4 sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2
                  id="profile-languages-title"
                  className="text-2xl font-black sm:text-3xl"
                >
                  Languages
                </h2>
                <Link
                  href={LANGUAGES_PATH}
                  aria-label="View all languages"
                  className="shrink-0 rounded-xl border border-[color:var(--mode-action)] px-3 py-2 text-sm font-extrabold text-[color:var(--mode-action)] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  View all
                </Link>
              </div>
              <LearningLanguageTiles />
            </section>
            <ProfileUpgradeBanner headingClassName={poppins.className} />
            <CreditsBalanceCard />
            <section
              aria-labelledby="statistics-title"
              className="min-w-0 rounded-2xl border border-[color:var(--mode-border)] bg-card p-4 sm:p-6"
            >
              <h2
                id="statistics-title"
                className="mb-4 text-2xl font-black sm:text-3xl"
              >
                Statistics
              </h2>
              <dl className="grid gap-3 min-[480px]:grid-cols-3">
                <Statistic label="Vocabulary" icon={BookOpen} />
                <Statistic label="Total XP" icon={Zap} />
                <Statistic label="Longest Streak" icon={Flame} />
              </dl>
            </section>
          </ProfileMainColumn>
        </section>
        <aside
          aria-label="Profile feedback"
          data-learning-scroll
          className="hidden min-h-0 min-w-0 xl:block xl:overflow-y-auto xl:overscroll-contain"
        >
          <FeedWrapper showStatus>
            <ProfileSocialPanels />
          </FeedWrapper>
        </aside>
      </div>
    </LearningViewport>
  );
}
