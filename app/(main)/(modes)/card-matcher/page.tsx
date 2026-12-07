"use client";

import {
  CARD_MATCHER_CLOCK_TICK_MS as clockTickMs,
  CARD_MATCHER_COLUMNS as columns,
  CARD_MATCHER_DECK_ORDER as deckOrder,
  CARD_MATCHER_DEFAULT_PREFERENCES as defaultPreferences,
  CARD_MATCHER_DIFFICULTIES as difficulties,
  CARD_MATCHER_FEED_MESSAGES as feedMessages,
  CARD_MATCHER_OPENING_ORDER as openingOrder,
  CARD_MATCHER_PREFERENCE_KEY as preferenceKey,
  CARD_MATCHER_ROUND_MESSAGES as roundMessages,
  CARD_MATCHER_SETUP as setup,
  CARD_MATCHER_SHORTCUT_ROWS as shortcutRows,
  CARD_MATCHER_TARGET_MATCHES as targetMatches,
  CARD_MATCHER_TIME_LIMIT_MS as timeLimit,
  CARD_MATCHER_WORD_PAIRS as wordPairs,
  type CardMatcherPhase as Phase,
} from "@/app/constants/game-constants";
import { DASHBOARD_PATH } from "@/app/constants/modes-constants";
import { FeedWrapper } from "@/components/feed-wrapper";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Check,
  Clock3,
  LogOut,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useId,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";

/** Vocabulary board positions and the settings captured when a run begins. */
type Difficulty = (typeof difficulties)[number];
type ActivePhase = Exclude<Phase, "ready">;
type Side = (typeof columns)[number]["side"];
type Slots = Record<Side, number>;
type Selection = { side: Side; row: number };
type Feedback = "correct" | Slots | null;

type Round = {
  difficulty: Difficulty;
  columns: Record<Side, number[]>;
  deck: number[];
  nextPair: number;
  selected: Selection | null;
  held: Slots | null;
  feedback: Feedback;
  matched: number;
  phase: ActivePhase;
  remaining: number;
  deadline: number | null;
};

type RoundAction =
  | { type: "pick"; selection: Selection; now: number; placement: number }
  | { type: "tick"; now: number }
  | { type: "pause"; now: number }
  | { type: "start"; round: Round }
  | { type: "reset" };

/** Round setup, elapsed time, and atomic replacement of one pair. */
function shuffle(items: number[]) {
  const order = [...items];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  return order;
}

function createRound(
  difficulty: Difficulty,
  now: number,
  deck = deckOrder,
  rightOrder = openingOrder,
): Round {
  const left = deck.slice(0, difficulty.rows);
  return {
    difficulty,
    columns: {
      left,
      right: rightOrder
        .filter((index) => index < left.length)
        .map((index) => left[index]),
    },
    deck,
    nextPair: left.length,
    selected: null,
    held: null,
    feedback: null,
    matched: 0,
    phase: "playing",
    remaining: timeLimit,
    deadline: now + timeLimit,
  };
}

function updateTime(round: Round, now: number): Round {
  if (round.phase !== "playing" || round.deadline === null) return round;

  const remaining = Math.max(0, round.deadline - now);
  return remaining === 0
    ? { ...round, remaining, deadline: null, phase: "expired", selected: null }
    : { ...round, remaining };
}

function resolveMatch(round: Round, slots: Slots, placement: number): Round {
  const matched = round.matched + 1;
  const completed = matched === targetMatches;
  const resolved: Round = {
    ...round,
    matched,
    phase: completed ? "complete" : round.phase,
    deadline: completed ? null : round.deadline,
    selected: null,
    held: slots,
    feedback: "correct",
  };
  if (!round.held || completed) return resolved;

  const previous = round.held;
  const leftFromLatest = placement % 2 === 1;
  const rightFromLatest = placement >= 2;
  const leftReplacement = leftFromLatest ? slots.left : previous.left;
  const rightReplacement = rightFromLatest ? slots.right : previous.right;

  // Cycle through the vocabulary only after the deck is exhausted.
  // Avoid putting the same word into two visible positions in either column.
  let next = round.nextPair;
  while (
    round.columns.left.includes(round.deck[next]) ||
    round.columns.right.includes(round.deck[next])
  ) {
    next = (next + 1) % round.deck.length;
  }
  const pair = round.deck[next];

  return {
    ...resolved,
    columns: {
      left: round.columns.left.map((word, row) =>
        row === leftReplacement ? pair : word,
      ),
      right: round.columns.right.map((word, row) =>
        row === rightReplacement ? pair : word,
      ),
    },
    nextPair: (next + 1) % round.deck.length,
    held: {
      left: leftFromLatest ? previous.left : slots.left,
      right: rightFromLatest ? previous.right : slots.right,
    },
  };
}

function roundReducer(state: Round | null, action: RoundAction): Round | null {
  if (action.type === "start") return action.round;
  if (action.type === "reset") return null;
  if (!state) return state;

  const round = updateTime(state, action.now);
  if (action.type === "tick") return round;

  if (action.type === "pause") {
    if (round.phase === "paused") {
      return {
        ...round,
        phase: "playing",
        deadline: action.now + round.remaining,
      };
    }
    if (round.phase === "playing") {
      return { ...round, phase: "paused", deadline: null };
    }
    return round;
  }

  const selection = action.selection;
  if (
    round.phase !== "playing" ||
    round.held?.[selection.side] === selection.row
  ) {
    return round;
  }

  const previous = round.selected;

  if (!previous || previous.side === selection.side) {
    return {
      ...round,
      selected: previous?.row === selection.row ? null : selection,
      feedback: null,
    };
  }

  const slots =
    selection.side === "left"
      ? { left: selection.row, right: previous.row }
      : { left: previous.row, right: selection.row };

  if (round.columns.left[slots.left] !== round.columns.right[slots.right]) {
    return { ...round, selected: null, feedback: slots };
  }
  return resolveMatch(round, slots, action.placement);
}

/** Position-based keyboard controls and their device-local preferences. */
type KeyboardPreferences = typeof defaultPreferences;

function subscribeToPreferences(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(preferenceKey, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(preferenceKey, callback);
  };
}

let sessionPreferences: string | null = null;

function readPreferences() {
  if (sessionPreferences !== null) return sessionPreferences;

  try {
    return window.localStorage.getItem(preferenceKey);
  } catch {
    return null;
  }
}

function parsePreferences(raw: string | null): KeyboardPreferences {
  try {
    if (!raw) return defaultPreferences;

    const value = JSON.parse(raw) as KeyboardPreferences;
    const validKeys =
      Array.isArray(value.keys) &&
      value.keys.length === shortcutRows * columns.length &&
      value.keys.every(
        (key) => typeof key === "string" && /^[a-z0-9]$/.test(key),
      ) &&
      new Set(value.keys).size === value.keys.length;
    return validKeys &&
      typeof value.enabled === "boolean" &&
      typeof value.showHints === "boolean"
      ? value
      : defaultPreferences;
  } catch {
    return defaultPreferences;
  }
}

function savePreferences(preferences: KeyboardPreferences) {
  const value = JSON.stringify(preferences);
  try {
    window.localStorage.setItem(preferenceKey, value);
    sessionPreferences = null;
  } catch {
    sessionPreferences = value;
  }
  window.dispatchEvent(new Event(preferenceKey));
}

function KeyboardOptions({
  preferences,
}: {
  preferences: KeyboardPreferences;
}) {
  const [message, setMessage] = useState("");

  function assignKey(position: number, value: string) {
    const key = value.toLowerCase();
    if (!/^[a-z0-9]$/.test(key)) {
      setMessage("Choose a letter or number.");
      return;
    }
    if (
      preferences.keys.some(
        (existing, index) => index !== position && existing === key,
      )
    ) {
      setMessage(`${key.toUpperCase()} is already assigned.`);
      return;
    }
    savePreferences({
      ...preferences,
      keys: preferences.keys.map((existing, index) =>
        index === position ? key : existing,
      ),
    });
    setMessage("");
  }

  return (
    <details className="mt-4 rounded-xl border border-border bg-card px-4 py-3">
      <summary className="cursor-pointer font-bold">Keyboard controls</summary>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={preferences.enabled}
            onChange={(event) =>
              savePreferences({ ...preferences, enabled: event.target.checked })
            }
          />
          Enable shortcuts
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={preferences.showHints}
            onChange={(event) =>
              savePreferences({
                ...preferences,
                showHints: event.target.checked,
              })
            }
          />
          Show key hints
        </label>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        {columns.map(({ side, label }, columnIndex) => (
          <div key={side} className="grid gap-2">
            <p className="text-sm font-bold">{label}</p>
            {preferences.keys
              .slice(
                columnIndex * shortcutRows,
                (columnIndex + 1) * shortcutRows,
              )
              .map((key, row) => (
                <label
                  key={row}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  Row {row + 1}
                  <input
                    aria-label={`${label} row ${row + 1} shortcut`}
                    className="w-12 rounded-md border border-border bg-background px-2 py-1 text-center font-bold focus-visible:outline-2 focus-visible:outline-ring"
                    value={key.toUpperCase()}
                    maxLength={1}
                    onFocus={(event) => event.currentTarget.select()}
                    onChange={(event) =>
                      assignKey(
                        columnIndex * shortcutRows + row,
                        event.target.value,
                      )
                    }
                  />
                </label>
              ))}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="rounded-md py-1 text-sm font-bold hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          onClick={() => {
            savePreferences(defaultPreferences);
            setMessage("");
          }}
        >
          Reset shortcuts
        </button>
        <span role="status" className="text-sm text-muted-foreground">
          {message}
        </span>
      </div>
    </details>
  );
}

/** Progress track, checkpoint dots, and the count-only pointer bubble. */
function MatchProgress({
  matched,
  rounds,
}: {
  matched: number;
  rounds: number;
}) {
  const checkpoints = Array.from({ length: rounds }, (_, index) =>
    Math.ceil(((index + 1) * targetMatches) / rounds),
  );
  const completed = checkpoints.filter(
    (checkpoint) => matched >= checkpoint,
  ).length;
  const position = `${(matched / targetMatches) * 100}%`;

  return (
    <div
      role="progressbar"
      aria-label="Words matched"
      aria-valuemin={0}
      aria-valuemax={targetMatches}
      aria-valuenow={matched}
      aria-valuetext={`${matched} of ${targetMatches} words matched. ${completed} of ${rounds} checkpoints reached.`}
      className="mx-6"
    >
      <svg
        aria-hidden="true"
        width="100%"
        height="65"
        className="block overflow-visible"
      >
        <rect
          y="48"
          width="100%"
          height="12"
          rx="6"
          fill="var(--mode-border)"
        />
        <rect
          y="48"
          width={position}
          height="12"
          rx="6"
          fill="var(--mode-action)"
        />
        {checkpoints.map((checkpoint) => (
          <svg
            key={checkpoint}
            x={`${(checkpoint / targetMatches) * 100}%`}
            width="1"
            height="65"
            overflow="visible"
          >
            <circle
              cy="54"
              r="12"
              fill={
                matched >= checkpoint
                  ? "var(--mode-action)"
                  : "var(--mode-border)"
              }
            />
            <circle cy="54" r="5" fill="var(--card)" />
          </svg>
        ))}
        <svg x={position} width="1" height="65" overflow="visible">
          <path
            d="M -14 2 H 14 Q 23 2 23 11 V 27 Q 23 36 14 36 H 7 L 0 46 L -7 36 H -14 Q -23 36 -23 27 V 11 Q -23 2 -14 2 Z"
            fill="var(--card)"
            stroke="var(--mode-action)"
            strokeWidth="2"
          />
          <text
            y="19"
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-foreground text-lg font-black tabular-nums"
          >
            {matched}
          </text>
        </svg>
      </svg>
    </div>
  );
}

function MatchBoard({
  round,
  preferences,
  boardRef,
  pick,
  togglePause,
}: {
  round: Round;
  preferences: KeyboardPreferences;
  boardRef: React.RefObject<HTMLDivElement | null>;
  pick: (selection: Selection) => void;
  togglePause: () => void;
}) {
  const canPlay = round.phase === "playing";

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.repeat) {
      if (event.key === "Enter" || event.key === " ") event.preventDefault();
      return;
    }
    if (event.key === "Escape" && (canPlay || round.phase === "paused")) {
      event.preventDefault();
      togglePause();
      return;
    }

    if (!canPlay || !preferences.enabled) return;
    const index = preferences.keys.indexOf(event.key.toLowerCase());
    if (index < 0) return;

    const row = index % shortcutRows;
    if (row >= round.difficulty.rows) return;

    event.preventDefault();
    pick({ side: index < shortcutRows ? "left" : "right", row });
  }

  return (
    <div
      ref={boardRef}
      tabIndex={0}
      role="group"
      aria-label="English and Chichewa matching board"
      onKeyDown={handleKey}
      className="grid grid-cols-2 gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:gap-6"
    >
      {columns.map(({ side, label, language, wordIndex }, columnIndex) => (
        <div
          key={side}
          role="group"
          aria-label={label}
          className="grid min-w-0 gap-2 sm:gap-3"
        >
          <p
            aria-hidden="true"
            className="text-center text-sm font-extrabold sm:text-lg"
          >
            {label}
          </p>
          {round.columns[side].map((pair, row) => {
            const held = round.held?.[side] === row;
            const selected =
              round.selected?.side === side && round.selected.row === row;
            const incorrect =
              round.feedback !== null &&
              round.feedback !== "correct" &&
              round.feedback[side] === row;
            const disabled = !canPlay || held;
            const hint =
              preferences.enabled && preferences.showHints
                ? preferences.keys[
                    columnIndex * shortcutRows + row
                  ].toUpperCase()
                : null;

            return (
              <button
                key={row}
                type="button"
                tabIndex={disabled ? -1 : 0}
                aria-disabled={disabled}
                aria-pressed={selected}
                onClick={() => pick({ side, row })}
                className={cn(
                  "relative flex min-h-12 min-w-0 items-center justify-center rounded-xl border-2 bg-card px-2 py-2 text-center text-base font-black leading-tight text-[color:var(--mode-action)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:transition-colors sm:min-h-16 sm:rounded-2xl sm:px-9 sm:text-2xl lg:text-3xl",
                  "border-[color:var(--mode-border)]",
                  !disabled && "cursor-pointer hover:bg-accent",
                  selected && "border-[color:var(--mode-action)] bg-accent",
                  held &&
                    "border-transparent bg-[color:color-mix(in_oklab,var(--card)_82%,var(--muted-foreground))] pr-6 text-muted-foreground sm:pr-9",
                  incorrect &&
                    "border-destructive bg-destructive/10 text-destructive",
                )}
              >
                <span lang={language} className="wrap-anywhere">
                  {wordPairs[pair][wordIndex]}
                </span>
                {held && (
                  <Check
                    aria-hidden="true"
                    className="absolute right-1 size-4 sm:right-3 sm:size-5"
                  />
                )}
                {held && <span className="sr-only">, matched</span>}
                {!disabled && hint && (
                  <kbd
                    aria-hidden="true"
                    className="absolute top-1 right-1 rounded bg-accent px-1 text-[10px] text-muted-foreground sm:top-2 sm:right-2 sm:text-xs"
                  >
                    {hint}
                  </kbd>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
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
            <span className="grid">
              <span className="font-bold">{option.label}</span>
              <span className="text-sm text-muted-foreground">
                {option.rounds} rounds · {option.rows} rows
              </span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

function MatchSetup({
  difficulty,
  onBegin,
  mobileSelector,
}: {
  difficulty: Difficulty;
  onBegin: () => void;
  mobileSelector: ReactNode;
}) {
  return (
    <section
      aria-labelledby="card-matcher-setup"
      className="grid min-w-0 justify-items-center gap-6 rounded-3xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] px-4 py-6 text-center shadow-sm sm:gap-8 sm:px-8 sm:py-8"
    >
      <h1 id="card-matcher-setup" className="text-3xl font-black sm:text-4xl">
        Card Matcher
      </h1>
      <svg
        aria-hidden="true"
        viewBox="0 0 320 204"
        className="w-44 sm:w-64 2xl:w-72"
      >
        <rect
          x="18"
          y="17"
          width="130"
          height="170"
          rx="26"
          fill="#6238f5"
          transform="rotate(-14 83 102)"
        />
        <rect
          x="172"
          y="17"
          width="130"
          height="170"
          rx="26"
          fill="#c5adfa"
          transform="rotate(14 237 102)"
        />
        <path
          d="M46 94h32m-32 29h32m164-29h32m-32 29h32"
          stroke="white"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M160 47C172 78 180 88 215 102C180 115 172 125 160 157C147 125 139 115 105 102C139 88 147 78 160 47Z"
          fill="#270a62"
          stroke="white"
          strokeWidth="12"
          strokeLinejoin="round"
        />
      </svg>
      <p className="max-w-xl font-semibold text-muted-foreground sm:text-lg">
        {setup.description}
      </p>

      <dl className="grid w-full max-w-2xl grid-cols-3 divide-x divide-[color:var(--mode-border)] overflow-hidden rounded-2xl border border-[color:var(--mode-border)] bg-card">
        <div className="min-w-0 px-1 py-3 sm:px-2 sm:py-4">
          <dt className="text-[0.625rem] font-bold text-muted-foreground uppercase sm:text-sm">
            Language
          </dt>
          <dd className="mt-1 text-sm font-extrabold sm:text-xl">
            <span aria-hidden="true">{setup.language}</span>
            <span className="sr-only">{setup.languageName}</span>
          </dd>
        </div>
        <div className="min-w-0 px-1 py-3 sm:px-2 sm:py-4">
          <dt className="text-[0.625rem] font-bold text-muted-foreground uppercase sm:text-sm">
            Difficulty
          </dt>
          <dd className="mt-1 wrap-anywhere text-sm font-extrabold sm:text-xl">
            {difficulty.label}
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
          className="min-h-12 w-full gap-3 rounded-2xl text-lg"
          onClick={onBegin}
        >
          Begin
          <ArrowRight aria-hidden="true" className="size-5" />
        </Button>
        <Link
          href={DASHBOARD_PATH}
          className="rounded px-2 py-1 font-bold text-[color:var(--mode-action)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring motion-safe:transition-colors hover:text-foreground"
        >
          Go Back
        </Link>
      </div>
    </section>
  );
}

/** Coaching and round actions in the shared feedback wrapper. */
function RoundActions({
  phase,
  onPause,
  onRestart,
  onExit,
}: {
  phase: ActivePhase;
  onPause: () => void;
  onRestart: () => void;
  onExit: () => void;
}) {
  const paused = phase === "paused";
  const finished = phase === "complete" || phase === "expired";
  const ActionIcon = finished ? RotateCcw : paused ? Play : Pause;
  const actionLabel = finished ? "Play again" : paused ? "Resume" : "Pause";

  return (
    <div className="grid gap-3">
      <Button
        type="button"
        variant="ghost"
        className="h-12 w-full gap-3 border border-[color:var(--mode-border)] bg-accent text-foreground hover:bg-background focus-visible:outline-ring"
        onClick={finished ? onRestart : onPause}
      >
        <ActionIcon aria-hidden="true" className="size-5" />
        {actionLabel}
      </Button>
      <Button
        type="button"
        variant="ghost"
        className="h-12 w-full gap-3 border border-[color:var(--mode-border)] bg-card text-foreground hover:bg-accent focus-visible:outline-ring"
        onClick={onExit}
      >
        <LogOut aria-hidden="true" className="size-5" />
        Exit round
      </Button>
    </div>
  );
}

function CardMatcherFeed({
  phase,
  matched,
  children,
}: {
  phase: Phase;
  matched: number;
  children: ReactNode;
}) {
  const { title, detail } =
    feedMessages[phase === "playing" && matched === 0 ? "ready" : phase];

  return (
    <aside
      aria-label="Card Matcher feedback"
      className="hidden min-w-0 xl:block"
    >
      <FeedWrapper statusFor="/card-matcher">
        <div className="flex flex-col gap-4">
          <Card className="relative min-h-44 justify-center overflow-hidden rounded-2xl border border-[color:var(--mode-border)] bg-[color:var(--journey-hero-surface)] bg-[image:var(--journey-hero-image)] bg-cover bg-center p-4 shadow-sm ring-0 2xl:p-5">
            <div className="relative z-10 w-3/5">
              <h2 className="text-2xl leading-tight font-extrabold 2xl:text-3xl">
                {title}
              </h2>
              <p className="mt-2 text-sm font-semibold 2xl:text-base">
                {detail}
              </p>
            </div>
            <div className="pointer-events-none absolute right-0 bottom-0 h-[90%] w-2/5">
              <Image
                src="/images/mascot-default-pose.png"
                alt=""
                fill
                sizes="(min-width: 1536px) 200px, 130px"
                className="object-contain object-right-bottom"
              />
            </div>
          </Card>

          <Card className="rounded-2xl border border-border p-4 shadow-sm ring-0 2xl:p-5">
            {children}
          </Card>
        </div>
      </FeedWrapper>
    </aside>
  );
}

/** Active board, timer, and controls available when the feedback wrapper is hidden. */
function MatchGame({
  round,
  boardRef,
  onPick,
  onPause,
  mobileActions,
}: {
  round: Round;
  boardRef: React.RefObject<HTMLDivElement | null>;
  onPick: (selection: Selection) => void;
  onPause: () => void;
  mobileActions: ReactNode;
}) {
  const savedPreferences = useSyncExternalStore(
    subscribeToPreferences,
    readPreferences,
    () => null,
  );
  const preferences = parsePreferences(savedPreferences);
  const seconds = Math.ceil(round.remaining / 1000);
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const message =
    roundMessages[round.phase] ??
    (round.feedback === "correct"
      ? "Correct match!"
      : round.feedback
        ? "Try a different pair."
        : "");

  useEffect(() => {
    boardRef.current?.focus();
  }, [boardRef]);

  return (
    <section
      aria-label="Card Matcher game"
      className="min-w-0 rounded-3xl border border-[color:var(--mode-border)] bg-[color:color-mix(in_oklab,var(--card)_78%,var(--accent))] px-3 pt-3 pb-4 shadow-sm sm:px-6 sm:pt-5 sm:pb-5"
    >
      <MatchProgress matched={round.matched} rounds={round.difficulty.rounds} />

      <div className="flex min-h-14 items-center justify-between gap-2 px-1 sm:min-h-20">
        <p role="status" className="font-bold text-muted-foreground">
          {message}
        </p>
        <span
          role="timer"
          aria-label="Time remaining"
          className="flex shrink-0 items-center gap-1.5 text-sm font-bold text-muted-foreground tabular-nums"
        >
          <Clock3 aria-hidden="true" className="size-4" />
          {time}
        </span>
      </div>

      <MatchBoard
        round={round}
        preferences={preferences}
        boardRef={boardRef}
        pick={onPick}
        togglePause={onPause}
      />

      <div className="mt-5 border-t border-border pt-3 xl:hidden">
        {mobileActions}
      </div>

      {round.phase === "paused" && (
        <KeyboardOptions preferences={preferences} />
      )}
    </section>
  );
}

export default function CardMatcherPage() {
  const [difficulty, setDifficulty] = useState<Difficulty>(difficulties[0]);
  const [round, dispatch] = useReducer(roundReducer, null);
  const boardRef = useRef<HTMLDivElement>(null);
  const phase = round?.phase ?? "ready";

  useEffect(() => {
    if (phase !== "playing") return;

    const timer = window.setInterval(() => {
      dispatch({ type: "tick", now: performance.now() });
    }, clockTickMs);
    return () => window.clearInterval(timer);
  }, [phase]);

  function begin() {
    dispatch({
      type: "start",
      round: createRound(difficulty, performance.now()),
    });
  }

  function pick(selection: Selection) {
    dispatch({
      type: "pick",
      selection,
      now: performance.now(),
      placement: Math.floor(Math.random() * 4),
    });
  }

  function togglePause() {
    dispatch({ type: "pause", now: performance.now() });
    if (phase === "paused") boardRef.current?.focus();
  }

  function restart() {
    if (!round) return;

    dispatch({
      type: "start",
      round: createRound(
        round.difficulty,
        performance.now(),
        shuffle(deckOrder),
        shuffle(openingOrder),
      ),
    });
    boardRef.current?.focus();
  }

  function exitRound() {
    dispatch({ type: "reset" });
    setDifficulty(difficulties[0]);
  }

  const controls = round ? (
    <RoundActions
      phase={round.phase}
      onPause={togglePause}
      onRestart={restart}
      onExit={exitRound}
    />
  ) : (
    <DifficultySelector difficulty={difficulty} onSelect={setDifficulty} />
  );

  return (
    <>
      <SetPageTitle title="Card Matcher" />
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-4 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)]">
        {round ? (
          <MatchGame
            round={round}
            boardRef={boardRef}
            onPick={pick}
            onPause={togglePause}
            mobileActions={controls}
          />
        ) : (
          <MatchSetup
            difficulty={difficulty}
            onBegin={begin}
            mobileSelector={controls}
          />
        )}
        <CardMatcherFeed phase={phase} matched={round?.matched ?? 0}>
          {controls}
        </CardMatcherFeed>
      </div>
    </>
  );
}
