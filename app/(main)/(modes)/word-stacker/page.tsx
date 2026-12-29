"use client";

import {
  Suspense,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  ChevronRight,
  Crown,
  ImageIcon,
  LockKeyhole,
  Star,
  Trash2,
} from "lucide-react";

import { getLocalWordBank } from "@/app/constants/game-constants";
import {
  getUnlockedWordStackerLevels,
  WORD_STACKER_GROUPS,
  WORD_STACKER_DEFAULT_ISLAND_MULTIPLIER,
  WORD_STACKER_ISLAND_DEFAULTS,
  WORD_STACKER_SKYLINE_ART,
  WORD_STACKER_SKYLINE_LEVELS,
  WORD_STACKER_SKYLINE_STAR_COUNT,
  WORD_STACKER_SKYLINE_STREAK_COUNT,
  WORD_STACKER_SKYLINE_WORD_STEP,
  type WordStackerSkylineLevel,
  type WordStackerGroup,
} from "@/app/constants/languages-constants";
import { dashboardArtworkPath } from "@/app/constants/dashboard-constants";
import { WORD_STACKER_PATH } from "@/app/constants/modes-constants";
import type { MapCourse } from "@/app/constants/languages-map";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import type {
  MasterUserCourse,
  WordStack,
  WordStackEntry,
} from "@/app/types/global.types";
import { useDashboardScene } from "@/app/providers/dashboard-scene-provider";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { FeedWrapper } from "@/components/feed-wrapper";
import { SectionLink } from "@/components/navigation/sidebarItem";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import { cn } from "@/lib/utils";
import sceneStyles from "@/components/dashboard/dashboard-scene.module.css";

/** Views, vocabulary paths, and stack entries used by the preliminary builder. */
type View = "builder" | "stacks" | "viewer";
type Level = WordStackerSkylineLevel["name"];
type Bank = ReturnType<typeof getLocalWordBank>;
type StackWord = {
  entry: WordStackEntry;
  en: string;
  translation: string;
  Groups: Bank[number]["Groups"];
  level: Bank[number]["level"];
};
type VocabularyPath = {
  level: Level;
  group?: WordStackerGroup;
  subgroup?: WordStackerGroup;
};

const panelClass =
  "min-w-0 rounded-2xl border border-border p-4 shadow-sm ring-0";
const scrollPanelClass = "scrollbar-hide xl:min-h-0 xl:overflow-y-auto";
const tileClass =
  "relative flex min-w-0 flex-col items-center justify-center gap-2 rounded-xl border border-[color:var(--mode-border)] bg-card p-3 text-center font-extrabold hover:bg-accent enabled:hover:shadow-dashboard-card-hover motion-safe:transition-shadow motion-safe:duration-150 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:bg-muted disabled:text-muted-foreground disabled:opacity-65";

const displayLevels = [...WORD_STACKER_SKYLINE_LEVELS].reverse();
const slotPositions = {
  left: { className: "left-[22%]", x: 220 },
  centre: { className: "left-1/2", x: 500 },
  right: { className: "left-[78%]", x: 780 },
} as const;
const slotClass = "absolute w-[36%] -translate-x-1/2";
const layerGrid = "absolute inset-0 grid grid-rows-5";
const skylineImageSizes = "(min-width: 1280px) 65vw, 100vw";
const wordNumberFormat = new Intl.NumberFormat("en-GB");

const levels = displayLevels.map((level, row) => ({
  ...level,
  threshold: (displayLevels.length - row - 1) * WORD_STACKER_SKYLINE_WORD_STEP,
}));

/** Query parameters that open the builder, stacks or Stack Viewer view. */
const STACK_VIEW_PARAM = "view";
const STACK_ID_PARAM = "stack";

/** Open a Word Stacker view at a level, optionally in the stacks or viewer view. */
function wordStackerViewHref(level: Level, view?: View, stackId?: string) {
  const params = new URLSearchParams({ level: level.toLowerCase() });
  if (view && view !== "builder") {
    params.set(STACK_VIEW_PARAM, view);
    if (stackId) params.set(STACK_ID_PARAM, stackId);
  }
  return `${WORD_STACKER_PATH}?${params.toString()}`;
}

/** Trace a curve between the island positions in consecutive skyline rows. */
function SkylineTrail() {
  const gradientId = useId();
  const rowHeight = 300;
  const trailHeight = levels.length * rowHeight;
  const islandAnchorY = 178;

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 1000 ${trailHeight}`}
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 z-[8] h-full w-full"
    >
      <defs>
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="0"
          y2={trailHeight}
        >
          {levels.map(({ name, trailColor }, row) => (
            <stop
              key={name}
              offset={(row * rowHeight + islandAnchorY) / trailHeight}
              stopColor={trailColor}
            />
          ))}
        </linearGradient>
      </defs>
      {levels.slice(0, -1).map((level, row) => {
        const next = levels[row + 1];
        const x = slotPositions[level.slot].x;
        const nextX = slotPositions[next.slot].x;
        const y = row * rowHeight + islandAnchorY;
        const nextY = y + rowHeight;
        const middle = (y + nextY) / 2;
        return (
          <path
            key={level.name}
            d={`M ${x} ${y} C ${x} ${middle}, ${nextX} ${middle}, ${nextX} ${nextY}`}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="1 9"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

function SkylineDetails({
  level,
  learnedCount,
  unlocked,
}: {
  level: (typeof levels)[number];
  learnedCount: number;
  unlocked: boolean;
}) {
  const words = Math.min(
    WORD_STACKER_SKYLINE_WORD_STEP,
    Math.max(0, learnedCount - level.threshold),
  );

  return (
    <Card
      id="skyline-level-details"
      aria-labelledby="skyline-level-title"
      className={cn(
        "gap-3 rounded-2xl border-2 p-4 shadow-sm ring-0",
        unlocked ? level.accent : "border-neutral-400 dark:border-neutral-600",
      )}
    >
      <div aria-live="polite" className="grid gap-3">
        <h2 id="skyline-level-title" className="text-xl font-black">
          {level.name}
        </h2>
        <p className="text-sm text-muted-foreground">{level.description}</p>
        <div className="grid gap-2 text-sm font-bold">
          <div className="flex flex-wrap justify-between gap-x-2">
            <label htmlFor="skyline-word-progress">Words learned</label>
            <span className="tabular-nums">
              {wordNumberFormat.format(words)} /{" "}
              {wordNumberFormat.format(WORD_STACKER_SKYLINE_WORD_STEP)}
            </span>
          </div>
          <progress
            id="skyline-word-progress"
            max={WORD_STACKER_SKYLINE_WORD_STEP}
            value={words}
            className="h-2 w-full overflow-hidden rounded-full bg-muted accent-emerald-600 [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-emerald-600"
          />
        </div>
      </div>
      {unlocked ? (
        <Button variant="learningAction" asChild>
          <SectionLink href={wordStackerViewHref(level.name)}>
            Continue
          </SectionLink>
        </Button>
      ) : (
        <Button type="button" variant="learningAction" disabled>
          Locked until {wordNumberFormat.format(level.threshold)} words
        </Button>
      )}
    </Card>
  );
}

/** Apply the same position offsets to an island and its interaction card. */
function setSkylineSlotPosition(slot: HTMLDivElement | null, x = 0, y = 0) {
  slot?.style.setProperty("--word-stacker-slot-x", `${x}px`);
  slot?.style.setProperty("--word-stacker-slot-y", `${y}px`);
}

/** Display theme-specific art beneath the independent interaction layer. */
function Skyline({
  unlockedLevels,
  selected,
  onSelect,
}: {
  unlockedLevels: ReadonlySet<Level>;
  selected: WordStackerSkylineLevel["name"];
  onSelect: (level: WordStackerSkylineLevel["name"]) => void;
}) {
  const {
    theme,
    wordStackerSprites,
    wordStackerSpriteScale,
    wordStackerSpriteAdjustments,
    wordStackerBackground,
  } = useDashboardScene();
  const artwork = WORD_STACKER_SKYLINE_ART[theme];
  const sceneRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scene = sceneRef.current;
    if (scene) scene.scrollTop = scene.scrollHeight;
  }, []);

  useLayoutEffect(() => {
    sceneRef.current?.style.setProperty(
      "--word-stacker-sprite-scale",
      String(wordStackerSpriteScale),
    );
  }, [wordStackerSpriteScale]);

  return (
    <div
      ref={sceneRef}
      role="region"
      aria-label="Word Stacker skyline map"
      tabIndex={0}
      data-learning-scroll
      className="scrollbar-hide h-[calc(100dvh-var(--app-header-height)-2rem)] min-h-0 min-w-0 overflow-x-hidden overflow-y-auto overscroll-y-contain rounded-2xl bg-background focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring xl:h-full"
    >
      <div className="relative isolate min-h-[max(100%,80rem)] sm:min-h-[max(100%,100rem)]">
        <div aria-hidden="true" className="absolute inset-0 z-0">
          <Image
            src={
              wordStackerBackground === null
                ? artwork.terrain
                : dashboardArtworkPath("terrain", wordStackerBackground)
            }
            alt=""
            fill
            sizes={skylineImageSizes}
            className="object-cover"
          />
        </div>
        <div aria-hidden="true" className="absolute inset-0 z-[5]">
          <Image
            src={artwork.backgroundClouds}
            alt=""
            fill
            sizes={skylineImageSizes}
            className="object-cover"
          />
        </div>
        <SkylineTrail />
        <div
          aria-hidden="true"
          className={cn(layerGrid, "pointer-events-none z-10")}
        >
          {levels.map((level, row) => {
            const unlocked = unlockedLevels.has(level.name);
            const defaults = WORD_STACKER_ISLAND_DEFAULTS[level.name];
            const sprite =
              level.sprites[
                wordStackerSprites[level.name] ?? defaults.spriteIndex
              ] ??
              level.sprites.at(defaults.spriteIndex) ??
              level.sprites[0];
            const adjustment = wordStackerSpriteAdjustments[level.name];
            return (
              <div key={level.name} className="relative min-h-0">
                <div
                  ref={(slot) => {
                    if (!slot) return;
                    slot.style.setProperty(
                      "--word-stacker-local-scale",
                      String(
                        adjustment?.scale ??
                          WORD_STACKER_DEFAULT_ISLAND_MULTIPLIER,
                      ),
                    );
                    setSkylineSlotPosition(
                      slot,
                      adjustment?.x ?? defaults.x,
                      adjustment?.y ?? defaults.y,
                    );
                  }}
                  className={cn(
                    sceneStyles.skylinePositionedSlot,
                    slotClass,
                    slotPositions[level.slot].className,
                    "top-2 bottom-[34%] max-w-68",
                  )}
                >
                  <Image
                    src={sprite.src}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 17rem, 36vw"
                    data-unlocked={unlocked}
                    data-staggered={row % 2 === 1}
                    className={cn(
                      sceneStyles.skylineSprite,
                      "object-contain object-bottom",
                      !unlocked && "grayscale brightness-75 opacity-80",
                    )}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        >
          <Image
            src={artwork.foregroundClouds}
            alt=""
            fill
            sizes={skylineImageSizes}
            className="object-cover opacity-60 dark:opacity-40"
          />
          <div className={sceneStyles.skylineStreaks}>
            {Array.from(
              { length: WORD_STACKER_SKYLINE_STREAK_COUNT },
              (_, index) => (
                <span key={index} />
              ),
            )}
          </div>
        </div>
        <div className={cn(layerGrid, "z-50")}>
          <h1
            className={cn(
              STYLING_CLASSES.h1,
              "pointer-events-none absolute top-4 left-4 z-10 max-w-[42%] text-slate-950 dark:text-white",
            )}
          >
            Climb the Skyline
          </h1>
          {levels.map((level) => {
            const unlocked = unlockedLevels.has(level.name);
            const active = selected === level.name;
            const defaults = WORD_STACKER_ISLAND_DEFAULTS[level.name];
            const adjustment = wordStackerSpriteAdjustments[level.name];
            return (
              <div
                key={level.name}
                className="pointer-events-none relative min-h-0"
              >
                <div
                  ref={(slot) =>
                    setSkylineSlotPosition(
                      slot,
                      adjustment?.x ?? defaults.x,
                      adjustment?.y ?? defaults.y,
                    )
                  }
                  className={cn(
                    sceneStyles.skylinePositionedSlot,
                    slotClass,
                    slotPositions[level.slot].className,
                    "pointer-events-auto top-[66%] grid max-w-[182px] justify-items-center gap-1 rounded-xl border-2 px-1 py-1.5 text-center shadow-sm sm:py-2.5",
                    unlocked
                      ? cn("bg-card text-foreground", level.accent)
                      : "border-neutral-500 bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200",
                    active &&
                      "ring-2 ring-ring ring-offset-2 ring-offset-background",
                  )}
                >
                  <button
                    type="button"
                    aria-controls="skyline-level-details"
                    aria-pressed={active}
                    aria-label={`${level.name}${unlocked ? "" : ", locked"} details`}
                    onClick={() => onSelect(level.name)}
                    className="absolute inset-0 cursor-pointer rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  />
                  <span className="pointer-events-none text-xs font-black sm:text-base">
                    {level.name}
                  </span>
                  <span
                    className={cn(
                      "pointer-events-none flex gap-0.5",
                      unlocked
                        ? "text-amber-700 dark:text-amber-300"
                        : "text-neutral-600 dark:text-neutral-400",
                    )}
                    aria-hidden="true"
                  >
                    {Array.from(
                      { length: WORD_STACKER_SKYLINE_STAR_COUNT },
                      (_, index) => (
                        <Star key={index} className="size-3 sm:size-4" />
                      ),
                    )}
                  </span>
                  {unlocked ? (
                    <SectionLink
                      href={wordStackerViewHref(level.name)}
                      aria-label={`Continue to ${level.name}`}
                      className="relative rounded-full bg-emerald-100 px-2 py-0.5 text-[0.65rem] font-extrabold text-emerald-900 hover:bg-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-xs dark:bg-emerald-900 dark:text-emerald-100 dark:hover:bg-emerald-800"
                    >
                      Continue
                    </SectionLink>
                  ) : (
                    <span className="pointer-events-none inline-flex items-center gap-1 rounded-full bg-neutral-300 px-2 py-0.5 text-[0.65rem] font-extrabold text-neutral-800 sm:text-xs dark:bg-neutral-700 dark:text-neutral-200">
                      <LockKeyhole aria-hidden="true" className="size-3" />
                      Locked
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Builder and Stacks switcher with stack actions, shared by the skyline and builder. */
function StackControlsCard({
  view,
  onSelectView,
  onNewStack,
  onDeleteStack,
  customStack,
  savedWords,
  pendingWords = [],
  targetLanguage,
}: {
  /** The skyline counts as the builder view, so Builder stays pressed there. */
  view: View | "skyline";
  onSelectView: (view: "builder" | "stacks") => void;
  onNewStack: () => void;
  onDeleteStack?: () => void;
  customStack?: WordStack;
  savedWords: readonly StackWord[];
  pendingWords?: readonly StackWord[];
  targetLanguage: WordStack["languages"][0];
}) {
  const builderActive = view === "builder" || view === "skyline";
  const stacksActive = view !== "builder" && view !== "skyline";

  return (
    <Card className={panelClass}>
      <div
        className="grid grid-cols-2 gap-2"
        role="group"
        aria-label="Word Stacker view"
      >
        <Button
          type="button"
          size="sm"
          variant={builderActive ? "learningAction" : "ghost"}
          aria-pressed={builderActive}
          onClick={() => onSelectView("builder")}
          className={cn(
            !builderActive &&
              "border border-border text-foreground hover:bg-accent",
          )}
        >
          Builder
        </Button>
        <Button
          type="button"
          size="sm"
          variant={stacksActive ? "learningAction" : "ghost"}
          aria-pressed={stacksActive}
          onClick={() => onSelectView("stacks")}
          className={cn(
            !stacksActive &&
              "border border-border text-foreground hover:bg-accent",
          )}
        >
          Stacks
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="border border-border text-foreground hover:bg-accent"
          onClick={onNewStack}
        >
          New Stack
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="border border-border text-destructive hover:bg-destructive/10 disabled:pointer-events-none disabled:opacity-50"
          disabled={!customStack || !onDeleteStack}
          onClick={onDeleteStack}
        >
          Delete Stack
        </Button>
      </div>
      {builderActive && (
        <section
          data-learning-scroll
          aria-labelledby="word-stacker-current-stack"
          className="scrollbar-hide grid max-h-48 gap-2 overflow-y-auto border-t border-border pt-3"
        >
          <h2
            id="word-stacker-current-stack"
            className="text-xl font-extrabold"
          >
            Your stack
          </h2>
          {customStack && <p className="font-bold">{customStack.name}</p>}
          <WordList
            words={[...savedWords, ...pendingWords]}
            targetLanguage={targetLanguage}
          />
        </section>
      )}
    </Card>
  );
}

function WordStackerSkylineSession({
  course,
  learnedCount,
  unlockedLevels,
}: {
  course: MapCourse;
  learnedCount: number;
  unlockedLevels: ReadonlySet<Level>;
}) {
  const router = useRouter();
  const { createStack } = useMasterUser();
  const [selected, setSelected] =
    useState<WordStackerSkylineLevel["name"]>("Basic");
  const detail =
    levels.find(({ name }) => name === selected) ?? levels[levels.length - 1];
  /** The builder follows the selected island once its level is unlocked. */
  const builderLevel = unlockedLevels.has(selected) ? selected : "Basic";

  function openView(view: "builder" | "stacks") {
    router.push(wordStackerViewHref(builderLevel, view));
  }

  function createStackAndOpenViewer() {
    const id = createStack(course.language);
    router.push(wordStackerViewHref(builderLevel, "viewer", id));
  }

  return (
    <>
      <SetPageTitle title="Word Stacker" />
      <div className="relative mx-auto grid min-h-full w-full max-w-6xl grid-cols-1 gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)]">
        <Skyline
          unlockedLevels={unlockedLevels}
          selected={selected}
          onSelect={setSelected}
        />
        <aside
          aria-label="Word Stacker controls and feedback"
          data-learning-scroll
          className="scrollbar-hide min-w-0 xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
        >
          <FeedWrapper showStatus showPremiumPromo>
            <div className="grid gap-4">
              <StackControlsCard
                view="skyline"
                onSelectView={openView}
                onNewStack={createStackAndOpenViewer}
                savedWords={[]}
                targetLanguage={course.language}
              />
              <SkylineDetails
                level={detail}
                learnedCount={learnedCount}
                unlocked={unlockedLevels.has(detail.name)}
              />
            </div>
          </FeedWrapper>
        </aside>
      </div>
    </>
  );
}

/** Resolve display words in stack order without duplicating word-bank text. */
function getStackWords(stack: WordStack | undefined, bank: Bank): StackWord[] {
  const bankById = new Map<string, Bank[number]>(
    bank.map((word) => [word.wordId, word]),
  );

  return (stack?.entries ?? []).flatMap((entry) => {
    const word = bankById.get(entry.wordId);
    const meaning = word?.meanings.find(({ id }) =>
      entry.meaningIds.includes(id),
    );
    return word && meaning
      ? [
          {
            entry,
            en: meaning.en,
            translation: meaning.translation,
            Groups: word.Groups,
            level: word.level,
          },
        ]
      : [];
  });
}

/** Include a group's own tags and its accessible descendants in the word list. */
function getVisibleGroupIds(
  group: WordStackerGroup,
  hasPremium: boolean,
): string[] {
  const children = group.subgroups ?? [];
  return [
    group.id,
    ...children
      .filter(({ premium }) => hasPremium || !premium)
      .flatMap((child) => getVisibleGroupIds(child, hasPremium)),
  ];
}

function getGroupWords(
  group: WordStackerGroup,
  words: readonly StackWord[],
  hasPremium: boolean,
): StackWord[] {
  const groupIds = new Set(getVisibleGroupIds(group, hasPremium));
  return words.filter(({ Groups }) => Groups.some((id) => groupIds.has(id)));
}

/** Keep individual vocabulary entries in a plain bilingual list. */
function WordList({
  words,
  targetLanguage,
  checked,
  loaded,
  onCheck,
  onRemove,
}: {
  words: readonly StackWord[];
  targetLanguage: WordStack["languages"][0];
  checked?: ReadonlySet<string>;
  loaded?: ReadonlySet<string>;
  onCheck?: (id: string) => void;
  onRemove?: (id: string) => void;
}) {
  if (words.length === 0) {
    return <p className="text-sm text-muted-foreground">No words yet</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {words.map(({ entry, en, translation }) => (
        <li
          key={entry.wordId}
          className="flex min-w-0 items-center justify-between gap-2 py-2"
        >
          <div className="grid min-w-0 flex-1 gap-1 wrap-anywhere sm:grid-cols-2 sm:items-baseline">
            <span lang="en" className="font-extrabold">
              {en}
            </span>
            <span lang={targetLanguage} className="text-muted-foreground">
              {translation}
            </span>
          </div>
          {onCheck && (
            <input
              type="checkbox"
              aria-label={`Select ${en}`}
              checked={Boolean(
                loaded?.has(entry.wordId) || checked?.has(entry.wordId),
              )}
              disabled={loaded?.has(entry.wordId)}
              onChange={() => onCheck(entry.wordId)}
              className="size-4 shrink-0 cursor-pointer accent-(--mode-action)"
            />
          )}
          {onRemove && (
            <button
              type="button"
              aria-label={`Remove ${en}`}
              onClick={() => onRemove(entry.wordId)}
              className="inline-grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-destructive hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Trash2 aria-hidden="true" className="size-4" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Browse the optional group levels and return directly via the breadcrumb. */
function VocabularyGrid({
  path,
  groups,
  words,
  hasPremium,
  onNavigate,
  wordsPanel,
}: {
  path: VocabularyPath;
  groups: readonly WordStackerGroup[];
  words: readonly StackWord[];
  hasPremium: boolean;
  onNavigate: (path: VocabularyPath) => void;
  wordsPanel: ReactNode;
}) {
  const { level, group, subgroup } = path;
  const showTiles = !subgroup && (!group || Boolean(group.subgroups?.length));
  const trail = [
    { label: level, path: { level } },
    ...(group ? [{ label: group.name, path: { level, group } }] : []),
    ...(subgroup ? [{ label: subgroup.name, path }] : []),
  ];

  return (
    <Card className={cn(panelClass, "xl:min-h-0 xl:flex-1")}>
      <nav aria-label="Vocabulary path">
        <ol className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
          <li>
            <SectionLink href={WORD_STACKER_PATH} className="hover:underline">
              Levels
            </SectionLink>
          </li>
          {trail.map(({ label, path: destination }, index) => (
            <li key={label} className="flex items-center gap-2">
              <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
              {index === trail.length - 1 ? (
                <h1 aria-current="location" className={STYLING_CLASSES.h1}>
                  {label}
                </h1>
              ) : (
                <button
                  type="button"
                  className="cursor-pointer hover:underline"
                  onClick={() => onNavigate(destination)}
                >
                  {label}
                </button>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <div
        className={cn(
          "grid min-w-0 gap-3 xl:min-h-0 xl:flex-1",
          showTiles && "lg:grid-cols-2",
        )}
      >
        {showTiles && (
          <div data-learning-scroll className={cn("min-w-0", scrollPanelClass)}>
            <ul className="grid grid-cols-2 gap-2 sm:gap-3">
              {(group?.subgroups ?? groups).map((item) => {
                const wordCount = getGroupWords(item, words, hasPremium).length;
                const label = [
                  item.name,
                  item.premium && "Premium",
                  wordCount > 0 &&
                    `${wordCount} ${wordCount === 1 ? "word" : "words"}`,
                ]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <li key={item.id} className="min-w-0">
                    <button
                      type="button"
                      className={cn(
                        tileClass,
                        "min-h-24 w-full pb-8 wrap-anywhere",
                      )}
                      disabled={
                        wordCount === 0 || (item.premium && !hasPremium)
                      }
                      aria-label={label}
                      onClick={() =>
                        onNavigate(
                          group
                            ? { level, group, subgroup: item }
                            : { level, group: item },
                        )
                      }
                    >
                      {item.premium && (
                        <Crown
                          aria-hidden="true"
                          className="absolute top-2 right-2 size-4"
                        />
                      )}
                      <ImageIcon
                        aria-hidden="true"
                        className="size-8 text-muted-foreground"
                      />
                      {item.name}
                      {wordCount > 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute right-2 bottom-2 min-w-5 rounded-md bg-accent px-1.5 py-0.5 text-xs font-bold text-foreground tabular-nums"
                        >
                          {wordCount}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {wordsPanel}
      </div>
    </Card>
  );
}

export default function WordStackerPage() {
  return (
    <Suspense>
      <WordStackerContent />
    </Suspense>
  );
}

function WordStackerContent() {
  const searchParams = useSearchParams();
  const { active } = useLearningLanguages();
  const { masterUser, devControls } = useMasterUser();
  const { wordStackerUnlockAll } = useDashboardScene();
  const courseData = masterUser.courses.find(
    ({ courseId }) => courseId === active.code,
  );
  if (!courseData) return null;
  const requestedLevel = searchParams.get("level");
  const learnedCount = new Set(
    courseData.mainStack.entries.map(({ wordId }) => wordId),
  ).size;
  const unlockAll = Boolean(devControls && wordStackerUnlockAll);
  const unlockedLevels = getUnlockedWordStackerLevels(learnedCount, unlockAll);
  const level = levels.find(
    ({ name }) =>
      name.toLowerCase() === requestedLevel && unlockedLevels.has(name),
  );

  if (!level) {
    return (
      <WordStackerSkylineSession
        key={active.code}
        course={active}
        learnedCount={learnedCount}
        unlockedLevels={unlockedLevels}
      />
    );
  }

  return (
    <WordStackerSession
      key={`${active.code}-${level.name}`}
      level={level.name}
      course={active}
      courseData={courseData}
    />
  );
}

function WordStackerSession({
  level,
  course,
  courseData,
}: {
  level: Level;
  course: MapCourse;
  courseData: MasterUserCourse;
}) {
  const { masterUser, createStack, updateStack, deleteStack } = useMasterUser();
  const searchParams = useSearchParams();
  const requestedView = searchParams.get(STACK_VIEW_PARAM);
  const requestedStackId = searchParams.get(STACK_ID_PARAM) ?? undefined;
  const [view, setView] = useState<View>(() => {
    if (requestedView === "stacks") return "stacks";
    if (requestedView === "viewer" && requestedStackId) return "viewer";
    return "builder";
  });
  const [path, setPath] = useState<VocabularyPath>({ level });
  const [stackId, setStackId] = useState<string | undefined>(() =>
    requestedView === "viewer" ? requestedStackId : undefined,
  );
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());

  /** Starter vocabulary stands in for learned-word progress in this version. */
  const bank = getLocalWordBank(course.language);
  const { mainStack, customStacks: languageStacks } = courseData;
  const hasPremium = masterUser.isPremium;
  const learnedWords = getStackWords(mainStack, bank);
  const groups = WORD_STACKER_GROUPS.filter(
    ({ language }) => !language || language === course.language,
  );
  const levelWords = learnedWords.filter((word) => word.level === path.level);
  const selectedGroup = path.subgroup ?? path.group;
  const visibleWords = selectedGroup
    ? getGroupWords(selectedGroup, levelWords, hasPremium)
    : levelWords;

  /** Resolve the active stack from the current language's saved choices. */
  const customStack = languageStacks.find(({ id }) => id === stackId);
  const selectedStack = stackId === mainStack.id ? mainStack : customStack;
  const savedWords = getStackWords(customStack, bank);
  const savedIds = new Set(savedWords.map(({ entry }) => entry.wordId));
  const pendingWords = learnedWords.filter(
    ({ entry }) => checked.has(entry.wordId) && !savedIds.has(entry.wordId),
  );
  const visibleStacks = [mainStack, ...languageStacks];

  /** Fall back to the stacks list when a viewer link has no matching stack. */
  const activeView: View =
    view === "viewer" && !selectedStack ? "stacks" : view;

  /** Selections stay checked while browsing and are saved only on Load. */
  function toggleWord(id: string) {
    setChecked((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function loadWords() {
    if (!customStack || pendingWords.length === 0) return;
    updateStack(customStack.id, (stack) => {
      const existingIds = new Set(stack.entries.map(({ wordId }) => wordId));
      const additions = pendingWords
        .map(({ entry }) => entry)
        .filter(({ wordId }) => !existingIds.has(wordId));
      return { name: stack.name, entries: [...stack.entries, ...additions] };
    });
    setChecked(new Set());
  }

  function openStack(id: string) {
    setStackId(id);
    setView("viewer");
  }

  function removeSelectedStack() {
    if (!customStack) return;
    deleteStack(customStack.id);
    setStackId(undefined);
    setView("stacks");
  }

  return (
    <>
      <SetPageTitle title="Word Stacker" />
      <div className="relative mx-auto grid min-h-full w-full max-w-6xl min-w-0 items-start gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)] xl:items-stretch">
        <aside
          data-learning-scroll
          aria-label="Word Stacker controls"
          className={cn(
            "min-w-0 xl:col-start-2 xl:row-start-1",
            scrollPanelClass,
          )}
        >
          <FeedWrapper showStatus showPremiumPromo>
            <StackControlsCard
              view={activeView}
              onSelectView={(nextView) => setView(nextView)}
              onNewStack={() => openStack(createStack(course.language))}
              onDeleteStack={removeSelectedStack}
              customStack={customStack}
              savedWords={savedWords}
              pendingWords={pendingWords}
              targetLanguage={course.language}
            />
          </FeedWrapper>
        </aside>

        <div className="min-w-0 xl:col-start-1 xl:row-start-1 xl:flex xl:min-h-0 xl:flex-col">
          {activeView === "builder" && (
            <VocabularyGrid
              path={path}
              groups={groups}
              words={levelWords}
              hasPremium={hasPremium}
              onNavigate={setPath}
              wordsPanel={
                <Card
                  data-learning-scroll
                  className={cn(panelClass, scrollPanelClass)}
                >
                  <h2 className="text-xl font-extrabold">Words</h2>
                  <WordList
                    words={visibleWords}
                    targetLanguage={course.language}
                    checked={checked}
                    loaded={savedIds}
                    onCheck={toggleWord}
                  />
                  <Button
                    type="button"
                    variant="learningAction"
                    size="sm"
                    disabled={!customStack || pendingWords.length === 0}
                    onClick={loadWords}
                    className="self-start disabled:pointer-events-none disabled:opacity-50"
                  >
                    Load
                  </Button>
                </Card>
              }
            />
          )}

          {activeView === "stacks" && (
            <Card
              data-learning-scroll
              className={cn(panelClass, scrollPanelClass, "xl:flex-1")}
            >
              <h1 className={STYLING_CLASSES.h1}>Stacks</h1>
              <ul className="grid grid-cols-2 gap-3">
                {visibleStacks.map((stack) => (
                  <li key={stack.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => openStack(stack.id)}
                      className={cn(tileClass, "w-full wrap-anywhere")}
                    >
                      {stack.name.trim() || "Custom stack"}
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {activeView === "viewer" && selectedStack && (
            <Card
              data-learning-scroll
              className={cn(panelClass, scrollPanelClass, "xl:flex-1")}
            >
              <h1 className={STYLING_CLASSES.h1}>Stack Viewer</h1>
              {customStack ? (
                <label className="grid gap-1 font-bold">
                  Stack name
                  <input
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 focus-visible:outline-2 focus-visible:outline-ring"
                    value={customStack.name}
                    onChange={(event) => {
                      const name = event.target.value;
                      updateStack(customStack.id, (stack) => ({
                        name,
                        entries: stack.entries,
                      }));
                    }}
                  />
                </label>
              ) : (
                <p className="font-extrabold">Main</p>
              )}
              <WordList
                words={getStackWords(selectedStack, bank)}
                targetLanguage={course.language}
                onRemove={
                  customStack
                    ? (id) =>
                        updateStack(customStack.id, (stack) => ({
                          name: stack.name,
                          entries: stack.entries.filter(
                            ({ wordId }) => wordId !== id,
                          ),
                        }))
                    : undefined
                }
              />
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
