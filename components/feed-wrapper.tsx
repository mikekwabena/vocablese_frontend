"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { MAP_COURSES } from "@/app/constants/languages-map";
import {
  PROFILE_SOCIAL_PLACEHOLDERS,
  PROFILE_VISIBLE_LANGUAGES,
  SHOP_HEART_REFILL,
  JOURNEY_DAILY_QUESTS,
} from "@/app/constants/modes-constants";
import { CLERK_ACCOUNT_APPEARANCE } from "@/app/constants/styling-constants";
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
import { UserProfile } from "@clerk/nextjs";
import { Dialog } from "radix-ui";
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
    <div className="relative h-[var(--learning-content-height)] w-full">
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

/** Square language tile shared by the Profile tiles and their dialog. */
function LanguageTile({
  course,
  active,
  onSelect,
  compactOnMobile = false,
}: {
  course: (typeof MAP_COURSES)[number];
  active: boolean;
  onSelect: () => void;
  compactOnMobile?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={
        compactOnMobile ? `${course.label} (${course.abbreviation})` : undefined
      }
      onClick={onSelect}
      className="relative flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-[color:var(--mode-border)] bg-card p-1.5 text-xs font-extrabold hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-accent sm:gap-2 sm:p-2 sm:text-sm"
    >
      {active && (
        <span className="absolute top-1.5 right-1.5 rounded-full bg-green-700 p-0.5 text-white sm:top-2 sm:right-2">
          <Check
            aria-hidden="true"
            className="size-3 sm:size-4"
            strokeWidth={3}
          />
        </span>
      )}
      <Image
        src={course.flagSrc}
        alt=""
        width={48}
        height={36}
        className="h-auto w-8 rounded-md sm:w-12"
      />
      {compactOnMobile && (
        <span className="uppercase lg:hidden">{course.abbreviation}</span>
      )}
      <span
        className={cn(
          "max-w-full truncate",
          compactOnMobile && "hidden lg:block",
        )}
      >
        {course.label}
      </span>
    </button>
  );
}

/** Profile language tiles ordered by recent use, with a scrollable all-languages dialog. */
export function LearningLanguageTiles() {
  const { active, added, switchTo } = useLearningLanguages();
  const { masterUser } = useMasterUser();
  const [allOpen, setAllOpen] = useState(false);
  const lastAccessed = new Map(
    masterUser.courses.map(({ courseId, lastAccessedAt }) => [
      courseId,
      lastAccessedAt ?? 0,
    ]),
  );
  const courses = MAP_COURSES.filter(({ code }) => added.includes(code)).sort(
    (first, second) =>
      (lastAccessed.get(second.code) ?? 0) -
      (lastAccessed.get(first.code) ?? 0),
  );
  const visible = courses.slice(0, PROFILE_VISIBLE_LANGUAGES);
  const hidden = courses.length - visible.length;

  function choose(code: string) {
    if (code !== active.code) switchTo(code);
    setAllOpen(false);
  }

  return (
    <>
      <ul className="grid grid-cols-6 gap-2 sm:gap-4">
        {visible.map((course) => (
          <li key={course.code} className="min-w-0">
            <LanguageTile
              compactOnMobile
              course={course}
              active={course.code === active.code}
              onSelect={() => choose(course.code)}
            />
          </li>
        ))}
        {hidden > 0 && (
          <li className="min-w-0">
            <button
              type="button"
              aria-label={`Show all ${courses.length} languages`}
              onClick={() => setAllOpen(true)}
              className="grid aspect-square w-full cursor-pointer place-items-center rounded-2xl border border-[color:var(--mode-border)] bg-card text-sm font-extrabold hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-base"
            >
              +{hidden}...
            </button>
          </li>
        )}
      </ul>
      <Dialog.Root open={allOpen} onOpenChange={setAllOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[130] bg-[#241145]/50" />
          <Dialog.Content
            aria-describedby={undefined}
            className="learning-app fixed top-1/2 left-1/2 z-[140] grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-3xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] p-5 text-foreground shadow-xl"
          >
            <Dialog.Title className="text-xl font-black sm:text-2xl">
              Languages
            </Dialog.Title>
            <ul className="scrollbar-hide grid max-h-[60dvh] grid-cols-3 gap-3 overflow-y-auto overscroll-contain p-1 sm:grid-cols-4">
              {courses.map((course) => (
                <li key={course.code} className="min-w-0">
                  <LanguageTile
                    course={course}
                    active={course.code === active.code}
                    onSelect={() => choose(course.code)}
                  />
                </li>
              ))}
            </ul>
            <Dialog.Close asChild>
              <button
                type="button"
                className="justify-self-end rounded-xl border border-[color:var(--mode-action)] px-4 py-2 text-sm font-extrabold text-[color:var(--mode-action)] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Close
              </button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

const profileJoinFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** Profile main column: account header card, content and the Clerk account screen. */
export function ProfileMainColumn({ children }: { children: ReactNode }) {
  const { masterUser } = useMasterUser();
  const { clerk } = masterUser;
  const [editing, setEditing] = useState(false);
  const joined =
    clerk.dateJoined === null
      ? null
      : profileJoinFormat.format(clerk.dateJoined);

  if (editing) {
    return (
      <div className="grid min-w-0 gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-black sm:text-2xl">Account</h2>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-xl border border-[color:var(--mode-action)] px-4 py-2 text-sm font-extrabold text-[color:var(--mode-action)] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Back to profile
          </button>
        </div>
        <div className="min-w-0">
          <UserProfile routing="hash" appearance={CLERK_ACCOUNT_APPEARANCE} />
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-w-0 gap-4">
      <section
        aria-label="Profile account"
        className="relative grid justify-items-center gap-2 rounded-2xl border border-[color:var(--mode-border)] bg-card px-4 py-6 text-center sm:px-6 sm:py-8"
      >
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="absolute top-4 right-4 rounded-xl border border-[color:var(--mode-action)] px-4 py-2 text-sm font-extrabold text-[color:var(--mode-action)] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:top-6 sm:right-6"
        >
          Edit
        </button>
        {clerk.avatarUrl ? (
          <Image
            src={clerk.avatarUrl}
            alt=""
            width={96}
            height={96}
            sizes="96px"
            className="size-20 rounded-full object-cover sm:size-24"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-20 place-items-center rounded-full bg-accent text-2xl font-black text-accent-foreground sm:size-24 sm:text-3xl"
          >
            {clerk.displayName.charAt(0).toUpperCase()}
          </span>
        )}
        <h2 className="mt-1 text-2xl font-black sm:text-3xl">
          {clerk.displayName}
        </h2>
        <p className="font-bold text-muted-foreground">
          {clerk.username ? `@${clerk.username}` : "No username"}
        </p>
        <p className="text-sm font-bold text-muted-foreground">
          Date joined {joined ?? "—"}
        </p>
      </section>
      {children}
    </div>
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
      quests={JOURNEY_DAILY_QUESTS}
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
      aria-labelledby="dashboard-leaderboard"
      className="gap-3 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-5"
    >
      <div>
        <h2 id="dashboard-leaderboard" className="text-xl font-extrabold">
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
      data-learning-scroll
      className="hidden min-w-0 pt-4 xl:block xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
    >
      <FeedWrapper showStatus showPremiumPromo>
        <div className="flex flex-col gap-4">
          <QuestProgressCard title="Daily Goals" quests={dailyGoals} />
          <Leaderboard />
        </div>
      </FeedWrapper>
    </aside>
  );
}
