import { BookOpen, Flame, Zap, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";

import { FeedWrapper } from "@/components/feed-wrapper";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";

export const metadata: Metadata = { title: "Profile | Vocablese" };

/** Display an unavailable value until the statistic has a data source. */
function Statistic({
  label,
  icon: Icon,
}: {
  label: string;
  icon: LucideIcon;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <dt className="text-sm font-bold text-muted-foreground">
        <span className="mb-3 flex w-fit rounded-xl bg-accent p-2.5 text-[color:var(--mode-action)]">
          <Icon aria-hidden="true" className="size-5" />
        </span>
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
    <div className="mx-auto grid w-full max-w-5xl items-start gap-4 px-4 py-6 sm:px-6 sm:py-8 xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)]">
      <SetPageTitle title="Profile" />
      <section aria-labelledby="statistics-title" className="min-w-0">
        <h1 id="statistics-title" className="mb-6 text-3xl font-black sm:text-4xl">
          Statistics
        </h1>
        <dl className="grid gap-3 sm:grid-cols-3 lg:gap-4">
          <Statistic label="Vocabulary" icon={BookOpen} />
          <Statistic label="Total XP" icon={Zap} />
          <Statistic label="Longest Streak" icon={Flame} />
        </dl>
      </section>
      <aside aria-label="Profile feedback" className="hidden min-w-0 xl:block">
        <FeedWrapper statusFor="/profile" />
      </aside>
    </div>
  );
}
