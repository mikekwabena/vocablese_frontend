"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { LOCAL_PRACTICE_LEARNER_ID } from "@/app/constants/game-constants";
import { DEFAULT_LEARNING_COURSE, MAP_COURSES, STARTER_LEARNING_COURSES, type MapCourse } from "@/app/constants/languages-map";
import { LEARNING_STATUS_PLACEHOLDERS } from "@/app/constants/modes-constants";
import type { WordStack } from "@/app/types/global.types";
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
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  Gem,
  Heart,
  Layers,
} from "lucide-react";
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

/** Keep the prototype language selections for the current app session. */
type StackUpdate = Pick<WordStack, "name" | "entries">;

type LearningLanguages = {
  active: MapCourse;
  added: MapCourse["code"][];
  add: (code: MapCourse["code"]) => void;
  remove: (code: MapCourse["code"]) => void;
  switchTo: (code: MapCourse["code"]) => void;
  customStacks: readonly WordStack[];
  createStack: (language: WordStack["languages"][0]) => string;
  updateStack: (id: string, update: (stack: WordStack) => StackUpdate) => void;
  deleteStack: (id: string) => void;
  lives: number;
  diamonds: number;
};

const LearningLanguagesContext = createContext<LearningLanguages | null>(null);

export function LearningLanguagesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [{ activeCode, added }, setSelection] = useState<{
    activeCode: MapCourse["code"];
    added: MapCourse["code"][];
  }>({
    activeCode: DEFAULT_LEARNING_COURSE,
    added: [...STARTER_LEARNING_COURSES],
  });
  const active =
    MAP_COURSES.find(({ code }) => code === activeCode) ?? MAP_COURSES[0];
  const [customStacks, setCustomStacks] = useState<WordStack[]>([]);
  const nextStackNumber = useRef(1);

  function add(code: MapCourse["code"]) {
    setSelection((current) =>
      current.added.includes(code)
        ? current
        : { ...current, added: [...current.added, code] },
    );
  }

  function remove(code: MapCourse["code"]) {
    setSelection((current) => {
      if (current.added.length < 2 || !current.added.includes(code))
        return current;
      const remaining = current.added.filter((item) => item !== code);
      return {
        added: remaining,
        activeCode:
          current.activeCode === code ? remaining[0] : current.activeCode,
      };
    });
  }

  function switchTo(code: MapCourse["code"]) {
    if (code === activeCode || !added.includes(code)) return;
    setSelection((current) =>
      current.added.includes(code) ? { ...current, activeCode: code } : current,
    );
  }

  /** Keep learner-created stacks scoped to this app session and language pair. */
  function createStack(language: WordStack["languages"][0]) {
    const number = nextStackNumber.current++;
    const stack: WordStack = {
      id: `stack-custom-${number}`,
      learnerId: LOCAL_PRACTICE_LEARNER_ID,
      name: `Custom ${number}`,
      stackSize: 0,
      languages: [language, "en"],
      entries: [],
    };
    setCustomStacks((current) => [...current, stack]);
    return stack.id;
  }

  function updateStack(id: string, update: (stack: WordStack) => StackUpdate) {
    setCustomStacks((current) =>
      current.map((stack) => {
        if (stack.id !== id) return stack;
        const changes = update(stack);
        return { ...stack, ...changes, stackSize: changes.entries.length };
      }),
    );
  }

  function deleteStack(id: string) {
    setCustomStacks((current) => current.filter((stack) => stack.id !== id));
  }

  return (
    <LearningLanguagesContext.Provider
      value={{
        active,
        added,
        add,
        remove,
        switchTo,
        customStacks,
        createStack,
        updateStack,
        deleteStack,
        ...LEARNING_STATUS_PLACEHOLDERS,
      }}
    >
      {children}
    </LearningLanguagesContext.Provider>
  );
}

export function useLearningLanguages() {
  const selection = useContext(LearningLanguagesContext);
  if (!selection) throw new Error("Learning status requires LearningLanguagesProvider.");
  return selection;
}

/** Shared feed layout and status header for supported learning pages. */
type FeedWrapperProps = {
  children?: ReactNode;
  showStatus?: boolean;
};

export const FeedWrapper = ({ children, showStatus = false }: FeedWrapperProps) => (
  <div className="relative top-0 flex-1 pb-10">
    {showStatus && (
      <div className="hidden xl:block">
        <Card className="mb-4 rounded-2xl border border-border py-3 shadow-sm ring-0">
          <LearningStatus />
        </Card>
      </div>
    )}
    {children}
  </div>
);

/** The active course is selectable from any shared status header. */
function LearningLanguageMenu() {
  const { active, added, switchTo } = useLearningLanguages();
  const courses = MAP_COURSES.filter(({ code }) => added.includes(code));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        aria-label={"Change learning language, current language " + active.label}
        className="flex min-h-8 w-full min-w-0 cursor-pointer items-center justify-center gap-1 rounded-md px-1 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring sm:gap-2"
      >
        <Image src={active.flagSrc} alt="" width={24} height={18} className="h-auto w-5 shrink-0 rounded-xs sm:w-6" />
        <span className="truncate">{active.label}</span>
        <ChevronDown aria-hidden="true" className="size-3 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="learning-app min-w-36 border border-border">
        <DropdownMenuRadioGroup
          aria-label="Added learning languages"
          value={active.code}
          onValueChange={(code) => {
            const course = courses.find((item) => item.code === code);
            if (course) switchTo(course.code);
          }}
        >
          {courses.map((course) => (
            <DropdownMenuRadioItem key={course.code} value={course.code} closeOnClick className="min-h-9 gap-2 font-bold">
              <Image src={course.flagSrc} alt="" width={24} height={18} className="h-auto w-5 shrink-0 rounded-xs" />
              {course.label}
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
  const { lives, diamonds } = useLearningLanguages();

  return (
    <dl
      aria-label="Learning status"
      className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,0.75fr)_minmax(0,1fr)] divide-x divide-border text-xs font-extrabold tabular-nums sm:text-sm"
    >
      <div className="flex min-w-0 items-center px-1 sm:px-2">
        <dt className="sr-only">Learning language</dt>
        <dd className="w-full min-w-0">
          <LearningLanguageMenu />
        </dd>
      </div>
      <div className="flex min-w-0 items-center px-1 sm:px-2">
        <dt className="sr-only">Lives</dt>
        <dd className="flex w-full items-center justify-center gap-1 sm:gap-2">
          <Heart
            className="size-5 shrink-0 fill-destructive text-destructive"
            aria-hidden="true"
          />
          {lives}
        </dd>
      </div>
      <div className="flex min-w-0 items-center px-1 sm:px-2">
        <dt className="sr-only">Diamonds</dt>
        <dd className="flex w-full items-center justify-center gap-1 sm:gap-2">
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
      <FeedWrapper showStatus>
        <div className="flex flex-col gap-4">
          <DailyGoals />
          <Leaderboard />
        </div>
      </FeedWrapper>
    </aside>
  );
}
