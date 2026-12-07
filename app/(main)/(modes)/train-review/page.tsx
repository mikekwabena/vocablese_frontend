"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";

import {
  TRAIN_REVIEW_CHECKPOINTS,
  TRAIN_REVIEW_COMPETENCE_LEVELS,
  TRAIN_REVIEW_LANDSCAPE,
  TRAIN_REVIEW_ONBOARDING,
  TRAIN_REVIEW_STAR_SLOTS,
} from "@/app/constants/game-constants";
import {
  TRAIN_REVIEW_LANGUAGES,
  TRAIN_REVIEW_PATH,
  getTrainReviewLanguage,
  type TrainReviewLanguage,
} from "@/app/constants/modes-constants";
import { FeedWrapper } from "@/components/feed-wrapper";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";

/** Training stages and progress for the selected course. */
type CompetenceLevel = (typeof TRAIN_REVIEW_COMPETENCE_LEVELS)[number];
type OnboardingLocale = keyof typeof TRAIN_REVIEW_ONBOARDING;
type Checkpoint = (typeof TRAIN_REVIEW_CHECKPOINTS)[number];
type TrainingProgress = {
  level: CompetenceLevel | null;
  completed: number[];
};
type TrainingView =
  | { kind: "pathway" }
  | { kind: "onboarding" }
  | { kind: "training"; checkpoint: number }
  | { kind: "review"; index: number }
  | { kind: "review-complete" };

/** Render the supplied meadow as a tall landscape with independent map layers. */
function drawTerrain(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
) {
  const { naturalWidth, naturalHeight } = image;
  const meadowX = Math.round(naturalWidth * 0.2);
  const meadowY = Math.round(naturalHeight * 0.43);
  const meadowWidth = naturalWidth - meadowX * 2;
  const meadowHeight = Math.round(naturalHeight * 0.26);
  const tileHeight = (width * meadowHeight) / meadowWidth;

  for (let y = 0; y < height; y += tileHeight * 2) {
    context.drawImage(
      image,
      meadowX,
      meadowY,
      meadowWidth,
      meadowHeight,
      0,
      y,
      width,
      tileHeight,
    );
    context.save();
    context.translate(0, y + tileHeight * 2);
    context.scale(1, -1);
    context.drawImage(
      image,
      meadowX,
      meadowY,
      meadowWidth,
      meadowHeight,
      0,
      0,
      width,
      tileHeight,
    );
    context.restore();
  }

  const slice = document.createElement("canvas");
  const sliceContext = slice.getContext("2d");
  if (!sliceContext) return;

  const scale = context.getTransform().a;
  const edges = [
    { sourceY: 0, sourceHeight: Math.round(naturalHeight * 0.5), top: true },
    {
      sourceY: Math.round(naturalHeight * 0.7),
      sourceHeight: naturalHeight - Math.round(naturalHeight * 0.7),
      top: false,
    },
  ];

  for (const { sourceY, sourceHeight, top } of edges) {
    const edgeHeight = (width * sourceHeight) / naturalWidth;
    slice.width = Math.ceil(width * scale);
    slice.height = Math.ceil(edgeHeight * scale);
    sliceContext.drawImage(
      image,
      0,
      sourceY,
      naturalWidth,
      sourceHeight,
      0,
      0,
      slice.width,
      slice.height,
    );

    const fadeStart = top ? slice.height : 0;
    const fadeEnd = slice.height * (top ? 0.65 : 0.4);
    const gradient = sliceContext.createLinearGradient(
      0,
      fadeStart,
      0,
      fadeEnd,
    );
    gradient.addColorStop(0, "transparent");
    gradient.addColorStop(1, "black");
    sliceContext.globalCompositeOperation = "destination-in";
    sliceContext.fillStyle = gradient;
    sliceContext.fillRect(0, 0, slice.width, slice.height);
    context.drawImage(
      slice,
      0,
      top ? 0 : height - edgeHeight,
      width,
      edgeHeight,
    );
  }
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
  current,
  onSelect,
}: {
  progress: TrainingProgress;
  current?: number;
  onSelect: (checkpoint: number, trigger: HTMLButtonElement) => void;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const terrainRef = useRef<HTMLCanvasElement>(null);
  const routeRef = useRef<HTMLCanvasElement>(null);
  const showStart = progress.level === null;
  const numbers = TRAIN_REVIEW_CHECKPOINTS.map((_, index) => index + 1);
  const checkpoints = showStart ? [0, ...numbers] : numbers;

  useEffect(() => {
    const map = mapRef.current;
    const terrain = terrainRef.current;
    const route = routeRef.current;
    if (!map || !terrain || !route) return;

    const image = new window.Image();
    const redraw = () => {
      const bounds = map.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      const pathContext = sizeCanvas(route, bounds);
      if (pathContext) drawRoute(pathContext, map, bounds);

      if (!image.naturalWidth) return;
      const landscapeContext = sizeCanvas(terrain, bounds);
      if (landscapeContext) {
        drawTerrain(landscapeContext, image, bounds.width, bounds.height);
      }
    };
    const resize = new ResizeObserver(redraw);
    resize.observe(map);
    image.addEventListener("load", redraw);
    image.src = TRAIN_REVIEW_LANDSCAPE;

    return () => {
      resize.disconnect();
      image.removeEventListener("load", redraw);
    };
  }, [showStart]);

  return (
    <div
      role="region"
      aria-label="Training pathway"
      tabIndex={0}
      className="training-pathway overflow-auto overscroll-contain rounded-2xl border border-border bg-[#8eb22d] shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div ref={mapRef} className="relative isolate">
        <canvas
          ref={terrainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 size-full"
        />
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
                    checkpoint ? (checkpoint % 2 ? "left" : "right") : undefined
                  }
                  aria-current={current === checkpoint ? "step" : undefined}
                  aria-label={
                    checkpoint
                      ? `Checkpoint ${checkpoint}, ${rating} of ${TRAIN_REVIEW_STAR_SLOTS.length} stars`
                      : "Checkpoint 0, begin onboarding"
                  }
                  onClick={(event) => onSelect(checkpoint, event.currentTarget)}
                >
                  {checkpoint > 0 && (
                    <span className="flex gap-0.5" aria-hidden="true">
                      {TRAIN_REVIEW_STAR_SLOTS.map((slot) => (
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
  const copy = TRAIN_REVIEW_ONBOARDING[locale];
  const languageName =
    new Intl.DisplayNames([locale], { type: "language" }).of(language) ??
    language;

  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selected = new FormData(event.currentTarget).get("level");
    const level = TRAIN_REVIEW_COMPETENCE_LEVELS.find(
      (value) => value === selected,
    );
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
            options={TRAIN_REVIEW_COMPETENCE_LEVELS.map((value, index) => ({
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
  language: TrainReviewLanguage;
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
  const word = checkpoint.words[language];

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
function TrainReviewPractice({
  language,
  locale,
  progress,
  onLanguageChange,
  onProgressChange,
}: {
  language: TrainReviewLanguage;
  locale: OnboardingLocale;
  progress: TrainingProgress;
  onLanguageChange: (value: TrainReviewLanguage) => void;
  onProgressChange: (
    update: (current: TrainingProgress) => TrainingProgress,
  ) => void;
}) {
  const [view, setView] = useState<TrainingView>({ kind: "pathway" });
  const pathwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const languageDetails = TRAIN_REVIEW_LANGUAGES[language];
  const nextIndex = TRAIN_REVIEW_CHECKPOINTS.findIndex(
    (_, index) => !progress.completed.includes(index + 1),
  );
  const current =
    progress.level === null ? 0 : nextIndex < 0 ? undefined : nextIndex + 1;
  const isReview = view.kind === "review";
  const checkpointNumber =
    view.kind === "training"
      ? view.checkpoint
      : isReview
        ? progress.completed[view.index]
        : undefined;
  const exercise = checkpointNumber
    ? TRAIN_REVIEW_CHECKPOINTS[checkpointNumber - 1]
    : undefined;
  const lastReviewWord =
    isReview && view.index === progress.completed.length - 1;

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
    onProgressChange((value) =>
      value.completed.includes(view.checkpoint)
        ? value
        : { ...value, completed: [...value.completed, view.checkpoint] },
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
    <div className="mx-auto grid w-full max-w-[105rem] items-start gap-4 p-4 sm:p-6 xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)]">
      <section aria-label="Train & Review" className="min-w-0">
        <div ref={pathwayRef} hidden={view.kind !== "pathway"}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm font-bold">
              Language
              <select
                value={language}
                onChange={(event) =>
                  onLanguageChange(
                    getTrainReviewLanguage(event.currentTarget.value),
                  )
                }
                className="min-h-10 rounded-lg border border-border bg-card px-2.5 text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                {Object.entries(TRAIN_REVIEW_LANGUAGES).map(
                  ([code, details]) => (
                    <option key={code} value={code}>
                      {details.label}
                    </option>
                  ),
                )}
              </select>
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {current !== undefined && (
                <Button
                  type="button"
                  variant="learningAction"
                  onClick={(event) =>
                    openCheckpoint(current, event.currentTarget)
                  }
                >
                  {current === 0 ? "Get started" : "Continue"}
                </Button>
              )}
              <Button
                type="button"
                variant="default"
                disabled={!progress.completed.length}
                className="disabled:cursor-not-allowed disabled:opacity-55"
                onClick={(event) => {
                  returnFocus.current = event.currentTarget;
                  setView({ kind: "review", index: 0 });
                }}
              >
                Review words
              </Button>
            </div>
          </div>
          <TrainingPathway
            progress={progress}
            current={current}
            onSelect={openCheckpoint}
          />
        </div>
        {view.kind !== "pathway" && (
          <div
            ref={stageRef}
            tabIndex={-1}
            className="w-full max-w-2xl outline-none"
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
                key={`${view.kind}-${checkpointNumber}`}
                checkpoint={exercise}
                language={language}
                heading={
                  isReview
                    ? `Review word ${view.index + 1} of ${progress.completed.length}`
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
                  You practised {progress.completed.length}{" "}
                  {progress.completed.length === 1 ? "word" : "words"}.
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
      <aside aria-label="Training feedback" className="hidden min-w-0 xl:block">
        <FeedWrapper statusFor={TRAIN_REVIEW_PATH} language={languageDetails}>
          <Card className="gap-2 rounded-2xl border border-border p-4 shadow-sm ring-0">
            <h2 className="text-xl font-extrabold">Training progress</h2>
            <p className="text-sm text-muted-foreground">
              {progress.completed.length} of {TRAIN_REVIEW_CHECKPOINTS.length}{" "}
              checkpoints complete
            </p>
            {progress.completed.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Complete a checkpoint to practise its word in review.
              </p>
            )}
          </Card>
        </FeedWrapper>
      </aside>
    </div>
  );
}

/** Select a course and keep its progress for the current visit. */
function TrainReviewContent() {
  const parameters = useSearchParams();
  const router = useRouter();
  const [courses, setCourses] = useState<
    Partial<Record<TrainReviewLanguage, TrainingProgress>>
  >({});
  const language = getTrainReviewLanguage(parameters.get("language"));
  const requestedLocale = parameters.get("locale");
  const locale =
    requestedLocale && Object.hasOwn(TRAIN_REVIEW_ONBOARDING, requestedLocale)
      ? (requestedLocale as OnboardingLocale)
      : "en";
  const progress = courses[language] ?? { level: null, completed: [] };

  function changeLanguage(value: TrainReviewLanguage) {
    const query = new URLSearchParams(parameters.toString());
    query.set("language", value);
    router.replace(`${TRAIN_REVIEW_PATH}?${query}`, { scroll: false });
  }

  function updateProgress(
    update: (current: TrainingProgress) => TrainingProgress,
  ) {
    setCourses((previous) => ({
      ...previous,
      [language]: update(previous[language] ?? progress),
    }));
  }

  return (
    <TrainReviewPractice
      key={language}
      language={language}
      locale={locale}
      progress={progress}
      onLanguageChange={changeLanguage}
      onProgressChange={updateProgress}
    />
  );
}

/** Load URL-selected training content inside the shared learning layout. */
export default function TrainReviewPage() {
  return (
    <>
      <SetPageTitle title="Train & Review" />
      <Suspense
        fallback={
          <p className="p-4" role="status">
            Loading training…
          </p>
        }
      >
        <TrainReviewContent />
      </Suspense>
    </>
  );
}
