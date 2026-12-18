"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { MAP_COURSES } from "@/app/constants/languages-map";
import {
  PROFILE_SOCIAL_PLACEHOLDERS,
  SHOP_HEART_REFILL,
  TRAIN_REVIEW_DAILY_QUESTS,
} from "@/app/constants/modes-constants";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { useSectionNavigation } from "@/app/providers/section-navigation-provider";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Gem,
  Heart,
  Layers,
  MailPlus,
  Search,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { HeartRegenerationTimer, Promo, QuickShop } from "@/components/promo";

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

/** Include the viewport and its independently scrollable panels. */
function getLearningScrollAreas(viewport: HTMLDivElement) {
  return [
    viewport,
    ...viewport.querySelectorAll<HTMLElement>("[data-learning-scroll]"),
  ];
}

/** Keep a learning section within the viewport and reset its scrollable areas. */
export function LearningViewport({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const container = viewport.current;
    if (!container) return;

    const updateVisibility = () => {
      setShowBackToTop(
        getLearningScrollAreas(container).some((area) => area.scrollTop > 0),
      );
    };

    const observer = new MutationObserver(updateVisibility);
    observer.observe(container, {
      subtree: true,
      childList: true,
      attributeFilter: ["hidden"],
    });
    container.addEventListener("scroll", updateVisibility, true);
    updateVisibility();

    return () => {
      observer.disconnect();
      container.removeEventListener("scroll", updateVisibility, true);
    };
  }, []);

  function scrollToTop() {
    const container = viewport.current;
    if (!container) return;

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? "instant"
      : "smooth";
    for (const area of getLearningScrollAreas(container)) {
      if (area.scrollTop > 0) area.scrollTo({ top: 0, behavior });
    }
  }

  return (
    <div className="relative h-[calc(100dvh-3rem)] w-full lg:h-[calc(100dvh-5rem)]">
      <div ref={viewport} className="scrollbar-hide h-full overflow-y-auto">
        {children}
      </div>
      {showBackToTop && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 mx-auto grid max-w-[105rem] gap-4 px-3 sm:px-6 lg:px-8 xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)]">
          <button
            type="button"
            aria-label="Back to top"
            title="Back to top"
            onClick={scrollToTop}
            className="pointer-events-auto mr-3 grid size-11 cursor-pointer place-items-center justify-self-end rounded-full bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)] shadow-sm hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowUp aria-hidden="true" className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}

/** Shared feed layout and status header for supported learning pages. */
type FeedWrapperProps = {
  children?: ReactNode;
  showStatus?: boolean;
  showPremiumPromo?: boolean;
};

export const FeedWrapper = ({
  children,
  showStatus = false,
  showPremiumPromo = false,
}: FeedWrapperProps) => (
  <div className="relative top-0 flex-1 pb-10">
    {showStatus && (
      <div className="mb-4 hidden xl:grid xl:gap-4">
        <Card className="rounded-2xl border border-border py-3 shadow-sm ring-0">
          <LearningStatus />
        </Card>
        {showPremiumPromo && <LearningPremiumPromo />}
      </div>
    )}
    {children}
  </div>
);

/** Pick the next offer using the user's currently active Premium tiers. */
function LearningPremiumPromo() {
  const { masterUser } = useMasterUser();
  const { isPremium, hasPathways } = masterUser;

  if (!isPremium) return <Promo offer="pro" />;
  return <Promo offer={hasPathways ? "boosters" : "pathways"} />;
}

/** Keep the status controls the same size and give each the same hover surface. */
const statusControlClass =
  "flex h-8 w-full min-w-0 items-center justify-center gap-1 rounded-md px-1 group-hover:bg-accent sm:gap-2";

/** The active course is selectable from any shared status header. */
function LearningLanguageMenu() {
  const { active, added, switchTo } = useLearningLanguages();
  const navigation = useSectionNavigation();
  const courses = MAP_COURSES.filter(({ code }) => added.includes(code));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        aria-label={`Change learning language, current language ${active.label}`}
        className={`${statusControlClass} cursor-pointer focus-visible:outline-2 focus-visible:outline-ring`}
      >
        <Image
          src={active.flagSrc}
          alt=""
          width={24}
          height={18}
          className="h-auto w-5 shrink-0 rounded-xs sm:w-6"
        />
        <span className="truncate uppercase">{active.abbreviation}</span>
        <ChevronDown aria-hidden="true" className="size-3 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="learning-app min-w-36 border border-border"
      >
        <DropdownMenuRadioGroup
          aria-label="Added learning languages"
          value={active.code}
          onValueChange={(code) => {
            const course = courses.find((item) => item.code === code);
            if (!course || course.code === active.code) return;

            const changeLanguage = () => switchTo(course.code);
            if (!navigation?.intercept(changeLanguage)) changeLanguage();
          }}
        >
          {courses.map((course) => (
            <DropdownMenuRadioItem
              key={course.code}
              value={course.code}
              label={course.label}
              aria-label={course.label}
              closeOnClick
              className="min-h-9 gap-2 font-bold"
            >
              <Image
                src={course.flagSrc}
                alt=""
                width={24}
                height={18}
                className="h-auto w-5 shrink-0 rounded-xs"
              />
              <span className="uppercase">{course.abbreviation}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Select an added course from the Profile language tiles. */
export function LearningLanguageTiles() {
  const { active, added, switchTo } = useLearningLanguages();
  const courses = MAP_COURSES.filter(({ code }) => added.includes(code));

  return (
    <ul className="flex flex-wrap gap-3 sm:gap-4">
      {courses.map(({ code, label, flagSrc }) => {
        const isActive = active.code === code;

        return (
          <li key={code}>
            <button
              type="button"
              aria-pressed={isActive}
              onClick={() => switchTo(code)}
              className="relative flex aspect-square w-27 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-[color:var(--mode-border)] bg-card p-2 text-sm font-extrabold hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-accent sm:w-32"
            >
              {isActive && (
                <span className="absolute top-2 right-2 rounded-full bg-green-700 p-0.5 text-white">
                  <Check
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={3}
                  />
                </span>
              )}
              <Image
                src={flagSrc}
                alt=""
                width={48}
                height={36}
                className="h-auto w-12 rounded-md"
              />
              {label}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function LearningStatus() {
  const { masterUser } = useMasterUser();
  const { lives, gems, isPremium, nextHeartAt } = masterUser;
  const regenerating =
    !isPremium &&
    lives < SHOP_HEART_REFILL.regenerationCap &&
    nextHeartAt !== null;
  const [shop, setShop] = useState<"hearts" | "gems" | null>(null);

  return (
    <dl
      aria-label="Learning status"
      className="grid grid-cols-3 text-xs font-extrabold tabular-nums sm:text-sm"
    >
      <div className="flex min-w-0 items-center px-1 sm:px-2">
        <dt className="sr-only">Learning language</dt>
        <dd className="group w-full min-w-0">
          <LearningLanguageMenu />
        </dd>
      </div>
      <div className="flex min-w-0 items-center px-1 sm:px-2">
        <dt className="sr-only">Lives</dt>
        <dd className="group w-full min-w-0">
          <button
            type="button"
            onClick={() => setShop("hearts")}
            aria-label={`Lives: ${masterUser.isPremium ? "unlimited" : lives}, open quick shop`}
            className={cn(
              statusControlClass,
              "cursor-pointer focus-visible:outline-2 focus-visible:outline-ring",
              regenerating && "sm:gap-1",
            )}
          >
            <Heart
              className="size-5 shrink-0 fill-destructive text-destructive"
              aria-hidden="true"
            />
            {masterUser.isPremium ? "∞" : lives}
            {regenerating && nextHeartAt !== null && (
              <HeartRegenerationTimer nextHeartAt={nextHeartAt} />
            )}
          </button>
        </dd>
      </div>
      <div className="flex min-w-0 items-center px-1 sm:px-2">
        <dt className="sr-only">Diamonds</dt>
        <dd className="group w-full min-w-0">
          <button
            type="button"
            onClick={() => setShop("gems")}
            aria-label={`Gems: ${numberFormat.format(gems)}, open quick shop`}
            className={`${statusControlClass} cursor-pointer focus-visible:outline-2 focus-visible:outline-ring`}
          >
            <Gem
              className="size-5 shrink-0 fill-sky-200 text-sky-700 dark:fill-sky-950 dark:text-sky-300"
              aria-hidden="true"
            />
            {numberFormat.format(gems)}
          </button>
        </dd>
      </div>
      {shop && <QuickShop initialTab={shop} onClose={() => setShop(null)} />}
    </dl>
  );
}

/** Display goal or quest progress in the shared learning feed style. */
export function QuestProgressCard({
  title,
  quests,
  showDividers = true,
}: {
  title: string;
  showDividers?: boolean;
  quests: readonly {
    label: string;
    current: number;
    target: number;
    icon: LucideIcon;
  }[];
}) {
  const headingId = useId();

  return (
    <Card
      role="region"
      aria-labelledby={headingId}
      className="gap-3 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-5"
    >
      <h2 id={headingId} className="text-xl font-extrabold">
        {title}
      </h2>
      <ul className={showDividers ? "divide-y divide-border" : undefined}>
        {quests.map(({ label, current, target, icon: Icon }) => (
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

/** Shared daily quest card used by the training and shop feeds. */
export function DailyQuestsCard() {
  return (
    <QuestProgressCard
      title="Daily quests"
      quests={TRAIN_REVIEW_DAILY_QUESTS}
      showDividers={false}
    />
  );
}

/** Show the selected placeholder social list and pending friend actions. */
export function ProfileSocialPanels() {
  const [list, setList] =
    useState<keyof typeof PROFILE_SOCIAL_PLACEHOLDERS>("following");

  return (
    <div className="flex flex-col gap-4">
      <Card className="gap-0 rounded-2xl border border-border p-0 shadow-sm ring-0">
        <div
          role="group"
          aria-label="Profile connections"
          className="grid grid-cols-2 border-b border-border"
        >
          {(["following", "followers"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={list === option}
              onClick={() => setList(option)}
              className="cursor-pointer rounded-t-xl border-b-2 border-transparent px-2 py-3 text-sm font-extrabold uppercase hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring aria-pressed:border-[color:var(--mode-action)] aria-pressed:text-[color:var(--mode-action)]"
            >
              {option}
            </button>
          ))}
        </div>
        <ul aria-label={list} className="flex flex-col gap-4 p-4 sm:p-5">
          {PROFILE_SOCIAL_PLACEHOLDERS[list].map(({ name, xp }) => (
            <li key={name} className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-lg font-extrabold text-accent-foreground"
              >
                {name.charAt(0)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-extrabold">{name}</p>
                <p className="text-sm text-muted-foreground">
                  {numberFormat.format(xp)} XP
                </p>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          disabled
          className="flex w-full items-center justify-between gap-2 border-t border-border px-4 py-3 font-bold text-muted-foreground sm:px-5"
        >
          View more
          <ChevronRight aria-hidden="true" className="size-5 shrink-0" />
        </button>
      </Card>
      <Card className="gap-3 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-5">
        <h2 className="text-xl font-extrabold">Add friends</h2>
        <button
          type="button"
          disabled
          className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left font-bold"
        >
          <Search
            aria-hidden="true"
            className="size-8 shrink-0 text-[color:var(--mode-action)]"
          />
          <span className="flex-1">Find friends</span>
          <ChevronRight
            aria-hidden="true"
            className="size-5 shrink-0 text-muted-foreground"
          />
        </button>
        <button
          type="button"
          disabled
          className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left font-bold"
        >
          <MailPlus
            aria-hidden="true"
            className="size-8 shrink-0 text-[color:var(--mode-action)]"
          />
          <span className="flex-1">Invite friends</span>
          <ChevronRight
            aria-hidden="true"
            className="size-5 shrink-0 text-muted-foreground"
          />
        </button>
      </Card>
    </div>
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
    <aside aria-label="Learning feed" className="hidden min-w-0 pt-4 xl:block">
      <FeedWrapper showStatus showPremiumPromo>
        <div className="flex flex-col gap-4">
          <QuestProgressCard title="Daily Goals" quests={dailyGoals} />
          <Leaderboard />
        </div>
      </FeedWrapper>
    </aside>
  );
}
