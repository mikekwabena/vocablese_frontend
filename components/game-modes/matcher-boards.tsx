"use client";

import { ArrowLeft, Check, LogOut, RotateCcw, Settings, X } from "lucide-react";
import { Dialog } from "radix-ui";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";

import {
  CARD_MATCHER_COLUMNS as columns,
  CARD_MATCHER_CLOUD_CLUE_TEXT_SCALE as clueTextScale,
  CARD_MATCHER_CLOUD_FOCUS_STAGGER as cloudFocusStagger,
  CARD_MATCHER_DEFAULT_PREFERENCES as defaultPreferences,
  CARD_MATCHER_PREFERENCE_KEY as preferenceKey,
  CARD_MATCHER_SHORTCUT_ROWS as shortcutRows,
} from "@/app/constants/game-constants";
import { Button } from "@/components/ui/button";
import type { MapCourse } from "@/app/constants/languages-map";
import {
  getFadingSlots,
  isMatched,
  shuffle,
  type ActivePhase,
  type CloudState,
  type Difficulty,
  type RapidState,
  type Round,
  type Selection,
} from "@/lib/matcher-rounds";
import { cn } from "@/lib/utils";

/** Position-based keyboard controls and their device-local preferences. */
export type KeyboardPreferences = {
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
export function KeyboardSettings({ variant }: { variant: "board" | "rapid" }) {
  const preferences = useMatcherKeyboardPreferences();
  return <KeyboardOptions preferences={preferences} variant={variant} />;
}

/** Share the existing shortcut preferences across matching boards. */
export function useMatcherKeyboardPreferences() {
  const savedPreferences = useSyncExternalStore(
    subscribeToPreferences,
    readPreferences,
    () => null,
  );
  return parsePreferences(savedPreferences);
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

/** Keep the back button and lives on either side of game progress. */
export function GameProgressHeader({
  children,
  lives,
  onBack,
}: {
  children: ReactNode;
  lives: ReactNode;
  onBack: () => void;
}) {
  return (
    <div className="flex min-w-0 items-end gap-2 sm:gap-3">
      <Button
        type="button"
        variant="ghost"
        aria-label="Go back"
        className="grid size-11 shrink-0 place-items-center p-0 text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={onBack}
      >
        <ArrowLeft aria-hidden="true" className="size-5" />
      </Button>
      <div className="grid min-h-11 min-w-0 flex-1 content-center">
        {children}
      </div>
      <div className="flex min-h-11 shrink-0 items-center">{lives}</div>
    </div>
  );
}

/** Round controls shared by Classic, Cloud and Rapid inside the controls flyout. */
export function GameActions({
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
export function GameControls({
  open,
  onOpenChange,
  children,
  container,
  label = "Game controls",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  container?: HTMLElement;
  label?: string;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={label}
          className="fixed right-4 bottom-4 z-30 grid size-14 place-items-center rounded-2xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] p-0 text-[color:var(--mode-action)] shadow-lg hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Settings aria-hidden="true" className="size-7" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal container={container}>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-[#241145]/20 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="learning-app fixed right-4 bottom-20 z-[110] grid max-h-[calc(100dvh-6rem)] w-[calc(100%-2rem)] max-w-sm gap-3 overflow-y-auto rounded-3xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] p-4 text-left text-foreground shadow-xl data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-2 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-2"
        >
          <Dialog.Title className="sr-only">{label}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Render the Classic matching grid and its keyboard controls. */
export function MatchBoard({
  round,
  blocked,
  preferences,
  boardRef,
  pick,
}: {
  round: Pick<
    Round,
    | "phase"
    | "nextPair"
    | "deck"
    | "matchedQueue"
    | "columns"
    | "selected"
    | "feedback"
    | "pairs"
  > & {
    course: Pick<MapCourse, "label" | "language">;
    difficulty: Pick<Difficulty, "rows">;
  };
  blocked: boolean;
  preferences: KeyboardPreferences;
  boardRef: RefObject<HTMLDivElement | null>;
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
export function CloudBoard({
  cloud,
  blocked,
  boardRef,
  pick,
}: {
  cloud: Pick<CloudState, "phase" | "feedback"> & {
    course: Pick<MapCourse, "label" | "language">;
    difficulty: Pick<Difficulty, "id">;
    prompt: {
      pair: Pick<CloudState["prompt"]["pair"], "clue">;
      options: CloudState["prompt"]["options"];
    };
  };
  blocked: boolean;
  boardRef: RefObject<HTMLDivElement | null>;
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
            <path d={cloudBodyShape} className="fill-[color:var(--card)]" />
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

/** Rapid pair cards with the No and Yes answers at the base of the board. */
export function RapidBoard({
  rapid,
  blocked,
  preferences,
  boardRef,
  onAnswer,
}: {
  rapid: Pick<RapidState, "phase" | "feedback" | "left" | "right"> & {
    course: Pick<MapCourse, "language">;
    pairs: Pick<RapidState["pairs"][number], "en" | "translation">[];
  };
  blocked: boolean;
  preferences: KeyboardPreferences;
  boardRef: RefObject<HTMLDivElement | null>;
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
