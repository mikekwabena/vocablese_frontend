import {
  DASHBOARD_PATH,
  LEARNING_STATUS_LANGUAGES,
  LEARNING_STATUS_PLACEHOLDERS,
} from "@/app/constants/modes-constants";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { BookOpen, Clock3, Gem, Heart, Layers } from "lucide-react";
import Image from "next/image";

/** Placeholder progress and leaderboard data for the dashboard feed. */
const dailyGoals = [
  { label: "Learn 5 words", current: 2, target: 5, icon: BookOpen },
  { label: "Play 1 Card Matcher round", current: 0, target: 1, icon: Layers },
  { label: "Practise for 10 minutes", current: 6, target: 10, icon: Clock3 },
];

const leaderboard = [
  {
    name: "Sofia",
    xp: 320,
    avatar: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  },
  {
    name: "Mateo",
    xp: 285,
    avatar:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  },
  {
    name: "You",
    xp: 240,
    avatar:
      "bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)]",
    isCurrentUser: true,
  },
];

const numberFormat = new Intl.NumberFormat("en-GB");

/** Shared feed layout and status header for supported learning pages. */
type LearningStatusPage = keyof typeof LEARNING_STATUS_LANGUAGES;

type LearningStatusLanguage = {
  label: string;
  flagSrc?: string;
};

type FeedWrapperProps = {
  children?: React.ReactNode;
  statusFor?: LearningStatusPage;
  language?: LearningStatusLanguage;
};

export const FeedWrapper = ({
  children,
  statusFor,
  language,
}: FeedWrapperProps) => {
  return (
    <div className="flex-1 relative top-0 pb-10">
      {statusFor && (
        <Card className="mb-4 rounded-2xl border border-border py-3 shadow-sm ring-0">
          <LearningStatus page={statusFor} language={language} />
        </Card>
      )}
      {children}
    </div>
  );
};

export function LearningStatus({
  page,
  language = LEARNING_STATUS_LANGUAGES[page],
}: {
  page: LearningStatusPage;
  language?: LearningStatusLanguage;
}) {
  const { label, flagSrc } = language;
  const { lives, diamonds } = LEARNING_STATUS_PLACEHOLDERS;

  return (
    <dl
      aria-label="Learning status"
      className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,0.75fr)_minmax(0,1fr)] divide-x divide-border text-xs font-extrabold tabular-nums sm:text-sm"
    >
      <div className="min-w-0 px-1 sm:px-2">
        <dt className="sr-only">Learning language</dt>
        <dd className="flex items-center justify-center gap-1 sm:gap-2">
          {flagSrc && (
            <Image
              src={flagSrc}
              alt=""
              width={24}
              height={18}
              className="h-auto w-5 shrink-0 rounded-xs sm:w-6"
            />
          )}
          {label}
        </dd>
      </div>
      <div className="min-w-0 px-1 sm:px-2">
        <dt className="sr-only">Lives</dt>
        <dd className="flex items-center justify-center gap-1 sm:gap-2">
          <Heart
            className="size-5 shrink-0 fill-destructive text-destructive"
            aria-hidden="true"
          />
          {lives}
        </dd>
      </div>
      <div className="min-w-0 px-1 sm:px-2">
        <dt className="sr-only">Diamonds</dt>
        <dd className="flex items-center justify-center gap-1 sm:gap-2">
          <Gem
            className="size-5 shrink-0 fill-sky-200 text-sky-700 dark:fill-sky-950 dark:text-sky-300"
            aria-hidden="true"
          />
          {numberFormat.format(diamonds)}
        </dd>
      </div>
    </dl>
  );
}

function DailyGoals() {
  return (
    <Card
      role="region"
      aria-labelledby="journey-daily-goals"
      className="gap-3 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-5"
    >
      <h2 id="journey-daily-goals" className="text-xl font-extrabold">
        Daily Goals
      </h2>
      <ul className="divide-y divide-border">
        {dailyGoals.map(({ label, current, target, icon: Icon }) => (
          <li
            key={label}
            className="flex items-center gap-3 py-3 first:pt-1 last:pb-0"
          >
            <span
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"
              aria-hidden="true"
            >
              <Icon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-start justify-between gap-2">
                <span className="font-bold">{label}</span>
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  {current} / {target}
                </span>
              </div>
              <progress
                aria-label={label}
                max={target}
                value={current}
                className="block h-2 w-full appearance-none overflow-hidden rounded-full bg-accent [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-[color:var(--mode-action)] [&::-webkit-progress-bar]:bg-accent [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[color:var(--mode-action)]"
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Leaderboard() {
  return (
    <Card
      role="region"
      aria-labelledby="journey-leaderboard"
      className="gap-3 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-5"
    >
      <div>
        <h2 id="journey-leaderboard" className="text-xl font-extrabold">
          Leaderboard
        </h2>
        <p className="mt-1 text-muted-foreground">This week</p>
      </div>
      <ol className="divide-y divide-border">
        {leaderboard.map(({ name, xp, avatar, isCurrentUser }, index) => (
          <li
            key={name}
            className={cn(
              "flex min-w-0 items-center gap-2 px-2 py-2",
              isCurrentUser && "rounded-lg bg-accent text-accent-foreground",
            )}
          >
            <span className="w-4 shrink-0 text-center font-bold tabular-nums">
              {index + 1}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full font-extrabold",
                avatar,
              )}
            >
              {name.charAt(0)}
            </span>
            <span className="min-w-0 flex-1 font-bold">{name}</span>
            <span className="shrink-0 font-bold whitespace-nowrap tabular-nums">
              {numberFormat.format(xp)} XP
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

export function DashboardFeed() {
  return (
    <aside
      aria-label="Learning feed"
      className="hidden min-w-0 pt-4 pr-4 xl:block"
    >
      <FeedWrapper statusFor={DASHBOARD_PATH}>
        <div className="flex flex-col gap-4">
          <DailyGoals />
          <Leaderboard />
        </div>
      </FeedWrapper>
    </aside>
  );
}
