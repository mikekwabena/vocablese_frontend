"use client";

import {
  CARD_MATCHER_CLOUD_ANSWER_COUNTS as cloudAnswerCounts,
  CARD_MATCHER_CLOUD_FEEDBACK_MS as cloudFeedbackMs,
  CARD_MATCHER_CLOUD_MINIMUM_PAIRS as cloudMinimumPairs,
  CARD_MATCHER_DIFFICULTIES as difficulties,
  CARD_MATCHER_FADE_MS as fadeMs,
  CARD_MATCHER_GAME_MODES,
  CARD_MATCHER_LOADING as gameLoading,
  CARD_MATCHER_MISMATCH as mismatchAnimation,
  CARD_MATCHER_NEWER_SLOT_CHANCE as newerSlotChance,
  CARD_MATCHER_OPENING_ORDER as openingOrder,
  CARD_MATCHER_QUIT_CONFIRMATION as quitConfirmation,
  CARD_MATCHER_SETUP as setup,
  CARD_MATCHER_STARTING_FILL_PERCENT as startingFillPercent,
  getLocalWordBank,
} from "@/app/constants/game-constants";
import {
  ENGLISH_ABBREVIATION,
  type MapCourse,
} from "@/app/constants/languages-map";
import {
  DASHBOARD_PATH,
  SHOP_HEART_REFILL,
  JOURNEY_PATHWAY_URL,
} from "@/app/constants/modes-constants";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import type { WordStack } from "@/app/types/global.types";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { useGameSystem } from "@/app/providers/game-system-provider";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { FeedWrapper } from "@/components/feed-wrapper";
import {
  CloudBoard,
  GameActions,
  GameControls,
  GameProgressHeader,
  KeyboardSettings,
  MatchBoard,
  RapidBoard,
  useMatcherKeyboardPreferences,
} from "@/components/game-modes/matcher-boards";
import { QuickGemPurchases } from "@/components/promo";
import { useSectionNavigationGuard } from "@/app/providers/section-navigation-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import {
  cloudReducer,
  createCloudPrompt,
  createCloudRound,
  createRapidRound,
  createRound,
  getCheckpoints,
  getFadingSlots,
  rapidReducer,
  resolveStack,
  roundReducer,
  shuffle,
  type CloudAction,
  type CloudState,
  type Difficulty,
  type RapidAction,
  type RapidState,
  type Round,
  type RoundAction,
  type Selection,
} from "@/lib/matcher-rounds";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Trophy,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";

type StackMode = "auto" | "custom";
type GameMode = (typeof CARD_MATCHER_GAME_MODES)[number]["id"];

/** Mobile navigation cycles through the modes that can be played. */
const playableModes = CARD_MATCHER_GAME_MODES.filter(
  ({ available }) => available,
);

/** Show cumulative targets until each checkpoint is reached. */
function MatchProgress({
  matched,
  matchTargets,
  label = "Words matched",
  summary,
  marker = false,
}: {
  matched: number;
  matchTargets: readonly number[];
  label?: string;
  summary?: (matched: number, targetMatches: number) => string;
  marker?: boolean;
}) {
  const fillId = useId();
  const markerRef = useRef<HTMLSpanElement | null>(null);
  const checkpoints = getCheckpoints(matchTargets);
  const rounds = checkpoints.length;
  const targetMatches = checkpoints[rounds - 1];
  const completed = checkpoints.filter(
    (checkpoint) => matched >= checkpoint,
  ).length;
  const matchPercent = (matched / targetMatches) * 100;
  const firstCheckpointPercent = (checkpoints[0] / targetMatches) * 100;
  const fillPercent =
    matched < checkpoints[0]
      ? startingFillPercent +
        (matchPercent / firstCheckpointPercent) *
          (firstCheckpointPercent - startingFillPercent)
      : matchPercent;
  const nextTarget = checkpoints[completed];
  const progressText =
    summary?.(matched, targetMatches) ??
    `${matched} of ${targetMatches} words matched. ${completed} of ${rounds} checkpoints reached.`;
  const showMarker = marker && matched < targetMatches;

  useLayoutEffect(() => {
    if (!marker) return;
    markerRef.current?.style.setProperty(
      "--match-progress-marker",
      `${fillPercent}%`,
    );
  }, [marker, fillPercent]);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={targetMatches}
      aria-valuenow={matched}
      aria-valuetext={
        nextTarget === undefined || summary
          ? progressText
          : `${progressText} Next checkpoint at ${nextTarget} matches.`
      }
      className={cn("relative mr-5", marker && "pt-6")}
    >
      <svg
        aria-hidden="true"
        width="100%"
        height="44"
        className="block overflow-visible"
      >
        <defs>
          <linearGradient id={fillId} x2="0" y2="1">
            <stop
              offset="0%"
              className="[stop-color:var(--color-violet-500)] dark:[stop-color:var(--color-violet-400)]"
            />
            <stop
              offset="48%"
              className="[stop-color:var(--color-violet-800)] dark:[stop-color:var(--color-violet-700)]"
            />
            <stop
              offset="100%"
              className="[stop-color:var(--color-violet-950)] dark:[stop-color:var(--color-violet-900)]"
            />
          </linearGradient>
        </defs>
        <rect
          y="14"
          width="100%"
          height="16"
          rx="8"
          fill="var(--mode-border)"
        />
        <rect
          y="14"
          width={`${fillPercent}%`}
          height="16"
          rx="8"
          fill={`url(#${fillId})`}
        />
        {checkpoints.map((checkpoint) => (
          <svg
            key={checkpoint}
            x={`${(checkpoint / targetMatches) * 100}%`}
            y="22"
            width="1"
            height="1"
            overflow="visible"
          >
            {matched >= checkpoint ? (
              <>
                <circle
                  r="20"
                  className="fill-violet-800 dark:fill-violet-600"
                />
                <path
                  d="M -8 0 L -2 6 L 9 -6"
                  fill="none"
                  className="stroke-white"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            ) : (
              <>
                <circle
                  r="17"
                  fill="var(--card)"
                  stroke="var(--mode-border)"
                  strokeWidth="6"
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-foreground text-sm font-extrabold tabular-nums"
                >
                  {checkpoint}
                </text>
              </>
            )}
          </svg>
        ))}
      </svg>
      {showMarker && (
        <span
          ref={markerRef}
          aria-hidden="true"
          className="match-progress-marker"
        >
          <span className="grid min-w-9 place-items-center rounded-2xl border-[3px] border-violet-950 bg-card px-2 text-base leading-5 font-black text-[color:var(--mode-action)] dark:border-violet-300">
            {matched}
          </span>
          <span className="relative -mt-[3px] block h-2.5 w-4">
            <span className="absolute top-0 left-0 block h-0 w-0 border-x-[8px] border-t-[10px] border-x-transparent border-t-violet-950 dark:border-t-violet-300" />
            <span className="absolute top-0 left-[3px] block h-0 w-0 border-x-[5px] border-t-[7px] border-x-transparent border-t-[color:var(--card)]" />
          </span>
        </span>
      )}
    </div>
  );
}

/** Remaining lives shown beside the in-game progress bar. */
function GameLives() {
  const { masterUser } = useMasterUser();
  const lives = masterUser.isPremium ? "∞" : masterUser.lives;

  return (
    <p className="flex shrink-0 items-center gap-1.5 text-lg font-extrabold tabular-nums sm:gap-2 sm:text-xl">
      <Heart
        aria-hidden="true"
        className="size-5 shrink-0 fill-destructive text-destructive sm:size-6"
      />
      <span className="sr-only">Lives: </span>
      {lives}
    </p>
  );
}

/** Show the selectable matching modes in one row. */
function GameModeSelector({
  mode,
  onModeChange,
}: {
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
}) {
  const groupId = useId();

  return (
    <fieldset className="grid gap-3 border-b border-border pb-3 text-left">
      <legend className="sr-only">Game Mode</legend>
      <p aria-hidden="true" className="text-xl font-extrabold 2xl:text-2xl">
        Game Mode
      </p>
      <div className="grid grid-cols-3 gap-2">
        {CARD_MATCHER_GAME_MODES.map(({ id, label, available }) => (
          <label
            key={id}
            className={cn(
              "flex min-h-10 items-center justify-center rounded-xl border px-2 text-center text-sm font-extrabold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              available
                ? "cursor-pointer border-[color:var(--mode-border)] bg-card hover:bg-accent has-checked:border-[color:var(--mode-action)] has-checked:bg-[color:var(--mode-action)] has-checked:text-[color:var(--mode-action-foreground)]"
                : "border-transparent bg-muted text-muted-foreground grayscale opacity-75",
            )}
          >
            <input
              type="radio"
              name={groupId}
              value={id}
              checked={mode === id}
              onChange={() => onModeChange(id)}
              disabled={!available}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Pre-game summary, artwork, and difficulty selection. */
function DifficultySelector({
  difficulty,
  onSelect,
}: {
  difficulty: Difficulty;
  onSelect: (value: Difficulty) => void;
}) {
  const groupId = useId();
  const titleId = `${groupId}-title`;

  return (
    <div className="grid gap-3 text-left">
      <h2 id={titleId} className="text-xl font-extrabold 2xl:text-2xl">
        Select Difficulty
      </h2>
      <div role="radiogroup" aria-labelledby={titleId} className="grid gap-2">
        {difficulties.map((option) => (
          <label
            key={option.id}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5 hover:bg-accent has-checked:border-[color:var(--mode-action)] has-checked:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-ring"
          >
            <input
              type="radio"
              name={groupId}
              value={option.id}
              checked={difficulty.id === option.id}
              onChange={() => onSelect(option)}
              className="size-4 shrink-0 accent-[var(--mode-action)]"
            />
            <span className="font-bold">{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

/** Auto uses the default; Custom requires a stack choice before play. */
function StackSelector({
  mode,
  onModeChange,
  stacks,
  stackId,
  onStackChange,
}: {
  mode: StackMode;
  onModeChange: (mode: StackMode) => void;
  stacks: readonly WordStack[];
  stackId: string;
  onStackChange: (id: string) => void;
}) {
  const groupId = useId();
  const optionClass =
    "flex h-10 cursor-pointer items-center justify-center rounded-xl border border-[color:var(--mode-action)] bg-card px-3 text-sm font-extrabold hover:bg-accent has-checked:bg-[color:var(--mode-action)] has-checked:text-[color:var(--mode-action-foreground)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring";

  return (
    <fieldset className="grid gap-3 border-t border-border pt-3 text-left">
      <legend className="sr-only">Stack</legend>
      <p aria-hidden="true" className="text-xl font-extrabold 2xl:text-2xl">
        Stack
      </p>
      <div className="grid grid-cols-2 gap-3">
        <label className={optionClass}>
          <input
            type="radio"
            name={groupId}
            value="auto"
            checked={mode === "auto"}
            onChange={() => onModeChange("auto")}
            className="sr-only"
          />
          Auto
        </label>
        <label className={optionClass}>
          <input
            type="radio"
            name={groupId}
            value="custom"
            checked={mode === "custom"}
            onChange={() => onModeChange("custom")}
            className="sr-only"
          />
          Custom
        </label>
      </div>
      {mode === "custom" && (
        <select
          aria-label="Custom stack"
          value={stackId}
          disabled={stacks.length === 0}
          onChange={(event) => onStackChange(event.target.value)}
          className="h-10 w-full min-w-0 rounded-xl border border-[color:var(--mode-border)] bg-card px-3 text-sm font-bold text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:text-muted-foreground"
        >
          <option value="" disabled>
            {stacks.length ? "Select a stack" : "No custom stacks"}
          </option>
          {stacks.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      )}
    </fieldset>
  );
}

/** Group the full setup controls in a disclosure. */
function AdvancedSetup({ children }: { children: ReactNode }) {
  const timingId = useId();

  return (
    <details className="group/advanced">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-lg text-left text-lg font-extrabold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        Advanced
        <ChevronDown
          aria-hidden="true"
          className="size-5 group-open/advanced:rotate-180"
        />
      </summary>
      <div className="grid gap-3 pt-3">
        {children}
        <fieldset className="grid gap-3 border-t border-border pt-3 text-left">
          <legend className="sr-only">Timing</legend>
          <p aria-hidden="true" className="text-xl font-extrabold 2xl:text-2xl">
            Timing
          </p>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex min-h-10 items-center justify-center rounded-xl border border-[color:var(--mode-action)] bg-[color:var(--mode-action)] px-2 text-sm font-extrabold text-[color:var(--mode-action-foreground)] has-focus-visible:outline-2 has-focus-visible:outline-ring">
              <input
                type="radio"
                name={timingId}
                value="untimed"
                defaultChecked
                className="sr-only"
              />
              Untimed
            </label>
            <label className="flex min-h-10 items-center justify-center rounded-xl bg-muted px-2 text-sm font-extrabold text-muted-foreground opacity-75 grayscale">
              <input
                type="radio"
                name={timingId}
                value="timed"
                disabled
                className="sr-only"
              />
              Timed
            </label>
          </div>
        </fieldset>
      </div>
    </details>
  );
}

/** Start the current mode from its artwork and provide compact mode navigation. */
function MatchSetupArtwork({
  mode,
  title,
  image,
  canBegin,
  onBegin,
  onModeChange,
}: {
  mode: GameMode;
  title: string;
  image: string;
  canBegin: boolean;
  onBegin: () => void;
  onModeChange: (mode: GameMode) => void;
}) {
  const selected = playableModes.findIndex(({ id }) => id === mode);
  const modeCount = playableModes.length;
  const previous = playableModes[(selected + modeCount - 1) % modeCount];
  const next = playableModes[(selected + 1) % modeCount];
  const arrowClass =
    "grid size-11 cursor-pointer place-items-center rounded-xl border border-border bg-card text-card-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring xl:hidden";

  return (
    <div className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center justify-items-center gap-2 xl:grid-cols-1">
      <button
        type="button"
        aria-label={["Previous game mode:", previous.label].join(" ")}
        className={arrowClass}
        onClick={() => onModeChange(previous.id)}
      >
        <ChevronLeft aria-hidden="true" className="size-6" />
      </button>
      <button
        type="button"
        aria-label={["Begin", title].join(" ")}
        disabled={!canBegin}
        onClick={onBegin}
        className="w-full max-w-44 rounded-2xl enabled:cursor-pointer enabled:hover:brightness-110 focus-visible:outline-2 focus-visible:outline-ring sm:max-w-64 2xl:max-w-72"
      >
        <Image
          src={image}
          alt=""
          width={1080}
          height={1080}
          sizes="(min-width: 1536px) 288px, (min-width: 640px) 256px, 176px"
          className="h-auto w-full"
        />
      </button>
      <button
        type="button"
        aria-label={["Next game mode:", next.label].join(" ")}
        className={arrowClass}
        onClick={() => onModeChange(next.id)}
      >
        <ChevronRight aria-hidden="true" className="size-6" />
      </button>
    </div>
  );
}

function MatchSetup({
  mode,
  difficulty,
  course,
  stack,
  canBegin,
  hasHearts,
  onBegin,
  onModeChange,
  onDifficultyChange,
  mobileSelector,
}: {
  mode: GameMode;
  difficulty: Difficulty;
  course: MapCourse;
  stack: WordStack | undefined;
  canBegin: boolean;
  hasHearts: boolean;
  onBegin: () => void;
  onModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  mobileSelector: ReactNode;
}) {
  const { title, image } =
    CARD_MATCHER_GAME_MODES.find((option) => option.id === mode) ??
    CARD_MATCHER_GAME_MODES[0];

  return (
    <section
      aria-labelledby="card-matcher-setup"
      className="relative grid h-full min-h-0 min-w-0 auto-rows-max content-center-safe justify-items-center gap-6 overflow-y-auto rounded-3xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] px-4 pt-16 pb-6 text-center shadow-sm sm:gap-8 sm:px-8 sm:pb-8 lg:pt-8"
    >
      <Link
        href={DASHBOARD_PATH}
        aria-label="Back to Dashboard"
        className={cn(
          STYLING_CLASSES.viewportBackControl,
          "absolute left-3 top-3 z-10 lg:hidden",
        )}
      >
        <ArrowLeft aria-hidden="true" className="size-5" />
      </Link>
      <div className="grid w-full max-w-2xl justify-items-center">
        <h1
          id="card-matcher-setup"
          aria-live="polite"
          className={STYLING_CLASSES.h1}
        >
          {title}
        </h1>
        <MatchSetupArtwork
          mode={mode}
          title={title}
          image={image}
          canBegin={canBegin}
          onBegin={onBegin}
          onModeChange={onModeChange}
        />
        <p className="max-w-xl font-semibold text-muted-foreground sm:text-lg">
          {setup.description}
        </p>
      </div>

      <dl className="grid w-full max-w-2xl grid-cols-3 divide-x divide-[color:var(--mode-border)] overflow-hidden rounded-2xl border border-[color:var(--mode-border)] bg-card">
        <div className="min-w-0 px-1 py-3 sm:px-2 sm:py-4">
          <dt className="text-[0.625rem] font-bold text-muted-foreground uppercase sm:text-sm">
            Language
          </dt>
          <dd className="mt-1 text-sm font-extrabold sm:text-xl">
            <span className="sr-only">English and {course.label}</span>
            <span aria-hidden="true" className="uppercase">
              {ENGLISH_ABBREVIATION} ↔ {course.abbreviation}
            </span>
          </dd>
        </div>
        <div className="min-w-0 px-1 py-3 sm:px-2 sm:py-4">
          <dt className="text-[0.625rem] font-bold text-muted-foreground uppercase sm:text-sm">
            Difficulty
          </dt>
          <dd className="mt-1 text-sm font-extrabold sm:text-xl">
            <span className="hidden xl:inline">{difficulty.label}</span>
            <select
              aria-label="Difficulty"
              value={difficulty.id}
              onChange={(event) => {
                const selected = difficulties.find(
                  ({ id }) => id === event.target.value,
                );
                if (selected) onDifficultyChange(selected);
              }}
              className="max-w-full cursor-pointer rounded-md border border-border bg-background py-1 pr-1 pl-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring xl:hidden"
            >
              {difficulties.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </dd>
        </div>
        <div className="min-w-0 px-1 py-3 sm:px-2 sm:py-4">
          <dt className="text-[0.625rem] font-bold text-muted-foreground uppercase sm:text-sm">
            Gain
          </dt>
          <dd className="mt-1 text-sm font-extrabold sm:text-xl">
            {setup.previewXp} XP
          </dd>
        </div>
      </dl>

      <div className="w-full max-w-2xl rounded-2xl border border-border bg-card p-4 xl:hidden">
        {mobileSelector}
      </div>

      <div className="grid w-full max-w-md justify-items-center gap-3">
        <Button
          type="button"
          variant="learningAction"
          size="lg"
          className="min-h-12 w-full gap-3 rounded-full text-lg disabled:pointer-events-none disabled:opacity-50"
          disabled={!canBegin}
          onClick={onBegin}
        >
          Begin
          <ArrowRight aria-hidden="true" className="size-5" />
        </Button>
        {!hasHearts && (
          <p className="text-sm text-muted-foreground">
            You need at least one heart to begin. Select the heart icon to
            refill.
          </p>
        )}
        {hasHearts && !canBegin && stack?.name === "Main" && (
          <p className="text-sm text-muted-foreground">
            Learn more words in{" "}
            <Link
              href={JOURNEY_PATHWAY_URL}
              className="font-semibold underline underline-offset-4"
            >
              Journey Mode
            </Link>{" "}
            to play with this stack.
          </p>
        )}
        <Link
          href={DASHBOARD_PATH}
          className="hidden rounded px-2 py-1 font-bold text-[color:var(--mode-action)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring motion-safe:transition-colors hover:text-foreground lg:inline-flex"
        >
          Go Back
        </Link>
      </div>
    </section>
  );
}

function CardMatcherFeed({ children }: { children: ReactNode }) {
  return (
    <aside
      aria-label="Card Matcher feedback"
      className="hidden min-w-0 xl:block"
    >
      <FeedWrapper showStatus showPremiumPromo>
        <Card className="rounded-2xl border border-border p-4 shadow-sm ring-0 2xl:p-5">
          {children}
        </Card>
      </FeedWrapper>
    </aside>
  );
}

/** Accuracy counts each submitted pair once. */
function getAccuracy(correct: number, attempts: number) {
  return attempts > 0 ? Math.round((correct / attempts) * 100) : 0;
}

function RoundComplete({
  round,
  onContinue,
}: {
  round: Round;
  onContinue: () => void;
}) {
  const checkpoints = getCheckpoints(round.difficulty.matchTargets);
  const previousTarget = checkpoints[round.roundIndex - 1] ?? 0;
  const accuracy = getAccuracy(
    round.matched - previousTarget,
    round.roundAttempts,
  );

  return (
    <div className="grid h-full min-h-0 content-center justify-items-center gap-3 px-3 py-2 text-center sm:gap-5">
      <h2
        tabIndex={-1}
        className="flex items-center gap-3 text-3xl font-black sm:text-5xl"
      >
        Round {round.roundIndex + 1}
        <span className="rounded-full bg-green-100 p-1.5 text-green-700 dark:bg-green-950 dark:text-green-300">
          <Check aria-label="complete" className="size-5 sm:size-7" />
        </span>
      </h2>
      <p className="grid gap-1 text-sm font-bold text-muted-foreground sm:text-lg">
        <span className="text-4xl font-black leading-none tabular-nums text-[color:var(--mode-action)] sm:text-6xl">
          {accuracy}%
        </span>
        Accuracy
      </p>
      <Button
        type="button"
        variant="learningAction"
        className="w-3/5 max-w-sm"
        onClick={onContinue}
      >
        Continue <ArrowRight aria-hidden="true" className="size-5" />
      </Button>
    </div>
  );
}

type GameStat = { label: string; value: string; detail?: string };

/** Trophy summary layout shared by Classic and Cloud results. */
function GameSummaryPanel({
  subtitle,
  stats,
}: {
  subtitle: string;
  stats: GameStat[];
}) {
  return (
    <div className="grid h-full min-h-0 content-center justify-items-center gap-2 px-1 py-2 text-center sm:gap-4">
      <span className="rounded-full bg-accent p-2 text-amber-600 dark:text-amber-300 sm:p-3">
        <Trophy aria-hidden="true" className="size-5 sm:size-8" />
      </span>
      <h2 tabIndex={-1} className="text-2xl font-black sm:text-4xl">
        Game complete
      </h2>
      <p className="text-sm font-bold text-muted-foreground sm:text-base">
        {subtitle}
      </p>
      <dl className="grid w-full grid-cols-3 items-stretch gap-1.5 sm:gap-3">
        {stats.map(({ label, value, detail }) => (
          <div
            key={label}
            className="flex min-w-0 flex-col rounded-xl border border-border bg-card px-1 py-2 sm:px-3 sm:py-3"
          >
            <dt className="text-xs font-bold text-muted-foreground sm:text-sm">
              {label}
            </dt>
            <dd className="order-first text-lg font-black tabular-nums sm:text-3xl">
              {value}
            </dd>
            {detail && (
              <dd className="mt-1 text-[11px] leading-tight text-muted-foreground sm:text-xs">
                {detail}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}

function GameSummary({ round }: { round: Round }) {
  const accuracy = getAccuracy(round.matched, round.attempts);
  const targetMatches = getCheckpoints(round.difficulty.matchTargets).at(-1);
  const stats = [
    { label: "Pairs matched", value: `${round.matched} of ${targetMatches}` },
    {
      label: "Accuracy",
      value: `${accuracy}%`,
      detail: `${round.matched} correct out of ${round.attempts} attempts`,
    },
    {
      label: "Rounds complete",
      value: `${round.roundIndex + 1} of ${round.difficulty.matchTargets.length}`,
    },
  ];

  return (
    <GameSummaryPanel
      subtitle={`${round.difficulty.label} · English and ${round.course.label}`}
      stats={stats}
    />
  );
}

function CloudSummary({ cloud }: { cloud: CloudState }) {
  const accuracy = getAccuracy(cloud.matched, cloud.attempts);
  const totalTarget = getCheckpoints(cloud.difficulty.matchTargets).at(-1);
  const rounds = cloud.difficulty.matchTargets.length;
  const stats = [
    { label: "Clues solved", value: `${cloud.matched} of ${totalTarget}` },
    {
      label: "Accuracy",
      value: `${accuracy}%`,
      detail: `${cloud.matched} correct out of ${cloud.attempts} answers`,
    },
    { label: "Rounds complete", value: `${rounds} of ${rounds}` },
  ];

  return (
    <GameSummaryPanel
      subtitle={`${cloud.difficulty.label} · English and ${cloud.course.label}`}
      stats={stats}
    />
  );
}

/** Game card with fixed header and footer areas around a centred board. */
function MatchGame({
  round,
  blocked,
  boardRef,
  onBack,
  onPick,
  onContinue,
}: {
  round: Round;
  blocked: boolean;
  boardRef: React.RefObject<HTMLDivElement | null>;
  onBack: () => void;
  onPick: (selection: Selection) => void;
  onContinue: () => void;
}) {
  const preferences = useMatcherKeyboardPreferences();
  const playing = round.phase === "playing";
  const resultRef = useRef<HTMLDivElement>(null);
  const message =
    round.feedback === "correct"
      ? "Correct match!"
      : round.feedback
        ? "Try a different pair."
        : "";

  useEffect(() => {
    if (playing) boardRef.current?.focus();
    else resultRef.current?.querySelector("h2")?.focus();
  }, [boardRef, playing]);
  return (
    <section
      aria-label="Card Matcher game"
      className="isolate grid h-full min-h-0 min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-2 px-1 py-2 sm:px-2"
    >
      <div>
        <GameProgressHeader onBack={onBack} lives={<GameLives />}>
          <MatchProgress
            matched={round.matched}
            matchTargets={round.difficulty.matchTargets}
          />
        </GameProgressHeader>
        <div className="grid min-h-8 grid-cols-2 items-center gap-2 px-1 sm:min-h-10">
          <div className="min-w-0 text-left">
            <p role="status" className="sr-only">
              {playing ? message : ""}
            </p>
          </div>
          <div aria-hidden="true" className="min-w-0 text-right" />
        </div>
      </div>

      <div className="col-start-1 row-start-2 flex min-h-0 min-w-0 flex-col overflow-y-auto [overflow-anchor:none]">
        {playing ? (
          <div className="my-auto shrink-0 p-2 [contain:paint]">
            <MatchBoard
              round={round}
              blocked={blocked}
              preferences={preferences}
              boardRef={boardRef}
              pick={onPick}
            />
          </div>
        ) : (
          <div ref={resultRef} className="my-auto p-1">
            {round.phase === "roundComplete" ? (
              <RoundComplete round={round} onContinue={onContinue} />
            ) : (
              <GameSummary round={round} />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Cloud board with a fixed progress header and rounded answer clouds. */
function CloudMatchGame({
  cloud,
  blocked,
  boardRef,
  onBack,
  onPick,
  resolve,
}: {
  cloud: CloudState;
  blocked: boolean;
  boardRef: React.RefObject<HTMLDivElement | null>;
  onBack: () => void;
  onPick: (option: string) => void;
  resolve: () => void;
}) {
  const playing = cloud.phase === "playing";
  const resultRef = useRef<HTMLDivElement>(null);
  const feedback = cloud.feedback;
  const message = feedback
    ? feedback.correct
      ? "Correct match!"
      : "Try a different cloud."
    : "";

  useEffect(() => {
    if (cloud.phase === "playing")
      boardRef.current?.focus({ preventScroll: true });
    else resultRef.current?.querySelector("h2")?.focus();
  }, [boardRef, cloud]);

  /** Shake a wrong cloud, then reveal the next clue after the answer resolves. */
  useLayoutEffect(() => {
    if (!feedback) return;

    const wrong = boardRef.current?.querySelector("button[data-wrong]");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const shakes =
      wrong && !reduced
        ? [
            wrong.animate(
              mismatchAnimation.keyframes,
              mismatchAnimation.duration,
            ),
          ]
        : [];
    const timeout = window.setTimeout(
      resolve,
      feedback.correct ? cloudFeedbackMs : mismatchAnimation.duration,
    );

    return () => {
      window.clearTimeout(timeout);
      for (const shake of shakes) shake.cancel();
    };
  }, [feedback, boardRef, resolve]);

  return (
    <section
      aria-label="Cloud Matcher game"
      className="isolate grid h-full min-h-0 min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-2 px-1 py-2 sm:px-2"
    >
      <div>
        <GameProgressHeader onBack={onBack} lives={<GameLives />}>
          <MatchProgress
            matched={cloud.matched}
            matchTargets={cloud.difficulty.matchTargets}
          />
        </GameProgressHeader>
        <div className="grid min-h-8 grid-cols-2 items-center gap-2 px-1 sm:min-h-10">
          <div className="min-w-0 text-left">
            <p role="status" className="sr-only">
              {playing ? message : ""}
            </p>
          </div>
          <div aria-hidden="true" className="min-w-0 text-right" />
        </div>
      </div>

      <div className="col-start-1 row-start-2 flex min-h-0 min-w-0 flex-col overflow-y-auto [overflow-anchor:none]">
        {playing ? (
          <div className="my-auto shrink-0 p-2 [contain:paint]">
            <CloudBoard
              cloud={cloud}
              blocked={blocked}
              boardRef={boardRef}
              pick={onPick}
            />
          </div>
        ) : (
          <div ref={resultRef} className="my-auto p-1">
            <CloudSummary cloud={cloud} />
          </div>
        )}
      </div>
    </section>
  );
}

/** Rapid game panel with a single stack-size target and bottom answers. */
function RapidMatchGame({
  rapid,
  blocked,
  boardRef,
  onBack,
  onAnswer,
  resolve,
}: {
  rapid: RapidState;
  blocked: boolean;
  boardRef: React.RefObject<HTMLDivElement | null>;
  onBack: () => void;
  onAnswer: (answer: "yes" | "no") => void;
  resolve: () => void;
}) {
  const preferences = useMatcherKeyboardPreferences();
  const playing = rapid.phase === "playing";
  const resultRef = useRef<HTMLDivElement>(null);
  const feedback = rapid.feedback;

  useEffect(() => {
    if (playing) boardRef.current?.focus({ preventScroll: true });
    else resultRef.current?.querySelector("h2")?.focus();
  }, [boardRef, playing]);

  /** Shake the wrong answer, then reveal the next pair after the feedback. */
  useLayoutEffect(() => {
    if (!feedback) return;

    const wrong = boardRef.current?.querySelector("button[data-wrong]");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const shakes =
      wrong && !reduced
        ? [
            wrong.animate(
              mismatchAnimation.keyframes,
              mismatchAnimation.duration,
            ),
          ]
        : [];
    const timeout = window.setTimeout(
      resolve,
      feedback.correct ? cloudFeedbackMs : mismatchAnimation.duration,
    );

    return () => {
      window.clearTimeout(timeout);
      for (const shake of shakes) shake.cancel();
    };
  }, [feedback, boardRef, resolve]);

  return (
    <section
      aria-label="Rapid Matcher game"
      className="isolate grid h-full min-h-0 min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-2 px-1 py-2 sm:px-2"
    >
      <div>
        <GameProgressHeader onBack={onBack} lives={<GameLives />}>
          <MatchProgress
            matched={rapid.matched}
            matchTargets={[rapid.pairs.length]}
            label="Pairs identified"
            summary={(matched, target) =>
              `${matched} of ${target} pairs identified.`
            }
            marker
          />
        </GameProgressHeader>
        <div className="grid min-h-8 grid-cols-2 items-center gap-2 px-1 sm:min-h-10">
          <div className="min-w-0 text-left">
            <p role="status" className="sr-only">
              {!playing
                ? ""
                : feedback && !feedback.correct
                  ? "Try a different answer."
                  : "Is this a correct pair?"}
            </p>
          </div>
          <div aria-hidden="true" className="min-w-0 text-right" />
        </div>
      </div>

      <div className="col-start-1 row-start-2 flex min-h-0 min-w-0 flex-col overflow-y-auto [overflow-anchor:none]">
        {playing ? (
          <RapidBoard
            rapid={rapid}
            blocked={blocked}
            preferences={preferences}
            boardRef={boardRef}
            onAnswer={onAnswer}
          />
        ) : (
          <div ref={resultRef} className="my-auto p-1">
            <RapidSummary rapid={rapid} />
          </div>
        )}
      </div>
    </section>
  );
}

function RapidSummary({ rapid }: { rapid: RapidState }) {
  const accuracy = getAccuracy(rapid.matched, rapid.attempts);
  const stackSize = rapid.pairs.length;
  const stats = [
    { label: "Pairs identified", value: `${rapid.matched} of ${stackSize}` },
    {
      label: "Accuracy",
      value: `${accuracy}%`,
      detail: `${rapid.matched} correct out of ${rapid.attempts} answers`,
    },
    { label: "Stack size", value: `${stackSize} words` },
  ];

  return (
    <GameSummaryPanel
      subtitle={`${rapid.difficulty.label} · English and ${rapid.course.label}`}
      stats={stats}
    />
  );
}

export default function CardMatcherPage() {
  const { active } = useLearningLanguages();
  const { historyExitGameId } = useGameSystem();
  return (
    <CardMatcherSession
      key={`${active.code}:${historyExitGameId ?? ""}`}
      course={active}
    />
  );
}

/** Cracked heart shown on the quit confirmation. */
function QuitHeart() {
  const gradientId = useId();

  return (
    <svg
      role="img"
      aria-label="Minus one life"
      viewBox="0 0 120 105"
      className="w-24 sm:w-28"
    >
      <defs>
        <linearGradient id={gradientId} x2="0" y2="1">
          <stop stopColor="#ff476d" />
          <stop offset="1" stopColor="#d20c30" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradientId})`}
        d="M60 102C46 98 2 65 2 34 2 10 21 1 35 3c10 1 19 6 25 13C66 9 75 4 85 3c14-2 33 7 33 31 0 31-44 64-58 68Z"
      />
      <path
        d="m65 12-11 13 9 8-10 9 9 9-7 8"
        fill="none"
        stroke="#8f1329"
        strokeWidth="4"
      />
      <path
        d="M14 27c2-7 8-12 15-13m41 1c5-4 12-5 17-3"
        fill="none"
        stroke="#ff8da2"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <text
        x="60"
        y="80"
        textAnchor="middle"
        fill="white"
        fontSize="34"
        fontWeight="900"
      >
        −1
      </text>
    </svg>
  );
}

function CardMatcherSession({ course }: { course: MapCourse }) {
  const registerNavigationGuard = useSectionNavigationGuard();
  const { masterUser, purchaseHearts } = useMasterUser();
  const {
    session,
    canPlay,
    prepareGame,
    recordTouch,
    recordMistake,
    recordRestart,
    quitGame,
    setStatus,
    setImmersive,
    selectGameWords,
  } = useGameSystem();
  const [difficulty, setDifficulty] = useState<Difficulty>(difficulties[0]);
  const [gameMode, setGameMode] = useState<GameMode>("card-matcher");
  const [mode, setMode] = useState<StackMode>("auto");
  const [stackId, setStackId] = useState("");
  const [round, dispatch] = useReducer(roundReducer, null);
  const [cloud, dispatchCloud] = useReducer(cloudReducer, null);
  const [rapid, dispatchRapid] = useReducer(rapidReducer, null);
  /** Round starter waiting for the loading screen delay to finish. */
  const [pendingGame, setPendingGame] = useState<(() => void) | null>(null);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [refillGemsOpen, setRefillGemsOpen] = useState(false);
  const [pendingQuit, setPendingQuit] = useState<{
    action: () => void;
    refocusBoard: boolean;
    restart: boolean;
  } | null>(null);
  const settingsId = useId();
  const boardRef = useRef<HTMLDivElement>(null);
  /** Clear answer feedback and reveal the next clue after its delay. */
  const resolveCloud = useCallback(
    () => dispatchCloud({ type: "resolve" }),
    [],
  );
  /** Clear the Rapid mismatch feedback and reveal the next pair. */
  const resolveRapid = useCallback(
    () => dispatchRapid({ type: "resolve" }),
    [],
  );
  const phase = round?.phase ?? "ready";
  const cloudPlaying = cloud?.phase === "playing";
  const rapidPlaying = rapid?.phase === "playing";
  const unfinished =
    rapid !== null
      ? rapidPlaying
      : cloud !== null
        ? cloudPlaying
        : phase === "playing" || phase === "roundComplete";
  const penaltyApplies =
    !masterUser.isPremium &&
    (session?.status === "in-progress" || session?.status === "round-complete");
  const depleted = unfinished && !canPlay;
  const refill = SHOP_HEART_REFILL.bundles[1];
  const fadingSlots = depleted ? undefined : getFadingSlots(round);
  const mismatch = typeof round?.feedback === "object" ? round.feedback : null;
  const courseData = masterUser.courses.find(
    ({ courseId }) => courseId === course.code,
  );
  const availableStacks =
    courseData?.customStacks.filter(({ name }) => name.trim() !== "") ?? [];
  const selectedStack =
    mode === "auto"
      ? courseData?.mainStack
      : availableStacks.find(({ id }) => id === stackId);
  const selectedPairs =
    !round && !cloud && !rapid && selectedStack
      ? resolveStack({
          bank: getLocalWordBank(course.language),
          stack: {
            ...selectedStack,
            entries: selectGameWords(selectedStack),
          },
        })
      : undefined;
  const requiredPairs =
    gameMode === "card-matcher" ? difficulty.rows : cloudMinimumPairs;
  const canBegin =
    canPlay &&
    selectedPairs !== undefined &&
    selectedPairs.length >= requiredPairs;
  const inGame = round !== null || cloud !== null || rapid !== null;
  const starting = pendingGame !== null;
  const immersive = starting || inGame;
  const gameSettings = round ? "board" : rapid ? "rapid" : undefined;

  /** Hide the app chrome while the game is loading or in session. */
  useLayoutEffect(() => {
    setImmersive(immersive);
  }, [immersive, setImmersive]);

  useLayoutEffect(() => () => setImmersive(false), [setImmersive]);

  /** Hold the loading screen for a simulated API delay before the round starts. */
  useEffect(() => {
    if (!pendingGame) return;
    const timeout = window.setTimeout(() => {
      pendingGame();
      setPendingGame(null);
    }, gameLoading.delayMs);
    return () => window.clearTimeout(timeout);
  }, [pendingGame]);

  /** Defer in-app section navigation while the current game is unfinished. */
  useLayoutEffect(() => {
    if (!unfinished) return;
    return registerNavigationGuard?.((navigate) => {
      setPendingQuit(
        (pending) =>
          pending ?? {
            action: () => {
              quitGame();
              navigate();
            },
            refocusBoard: false,
            restart: false,
          },
      );
    });
  }, [registerNavigationGuard, unfinished, quitGame]);

  /** Clear only the current mismatch, keeping the status message available. */
  useLayoutEffect(() => {
    if (!mismatch || !boardRef.current) return;

    const cards = boardRef.current.querySelectorAll("button[data-incorrect]");
    const { duration, keyframes } = mismatchAnimation;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const shakes = reduced
      ? []
      : Array.from(cards, (card) => card.animate(keyframes, duration));
    const timeout = window.setTimeout(() => {
      dispatch({ type: "shakeComplete", slots: mismatch });
    }, duration);

    return () => {
      window.clearTimeout(timeout);
      for (const shake of shakes) shake.cancel();
    };
  }, [mismatch]);

  /** Keep both cards on one fade cycle, even during unrelated selections. */
  useLayoutEffect(() => {
    if (fadingSlots === undefined || !boardRef.current) return;

    const cards = boardRef.current.querySelectorAll("button[data-fading]");
    const fades = Array.from(cards, (card) =>
      card.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: fadeMs,
        fill: "forwards",
      }),
    );
    fades[0].onfinish = () =>
      dispatch({ type: "fadeComplete", slots: fadingSlots });

    return () => {
      for (const fade of fades) {
        fade.onfinish = null;
        fade.cancel();
      }
    };
  }, [fadingSlots]);

  /** Start the selected mode's round once the loading screen has finished. */
  function startRound() {
    if (!selectedPairs) return;
    if (gameMode === "cloud-matcher") {
      prepareGame({
        mode: "cloud-matcher",
        difficulty: difficulty.id,
        courseId: course.code,
      });
      dispatchCloud({
        type: "start",
        cloud: createCloudRound(difficulty, course, selectedPairs),
      });
      return;
    }
    if (gameMode === "rapid-matcher") {
      prepareGame({
        mode: "rapid-matcher",
        difficulty: difficulty.id,
        courseId: course.code,
      });
      dispatchRapid({
        type: "start",
        rapid: createRapidRound(difficulty, course, selectedPairs),
      });
      return;
    }
    prepareGame({
      mode: "card-matcher",
      difficulty: difficulty.id,
      courseId: course.code,
    });
    dispatch({
      type: "start",
      round: createRound(difficulty, course, selectedPairs),
    });
  }

  /** Show the loading screen before handing over to the round starter. */
  function begin() {
    if (!canBegin || !selectedPairs || pendingGame) return;
    setSettingsOpen(false);
    setPendingGame(() => startRound);
  }

  /** Stop the pending load and return to the setup window. */
  function cancelLoad() {
    setPendingGame(null);
  }

  function pick(selection: Selection) {
    if (!round || !canPlay || controlsOpen) return;
    const action: RoundAction = {
      type: "pick",
      selection,
      useNewer: {
        left: Math.random() < newerSlotChance,
        right: Math.random() < newerSlotChance,
      },
    };
    const updated = roundReducer(round, action);
    if (!updated || updated === round) return;
    recordTouch();
    if (updated.attempts > round.attempts && updated.matched === round.matched)
      recordMistake();
    if (updated.phase === "roundComplete") setStatus("round-complete");
    if (updated.phase === "complete") setStatus("completed");
    dispatch(action);
  }

  function restart() {
    if (!round || !canPlay) return;

    if (unfinished) recordRestart();
    prepareGame({
      mode: "card-matcher",
      difficulty: round.difficulty.id,
      courseId: round.course.code,
    });
    setSettingsOpen(false);
    setControlsOpen(false);
    dispatch({
      type: "start",
      round: createRound(round.difficulty, round.course, round.pairs, true),
    });
    boardRef.current?.focus({ preventScroll: true });
  }

  function pickCloud(option: string) {
    if (!cloud || !canPlay || controlsOpen || cloud.feedback) return;
    const correct = option === cloud.prompt.pair.translation;
    const action: CloudAction = {
      type: "pick",
      option,
      nextPrompt: correct
        ? createCloudPrompt(
            cloud.pairs,
            cloudAnswerCounts[cloud.difficulty.id],
            cloud.prompt.pair,
          )
        : null,
    };
    const updated = cloudReducer(cloud, action);
    if (!updated || updated === cloud) return;
    recordTouch();
    if (updated.attempts > cloud.attempts && updated.matched === cloud.matched)
      recordMistake();
    if (updated.phase === "complete") setStatus("completed");
    dispatchCloud(action);
  }

  function restartCloud() {
    if (!cloud || !canPlay) return;

    if (cloudPlaying) recordRestart();
    prepareGame({
      mode: "cloud-matcher",
      difficulty: cloud.difficulty.id,
      courseId: cloud.course.code,
    });
    setControlsOpen(false);
    dispatchCloud({
      type: "start",
      cloud: createCloudRound(cloud.difficulty, cloud.course, cloud.pairs),
    });
    boardRef.current?.focus({ preventScroll: true });
  }

  function answerRapid(answer: "yes" | "no") {
    if (!rapid || !canPlay || controlsOpen || rapid.feedback) return;
    const action: RapidAction = { type: "answer", answer };
    const updated = rapidReducer(rapid, action);
    if (!updated || updated === rapid) return;
    recordTouch();
    if (updated.attempts > rapid.attempts && updated.matched === rapid.matched)
      recordMistake();
    if (updated.phase === "complete") setStatus("completed");
    dispatchRapid(action);
  }

  function restartRapid() {
    if (!rapid || !canPlay) return;

    if (rapidPlaying) recordRestart();
    prepareGame({
      mode: "rapid-matcher",
      difficulty: rapid.difficulty.id,
      courseId: rapid.course.code,
    });
    setSettingsOpen(false);
    setControlsOpen(false);
    dispatchRapid({
      type: "start",
      rapid: createRapidRound(rapid.difficulty, rapid.course, rapid.pairs),
    });
    boardRef.current?.focus({ preventScroll: true });
  }

  function exitRound() {
    if (unfinished) quitGame();
    setSettingsOpen(false);
    setControlsOpen(false);
    setRefillGemsOpen(false);
    dispatch({ type: "reset" });
    dispatchCloud({ type: "reset" });
    dispatchRapid({ type: "reset" });
    setDifficulty(difficulties[0]);
  }

  /** Run the original exit, reset or navigation action only after confirmation. */
  function requestQuit(
    action: () => void,
    refocusBoard = false,
    restart = false,
  ) {
    if (unfinished) {
      setPendingQuit((pending) => pending ?? { action, refocusBoard, restart });
    } else action();
  }

  function requestExitRound() {
    requestQuit(exitRound);
  }

  function resolveQuit(confirmed: boolean) {
    setPendingQuit(null);
    if (confirmed) pendingQuit?.action();
  }

  const controls = round ? (
    <GameActions
      phase={round.phase}
      canPlay={canPlay}
      settingsId={settingsId}
      settingsOpen={settingsOpen}
      onToggleSettings={() => setSettingsOpen((open) => !open)}
      onRestart={() => requestQuit(restart, true, true)}
      onExit={requestExitRound}
    />
  ) : cloud ? (
    <GameActions
      phase={cloud.phase}
      canPlay={canPlay}
      onRestart={() => requestQuit(restartCloud, true, true)}
      onExit={requestExitRound}
    />
  ) : rapid ? (
    <GameActions
      phase={rapid.phase}
      canPlay={canPlay}
      settingsId={settingsId}
      settingsOpen={settingsOpen}
      onToggleSettings={() => setSettingsOpen((open) => !open)}
      onRestart={() => requestQuit(restartRapid, true, true)}
      onExit={requestExitRound}
    />
  ) : (
    <AdvancedSetup>
      <GameModeSelector mode={gameMode} onModeChange={setGameMode} />
      <DifficultySelector difficulty={difficulty} onSelect={setDifficulty} />
      <StackSelector
        mode={mode}
        onModeChange={setMode}
        stacks={availableStacks}
        stackId={stackId}
        onStackChange={setStackId}
      />
    </AdvancedSetup>
  );

  const keyboardSettings = gameSettings ? (
    <div id={settingsId} hidden={!settingsOpen} className="min-w-0">
      {settingsOpen && <KeyboardSettings variant={gameSettings} />}
    </div>
  ) : null;

  return (
    <>
      <SetPageTitle title="Card Matcher" />
      <ConfirmationDialog
        {...quitConfirmation}
        confirmLabel={
          pendingQuit?.restart
            ? quitConfirmation.restartLabel
            : quitConfirmation.confirmLabel
        }
        open={pendingQuit !== null}
        illustration={penaltyApplies ? <QuitHeart /> : undefined}
        confirmFocus={pendingQuit?.refocusBoard ? boardRef : undefined}
        onResolve={resolveQuit}
      />
      <ConfirmationDialog
        open={depleted && pendingQuit === null}
        message="You've run out of hearts"
        confirmLabel={`Refill 5 hearts · ${refill.cost} gems`}
        cancelLabel="Quit"
        confirmDisabled={masterUser.gems < refill.cost}
        confirmFocus={boardRef}
        preventEscape
        onResolve={(confirmed) => {
          if (confirmed) {
            purchaseHearts(refill.hearts);
            setRefillGemsOpen(false);
          } else exitRound();
        }}
      >
        <p className="font-bold">
          Gems: {masterUser.gems.toLocaleString("en-GB")}
        </p>
        {masterUser.gems < refill.cost && (
          <button
            type="button"
            className="font-bold underline"
            onClick={() => setRefillGemsOpen((open) => !open)}
          >
            Purchase gems
          </button>
        )}
        {refillGemsOpen && <QuickGemPurchases />}
      </ConfirmationDialog>
      <div
        className={
          immersive
            ? STYLING_CLASSES.gameViewport
            : "relative mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)]"
        }
      >
        <div
          className={
            immersive
              ? "h-full min-w-0"
              : "h-[var(--learning-viewport-height)] min-w-0"
          }
        >
          {round ? (
            <MatchGame
              onBack={requestExitRound}
              round={round}
              blocked={depleted || controlsOpen}
              boardRef={boardRef}
              onPick={pick}
              onContinue={() => {
                if (!canPlay) return;
                setStatus("in-progress");
                dispatch({
                  type: "continue",
                  rightOrder: shuffle(openingOrder),
                });
              }}
            />
          ) : cloud ? (
            <CloudMatchGame
              onBack={requestExitRound}
              cloud={cloud}
              blocked={depleted || controlsOpen}
              boardRef={boardRef}
              onPick={pickCloud}
              resolve={resolveCloud}
            />
          ) : rapid ? (
            <RapidMatchGame
              onBack={requestExitRound}
              rapid={rapid}
              blocked={depleted || controlsOpen}
              boardRef={boardRef}
              onAnswer={answerRapid}
              resolve={resolveRapid}
            />
          ) : starting ? (
            <LoadingScreen
              message={gameLoading.message}
              onCancel={cancelLoad}
            />
          ) : (
            <MatchSetup
              mode={gameMode}
              difficulty={difficulty}
              course={course}
              stack={selectedStack}
              canBegin={canBegin}
              hasHearts={canPlay}
              onBegin={begin}
              onModeChange={setGameMode}
              onDifficultyChange={setDifficulty}
              mobileSelector={controls}
            />
          )}
        </div>
        {!immersive && <CardMatcherFeed>{controls}</CardMatcherFeed>}
      </div>
      {inGame && (
        <GameControls
          open={controlsOpen}
          onOpenChange={(open) => {
            setControlsOpen(open);
            if (!open) setSettingsOpen(false);
          }}
        >
          {controls}
          {keyboardSettings}
        </GameControls>
      )}
    </>
  );
}
