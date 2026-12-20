"use client";

import {
  CARD_MATCHER_COLUMNS as columns,
  CARD_MATCHER_CLOUD_ANSWER_COUNTS as cloudAnswerCounts,
  CARD_MATCHER_CLOUD_CLUE_TEXT_SCALE as clueTextScale,
  CARD_MATCHER_CLOUD_FEEDBACK_MS as cloudFeedbackMs,
  CARD_MATCHER_CLOUD_FOCUS_STAGGER as cloudFocusStagger,
  CARD_MATCHER_CLOUD_MINIMUM_PAIRS as cloudMinimumPairs,
  CARD_MATCHER_DEFAULT_PREFERENCES as defaultPreferences,
  CARD_MATCHER_DIFFICULTIES as difficulties,
  CARD_MATCHER_FADE_MS as fadeMs,
  CARD_MATCHER_GAME_MODES,
  CARD_MATCHER_LOADING as gameLoading,
  CARD_MATCHER_MISMATCH as mismatchAnimation,
  CARD_MATCHER_NEWER_SLOT_CHANCE as newerSlotChance,
  CARD_MATCHER_OPENING_ORDER as openingOrder,
  CARD_MATCHER_PREFERENCE_KEY as preferenceKey,
  CARD_MATCHER_QUIT_CONFIRMATION as quitConfirmation,
  CARD_MATCHER_RAPID_STACK_SIZES as rapidStackSizes,
  CARD_MATCHER_SETUP as setup,
  CARD_MATCHER_SHORTCUT_ROWS as shortcutRows,
  CARD_MATCHER_STARTING_FILL_PERCENT as startingFillPercent,
  getLocalWordBank,
  type CardMatcherPhase as Phase,
} from "@/app/constants/game-constants";
import {
  ENGLISH_ABBREVIATION,
  type MapCourse,
} from "@/app/constants/languages-map";
import {
  DASHBOARD_PATH,
  SHOP_HEART_REFILL,
  TRAIN_REVIEW_PATH,
} from "@/app/constants/modes-constants";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import type { WordStack } from "@/app/types/global.types";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { useGameSystem } from "@/app/providers/game-system-provider";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { FeedWrapper } from "@/components/feed-wrapper";
import { QuickGemPurchases } from "@/components/promo";
import { useSectionNavigationGuard } from "@/app/providers/section-navigation-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Check,
  Heart,
  LogOut,
  RotateCcw,
  Settings,
  Trophy,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Dialog } from "radix-ui";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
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
type Pair = {
  wordId: string;
  meaningId: string;
  en: string;
  translation: string;
  clue: string;
};
type Slots = Record<Side, number>;
type Selection = { side: Side; row: number };
type Feedback = "correct" | "incorrect" | Slots | null;
type StackMode = "auto" | "custom";
type GameMode = (typeof CARD_MATCHER_GAME_MODES)[number]["id"];

/** One Cloud prompt: the clue pair and its shuffled answer clouds. */
type CloudPrompt = { pair: Pair; options: string[] };

/** Cloud Matcher run state and answer resolution. */
type CloudState = {
  difficulty: Difficulty;
  course: MapCourse;
  pairs: Pair[];
  roundIndex: number;
  roundMatched: number;
  matched: number;
  attempts: number;
  prompt: CloudPrompt;
  pending: CloudPrompt | null;
  feedback: { option: string; correct: boolean } | null;
  phase: "playing" | "complete";
};

type CloudAction =
  | { type: "start"; cloud: CloudState }
  | { type: "pick"; option: string; nextPrompt: CloudPrompt | null }
  | { type: "resolve" }
  | { type: "reset" };

type Round = {
  difficulty: Difficulty;
  course: MapCourse;
  columns: Record<Side, number[]>;
  pairs: Pair[];
  batches: number[][];
  deck: number[];
  nextPair: number;
  selected: Selection | null;
  matchedQueue: Slots[];
  feedback: Feedback;
  matched: number;
  roundIndex: number;
  attempts: number;
  roundAttempts: number;
  phase: ActivePhase;
};

type RoundAction =
  | { type: "pick"; selection: Selection; useNewer: Record<Side, boolean> }
  | { type: "fadeComplete"; slots: Slots }
  | { type: "shakeComplete"; slots: Slots }
  | { type: "start"; round: Round }
  | { type: "continue"; rightOrder: number[] }
  | { type: "reset" };

/** Round setup and atomic replacement of a matched pair. */
function shuffle(items: number[]) {
  const order = [...items];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  return order;
}

/** Resolve selected meanings without copying vocabulary into saved stacks. */
function resolveStack({
  bank: wordBank,
  stack,
}: {
  bank: ReturnType<typeof getLocalWordBank>;
  stack: WordStack;
}) {
  const vocabulary = new Map<string, (typeof wordBank)[number]>(
    wordBank.map((word) => [word.wordId, word]),
  );
  const pairs: Pair[] = [];
  for (const { wordId, meaningIds } of stack.entries) {
    const word = vocabulary.get(wordId);
    for (const meaningId of meaningIds) {
      const meaning = word?.meanings.find(({ id }) => id === meaningId);
      if (!meaning) return undefined;
      pairs.push({
        wordId,
        meaningId,
        en: meaning.en,
        translation: meaning.translation,
        clue: meaning.definition.en ?? meaning.en,
      });
    }
  }
  return pairs;
}

/** Cycle through the stack to supply each round with enough pair draws. */
function createBatches(deck: number[], matchTargets: readonly number[]) {
  let offset = 0;
  return matchTargets.map((target) => {
    const batch = Array.from(
      { length: target },
      (_, index) => deck[(offset + index) % deck.length],
    );
    offset += target;
    return batch;
  });
}

/** Open a fresh board from a single batch and preserve the run totals. */
function startBatch(
  deck: number[],
  rows: number,
  rightOrder: number[],
): Pick<
  Round,
  | "columns"
  | "deck"
  | "nextPair"
  | "selected"
  | "matchedQueue"
  | "feedback"
  | "roundAttempts"
  | "phase"
> {
  const left = deck.slice(0, rows);
  return {
    deck,
    columns: {
      left,
      right: rightOrder
        .filter((index) => index < left.length)
        .map((index) => left[index]),
    },
    nextPair: left.length,
    selected: null,
    matchedQueue: [],
    feedback: null,
    roundAttempts: 0,
    phase: "playing",
  };
}

function createRound(
  difficulty: Difficulty,
  course: MapCourse,
  pairs: Pair[],
  replay = false,
): Round {
  const deck = pairs.map((_, index) => index);
  const batches = createBatches(
    replay ? shuffle(deck) : deck,
    difficulty.matchTargets,
  );
  return {
    ...startBatch(
      batches[0],
      difficulty.rows,
      replay ? shuffle(openingOrder) : openingOrder,
    ),
    difficulty,
    course,
    pairs,
    batches,
    matched: 0,
    roundIndex: 0,
    attempts: 0,
  };
}

/** Cumulative match targets shared by gameplay and the progress track. */
function getCheckpoints(matchTargets: readonly number[]) {
  let total = 0;
  return matchTargets.map((target) => {
    total += target;
    return total;
  });
}

/** Pause pending fades between rounds and after the game ends. */
function getFadingSlots(round: Round | null) {
  if (
    !round ||
    round.phase !== "playing" ||
    round.nextPair >= round.deck.length
  ) {
    return undefined;
  }
  return round.matchedQueue[0];
}

function isMatched(round: Round, side: Side, row: number) {
  return round.matchedQueue.some((slots) => slots[side] === row);
}

/** Replace just one slot per column. The other two cards keep their text. */
function replaceSlots(round: Round, useNewer?: Record<Side, boolean>): Round {
  const [older, newer] = round.matchedQueue;

  // Fill both older slots on the last draw so the newer match stays intact.
  const canSplit = newer && round.nextPair < round.deck.length - 1;
  const left = canSplit && useNewer?.left ? newer.left : older.left;
  const right = canSplit && useNewer?.right ? newer.right : older.right;

  /** Skip words already on the board, prioritising upcoming batch entries. */
  const visible = new Set([...round.columns.left, ...round.columns.right]);
  const next = round.deck.findIndex(
    (pair, index) => index >= round.nextPair && !visible.has(pair),
  );
  const deck = [...round.deck];
  if (next >= 0) {
    [deck[round.nextPair], deck[next]] = [deck[next], deck[round.nextPair]];
  } else {
    const unused = round.pairs.findIndex((_, index) => !visible.has(index));
    const remaining = new Set([
      ...round.columns.left.filter((_, row) => row !== left),
      ...round.columns.right.filter((_, row) => row !== right),
    ]);
    deck[round.nextPair] =
      unused >= 0
        ? unused
        : round.pairs.findIndex((_, index) => !remaining.has(index));
  }
  const incoming = deck[round.nextPair];

  return {
    ...round,
    deck,
    columns: {
      left: round.columns.left.map((word, row) =>
        row === left ? incoming : word,
      ),
      right: round.columns.right.map((word, row) =>
        row === right ? incoming : word,
      ),
    },
    nextPair: round.nextPair + 1,
    matchedQueue: newer
      ? [
          {
            left: left === older.left ? newer.left : older.left,
            right: right === older.right ? newer.right : older.right,
          },
        ]
      : [],
  };
}

function roundReducer(round: Round | null, action: RoundAction): Round | null {
  if (action.type === "start") return action.round;
  if (action.type === "reset") return null;
  if (!round) return null;

  if (action.type === "continue") {
    if (round.phase !== "roundComplete") return round;
    return {
      ...round,
      ...startBatch(
        round.batches[round.roundIndex + 1],
        round.difficulty.rows,
        action.rightOrder,
      ),
      roundIndex: round.roundIndex + 1,
    };
  }

  if (action.type === "fadeComplete") {
    return getFadingSlots(round) === action.slots ? replaceSlots(round) : round;
  }

  if (action.type === "shakeComplete") {
    return round.feedback === action.slots
      ? { ...round, feedback: "incorrect" }
      : round;
  }

  const selection = action.selection;
  if (
    round.phase !== "playing" ||
    isMatched(round, selection.side, selection.row)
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

  const attempt = {
    ...round,
    attempts: round.attempts + 1,
    roundAttempts: round.roundAttempts + 1,
  };
  if (round.columns.left[slots.left] !== round.columns.right[slots.right]) {
    return { ...attempt, selected: null, feedback: slots };
  }

  const matched = round.matched + 1;
  const checkpoints = getCheckpoints(round.difficulty.matchTargets);
  let phase: ActivePhase = "playing";
  if (matched === checkpoints[round.roundIndex]) {
    phase =
      round.roundIndex + 1 === checkpoints.length
        ? "complete"
        : "roundComplete";
  }

  const resolved: Round = {
    ...attempt,
    matched,
    phase,
    selected: null,
    matchedQueue: [...round.matchedQueue, slots],
    feedback: "correct",
  };

  return getFadingSlots(round) === undefined
    ? resolved
    : replaceSlots(resolved, action.useNewer);
}

/** Build one Cloud prompt without repeating the previous clue when possible. */
function createCloudPrompt(
  pairs: Pair[],
  answers: number,
  previous?: Pair,
): CloudPrompt {
  const pool =
    pairs.length > 1 && previous
      ? pairs.filter((candidate) => candidate !== previous)
      : pairs;
  const pair = pool[Math.floor(Math.random() * pool.length)];
  const translations = Array.from(
    new Set(
      pairs
        .map((candidate) => candidate.translation)
        .filter(
          (translation) =>
            translation !== "" && translation !== pair.translation,
        ),
    ),
  );
  const distractors = shuffle(translations.map((_, index) => index))
    .slice(0, Math.max(0, answers - 1))
    .map((index) => translations[index]);
  const choices = [pair.translation, ...distractors];
  const options = shuffle(choices.map((_, index) => index)).map(
    (index) => choices[index],
  );
  return { pair, options };
}

/** Open a Cloud run at round one and draw the first clue. */
function createCloudRound(
  difficulty: Difficulty,
  course: MapCourse,
  pairs: Pair[],
): CloudState {
  return {
    difficulty,
    course,
    pairs,
    roundIndex: 0,
    roundMatched: 0,
    matched: 0,
    attempts: 0,
    prompt: createCloudPrompt(pairs, cloudAnswerCounts[difficulty.id]),
    pending: null,
    feedback: null,
    phase: "playing",
  };
}

/** Resolve Cloud answers against the difficulty's round targets. */
function cloudReducer(
  cloud: CloudState | null,
  action: CloudAction,
): CloudState | null {
  if (action.type === "start") return action.cloud;
  if (action.type === "reset") return null;
  if (!cloud) return null;

  if (action.type === "resolve") {
    if (!cloud.feedback?.correct || !cloud.pending) {
      return cloud.feedback ? { ...cloud, feedback: null } : cloud;
    }
    const targets = cloud.difficulty.matchTargets;
    const roundDone = cloud.roundMatched >= targets[cloud.roundIndex];
    return {
      ...cloud,
      roundIndex: roundDone ? cloud.roundIndex + 1 : cloud.roundIndex,
      roundMatched: roundDone ? 0 : cloud.roundMatched,
      prompt: cloud.pending,
      pending: null,
      feedback: null,
    };
  }

  if (cloud.phase !== "playing" || cloud.feedback) {
    return cloud;
  }

  const attempts = cloud.attempts + 1;
  if (action.option !== cloud.prompt.pair.translation) {
    return {
      ...cloud,
      attempts,
      feedback: { option: action.option, correct: false },
    };
  }

  const targets = cloud.difficulty.matchTargets;
  const matched = cloud.matched + 1;
  const roundMatched = cloud.roundMatched + 1;
  const complete =
    roundMatched >= targets[cloud.roundIndex] &&
    cloud.roundIndex + 1 === targets.length;

  return {
    ...cloud,
    attempts,
    matched,
    roundMatched,
    feedback: { option: action.option, correct: true },
    pending: complete ? null : action.nextPrompt,
    phase: complete ? "complete" : "playing",
  };
}

/** Rapid Matcher run state: the full stack as shuffled left and right stacks. */
type RapidState = {
  difficulty: Difficulty;
  course: MapCourse;
  pairs: Pair[];
  left: number[];
  right: number[];
  matched: number;
  attempts: number;
  feedback: { answer: "yes" | "no"; correct: boolean } | null;
  phase: "playing" | "complete";
};

type RapidAction =
  | { type: "start"; rapid: RapidState }
  | { type: "answer"; answer: "yes" | "no" }
  | { type: "resolve" }
  | { type: "reset" };

/** Build the Rapid stacks with a 50/50 split of correct and wrong pairings. */
function createRapidStacks(count: number) {
  const left = shuffle(Array.from({ length: count }, (_, index) => index));
  const positions = shuffle(left);
  let wrongCount = Math.round(count / 2);
  // A permutation cannot mismatch exactly one position.
  if (wrongCount === 1) wrongCount = 2;
  const wrongPositions = positions.slice(0, wrongCount);
  const right = [...left];
  wrongPositions.forEach((position, index) => {
    const partner = wrongPositions[(index + 1) % wrongPositions.length];
    right[position] = left[partner];
  });
  return { left, right };
}

/** Open a Rapid run with half of its word pairs mismatched. */
function createRapidRound(
  difficulty: Difficulty,
  course: MapCourse,
  pairs: Pair[],
): RapidState {
  const size = Math.min(pairs.length, rapidStackSizes[difficulty.id]);
  const chosen = shuffle(pairs.map((_, index) => index))
    .slice(0, size)
    .map((index) => pairs[index]);
  const { left, right } = createRapidStacks(chosen.length);
  return {
    difficulty,
    course,
    pairs: chosen,
    left,
    right,
    matched: 0,
    attempts: 0,
    feedback: null,
    phase: "playing",
  };
}

/** Move a drawn card from the top of its stack to the bottom. */
function cycleStack(stack: number[]) {
  return stack.length > 1 ? [...stack.slice(1), stack[0]] : stack;
}

/** Resolve a Yes/No answer, cycling both stacks when the pair advances. */
function rapidReducer(
  rapid: RapidState | null,
  action: RapidAction,
): RapidState | null {
  if (action.type === "start") return action.rapid;
  if (action.type === "reset") return null;
  if (!rapid) return null;

  if (action.type === "resolve") {
    if (!rapid.feedback) return rapid;
    return {
      ...rapid,
      feedback: null,
      left: cycleStack(rapid.left),
      right: cycleStack(rapid.right),
    };
  }

  if (rapid.phase !== "playing" || rapid.feedback) return rapid;

  const isPair = rapid.left[0] === rapid.right[0];
  const correct = (action.answer === "yes") === isPair;
  if (!correct) {
    return {
      ...rapid,
      attempts: rapid.attempts + 1,
      feedback: { answer: action.answer, correct: false },
    };
  }

  const matched = rapid.matched + 1;
  const complete = matched >= rapid.pairs.length;
  return {
    ...rapid,
    left: cycleStack(rapid.left),
    right: cycleStack(rapid.right),
    matched,
    attempts: rapid.attempts + 1,
    phase: complete ? "complete" : "playing",
  };
}

/** Position-based keyboard controls and their device-local preferences. */
type KeyboardPreferences = {
  enabled: boolean;
  showHints: boolean;
  keys: string[];
  rapidKeys: { yes: string; no: string };
};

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

    const value = JSON.parse(raw) as Partial<KeyboardPreferences>;
    const keys = value.keys;
    const validKeys =
      Array.isArray(keys) &&
      keys.length === shortcutRows * columns.length &&
      keys.every((key) => typeof key === "string" && /^[a-z0-9]$/.test(key)) &&
      new Set(keys).size === keys.length;
    if (
      !validKeys ||
      typeof value.enabled !== "boolean" ||
      typeof value.showHints !== "boolean"
    ) {
      return defaultPreferences;
    }
    const savedRapid = value.rapidKeys;
    const rapidKeys =
      savedRapid &&
      typeof savedRapid.yes === "string" &&
      typeof savedRapid.no === "string" &&
      /^[a-z0-9]$/.test(savedRapid.yes) &&
      /^[a-z0-9]$/.test(savedRapid.no) &&
      savedRapid.yes !== savedRapid.no
        ? { yes: savedRapid.yes, no: savedRapid.no }
        : defaultPreferences.rapidKeys;
    return {
      enabled: value.enabled,
      showHints: value.showHints,
      keys,
      rapidKeys,
    };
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

/** Rapid Matcher shortcut fields shown in the game settings panel. */
const rapidShortcutFields = [
  { side: "yes", label: "Yes" },
  { side: "no", label: "No" },
] as const;

function KeyboardOptions({
  preferences,
  variant = "board",
}: {
  preferences: KeyboardPreferences;
  variant?: "board" | "rapid";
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

  function assignRapidKey(side: "yes" | "no", value: string) {
    const key = value.toLowerCase();
    if (!/^[a-z0-9]$/.test(key)) {
      setMessage("Choose a letter or number.");
      return;
    }
    const other = side === "yes" ? "no" : "yes";
    if (preferences.rapidKeys[other] === key) {
      setMessage(`${key.toUpperCase()} is already assigned.`);
      return;
    }
    savePreferences({
      ...preferences,
      rapidKeys: { ...preferences.rapidKeys, [side]: key },
    });
    setMessage("");
  }

  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <h3 className="font-bold">Keyboard controls</h3>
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

      {variant === "rapid" ? (
        <div className="mt-4 grid grid-cols-2 gap-4">
          {rapidShortcutFields.map(({ side, label }) => (
            <label
              key={side}
              className="flex items-center justify-between gap-2 text-sm"
            >
              {label}
              <input
                aria-label={`${label} shortcut`}
                className="w-12 rounded-md border border-border bg-background px-2 py-1 text-center font-bold focus-visible:outline-2 focus-visible:outline-ring"
                value={preferences.rapidKeys[side].toUpperCase()}
                maxLength={1}
                onFocus={(event) => event.currentTarget.select()}
                onChange={(event) => assignRapidKey(side, event.target.value)}
              />
            </label>
          ))}
        </div>
      ) : (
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
      )}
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
    </div>
  );
}

/** Keyboard controls panel bound to the saved shortcut preferences. */
function KeyboardSettings({ variant }: { variant: "board" | "rapid" }) {
  const savedPreferences = useSyncExternalStore(
    subscribeToPreferences,
    readPreferences,
    () => null,
  );
  return (
    <KeyboardOptions
      preferences={parsePreferences(savedPreferences)}
      variant={variant}
    />
  );
}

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
      className={cn("relative mx-6", marker && "pt-6")}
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
    <p className="mb-2 flex shrink-0 items-center gap-1.5 pr-1 text-lg font-extrabold tabular-nums sm:gap-2 sm:text-xl">
      <Heart
        aria-hidden="true"
        className="size-5 shrink-0 fill-destructive text-destructive sm:size-6"
      />
      <span className="sr-only">Lives: </span>
      {lives}
    </p>
  );
}

function MatchBoard({
  round,
  blocked,
  preferences,
  boardRef,
  pick,
}: {
  round: Round;
  blocked: boolean;
  preferences: KeyboardPreferences;
  boardRef: React.RefObject<HTMLDivElement | null>;
  pick: (selection: Selection) => void;
}) {
  const canPlay = round.phase === "playing" && !blocked;
  const fadingSlots = blocked ? undefined : getFadingSlots(round);

  /** Skip colour transitions when a new pair replaces green cards. */
  const incomingPair =
    round.nextPair > round.difficulty.rows
      ? round.deck[round.nextPair - 1]
      : undefined;

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.repeat) {
      if (event.key === "Enter" || event.key === " ") event.preventDefault();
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
      aria-label={`English and ${round.course.label} matching board`}
      onKeyDown={handleKey}
      className="grid grid-cols-2 gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:gap-6"
    >
      {columns.map(({ side, label, language }, columnIndex) => (
        <div
          key={side}
          role="group"
          aria-label={side === "right" ? round.course.label : label}
          className="grid min-w-0 gap-2 sm:gap-3"
        >
          {round.columns[side].map((pair, row) => {
            const matched = isMatched(round, side, row);
            const fading = fadingSlots?.[side] === row;
            const selected =
              round.selected?.side === side && round.selected.row === row;
            const incorrect =
              typeof round.feedback === "object" &&
              round.feedback?.[side] === row;
            const disabled = !canPlay || matched;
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
                data-fading={fading || undefined}
                data-incorrect={incorrect || undefined}
                aria-disabled={disabled}
                aria-pressed={selected}
                onClick={() => pick({ side, row })}
                className={cn(
                  "relative flex min-h-12 min-w-0 items-center justify-center rounded-xl border-2 bg-card px-2 py-2 text-center text-base font-black leading-tight text-[color:var(--mode-action)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-16 sm:rounded-2xl sm:px-9 sm:text-2xl lg:text-3xl",
                  "border-[color:var(--mode-border)]",
                  !matched &&
                    pair !== incomingPair &&
                    "motion-safe:transition-colors",
                  !disabled && "cursor-pointer",
                  !disabled &&
                    !incorrect &&
                    !selected &&
                    "hover:border-[color:var(--mode-action)]",
                  selected &&
                    "border-[color:var(--mode-action)] bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)]",
                  fading &&
                    "border-green-600 bg-green-100 text-green-900 dark:border-green-400 dark:bg-green-950 dark:text-green-100",
                  matched &&
                    !fading &&
                    "bg-[color:var(--mode-action)]/10 text-muted-foreground",
                  incorrect &&
                    "z-10 border-destructive bg-destructive/10 text-destructive",
                )}
              >
                <span
                  lang={side === "left" ? "en" : round.course.language}
                  className="wrap-anywhere"
                >
                  {round.pairs[pair][language]}
                </span>
                {matched && <span className="sr-only">, matched</span>}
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

/** Loading screen shown for a simulated API delay while a round prepares. */
function GameLoading({ onCancel }: { onCancel: () => void }) {
  return (
    <section
      aria-label="Loading game"
      className="grid h-full min-h-0 place-items-center px-4 py-8 text-center"
    >
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20">
        <div className="mx-auto flex w-full max-w-[70rem] justify-end px-4 pt-4 sm:pt-6">
          <Button
            type="button"
            variant="ghost"
            aria-label="Cancel loading"
            className="pointer-events-auto grid size-12 place-items-center rounded-2xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] p-0 text-[color:var(--mode-action)] shadow-lg hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            onClick={onCancel}
          >
            <X aria-hidden="true" className="size-6" />
          </Button>
        </div>
      </div>
      <div className="grid justify-items-center gap-4 sm:gap-6">
        <Image
          src={gameLoading.image}
          alt=""
          width={1405}
          height={1120}
          priority
          sizes="(min-width: 640px) 16rem, 13rem"
          className="h-auto w-52 sm:w-64"
        />
        <div aria-hidden="true" className="game-loading-bar">
          <span className="game-loading-bar__fill" />
        </div>
        <p role="status" className="text-lg font-extrabold sm:text-xl">
          {gameLoading.message}
        </p>
      </div>
    </section>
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
  mobileSelector,
}: {
  mode: GameMode;
  difficulty: Difficulty;
  course: MapCourse;
  stack: WordStack | undefined;
  canBegin: boolean;
  hasHearts: boolean;
  onBegin: () => void;
  mobileSelector: ReactNode;
}) {
  const { title, image } =
    CARD_MATCHER_GAME_MODES.find((option) => option.id === mode) ??
    CARD_MATCHER_GAME_MODES[0];

  return (
    <section
      aria-labelledby="card-matcher-setup"
      className="grid h-full min-h-0 min-w-0 auto-rows-max content-center-safe justify-items-center gap-6 overflow-y-auto rounded-3xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] px-4 py-6 text-center shadow-sm sm:gap-8 sm:px-8 sm:py-8"
    >
      <div className="grid w-full max-w-2xl justify-items-center">
        <h1 id="card-matcher-setup" className={STYLING_CLASSES.h1}>
          {title}
        </h1>
        <Image
          src={image}
          alt=""
          width={1080}
          height={1080}
          sizes="(min-width: 1536px) 288px, (min-width: 640px) 256px, 176px"
          className="w-44 sm:w-64 2xl:w-72"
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
              href={TRAIN_REVIEW_PATH}
              className="font-semibold underline underline-offset-4"
            >
              Train &amp; Review
            </Link>{" "}
            to play with this stack.
          </p>
        )}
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

/** Keep the replay control in the same place during play and results. */
function ReplayButton({
  phase,
  disabled,
  onRestart,
}: {
  phase: ActivePhase;
  disabled: boolean;
  onRestart: () => void;
}) {
  return (
    <Button
      type="button"
      variant="learningAction"
      className="h-12 w-full min-w-0 gap-3"
      disabled={disabled}
      onClick={onRestart}
    >
      <RotateCcw aria-hidden="true" className="size-5" />
      {phase === "complete" ? "Play again" : "Restart"}
    </Button>
  );
}

/** Round controls shared by Classic, Cloud and Rapid inside the controls flyout. */
function GameActions({
  phase,
  canPlay,
  settingsId,
  settingsOpen,
  onToggleSettings,
  onRestart,
  onExit,
}: {
  phase: ActivePhase;
  canPlay: boolean;
  settingsId?: string;
  settingsOpen?: boolean;
  onToggleSettings?: () => void;
  onRestart: () => void;
  onExit: () => void;
}) {
  return (
    <div className="grid gap-3">
      <ReplayButton phase={phase} disabled={!canPlay} onRestart={onRestart} />
      {onToggleSettings && (
        <Button
          type="button"
          variant="ghost"
          className="h-12 w-full min-w-0 gap-3 border border-[color:var(--mode-border)] bg-accent text-sm text-foreground hover:bg-background focus-visible:outline-ring"
          aria-expanded={settingsOpen}
          aria-controls={settingsId}
          onClick={onToggleSettings}
        >
          <Settings aria-hidden="true" className="size-5" />
          Game settings
        </Button>
      )}
      <Button
        type="button"
        variant="ghost"
        className="h-12 w-full min-w-0 gap-3 border border-[color:var(--mode-border)] bg-card text-sm text-foreground hover:bg-accent focus-visible:outline-ring"
        onClick={onExit}
      >
        <LogOut aria-hidden="true" className="size-5" />
        Exit round
      </Button>
    </div>
  );
}

/** Gear button and flyout dialog holding the in-game controls and settings. */
function GameControls({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label="Game controls"
          className="fixed right-4 bottom-4 z-30 grid size-14 place-items-center rounded-2xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] p-0 text-[color:var(--mode-action)] shadow-lg hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Settings aria-hidden="true" className="size-7" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-[#241145]/20 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="learning-app fixed right-4 bottom-20 z-[110] grid max-h-[calc(100dvh-6rem)] w-[calc(100%-2rem)] max-w-sm gap-3 overflow-y-auto rounded-3xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] p-4 text-left text-foreground shadow-xl data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-2 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-2"
        >
          <Dialog.Title className="sr-only">Game controls</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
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
  onPick,
  onContinue,
}: {
  round: Round;
  blocked: boolean;
  boardRef: React.RefObject<HTMLDivElement | null>;
  onPick: (selection: Selection) => void;
  onContinue: () => void;
}) {
  const savedPreferences = useSyncExternalStore(
    subscribeToPreferences,
    readPreferences,
    () => null,
  );
  const preferences = parsePreferences(savedPreferences);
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
        <div className="flex items-end gap-3">
          <div className="min-w-0 flex-1">
            <MatchProgress
              matched={round.matched}
              matchTargets={round.difficulty.matchTargets}
            />
          </div>
          <GameLives />
        </div>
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

/** Cloud outline for the suggested-word clouds on the Cloud board. */
const cloudShape =
  "M30 116A42 42 0 0 1 64 62A38 38 0 0 1 120 30A58 58 0 0 1 222 30A42 42 0 0 1 286 68A38 38 0 0 1 312 116A46 46 0 0 1 252 148A92 92 0 0 1 96 148A46 46 0 0 1 30 116Z";

/** Clue cloud rim and body outlines on the cloud's 1011 x 703 canvas. */
const cloudRimShape =
  "M326 125A194 194 0 0 1 694 148A176 176 0 0 1 922 365A142 142 0 1 1 816 618A256 256 0 0 1 464 644A192 192 0 0 1 186 604A152 152 0 0 1 86 340A188 188 0 0 1 326 125Z";
const cloudBodyShape =
  "M332 139A181 181 0 0 1 684 161A163 163 0 0 1 906 367A127 127 0 1 1 805 592A240 240 0 0 1 465 617A178 178 0 0 1 198 580A138 138 0 0 1 101 344A175 175 0 0 1 332 139Z";

/** Answer slots per difficulty around the clue cloud on the Cloud grid. */
const cloudSlotsByDifficulty: Record<Difficulty["id"], readonly string[]> = {
  easy: ["top-left", "top-right", "bottom-left", "bottom-right"],
  normal: [
    "top-left",
    "top-right",
    "bottom-left",
    "bottom-right",
    "left",
    "right",
  ],
  hard: [
    "top-left",
    "top-right",
    "bottom-left",
    "bottom-right",
    "left",
    "right",
    "top",
    "bottom",
  ],
};

/** Fit a clue's font size within the cloud's text core. */
function useClueTextFit(text: string) {
  /** Refs: the fixed text core and the clue span measured inside it. */
  const coreRef = useRef<HTMLParagraphElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);

  /** Effects: binary-search the largest font size whose text fits the core. */
  useEffect(() => {
    const core = coreRef.current;
    const span = textRef.current;
    if (!core || !span) return;

    const fit = () => {
      const height = core.clientHeight;
      if (!height) return;
      let high = Math.min(height * clueTextScale.max, clueTextScale.maxPx);
      let low = Math.min(height * clueTextScale.min, high);
      for (let step = 0; step < 7; step += 1) {
        const mid = (low + high) / 2;
        core.style.setProperty("--cloud-clue-font-size", `${mid}px`);
        if (span.getBoundingClientRect().height <= height) {
          low = mid;
        } else {
          high = mid;
        }
      }
      core.style.setProperty("--cloud-clue-font-size", `${low}px`);
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(core);
    return () => {
      observer.disconnect();
      core.style.removeProperty("--cloud-clue-font-size");
    };
  }, [text]);

  return { coreRef, textRef };
}

/** Clue cloud in the centre of the answer slots on the Cloud grid. */
function CloudBoard({
  cloud,
  blocked,
  boardRef,
  pick,
}: {
  cloud: CloudState;
  blocked: boolean;
  boardRef: React.RefObject<HTMLDivElement | null>;
  pick: (option: string) => void;
}) {
  const { coreRef: clueRef, textRef: clueTextRef } = useClueTextFit(
    cloud.prompt.pair.clue,
  );

  /** Randomised word indices giving the order in which the clouds load. */
  const { options } = cloud.prompt;
  const loadOrder = useMemo(
    () => shuffle(options.map((_, index) => index)),
    [options],
  );

  /** Refs: answer-cloud buttons indexed by option position. */
  const answerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const locked =
    cloud.phase !== "playing" || blocked || Boolean(cloud.feedback);
  const slots = cloudSlotsByDifficulty[cloud.difficulty.id];

  /** Effects: stagger each cloud's focus animation by its load position. */
  useLayoutEffect(() => {
    answerRefs.current.forEach((button, wordIndex) => {
      if (!button) return;
      const position = loadOrder.indexOf(wordIndex);
      const finishMs =
        cloudFocusStagger.startMs + position * cloudFocusStagger.stepMs;
      button.style.setProperty(
        "--cloud-load-delay",
        `${finishMs - cloudFocusStagger.durationMs}ms`,
      );
    });
  }, [loadOrder]);

  return (
    <div
      ref={boardRef}
      tabIndex={-1}
      role="group"
      aria-label={`Clue: ${cloud.prompt.pair.clue}. Choose the matching ${cloud.course.label} word.`}
      className="cloud-matcher-stage focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <div key={cloud.prompt.pair.clue} className="cloud-matcher-grid">
        <div className="cloud-matcher-clue">
          <svg
            aria-hidden="true"
            viewBox="35 1 1011 703"
            className="cloud-matcher-clue__art"
          >
            <path
              d={cloudRimShape}
              className="fill-[color:var(--mode-border)]"
            />
            <path
              d={cloudBodyShape}
              className="fill-[color:var(--card)]"
            />
          </svg>
          <p ref={clueRef} lang="en" className="cloud-matcher-clue__text">
            <span
              ref={clueTextRef}
              className="wrap-anywhere font-black text-[color:var(--mode-action)]"
            >
              {cloud.prompt.pair.clue}
            </span>
          </p>
        </div>

        {slots.map((slot, index) => {
          const option = options[index];
          if (option === undefined) return null;
          const chosen = cloud.feedback?.option === option;
          const correct = chosen && cloud.feedback?.correct === true;
          const wrong = chosen && cloud.feedback?.correct === false;

          return (
            <button
              key={option}
              ref={(element) => {
                answerRefs.current[index] = element;
              }}
              type="button"
              tabIndex={locked ? -1 : 0}
              aria-disabled={locked}
              data-wrong={wrong || undefined}
              onClick={() => pick(option)}
              className={cn(
                "cloud-matcher-slot cloud-matcher-answer",
                `cloud-matcher-slot--${slot}`,
                "text-[color:var(--mode-action)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                !locked &&
                  "cursor-pointer motion-safe:transition-transform motion-safe:hover:-translate-y-0.5",
                correct && "text-emerald-900 dark:text-emerald-100",
                wrong && "z-10 text-destructive",
              )}
            >
              <svg
                aria-hidden="true"
                viewBox="24 -8 292 204"
                className="cloud-matcher-answer__art"
              >
                <path
                  d={cloudShape}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={3}
                  className={cn(
                    "stroke-[color:var(--mode-border)]",
                    correct
                      ? "fill-emerald-100 stroke-emerald-600 dark:fill-emerald-950 dark:stroke-emerald-400"
                      : wrong
                        ? "fill-destructive/10 stroke-destructive"
                        : "fill-[color:var(--card)]",
                  )}
                />
              </svg>
              <span
                lang={cloud.course.language}
                className="wrap-anywhere text-base sm:text-2xl"
              >
                {option}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Cloud board with a fixed progress header and rounded answer clouds. */
function CloudMatchGame({
  cloud,
  blocked,
  boardRef,
  onPick,
  resolve,
}: {
  cloud: CloudState;
  blocked: boolean;
  boardRef: React.RefObject<HTMLDivElement | null>;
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
    if (cloud.phase === "playing") boardRef.current?.focus({ preventScroll: true });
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
        ? [wrong.animate(mismatchAnimation.keyframes, mismatchAnimation.duration)]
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
        <div className="flex items-end gap-3">
          <div className="min-w-0 flex-1">
            <MatchProgress
              matched={cloud.matched}
              matchTargets={cloud.difficulty.matchTargets}
            />
          </div>
          <GameLives />
        </div>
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

/** Rapid pair cards with the No and Yes answers at the base of the board. */
function RapidBoard({
  rapid,
  blocked,
  preferences,
  boardRef,
  onAnswer,
}: {
  rapid: RapidState;
  blocked: boolean;
  preferences: KeyboardPreferences;
  boardRef: React.RefObject<HTMLDivElement | null>;
  onAnswer: (answer: "yes" | "no") => void;
}) {
  const wrongAnswer =
    rapid.feedback?.correct === false ? rapid.feedback.answer : null;
  const locked =
    rapid.phase !== "playing" || blocked || Boolean(rapid.feedback);
  const leftPair = rapid.pairs[rapid.left[0]];
  const rightPair = rapid.pairs[rapid.right[0]];
  const showHints = preferences.enabled && preferences.showHints;
  const cardClass =
    "relative grid aspect-square w-[clamp(6.25rem,30vw,13rem)] place-items-center rounded-[2rem] border-2 border-[color:var(--mode-border)] bg-card px-3 text-center text-2xl font-black text-[color:var(--mode-action)] shadow-sm sm:text-4xl";
  const answerClass =
    "grid justify-items-center gap-1 rounded-3xl p-2 text-xl font-black text-[color:var(--mode-action)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:gap-2 sm:text-2xl";
  const answerIconClass =
    "grid size-20 place-items-center rounded-full border-[6px] bg-card shadow-sm sm:size-28";

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (locked || !preferences.enabled) return;
    const key = event.key.toLowerCase();
    if (key === preferences.rapidKeys.yes) {
      event.preventDefault();
      onAnswer("yes");
    } else if (key === preferences.rapidKeys.no) {
      event.preventDefault();
      onAnswer("no");
    }
  }

  return (
    <div
      ref={boardRef}
      tabIndex={-1}
      role="group"
      aria-label={`${leftPair.en} and ${rightPair.translation}. Is this a correct pair?`}
      onKeyDown={handleKey}
      className="flex min-h-full w-full shrink-0 flex-col items-center justify-between gap-4 p-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [contain:paint]"
    >
      <div className="flex min-h-0 flex-1 items-center justify-center gap-2 sm:gap-4">
        <div className="relative isolate">
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 rotate-6 rounded-[2rem] border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)]"
          />
          <p lang="en" className={cardClass}>
            <span className="wrap-anywhere">{leftPair.en}</span>
          </p>
        </div>
        <span
          aria-hidden="true"
          className="h-20 w-1 shrink-0 rounded-full bg-[color:var(--mode-border)] sm:h-28"
        />
        <div className="relative isolate">
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 -rotate-6 rounded-[2rem] border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)]"
          />
          <p lang={rapid.course.language} className={cardClass}>
            <span className="wrap-anywhere">{rightPair.translation}</span>
          </p>
        </div>
      </div>

      <div className="flex items-start justify-center gap-10 pb-2 sm:gap-16">
        <button
          type="button"
          tabIndex={locked ? -1 : 0}
          aria-disabled={locked}
          data-wrong={wrongAnswer === "no" || undefined}
          onClick={() => onAnswer("no")}
          className={cn(
            answerClass,
            !locked &&
              "cursor-pointer motion-safe:transition-transform motion-safe:hover:-translate-y-0.5",
            wrongAnswer === "no" && "z-10 text-destructive",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              answerIconClass,
              wrongAnswer === "no"
                ? "border-destructive bg-destructive/10 text-destructive"
                : "border-rose-400 text-rose-400",
            )}
          >
            <X className="size-10 sm:size-14" strokeWidth={3.5} />
          </span>
          No
          {showHints && (
            <kbd className="rounded bg-accent px-1.5 text-xs text-muted-foreground">
              {preferences.rapidKeys.no.toUpperCase()}
            </kbd>
          )}
        </button>
        <button
          type="button"
          tabIndex={locked ? -1 : 0}
          aria-disabled={locked}
          data-wrong={wrongAnswer === "yes" || undefined}
          onClick={() => onAnswer("yes")}
          className={cn(
            answerClass,
            !locked &&
              "cursor-pointer motion-safe:transition-transform motion-safe:hover:-translate-y-0.5",
            wrongAnswer === "yes" && "z-10 text-destructive",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              answerIconClass,
              wrongAnswer === "yes"
                ? "border-destructive bg-destructive/10 text-destructive"
                : "border-emerald-400 text-emerald-500",
            )}
          >
            <Check className="size-10 sm:size-14" strokeWidth={3.5} />
          </span>
          Yes
          {showHints && (
            <kbd className="rounded bg-accent px-1.5 text-xs text-muted-foreground">
              {preferences.rapidKeys.yes.toUpperCase()}
            </kbd>
          )}
        </button>
      </div>
    </div>
  );
}

/** Rapid game panel with a single stack-size target and bottom answers. */
function RapidMatchGame({
  rapid,
  blocked,
  boardRef,
  onAnswer,
  resolve,
}: {
  rapid: RapidState;
  blocked: boolean;
  boardRef: React.RefObject<HTMLDivElement | null>;
  onAnswer: (answer: "yes" | "no") => void;
  resolve: () => void;
}) {
  const savedPreferences = useSyncExternalStore(
    subscribeToPreferences,
    readPreferences,
    () => null,
  );
  const preferences = parsePreferences(savedPreferences);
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
        ? [wrong.animate(mismatchAnimation.keyframes, mismatchAnimation.duration)]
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
        <div className="flex items-end gap-3">
          <div className="min-w-0 flex-1">
            <MatchProgress
              matched={rapid.matched}
              matchTargets={[rapid.pairs.length]}
              label="Pairs identified"
              summary={(matched, target) =>
                `${matched} of ${target} pairs identified.`
              }
              marker
            />
          </div>
          <GameLives />
        </div>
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
  return <CardMatcherSession key={active.code} course={active} />;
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
      onExit={() => requestQuit(exitRound)}
    />
  ) : cloud ? (
    <GameActions
      phase={cloud.phase}
      canPlay={canPlay}
      onRestart={() => requestQuit(restartCloud, true, true)}
      onExit={() => requestQuit(exitRound)}
    />
  ) : rapid ? (
    <GameActions
      phase={rapid.phase}
      canPlay={canPlay}
      settingsId={settingsId}
      settingsOpen={settingsOpen}
      onToggleSettings={() => setSettingsOpen((open) => !open)}
      onRestart={() => requestQuit(restartRapid, true, true)}
      onExit={() => requestQuit(exitRound)}
    />
  ) : (
    <div className="grid gap-3">
      <GameModeSelector mode={gameMode} onModeChange={setGameMode} />
      <DifficultySelector difficulty={difficulty} onSelect={setDifficulty} />
      <StackSelector
        mode={mode}
        onModeChange={setMode}
        stacks={availableStacks}
        stackId={stackId}
        onStackChange={setStackId}
      />
    </div>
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
        className={cn(
          "mx-auto w-full",
          immersive
            ? "h-dvh max-w-[70rem] px-4"
            : "grid max-w-6xl grid-cols-1 items-start gap-4 px-3 pt-4 pb-4 sm:px-6 sm:pb-6 lg:px-8 xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)]",
        )}
      >
        <div
          className={
            immersive
              ? "h-full min-w-0"
              : "h-[calc(100dvh-5rem)] min-w-0 sm:h-[calc(100dvh-6rem)] lg:h-[calc(100dvh-8rem)]"
          }
        >
          {round ? (
            <MatchGame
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
              cloud={cloud}
              blocked={depleted || controlsOpen}
              boardRef={boardRef}
              onPick={pickCloud}
              resolve={resolveCloud}
            />
          ) : rapid ? (
            <RapidMatchGame
              rapid={rapid}
              blocked={depleted || controlsOpen}
              boardRef={boardRef}
              onAnswer={answerRapid}
              resolve={resolveRapid}
            />
          ) : starting ? (
            <GameLoading onCancel={cancelLoad} />
          ) : (
            <MatchSetup
              mode={gameMode}
              difficulty={difficulty}
              course={course}
              stack={selectedStack}
              canBegin={canBegin}
              hasHearts={canPlay}
              onBegin={begin}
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
