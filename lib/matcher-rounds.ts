import {
  CARD_MATCHER_COLUMNS as columns,
  CARD_MATCHER_CLOUD_ANSWER_COUNTS as cloudAnswerCounts,
  CARD_MATCHER_DIFFICULTIES as difficulties,
  CARD_MATCHER_OPENING_ORDER as openingOrder,
  CARD_MATCHER_RAPID_STACK_SIZES as rapidStackSizes,
  type CardMatcherPhase as Phase,
  type getLocalWordBank,
} from "@/app/constants/game-constants";
import type { MapCourse } from "@/app/constants/languages-map";
import type { WordStack } from "@/app/types/global.types";

/** Vocabulary board positions and the settings captured when a run begins. */
export type Difficulty = (typeof difficulties)[number];
export type ActivePhase = Exclude<Phase, "ready">;
type Side = (typeof columns)[number]["side"];
export type Pair = {
  wordId: string;
  meaningId: string;
  en: string;
  translation: string;
  clue: string;
};
type Slots = Record<Side, number>;
export type Selection = { side: Side; row: number };
type Feedback = "correct" | "incorrect" | Slots | null;

/** One Cloud prompt: the clue pair and its shuffled answer clouds. */
type CloudPrompt = { pair: Pair; options: string[] };

/** Cloud Matcher run state and answer resolution. */
export type CloudState = {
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

export type CloudAction =
  | { type: "start"; cloud: CloudState }
  | { type: "pick"; option: string; nextPrompt: CloudPrompt | null }
  | { type: "resolve" }
  | { type: "reset" };

export type Round = {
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

export type RoundAction =
  | { type: "pick"; selection: Selection; useNewer: Record<Side, boolean> }
  | { type: "fadeComplete"; slots: Slots }
  | { type: "shakeComplete"; slots: Slots }
  | { type: "deferMismatch"; slots: Slots }
  | { type: "start"; round: Round }
  | { type: "continue"; rightOrder: number[] }
  | { type: "reset" };

/** Round setup and atomic replacement of a matched pair. */
export function shuffle(items: number[]) {
  const order = [...items];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  return order;
}

/** Resolve selected meanings without copying vocabulary into saved stacks. */
export function resolveStack({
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

export function createRound(
  difficulty: Difficulty,
  course: MapCourse,
  pairs: Pair[],
  replay = false,
  matchTargets: readonly number[] = difficulty.matchTargets,
): Round {
  const deck = pairs.map((_, index) => index);
  const batches = createBatches(replay ? shuffle(deck) : deck, matchTargets);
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
export function getCheckpoints(matchTargets: readonly number[]) {
  let total = 0;
  return matchTargets.map((target) => {
    total += target;
    return total;
  });
}

/** Pause pending fades between rounds and after the game ends. */
export function getFadingSlots(
  round: Pick<Round, "phase" | "nextPair" | "deck" | "matchedQueue"> | null,
) {
  if (
    !round ||
    round.phase !== "playing" ||
    round.nextPair >= round.deck.length
  ) {
    return undefined;
  }
  return round.matchedQueue[0];
}

export function isMatched(
  round: Pick<Round, "matchedQueue">,
  side: Side,
  row: number,
) {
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

export function roundReducer(
  round: Round | null,
  action: RoundAction,
): Round | null {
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

  if (action.type === "deferMismatch") {
    if (round.feedback !== action.slots || round.phase !== "playing")
      return round;
    const left = action.slots.left;
    const right = round.columns.right.indexOf(round.columns.left[left]);
    return {
      ...resolveRoundPair(round, { left, right }),
      feedback: null,
    };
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

  const resolved = resolveRoundPair(attempt, slots);
  return getFadingSlots(round) === undefined
    ? resolved
    : replaceSlots(resolved, action.useNewer);
}

/** Close a pair's slots and advance the board once all its pairs are resolved. */
function resolveRoundPair(round: Round, slots: Slots): Round {
  const matched = round.matched + 1;
  const checkpoints = getCheckpoints(round.batches.map(({ length }) => length));
  let phase: ActivePhase = "playing";
  if (matched === checkpoints[round.roundIndex]) {
    phase =
      round.roundIndex + 1 === checkpoints.length
        ? "complete"
        : "roundComplete";
  }

  return {
    ...round,
    matched,
    phase,
    selected: null,
    matchedQueue: [...round.matchedQueue, slots],
    feedback: "correct",
  };
}

/** Build one Cloud prompt without repeating the previous clue when possible. */
export function createCloudPrompt(
  pairs: Pair[],
  answers: number,
  previous?: Pair,
): CloudPrompt {
  const pool =
    pairs.length > 1 && previous
      ? pairs.filter((candidate) => candidate !== previous)
      : pairs;
  return createCloudPromptForPair(
    pool[Math.floor(Math.random() * pool.length)],
    pairs,
    answers,
  );
}

/** Build answer clouds for a specific vocabulary clue. */
export function createCloudPromptForPair(
  pair: Pair,
  candidates: readonly Pick<Pair, "translation">[],
  answers: number,
): CloudPrompt {
  const translations = Array.from(
    new Set(
      candidates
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
export function createCloudRound(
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
export function cloudReducer(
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
export type RapidState = {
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

export type RapidAction =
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
export function createRapidRound(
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
export function rapidReducer(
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
