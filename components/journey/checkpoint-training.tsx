"use client";

import {
  BookOpen,
  Bookmark,
  Heart,
  Pencil,
  SkipBack,
  Volume2,
  X,
} from "lucide-react";
import { Dialog } from "radix-ui";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import {
  CARD_MATCHER_CLOUD_ANSWER_COUNTS,
  CARD_MATCHER_CLOUD_FEEDBACK_MS,
  CARD_MATCHER_QUIT_CONFIRMATION,
  CARD_MATCHER_DIFFICULTIES,
  CARD_MATCHER_MISMATCH,
  CARD_MATCHER_OPENING_ORDER,
  getLocalWordBank,
  JOURNEY_QUIZ_PAIRS_PER_BOARD,
  JOURNEY_TRAINING_BATCH_SIZE,
} from "@/app/constants/game-constants";
import type { MapCourse } from "@/app/constants/languages-map";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import { useDashboardScene } from "@/app/providers/dashboard-scene-provider";
import type { WordStack, WordStackEntry } from "@/app/types/global.types";
import { DashboardPageBackground } from "@/components/dashboard/dashboard-page-background";
import {
  CloudBoard,
  GameActions,
  GameControls,
  KeyboardSettings,
  MatchBoard,
  useMatcherKeyboardPreferences,
} from "@/components/game-modes/matcher-boards";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import {
  dictionaryEntries,
  getLanguage,
  normalizeSearch,
} from "@/lib/dictionary-data";
import {
  createCloudPromptForPair,
  createRound,
  isMatched,
  roundReducer,
  shuffle,
  type CloudState,
  type Pair,
  type Round,
  type Selection,
} from "@/lib/matcher-rounds";

type LessonWord = ReturnType<typeof getLocalWordBank>[number];
type LessonLanguage = WordStack["languages"][0];

/** Play the selected word only with a voice that supports its language. */
function useLessonPronunciation(word: string, language: LessonLanguage) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | undefined>();
  const voiceTag = getLanguage(language).speechTag.toLowerCase();

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const speech = window.speechSynthesis;
    function updateVoice() {
      const voices = speech.getVoices();
      setVoice(
        voices.find(({ lang }) => lang.toLowerCase() === voiceTag) ??
          voices.find(
            ({ lang }) => lang.toLowerCase().split(/[-_]/)[0] === language,
          ),
      );
    }
    updateVoice();
    speech.addEventListener("voiceschanged", updateVoice);
    return () => {
      speech.removeEventListener("voiceschanged", updateVoice);
      speech.cancel();
    };
  }, [language, voiceTag]);

  useEffect(() => {
    if (!voice) return;
    const speech = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    speech.speak(utterance);
    return () => speech.cancel();
  }, [voice, word]);

  return (
    voice &&
    (() => {
      const speech = window.speechSynthesis;
      speech.cancel();
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      speech.speak(utterance);
    })
  );
}

/** Display the word and its available dictionary details. */
function LessonFlashcard({
  word,
  language,
  onWord,
}: {
  word: LessonWord;
  language: LessonLanguage;
  onWord: (entry: WordStackEntry, known: boolean) => void;
}) {
  const [heard, setHeard] = useState(false);
  const [read, setRead] = useState(false);
  const handled = useRef(false);
  const meaning = word.meanings[0];
  const play = useLessonPronunciation(meaning.translation, language);
  const canSave = read && (!play || heard);
  const details = dictionaryEntries.find(
    (entry) =>
      entry.language === language &&
      normalizeSearch(entry.word) === normalizeSearch(meaning.translation) &&
      entry.translation
        .split(";")
        .some(
          (translation) =>
            normalizeSearch(translation) === normalizeSearch(meaning.en),
        ),
  );
  const iconControl =
    "grid size-11 place-items-center rounded-xl border-2 border-violet-900 text-violet-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-800";

  function choose(known: boolean) {
    if (handled.current || (!known && !canSave)) return;
    handled.current = true;
    onWord({ wordId: word.wordId, meaningIds: [meaning.id] }, known);
  }

  return (
    <div className="mx-auto grid w-full max-w-[clamp(12rem,calc((100dvh-11rem)*5/7),24rem)] justify-items-stretch gap-5 px-3">
      <div className="relative isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 rotate-[4deg] rounded-3xl border border-violet-300 bg-[#d8cbe8]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 rotate-2 rounded-3xl border border-violet-200 bg-[#eee7f6]"
        />
        <article className="grid aspect-[5/7] content-center justify-items-center gap-4 rounded-3xl border-2 border-violet-300 bg-white p-5 text-center text-violet-950 shadow-sm sm:p-7">
          <div className="flex max-w-full items-center justify-center gap-2">
            {play && (
              <button
                type="button"
                aria-label={`Play pronunciation of ${meaning.translation}`}
                onClick={() => {
                  play();
                  setHeard(true);
                }}
                className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-violet-200 hover:bg-violet-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-800"
              >
                <Volume2 aria-hidden="true" className="size-5" />
              </button>
            )}
            <h2
              lang={language}
              className="wrap-anywhere min-w-0 text-3xl leading-tight font-black sm:text-4xl"
            >
              {meaning.translation}
            </h2>
          </div>
          <p lang="en" className="text-xl font-bold">
            {meaning.en}
          </p>
          {meaning.definition.en && (
            <p
              lang="en"
              className="w-full border-t border-violet-200 pt-3 text-sm font-semibold"
            >
              {meaning.definition.en}
            </p>
          )}
          <div className="flex gap-2">
            <Dialog.Root
              onOpenChange={(open) => {
                if (!open) setRead(true);
              }}
            >
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  aria-label="Read more"
                  className={`${iconControl} cursor-pointer hover:bg-violet-100`}
                >
                  <BookOpen aria-hidden="true" className="size-5" />
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[130] bg-black/40" />
                <Dialog.Content
                  aria-describedby={undefined}
                  className="fixed top-1/2 left-1/2 z-[140] grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-3 overflow-y-auto rounded-3xl border border-violet-300 bg-white p-6 text-violet-950 shadow-xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <Dialog.Title
                      lang={language}
                      className="wrap-anywhere min-w-0 text-2xl font-black"
                    >
                      {meaning.translation}
                    </Dialog.Title>
                    <Dialog.Close
                      type="button"
                      aria-label="Close word details"
                      className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-violet-100 focus-visible:outline-2"
                    >
                      <X aria-hidden="true" className="size-5" />
                    </Dialog.Close>
                  </div>
                  <p lang="en" className="text-lg font-bold">
                    {meaning.en}
                  </p>
                  {details?.pronunciation && <p>{details.pronunciation}</p>}
                  {(details?.definition ?? meaning.definition.en) && (
                    <p lang="en">
                      {details?.definition ?? meaning.definition.en}
                    </p>
                  )}
                  {meaning.definition[language] && (
                    <p lang={language}>{meaning.definition[language]}</p>
                  )}
                  {details && (
                    <div className="grid gap-1 border-t border-violet-200 pt-3">
                      <p lang={language}>{details.example}</p>
                      <p lang="en" className="text-violet-800">
                        {details.exampleTranslation}
                      </p>
                    </div>
                  )}
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
            <button
              type="button"
              disabled
              aria-label="Edit"
              className={`${iconControl} border-violet-200 bg-violet-50 text-violet-400`}
            >
              <Pencil aria-hidden="true" className="size-5" />
            </button>
          </div>
        </article>
      </div>
      <div className="flex justify-center gap-8">
        <button
          type="button"
          onClick={() => choose(true)}
          className="grid cursor-pointer justify-items-center gap-1 rounded-xl font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="grid size-12 place-items-center rounded-full bg-violet-200 text-violet-950 hover:bg-violet-300">
            <SkipBack aria-hidden="true" className="size-6" />
          </span>
          Skip
        </button>
        <button
          type="button"
          disabled={!canSave}
          onClick={() => choose(false)}
          className="group grid justify-items-center gap-1 rounded-xl font-bold not-disabled:cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:text-muted-foreground"
        >
          <span className="grid size-12 place-items-center rounded-full bg-emerald-200 text-emerald-950 group-not-disabled:group-hover:bg-emerald-300 group-disabled:bg-violet-200 group-disabled:text-violet-600">
            <Bookmark aria-hidden="true" className="size-6" />
          </span>
          Save
        </button>
      </div>
    </div>
  );
}

/** Practice each saved definition once, retrying incorrect clouds. */
function LessonCloudPractice({
  pairs,
  course,
  index,
  onProgress,
  onMistake,
}: {
  pairs: Pair[];
  course: MapCourse;
  index: number;
  onProgress: (answered: number) => void;
  onMistake: () => void;
}) {
  const [prompts] = useState(() =>
    pairs.map((pair) =>
      createCloudPromptForPair(
        pair,
        pairs,
        CARD_MATCHER_CLOUD_ANSWER_COUNTS.easy,
      ),
    ),
  );
  const [feedback, setFeedback] = useState<CloudState["feedback"]>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const prompt = prompts[index];

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => {
      if (feedback.correct) onProgress(index + 1);
      setFeedback(null);
      boardRef.current?.focus({ preventScroll: true });
    }, CARD_MATCHER_CLOUD_FEEDBACK_MS);
    return () => window.clearTimeout(timer);
  }, [feedback, index, onProgress]);

  return (
    <section className="grid w-full justify-items-center">
      <CloudBoard
        cloud={{
          course,
          difficulty: { id: "easy" },
          feedback,
          phase: "playing",
          prompt,
        }}
        blocked={false}
        boardRef={boardRef}
        pick={(option) => {
          if (feedback) return;
          const correct = option === prompt.pair.translation;
          setFeedback({ option, correct });
          if (!correct) onMistake();
        }}
      />
    </section>
  );
}

/** Build quiz boards, including a partial final board when retrying mistakes. */
function createLessonQuiz(course: MapCourse, pairs: Pair[]) {
  const matchTargets = Array.from(
    { length: Math.ceil(pairs.length / JOURNEY_QUIZ_PAIRS_PER_BOARD) },
    (_, index) =>
      Math.min(
        JOURNEY_QUIZ_PAIRS_PER_BOARD,
        pairs.length - index * JOURNEY_QUIZ_PAIRS_PER_BOARD,
      ),
  );
  return createRound(
    CARD_MATCHER_DIFFICULTIES[0],
    course,
    pairs,
    true,
    matchTargets,
  );
}

/** Display a bilingual list of the words in one lesson outcome. */
function LessonWordList({
  title,
  words,
  language,
}: {
  title: string;
  words: Pair[];
  language: LessonLanguage;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <h3 className="font-bold">{title}</h3>
      {words.length ? (
        <ul className="mt-2 divide-y divide-border">
          {words.map(({ wordId, translation, en }) => (
            <li
              key={wordId}
              className="flex flex-wrap justify-between gap-x-3 py-2"
            >
              <span lang={language} className="wrap-anywhere font-bold">
                {translation}
              </span>
              <span lang="en" className="wrap-anywhere text-muted-foreground">
                {en}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">None</p>
      )}
    </section>
  );
}

/** Run the initial quiz, then replay the pairs missed on the first attempt. */
function LessonMatchingQuiz({
  pairs,
  skipped,
  course,
  onProgress,
  onMistake,
  onComplete,
}: {
  pairs: Pair[];
  skipped: Pair[];
  course: MapCourse;
  onProgress: (matched: number) => void;
  onMistake: () => void;
  onComplete: (entries: WordStackEntry[]) => void;
}) {
  const preferences = useMatcherKeyboardPreferences();
  const [round, setRound] = useState(() => createLessonQuiz(course, pairs));
  const [missed, setMissed] = useState<ReadonlySet<string>>(() => new Set());
  const [replaying, setReplaying] = useState(false);
  const correctMatches = useRef(0);
  const boardRef = useRef<HTMLDivElement>(null);
  const finished = round.phase === "complete";
  const wrongFeedback =
    round.feedback && typeof round.feedback === "object"
      ? round.feedback
      : null;
  const deferWrongPair = Boolean(wrongFeedback) && !replaying;

  /** Replace a cleared board immediately, including the first retry board. */
  const advanceRound = useCallback(
    (next: Round) => {
      if (next.phase === "roundComplete") {
        setRound(
          roundReducer(next, {
            type: "continue",
            rightOrder: shuffle(CARD_MATCHER_OPENING_ORDER),
          }) ?? next,
        );
      } else if (next.phase === "complete" && !replaying && missed.size > 0) {
        setRound(
          createLessonQuiz(
            course,
            pairs.filter(({ wordId }) => missed.has(wordId)),
          ),
        );
        setReplaying(true);
      } else {
        setRound(next);
      }
    },
    [course, missed, pairs, replaying],
  );

  useEffect(() => {
    if (!wrongFeedback) return;
    const timer = window.setTimeout(() => {
      const next = roundReducer(round, {
        type: deferWrongPair ? "deferMismatch" : "shakeComplete",
        slots: wrongFeedback,
      });
      if (next) advanceRound(next);
    }, CARD_MATCHER_MISMATCH.duration);
    return () => window.clearTimeout(timer);
  }, [advanceRound, deferWrongPair, round, wrongFeedback]);

  useEffect(() => {
    if (round.phase === "playing")
      boardRef.current?.focus({ preventScroll: true });
  }, [replaying, round.phase, round.roundIndex]);

  function pick(selection: Selection) {
    if (
      round.phase !== "playing" ||
      deferWrongPair ||
      isMatched(round, selection.side, selection.row)
    )
      return;
    const previous = round.selected;
    let current = round;

    if (previous && previous.side !== selection.side) {
      const leftRow = selection.side === "left" ? selection.row : previous.row;
      const rightRow =
        selection.side === "right" ? selection.row : previous.row;
      const left = round.columns.left[leftRow];
      const right = round.columns.right[rightRow];
      if (
        left !== right &&
        round.pairs[left].translation === round.pairs[right].translation
      ) {
        const updatedRight = [...round.columns.right];
        const expectedRow = updatedRight.indexOf(left);
        [updatedRight[rightRow], updatedRight[expectedRow]] = [left, right];
        current = {
          ...round,
          columns: { ...round.columns, right: updatedRight },
        };
      } else if (
        left !== right &&
        round.pairs[left].en === round.pairs[right].en
      ) {
        const updatedLeft = [...round.columns.left];
        const expectedRow = updatedLeft.indexOf(right);
        [updatedLeft[leftRow], updatedLeft[expectedRow]] = [right, left];
        current = {
          ...round,
          columns: { ...round.columns, left: updatedLeft },
        };
      } else if (left !== right) {
        if (!replaying) {
          setMissed(
            (current) => new Set([...current, round.pairs[left].wordId]),
          );
        }
        onMistake();
      }
    }

    const next = roundReducer(current, {
      type: "pick",
      selection,
      useNewer: { left: false, right: false },
    });
    if (!next) return;
    advanceRound(next);
    if (next.matched === round.matched) return;
    correctMatches.current += 1;
    onProgress(correctMatches.current);
    if (correctMatches.current === pairs.length) {
      onComplete(
        pairs
          .filter(({ wordId }) => !missed.has(wordId))
          .map(({ wordId, meaningId }) => ({
            wordId,
            meaningIds: [meaningId],
          })),
      );
    }
  }

  return (
    <section className="grid w-full gap-4 text-center">
      {finished && <h2 className="text-xl font-bold">Lesson complete</h2>}
      {!finished && (
        <MatchBoard
          round={round}
          blocked={deferWrongPair}
          preferences={preferences}
          boardRef={boardRef}
          pick={pick}
        />
      )}
      {finished && (
        <>
          <div className="grid grid-cols-1 gap-4 text-left sm:grid-cols-2">
            <LessonWordList
              title="Added to Main"
              words={[
                ...skipped,
                ...pairs.filter(({ wordId }) => !missed.has(wordId)),
              ]}
              language={course.language}
            />
            <LessonWordList
              title="To relearn without mistakes"
              words={pairs.filter(({ wordId }) => missed.has(wordId))}
              language={course.language}
            />
          </div>
          <Dialog.Close className="mx-auto cursor-pointer rounded-xl bg-violet-200 px-4 py-2 font-bold text-violet-950 hover:bg-violet-300 focus-visible:outline-2">
            Back to map
          </Dialog.Close>
        </>
      )}
    </section>
  );
}

/** Start a new attempt from words the learner has yet to unlock. */
function getCheckpointWords(
  language: LessonLanguage,
  knownWords: readonly WordStackEntry[],
) {
  const learned = new Set(knownWords.map(({ wordId }) => wordId));
  return getLocalWordBank(language).filter(
    ({ wordId }) => !learned.has(wordId),
  );
}

/** Introduce, practise and quiz the checkpoint vocabulary in one window. */
export function JourneyCheckpointTraining({
  checkpoint,
  course,
  knownWords,
  lives,
  onKnown,
  onMistake,
  onComplete,
  onClose,
}: {
  checkpoint: number;
  course: MapCourse;
  knownWords: readonly WordStackEntry[];
  lives: number;
  onKnown: (entry: WordStackEntry) => void;
  onMistake: () => void;
  onComplete: (entries: WordStackEntry[]) => void;
  onClose: () => void;
}) {
  const { language } = course;
  const { journeyCheckpointWords } = useDashboardScene();
  const settingsId = useId();
  const [wordCount, setWordCount] = useState(journeyCheckpointWords);
  const [pool, setPool] = useState(() =>
    getCheckpointWords(language, knownWords),
  );
  const [attempt, setAttempt] = useState(0);
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState<Pair[]>([]);
  const [skipped, setSkipped] = useState<Pair[]>([]);
  const [cloudAnswers, setCloudAnswers] = useState(0);
  const [quizMatches, setQuizMatches] = useState(0);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<"restart" | "exit" | null>(
    null,
  );
  const triggerRef = useRef<HTMLElement | null>(null);
  const finished = quizMatches === wordCount;
  const quizReady = cloudAnswers === wordCount;
  const batchStart =
    cloudAnswers - (cloudAnswers % JOURNEY_TRAINING_BATCH_SIZE);
  const batchEnd = Math.min(
    batchStart + JOURNEY_TRAINING_BATCH_SIZE,
    wordCount,
  );
  const batchReady = cloudAnswers < batchEnd && saved.length === batchEnd;
  const word = !batchReady && !quizReady ? pool[index] : undefined;

  function chooseWord(entry: WordStackEntry, known: boolean) {
    const meaning = word?.meanings[0];
    if (!meaning) return;
    const pair = {
      wordId: entry.wordId,
      meaningId: meaning.id,
      en: meaning.en,
      translation: meaning.translation,
      clue: meaning.definition.en ?? meaning.en,
    };
    if (known) {
      onKnown(entry);
      setSkipped((current) => [...current, pair]);
    } else {
      setSaved((current) => [...current, pair]);
    }
    setIndex((current) => current + 1);
  }

  function toggleControls(open: boolean) {
    setControlsOpen(open);
    if (!open) setSettingsOpen(false);
  }

  function restart() {
    setWordCount(journeyCheckpointWords);
    setPool(getCheckpointWords(language, knownWords));
    setIndex(0);
    setSaved([]);
    setSkipped([]);
    setCloudAnswers(0);
    setQuizMatches(0);
    setAttempt((current) => current + 1);
    toggleControls(false);
  }

  function requestAction(action: "restart" | "exit") {
    if (!finished) setPendingAction(action);
    else if (action === "restart") restart();
    else onClose();
  }

  function resolveAction(confirmed: boolean) {
    setPendingAction(null);
    if (!confirmed) return;
    if (pendingAction === "restart") restart();
    if (pendingAction === "exit") onClose();
  }

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[110] bg-background" />
        <Dialog.Content
          ref={setContainer}
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => {
            if (finished) return;
            event.preventDefault();
            requestAction("exit");
          }}
          onOpenAutoFocus={() => {
            const active = document.activeElement;
            if (active instanceof HTMLElement) triggerRef.current = active;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            triggerRef.current?.focus({ preventScroll: true });
          }}
          className="learning-app fixed inset-0 z-[120] isolate overflow-hidden bg-background text-foreground"
        >
          <DashboardPageBackground page="journeyCheckpoint" />
          <Dialog.Title className="sr-only">Lesson {checkpoint}</Dialog.Title>
          <div className={STYLING_CLASSES.gameViewport}>
            <div className="grid h-full min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-2 px-1 py-2 sm:px-2">
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3">
                <progress
                  aria-label="Lesson progress"
                  value={saved.length + cloudAnswers + quizMatches}
                  max={3 * wordCount}
                  className="h-2 w-full appearance-none overflow-hidden rounded-full bg-violet-300/35 [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-violet-500 [&::-webkit-progress-bar]:bg-violet-300/35 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-violet-500"
                />
                <span
                  className="flex shrink-0 items-center gap-1.5 font-bold"
                  aria-label={`${lives} lives`}
                >
                  <Heart
                    aria-hidden="true"
                    className="size-5 fill-rose-400 text-rose-400"
                  />
                  {lives}
                </span>
              </div>
              <div className="scrollbar-hide flex min-h-0 min-w-0 flex-col overflow-y-auto [overflow-anchor:none]">
                <div className="my-auto grid w-full shrink-0 justify-items-center px-2 py-6">
                  {word ? (
                    <LessonFlashcard
                      key={`${attempt}:${word.wordId}`}
                      word={word}
                      language={language}
                      onWord={chooseWord}
                    />
                  ) : quizReady ? (
                    <LessonMatchingQuiz
                      pairs={saved}
                      skipped={skipped}
                      course={course}
                      onProgress={setQuizMatches}
                      onMistake={onMistake}
                      onComplete={onComplete}
                    />
                  ) : batchReady ? (
                    <LessonCloudPractice
                      key={batchStart}
                      pairs={saved.slice(batchStart)}
                      course={course}
                      index={cloudAnswers - batchStart}
                      onProgress={(answered) =>
                        setCloudAnswers(batchStart + answered)
                      }
                      onMistake={onMistake}
                    />
                  ) : (
                    <div className="grid justify-items-center gap-4">
                      <p role="status" className="text-xl font-bold">
                        No more new words available
                      </p>
                      <Dialog.Close
                        type="button"
                        className="rounded-xl bg-violet-200 px-4 py-2 font-bold text-violet-950 hover:bg-violet-300 focus-visible:outline-2"
                      >
                        Back to map
                      </Dialog.Close>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          {container && (
            <>
              <GameControls
                open={controlsOpen}
                onOpenChange={toggleControls}
                container={container}
              >
                <GameActions
                  phase={finished ? "complete" : "playing"}
                  canPlay
                  settingsId={settingsId}
                  settingsOpen={settingsOpen}
                  onToggleSettings={() => setSettingsOpen((open) => !open)}
                  onRestart={() => requestAction("restart")}
                  onExit={() => requestAction("exit")}
                />
                <div id={settingsId} hidden={!settingsOpen}>
                  {settingsOpen && <KeyboardSettings variant="board" />}
                </div>
              </GameControls>
              <ConfirmationDialog
                {...CARD_MATCHER_QUIT_CONFIRMATION}
                container={container}
                open={pendingAction !== null}
                confirmLabel={
                  pendingAction === "restart"
                    ? CARD_MATCHER_QUIT_CONFIRMATION.restartLabel
                    : CARD_MATCHER_QUIT_CONFIRMATION.confirmLabel
                }
                onResolve={resolveAction}
              />
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
