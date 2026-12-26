"use client";

import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";

import { dashboardArtworkPath } from "@/app/constants/dashboard-constants";
import {
  getLocalWordBank,
  JOURNEY_BATCH_SIZE,
  JOURNEY_CHECKPOINTS,
  JOURNEY_COMPETENCE_LEVELS,
  JOURNEY_LANDSCAPE,
  JOURNEY_ONBOARDING,
  JOURNEY_STAR_SLOTS,
} from "@/app/constants/game-constants";
import { MASTER_USER_DEFAULTS } from "@/app/constants/modes-constants";
import { useDashboardScene } from "@/app/providers/dashboard-scene-provider";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { useMasterUser } from "@/app/providers/master-user-provider";
import type {
  TrainingProgress,
  WordStack,
  WordStackEntry,
} from "@/app/types/global.types";
import { DashboardPageBackground } from "@/components/dashboard/dashboard-page-background";
import { DailyQuestsCard, FeedWrapper } from "@/components/feed-wrapper";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";

/** Training stages and progress for the selected course. */
type CompetenceLevel = (typeof JOURNEY_COMPETENCE_LEVELS)[number];
type OnboardingLocale = keyof typeof JOURNEY_ONBOARDING;
type Checkpoint = {
  word: string;
  meaning: string;
  options: readonly string[];
  entry?: WordStackEntry;
};
type TrainingView =
  | { kind: "pathway" }
  | { kind: "onboarding" }
  | { kind: "training"; checkpoint: number }
  | { kind: "review"; index: number }
  | { kind: "review-complete" };

/** Resolve checkpoint questions from the same word and meaning IDs used in stacks. */
function getVocabularyQuestions(language: WordStack["languages"][0]) {
  const bank = getLocalWordBank(language);
  return bank.flatMap(({ wordId, meanings }, index) =>
    meanings.map(({ id, en, translation }) => {
      const distractors = [...bank.slice(index + 1), ...bank.slice(0, index)]
        .flatMap((word) => word.meanings.map((meaning) => meaning.en))
        .filter((meaning) => meaning !== en);
      const options = [...new Set(distractors)].slice(0, 2);
      options.splice(index % (options.length + 1), 0, en);
      return {
        word: translation,
        meaning: en,
        options,
        entry: { wordId, meaningIds: [id] },
      };
    }),
  );
}

function sizeCanvas(canvas: HTMLCanvasElement, { width, height }: DOMRect) {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d");
  context?.scale(scale, scale);
  return context;
}

function drawRoute(
  context: CanvasRenderingContext2D,
  map: HTMLDivElement,
  bounds: DOMRect,
) {
  const stones = Array.from(
    map.querySelectorAll(".training-stone"),
    (stone) => {
      const rect = stone.getBoundingClientRect();
      return {
        x: rect.left - bounds.left + rect.width / 2,
        y: rect.top - bounds.top + rect.height / 2,
      };
    },
  );
  const [first, ...rest] = stones;
  if (!first) return;

  context.beginPath();
  context.moveTo(first.x, first.y);
  rest.forEach((point, index) => {
    const previous = stones[index];
    const middleY = (previous.y + point.y) / 2;
    context.bezierCurveTo(
      previous.x,
      middleY,
      point.x,
      middleY,
      point.x,
      point.y,
    );
  });
  context.lineCap = "round";
  context.setLineDash([0.1, 12]);
  context.lineWidth = 8;
  context.strokeStyle = "#33462080";
  context.stroke();
  context.lineWidth = 5.5;
  context.strokeStyle = "#fff4ce";
  context.stroke();
}

/** Display the scrollable map using real buttons in checkpoint order. */
function TrainingPathway({
  progress,
  checkpointNumbers,
  current,
  onSelect,
}: {
  progress: TrainingProgress;
  checkpointNumbers: readonly number[];
  current?: number;
  onSelect: (checkpoint: number, trigger: HTMLButtonElement) => void;
}) {
  const { journeyBackground } = useDashboardScene();
  const mapRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<HTMLCanvasElement>(null);
  const showStart = progress.level === null;
  const checkpoints = showStart ? [0, ...checkpointNumbers] : checkpointNumbers;
  const firstCheckpoint = checkpointNumbers[0];
  const checkpointCount = checkpointNumbers.length;
  const artwork =
    journeyBackground === null
      ? JOURNEY_LANDSCAPE
      : dashboardArtworkPath("terrain", journeyBackground);

  useEffect(() => {
    const map = mapRef.current;
    const route = routeRef.current;
    if (!map || !route) return;

    const redraw = () => {
      const bounds = map.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      const pathContext = sizeCanvas(route, bounds);
      if (pathContext) drawRoute(pathContext, map, bounds);
    };
    const resize = new ResizeObserver(redraw);
    resize.observe(map);

    return () => resize.disconnect();
  }, [showStart, firstCheckpoint, checkpointCount]);

  return (
    <div className="relative min-h-0 overflow-hidden rounded-2xl border border-border bg-[#8eb22d] shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring xl:flex-1">
      {/* Background layer: the artwork at its own aspect, fixed in the panel. */}
      <Image
        src={artwork}
        alt=""
        fill
        sizes="(min-width: 1280px) 55vw, 100vw"
        className="pointer-events-none object-cover"
      />
      {/* Interaction layer: the route and checkpoint tiles scroll over the artwork. */}
      <div
        data-learning-scroll
        role="region"
        aria-label="Training pathway"
        tabIndex={0}
        className="training-pathway scrollbar-hide relative h-full overflow-y-auto overscroll-contain outline-none"
      >
        <div ref={mapRef} className="relative isolate">
          <canvas
            ref={routeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 size-full"
          />
          <ol role="list" className="py-16 sm:pt-24">
            {checkpoints.map((checkpoint) => {
              const rating = Number(progress.completed.includes(checkpoint));
              return (
                <li
                  key={checkpoint}
                  className="grid min-h-28 place-items-center sm:min-h-32"
                >
                  <button
                    type="button"
                    className="training-checkpoint grid cursor-pointer justify-items-center gap-0.5 rounded-2xl p-1 outline-none motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#fff4ce]"
                    data-side={
                      checkpoint
                        ? checkpoint % 2
                          ? "left"
                          : "right"
                        : undefined
                    }
                    aria-current={current === checkpoint ? "step" : undefined}
                    aria-label={
                      checkpoint
                        ? `Checkpoint ${checkpoint}, ${rating} of ${JOURNEY_STAR_SLOTS.length} stars`
                        : "Checkpoint 0, begin onboarding"
                    }
                    onClick={(event) =>
                      onSelect(checkpoint, event.currentTarget)
                    }
                  >
                    {checkpoint > 0 && (
                      <span className="flex gap-0.5" aria-hidden="true">
                        {JOURNEY_STAR_SLOTS.map((slot) => (
                          <span
                            key={slot}
                            className="training-star block"
                            data-earned={slot <= rating}
                          />
                        ))}
                      </span>
                    )}
                    <span
                      className="training-stone grid place-items-center rounded-[50%] font-extrabold leading-none"
                      data-checkpoint={checkpoint}
                      aria-hidden="true"
                    >
                      {checkpoint === 0 && "0"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}

/** Reusable radio choices for onboarding and vocabulary practice. */
function TrainingChoices({
  name,
  options,
}: {
  name: string;
  options: ReadonlyArray<{ value: string; label: string }>;
}) {
  return (
    <div className="grid gap-2">
      {options.map(({ value, label }) => (
        <label
          key={value}
          className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-4 py-2.5 font-semibold has-[:checked]:border-ring has-[:checked]:bg-accent"
        >
          <input
            type="radio"
            name={name}
            value={value}
            required
            className="accent-[var(--mode-action)]"
          />
          {label}
        </label>
      ))}
    </div>
  );
}

/** Render the same competence form for any supplied language and onboarding locale. */
function TrainingOnboarding({
  language,
  locale,
  onBack,
  onConfirm,
}: {
  language: string;
  locale: OnboardingLocale;
  onBack: () => void;
  onConfirm: (level: CompetenceLevel) => void;
}) {
  const copy = JOURNEY_ONBOARDING[locale];
  const languageName =
    new Intl.DisplayNames([locale], { type: "language" }).of(language) ??
    language;

  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selected = new FormData(event.currentTarget).get("level");
    const level = JOURNEY_COMPETENCE_LEVELS.find((value) => value === selected);
    if (level) onConfirm(level);
  }

  return (
    <Card
      className="gap-4 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-6"
      lang={locale}
    >
      <h2 className="text-2xl font-black">{copy.title}</h2>
      <form onSubmit={confirm}>
        <fieldset className="min-w-0">
          <legend className="mb-3 font-semibold">
            {copy.question(languageName)}
          </legend>
          <TrainingChoices
            name="level"
            options={JOURNEY_COMPETENCE_LEVELS.map((value, index) => ({
              value,
              label: copy.options[index],
            }))}
          />
        </fieldset>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="default" onClick={onBack}>
            {copy.back}
          </Button>
          <Button type="submit" variant="learningAction">
            {copy.confirm}
          </Button>
        </div>
      </form>
    </Card>
  );
}

/** Introduce a word in training, then reuse the same exercise for recall and review. */
function VocabularyExercise({
  checkpoint,
  language,
  heading,
  introduce,
  nextLabel,
  onBack,
  onCorrect,
  onNext,
}: {
  checkpoint: Checkpoint;
  language: string;
  heading: string;
  introduce: boolean;
  nextLabel: string;
  onBack: () => void;
  onCorrect: () => void;
  onNext: () => void;
}) {
  const [stage, setStage] = useState(introduce ? "intro" : "question");
  const [feedback, setFeedback] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const word = checkpoint.word;

  useEffect(() => {
    if (stage !== "intro") headingRef.current?.focus({ preventScroll: true });
  }, [stage]);

  function checkAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answer = new FormData(event.currentTarget).get("answer");
    if (answer !== checkpoint.meaning) {
      setFeedback("Try another answer.");
      return;
    }

    setFeedback("");
    setStage("correct");
    onCorrect();
  }

  return (
    <Card className="gap-4 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-6">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-black outline-none"
      >
        {heading}
      </h2>
      {stage === "intro" && (
        <div>
          <p className="text-sm font-bold text-muted-foreground">
            Meet the word
          </p>
          <p className="mt-2 text-3xl font-black" lang={language}>
            {word}
          </p>
          <p className="mt-1 text-lg text-muted-foreground">
            {checkpoint.meaning}
          </p>
        </div>
      )}
      {stage === "question" && (
        <form id="training-answer" onSubmit={checkAnswer}>
          <fieldset className="min-w-0">
            <legend className="mb-3 font-semibold">
              What does “<span lang={language}>{word}</span>” mean?
            </legend>
            <TrainingChoices
              name="answer"
              options={checkpoint.options.map((option) => ({
                value: option,
                label: option,
              }))}
            />
          </fieldset>
          <p className="mt-2 font-semibold text-destructive" role="status">
            {feedback}
          </p>
        </form>
      )}
      {stage === "correct" && (
        <p role="status" className="font-semibold">
          {introduce ? "Correct! Checkpoint complete." : "Correct!"}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {stage !== "correct" && (
          <Button type="button" variant="default" onClick={onBack}>
            Back to pathway
          </Button>
        )}
        {stage === "intro" && (
          <Button
            type="button"
            variant="learningAction"
            onClick={() => setStage("question")}
          >
            Practise
          </Button>
        )}
        {stage === "question" && (
          <Button type="submit" form="training-answer" variant="learningAction">
            Check answer
          </Button>
        )}
        {stage === "correct" && (
          <Button type="button" variant="learningAction" onClick={onNext}>
            {nextLabel}
          </Button>
        )}
      </div>
    </Card>
  );
}

/** Coordinate pathway, onboarding, new words and an on-demand review round. */
function JourneyPractice({
  language,
  locale,
  progress,
  checkpoints,
  onProgressChange,
}: {
  language: string;
  locale: OnboardingLocale;
  progress: TrainingProgress;
  checkpoints: readonly Checkpoint[];
  onProgressChange: (
    update: (current: TrainingProgress) => TrainingProgress,
    entry?: WordStackEntry,
  ) => void;
}) {
  const [view, setView] = useState<TrainingView>({ kind: "pathway" });
  const pathwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const nextIndex = checkpoints.findIndex(
    (_, index) => !progress.completed.includes(index + 1),
  );
  const nextCheckpoint = nextIndex < 0 ? undefined : nextIndex + 1;
  const current = progress.level === null ? 0 : nextCheckpoint;
  const batchIndex = Math.floor(
    (nextIndex < 0 ? Math.max(0, checkpoints.length - 1) : nextIndex) /
      JOURNEY_BATCH_SIZE,
  );
  const batchStart = batchIndex * JOURNEY_BATCH_SIZE;
  const checkpointNumbers = checkpoints
    .slice(batchStart, batchStart + JOURNEY_BATCH_SIZE)
    .map((_, index) => batchStart + index + 1);
  const reviewWords = progress.completed.flatMap((checkpoint) => {
    const word = checkpoints[checkpoint - 1];
    return word ? [word] : [];
  });
  const isReview = view.kind === "review";
  const checkpointNumber =
    view.kind === "training" ? view.checkpoint : undefined;
  const exercise = isReview
    ? reviewWords[view.index]
    : checkpointNumber
      ? checkpoints[checkpointNumber - 1]
      : undefined;
  const lastReviewWord = isReview && view.index === reviewWords.length - 1;

  useEffect(() => {
    if (view.kind !== "pathway") {
      stageRef.current?.focus({ preventScroll: true });
    } else if (returnFocus.current) {
      const target = returnFocus.current.isConnected
        ? returnFocus.current
        : pathwayRef.current?.querySelector<HTMLElement>(".training-pathway");
      target?.focus();
      returnFocus.current = null;
    }
  }, [view]);

  function openCheckpoint(checkpoint: number, trigger: HTMLButtonElement) {
    returnFocus.current = trigger;
    setView(
      progress.level === null
        ? { kind: "onboarding" }
        : { kind: "training", checkpoint },
    );
  }

  function showPathway() {
    setView({ kind: "pathway" });
  }

  function confirmLevel(level: CompetenceLevel) {
    onProgressChange((value) => ({ ...value, level }));
    returnFocus.current =
      pathwayRef.current?.querySelector<HTMLButtonElement>(
        'button:has([data-checkpoint="1"])',
      ) ?? null;
    showPathway();
  }

  function completeExercise() {
    if (view.kind !== "training") return;
    onProgressChange(
      (value) =>
        value.completed.includes(view.checkpoint)
          ? value
          : { ...value, completed: [...value.completed, view.checkpoint] },
      exercise?.entry,
    );
  }

  function advanceExercise() {
    if (view.kind === "review") {
      setView(
        lastReviewWord
          ? { kind: "review-complete" }
          : { kind: "review", index: view.index + 1 },
      );
    } else {
      showPathway();
    }
  }

  return (
    <div className="relative mx-auto grid min-h-full w-full max-w-[105rem] items-start gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:h-full xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)] xl:items-stretch">
      <section
        aria-label="Journey"
        className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6 xl:min-h-0"
      >
        <div
          ref={pathwayRef}
          hidden={view.kind !== "pathway"}
          className={
            view.kind === "pathway" ? "flex min-h-0 flex-1 flex-col" : undefined
          }
        >
          <Card
            role="group"
            aria-label="Training actions"
            className="mb-3 shrink-0 flex-row flex-wrap items-center justify-end gap-2 rounded-xl bg-[color:var(--mode-action)] px-3 py-2 ring-0"
          >
            {current !== undefined && (
              <Button
                type="button"
                variant="ghost"
                className="bg-card text-foreground hover:bg-accent focus-visible:outline-foreground active:shadow-none"
                onClick={(event) =>
                  openCheckpoint(current, event.currentTarget)
                }
              >
                {current === 0 ? "Get started" : "Continue"}
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              disabled={!reviewWords.length}
              className="border border-current text-[color:var(--mode-action-foreground)] hover:bg-[color:var(--mode-action-foreground)]/10 focus-visible:outline-foreground active:shadow-none disabled:opacity-55"
              onClick={(event) => {
                returnFocus.current = event.currentTarget;
                setView({ kind: "review", index: 0 });
              }}
            >
              Review words
            </Button>
          </Card>
          <TrainingPathway
            progress={progress}
            checkpointNumbers={checkpointNumbers}
            current={current}
            onSelect={openCheckpoint}
          />
        </div>
        {view.kind !== "pathway" && (
          <div
            ref={stageRef}
            data-learning-scroll
            tabIndex={-1}
            className="scrollbar-hide w-full max-w-2xl outline-none xl:min-h-0 xl:overflow-y-auto"
          >
            {view.kind === "onboarding" && (
              <TrainingOnboarding
                language={language}
                locale={locale}
                onBack={showPathway}
                onConfirm={confirmLevel}
              />
            )}
            {exercise && (
              <VocabularyExercise
                key={
                  isReview
                    ? `review-${view.index}`
                    : `training-${checkpointNumber}`
                }
                checkpoint={exercise}
                language={language}
                heading={
                  isReview
                    ? `Review word ${view.index + 1} of ${reviewWords.length}`
                    : `Checkpoint ${checkpointNumber}`
                }
                introduce={!isReview}
                nextLabel={
                  isReview
                    ? lastReviewWord
                      ? "Finish review"
                      : "Next word"
                    : "Back to pathway"
                }
                onBack={showPathway}
                onCorrect={completeExercise}
                onNext={advanceExercise}
              />
            )}
            {view.kind === "review-complete" && (
              <Card className="gap-4 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-6">
                <h2 className="text-2xl font-black">Review complete</h2>
                <p>
                  You practised {reviewWords.length}{" "}
                  {reviewWords.length === 1 ? "word" : "words"}.
                </p>
                <div>
                  <Button
                    type="button"
                    variant="learningAction"
                    onClick={showPathway}
                  >
                    Back to pathway
                  </Button>
                </div>
              </Card>
            )}
          </div>
        )}
      </section>
      <aside
        data-learning-scroll
        aria-label="Training feedback"
        className="scrollbar-hide hidden min-h-0 min-w-0 xl:block xl:overflow-y-auto"
      >
        <FeedWrapper showStatus showPremiumPromo>
          <DailyQuestsCard />
        </FeedWrapper>
      </aside>
    </div>
  );
}

/** Load training progress for the current account and language. */
function JourneyContent() {
  const parameters = useSearchParams();
  const { active } = useLearningLanguages();
  const { masterUser, updateTraining } = useMasterUser();
  const requestedLanguage = parameters.get("language");
  const course =
    masterUser.courses.find(({ language }) => language === requestedLanguage) ??
    masterUser.courses.find(({ language }) => language === active.language);
  const language =
    requestedLanguage === "fr" ? "fr" : (course?.language ?? active.language);
  const savedProgress =
    masterUser.trainingByLanguage[language] ??
    MASTER_USER_DEFAULTS.trainingProgress;
  const assessedLevel =
    course?.language === language
      ? course.onboarding.assessedLevel
      : (savedProgress.level ?? null);
  const requestedLocale = parameters.get("locale");
  const locale =
    requestedLocale && Object.hasOwn(JOURNEY_ONBOARDING, requestedLocale)
      ? (requestedLocale as OnboardingLocale)
      : "en";
  const checkpoints =
    language === "fr"
      ? JOURNEY_CHECKPOINTS.map(({ words, meaning, options }) => ({
          word: words.fr,
          meaning,
          options,
        }))
      : getVocabularyQuestions(language);

  return (
    <JourneyPractice
      key={language}
      language={language}
      locale={locale}
      progress={{ completed: savedProgress.completed, level: assessedLevel }}
      checkpoints={checkpoints}
      onProgressChange={(update, entry) =>
        updateTraining(language, update, entry)
      }
    />
  );
}

/** Load URL-selected training content inside the shared learning layout. */
export default function JourneyPage() {
  return (
    <>
      <SetPageTitle title="Journey" />
      <DashboardPageBackground page="journey" />
      <Suspense
        fallback={
          <p className="p-4" role="status">
            Loading training…
          </p>
        }
      >
        <JourneyContent />
      </Suspense>
    </>
  );
}
