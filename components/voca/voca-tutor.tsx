"use client";

import {
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Mic,
  Paperclip,
  Pencil,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { PRO_CHECKOUT_PATH, SHOP_PATH } from "@/app/constants/modes-constants";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import {
  VOCA_COACH_GOAL,
  VOCA_COACH_HEADER,
  VOCA_COACH_INSIGHT,
  VOCA_COACH_PATHWAY,
  VOCA_COACH_REMINDERS,
  VOCA_COACH_TRAINING,
  VOCA_COACH_WEEK_DAYS,
  VOCA_COACH_WEEK_STATS,
  VOCA_EMPTY_STATE,
  VOCA_LANGUAGE_PAIR,
  VOCA_MODELS,
  VOCA_MODES,
  VOCA_PROMPT_USAGE,
  VOCA_SUGGESTIONS,
  VOCA_THINKING_LEVELS,
  VOCA_VIEWS,
  createVocaReply,
} from "@/app/constants/voca-constants";
import type {
  VocaMessage,
  VocaThinkingLevel,
  VocaTutorMode,
  VocaView,
} from "@/app/types/global.types";
import { LearningStatus, LearningViewport } from "@/components/feed-wrapper";
import { SectionLink } from "@/components/navigation/sidebarItem";
import { Button } from "@/components/ui/button";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import { cn } from "@/lib/utils";

type VocaModelId = (typeof VOCA_MODELS)[number]["id"];

/** Shared card and control classes matching the other learning sections. */
const panelClass =
  "rounded-2xl border border-[color:var(--mode-border)] bg-card shadow-sm";
const chipClass =
  "cursor-pointer rounded-full border border-[color:var(--mode-border)] bg-background px-4 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";
const iconButtonClass =
  "grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

/** Two overlapping tiles and a sparkle, shown before the first prompt. */
function VocaMark() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-24 w-28">
      <span className="absolute top-3 left-1 size-16 -rotate-12 rounded-2xl bg-[color:var(--mode-action)]" />
      <span className="absolute top-5 right-1 size-16 rotate-6 rounded-2xl bg-[color:var(--mode-action)]/45" />
      <Sparkles className="absolute top-1/2 left-1/2 size-8 -translate-x-1/2 -translate-y-1/2 text-foreground" />
    </div>
  );
}

/** Composer dropdown for choosing which tutor model to prompt. */
function VocaModelMenu({
  modelId,
  onChange,
}: {
  modelId: VocaModelId;
  onChange: (modelId: VocaModelId) => void;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const active = VOCA_MODELS.find(({ id }) => id === modelId) ?? VOCA_MODELS[0];

  useEffect(() => {
    if (!open) return;
    function close(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Tutor model: ${active.label}`}
        onClick={() => setOpen((current) => !current)}
        className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[color:var(--mode-border)] bg-card px-3 py-2 text-xs font-extrabold transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
      >
        <Sparkles
          className="size-4 shrink-0 text-[color:var(--mode-action)]"
          aria-hidden="true"
        />
        <span className="whitespace-nowrap">{active.label}</span>
        <ChevronDown
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Tutor model"
          className="absolute bottom-full left-0 z-20 mb-2 grid w-72 gap-1 rounded-2xl border border-[color:var(--mode-border)] bg-card p-2 shadow-lg"
        >
          {VOCA_MODELS.map((model) => (
            <li key={model.id}>
              <button
                type="button"
                role="option"
                aria-selected={model.id === modelId}
                onClick={() => {
                  onChange(model.id);
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-start gap-2 rounded-xl px-3 py-2 text-left transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="text-sm font-extrabold">{model.label}</span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {model.description}
                  </span>
                </span>
                {model.badge && (
                  <span className="mt-0.5 shrink-0 rounded-full bg-accent px-2 py-0.5 text-[0.625rem] font-extrabold text-[color:var(--mode-action)]">
                    {model.badge}
                  </span>
                )}
                {model.id === modelId && (
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[color:var(--mode-action)]"
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
/** One user bubble or tutor answer card in the prompt thread. */
function VocaMessageRow({ message }: { message: VocaMessage }) {
  if (message.role === "user") {
    return (
      <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-[color:var(--mode-action)] px-4 py-3 text-sm font-bold text-[color:var(--mode-action-foreground)]">
        {message.text}
      </p>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <span
        className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-black text-[color:var(--mode-action)]"
        aria-hidden="true"
      >
        AI
      </span>
      <div className="grid min-w-0 flex-1 gap-2.5 rounded-2xl border border-[color:var(--mode-border)] bg-background p-4">
        {message.title && (
          <span className="text-[0.625rem] font-extrabold tracking-[0.14em] text-muted-foreground uppercase">
            {message.title}
          </span>
        )}
        <p className="text-sm leading-6 font-bold">{message.text}</p>
        {message.columns && (
          <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-[color:var(--mode-border)] bg-card">
            <div className="grid gap-0.5 border-r border-[color:var(--mode-border)] p-3">
              <dt className="text-[0.625rem] font-extrabold tracking-wide text-muted-foreground uppercase">
                {message.columns.headings[0]}
              </dt>
              <dd className="wrap-anywhere text-base font-black">
                {message.columns.values[0]}
              </dd>
            </div>
            <div className="grid gap-0.5 p-3">
              <dt className="text-[0.625rem] font-extrabold tracking-wide text-muted-foreground uppercase">
                {message.columns.headings[1]}
              </dt>
              <dd className="wrap-anywhere text-base font-black">
                {message.columns.values[1]}
              </dd>
            </div>
          </dl>
        )}
        {message.note && (
          <p className="text-sm font-semibold text-muted-foreground">
            {message.note}
          </p>
        )}
        {message.actions && (
          <div className="flex flex-wrap items-center gap-2">
            {message.actions.map((action, index) =>
              index === 0 ? (
                <Button
                  key={action}
                  type="button"
                  variant="learningAction"
                  size="sm"
                  className="h-auto min-h-9"
                >
                  {action}
                </Button>
              ) : (
                <button
                  key={action}
                  type="button"
                  className="cursor-pointer rounded-xl border border-[color:var(--mode-border)] bg-card px-3.5 py-2 text-xs font-extrabold transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {action}
                </button>
              ),
            )}
          </div>
        )}
      </div>
    </div>
  );
}
/** My Coach: today's training summary with the three session steps. */
function CoachTodayTraining() {
  const training = VOCA_COACH_TRAINING;
  const TopicIcon = training.icon;

  return (
    <section
      aria-labelledby="voca-today-training"
      className={cn(panelClass, "grid gap-4 p-4 sm:p-6")}
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="voca-today-training" className="text-xl font-black sm:text-2xl">
          {training.title}
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--mode-border)] bg-background px-3 py-1.5 text-xs font-extrabold">
          <TopicIcon
            className="size-4 text-[color:var(--mode-action)]"
            aria-hidden="true"
          />
          {training.topic}
        </span>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <div className="grid content-start gap-2">
          <p className="text-2xl leading-tight font-black sm:text-3xl">
            {training.heading}
          </p>
          <p className="text-sm font-semibold text-muted-foreground">
            {training.description}
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[color:var(--mode-surface)]">
            <div
              className={cn(
                "h-full rounded-full bg-[color:var(--mode-action)]",
                training.progressClass,
              )}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-muted-foreground">
            <span>{training.progress}</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-4" aria-hidden="true" />
              {training.duration}
            </span>
          </div>
        </div>
        <ol className="grid content-start gap-2 xl:border-l xl:border-[color:var(--mode-border)] xl:pl-5">
          {training.steps.map((step) => (
            <li key={step.number}>
              <button
                type="button"
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-[color:var(--mode-border)] bg-background px-3 py-2.5 text-left transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-xs font-black text-[color:var(--mode-action)]">
                  {step.number}
                </span>
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="text-sm font-extrabold">{step.title}</span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {step.description}
                  </span>
                </span>
                <ChevronRight
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          variant="learningAction"
          size="sm"
          className="h-auto min-h-11 flex-1"
        >
          {training.primaryAction}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
        <button
          type="button"
          className="cursor-pointer rounded-xl border border-[color:var(--mode-border)] bg-background px-5 py-2.5 text-sm font-extrabold transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          {training.secondaryAction}
        </button>
      </div>
    </section>
  );
}
/** Learning pathway strip with completed, current and upcoming stages. */
function CoachPathway() {
  return (
    <section
      aria-labelledby="voca-learning-pathway"
      className={cn(panelClass, "grid gap-4 p-4 sm:p-6")}
    >
      <h2 id="voca-learning-pathway" className="text-xl font-black sm:text-2xl">
        Your learning pathway
      </h2>
      <ol className="flex flex-wrap items-stretch gap-3 xl:flex-nowrap xl:gap-0">
        {VOCA_COACH_PATHWAY.map(
          ({ id, label, status, state, icon: Icon }, index) => (
            <li key={id} className="flex min-w-0 items-center gap-2 xl:flex-1">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "hidden shrink-0 xl:block",
                    VOCA_COACH_PATHWAY[index - 1].state === "completed"
                      ? "h-0.5 w-6 rounded-full bg-[color:var(--mode-action)]"
                      : "w-6 border-t-2 border-dashed border-[color:var(--mode-border)]",
                  )}
                />
              )}
              <div
                className={cn(
                  "flex min-w-0 flex-1 items-center gap-3 rounded-xl border px-3 py-3",
                  state === "current"
                    ? "border-[color:var(--mode-action)] bg-accent"
                    : "border-[color:var(--mode-border)] bg-background",
                )}
              >
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full",
                    state === "completed"
                      ? "bg-emerald-500 text-white"
                      : "bg-accent text-[color:var(--mode-action)]",
                  )}
                  aria-hidden="true"
                >
                  <Icon className="size-4" />
                </span>
                <span className="grid min-w-0 gap-0.5">
                  <span className="text-sm font-extrabold">{label}</span>
                  <span className="text-xs font-bold text-muted-foreground">
                    {status}
                  </span>
                </span>
              </div>
            </li>
          ),
        )}
      </ol>
    </section>
  );
}

/** Weekly training streak and totals. */
function CoachWeekProgress() {
  return (
    <section
      aria-labelledby="voca-week-progress"
      className={cn(panelClass, "grid gap-4 p-4 sm:p-6")}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="voca-week-progress" className="text-xl font-black sm:text-2xl">
          This week’s progress
        </h2>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-extrabold">
          {VOCA_COACH_WEEK_STATS.map(({ id, label, icon: Icon }) => (
            <li key={id} className="flex items-center gap-2">
              <Icon
                className="size-4 text-[color:var(--mode-action)]"
                aria-hidden="true"
              />
              {label}
            </li>
          ))}
        </ul>
      </div>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {VOCA_COACH_WEEK_DAYS.map(({ label, complete }) => (
          <li
            key={label}
            className="grid justify-items-center gap-2 rounded-xl border border-[color:var(--mode-border)] bg-background px-1 py-3"
          >
            <span className="flex items-center gap-1.5 text-xs font-extrabold">
              {label}
              {complete ? (
                <span
                  className="grid size-4 place-items-center rounded-full bg-emerald-500 text-white"
                  aria-hidden="true"
                >
                  <Check className="size-3" />
                </span>
              ) : (
                <span
                  className="size-4 rounded-full border-2 border-[color:var(--mode-border)]"
                  aria-hidden="true"
                />
              )}
            </span>
            <span className="sr-only">
              {complete ? "Practised" : "Not practised yet"}
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-full max-w-12 overflow-hidden rounded-full bg-[color:var(--mode-surface)]"
            >
              <span
                className={cn(
                  "block h-full rounded-full bg-[color:var(--mode-action)]",
                  complete && "w-full",
                )}
              />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
/** Goal summary in the My Coach rail. */
function CoachGoalCard() {
  return (
    <section
      aria-labelledby="voca-goal"
      className={cn(panelClass, "grid gap-3 p-4")}
    >
      <h2 id="voca-goal" className="text-base font-extrabold">
        {VOCA_COACH_GOAL.title}
      </h2>
      <ul className="grid gap-2.5">
        {VOCA_COACH_GOAL.items.map(({ id, label, icon: Icon }) => (
          <li key={id} className="flex items-center gap-2.5 text-sm font-bold">
            <Icon
              className="size-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            {label}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[color:var(--mode-border)] bg-background px-3 py-2.5 text-sm font-extrabold transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
      >
        <Pencil className="size-4" aria-hidden="true" />
        {VOCA_COACH_GOAL.action}
      </button>
    </section>
  );
}

/** Voca's insight with the mascot artwork in the My Coach rail. */
function CoachInsightCard() {
  return (
    <section
      aria-labelledby="voca-insight"
      className={cn(panelClass, "grid gap-3 p-4")}
    >
      <h2 id="voca-insight" className="text-base font-extrabold">
        {VOCA_COACH_INSIGHT.title}
      </h2>
      <div className="flex items-center gap-3">
        <Image
          src={VOCA_COACH_INSIGHT.image}
          alt=""
          width={192}
          height={192}
          sizes="96px"
          className="size-20 shrink-0 object-contain sm:size-24"
        />
        <div className="grid min-w-0 gap-1">
          <p className="text-sm leading-6 font-bold">
            {VOCA_COACH_INSIGHT.text}
          </p>
          <span className="text-xs font-bold text-muted-foreground">
            {VOCA_COACH_INSIGHT.note}
          </span>
        </div>
      </div>
    </section>
  );
}
/** Training reminder time, daily switch and delivery channels. */
function CoachRemindersCard() {
  const [dailyReminder, setDailyReminder] = useState(true);
  const [channels, setChannels] = useState<Record<string, boolean>>({
    email: true,
    push: true,
  });

  return (
    <section
      aria-labelledby="voca-reminders"
      className={cn(panelClass, "grid gap-3 p-4")}
    >
      <h2 id="voca-reminders" className="text-base font-extrabold">
        {VOCA_COACH_REMINDERS.title}
      </h2>
      <div className="grid gap-3 rounded-xl border border-[color:var(--mode-border)] bg-background p-3">
        <div className="flex items-center gap-3">
          <Bell
            className="size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="grid min-w-0 flex-1 gap-0.5">
            <strong className="text-sm font-extrabold">
              {VOCA_COACH_REMINDERS.time}
            </strong>
            <span className="text-xs font-semibold text-muted-foreground">
              {VOCA_COACH_REMINDERS.timezone}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-2 text-xs font-extrabold">
            {VOCA_COACH_REMINDERS.toggleLabel}
            <button
              type="button"
              role="switch"
              aria-checked={dailyReminder}
              aria-label={VOCA_COACH_REMINDERS.toggleLabel}
              onClick={() => setDailyReminder((current) => !current)}
              className={cn(
                "relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                dailyReminder
                  ? "bg-[color:var(--mode-action)]"
                  : "border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-1 size-4 rounded-full bg-card shadow-sm transition-transform",
                  dailyReminder ? "translate-x-6" : "translate-x-1",
                )}
              />
            </button>
          </span>
        </div>
        <div className="grid gap-2 border-t border-[color:var(--mode-border)] pt-3 sm:grid-cols-2">
          {VOCA_COACH_REMINDERS.channels.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="checkbox"
              aria-checked={Boolean(channels[id])}
              onClick={() =>
                setChannels((current) => ({ ...current, [id]: !current[id] }))
              }
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-xs font-extrabold transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-4 shrink-0 place-items-center rounded",
                  channels[id]
                    ? "bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)]"
                    : "border border-[color:var(--mode-border)] bg-card",
                )}
              >
                {channels[id] && <Check className="size-3" />}
              </span>
              <Icon
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              {label}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        className="flex w-full cursor-pointer items-center justify-between gap-2 text-sm font-extrabold transition-colors hover:text-[color:var(--mode-action)] focus-visible:outline-2 focus-visible:outline-ring"
      >
        {VOCA_COACH_REMINDERS.manage}
        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </button>
    </section>
  );
}

/** Voca preview: My Coach pathways, prompt thread and the settings rail. */
export function VocaTutor({ initialView }: { initialView: VocaView }) {
  const { masterUser } = useMasterUser();

  if (!masterUser.hasPathways) {
    return (
      <LearningViewport>
        <SetPageTitle title="Voca" />
        <section
          className={cn(
            panelClass,
            "mx-auto my-4 grid w-full max-w-lg gap-4 p-6",
          )}
        >
          <h1 className={STYLING_CLASSES.h1}>Voca</h1>
          <p>Voca requires Pathways.</p>
          <Button asChild variant="learningAction">
            <SectionLink href={SHOP_PATH}>View Pathways in Shop</SectionLink>
          </Button>
        </section>
      </LearningViewport>
    );
  }

  return <VocaWorkspace initialView={initialView} />;
}

function VocaWorkspace({ initialView }: { initialView: VocaView }) {
  const [view, setView] = useState(initialView);
  const [mode, setMode] = useState<VocaTutorMode>("explain");
  const [thinking, setThinking] = useState<VocaThinkingLevel>("medium");
  const [modelId, setModelId] = useState<VocaModelId>("balanced");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<VocaMessage[]>([]);
  const threadRef = useRef<HTMLDivElement>(null);
  const messageCount = useRef(0);
  const thinkingLabel =
    VOCA_THINKING_LEVELS.find(({ id }) => id === thinking)?.label ?? "Medium";

  useEffect(() => {
    const thread = threadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [messages]);

  function sendPrompt(prompt: string) {
    const text = prompt.trim();
    if (!text) return;
    messageCount.current += 1;
    const userId = `voca-user-${messageCount.current}`;
    messageCount.current += 1;
    const replyId = `voca-tutor-${messageCount.current}`;
    setMessages((current) => [
      ...current,
      { id: userId, role: "user", text },
      { id: replyId, role: "tutor", ...createVocaReply(text, thinkingLabel) },
    ]);
    setDraft("");
  }

  function submitDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendPrompt(draft);
  }

  return (
    <LearningViewport>
      <SetPageTitle title="Voca" />
      <div className="mx-auto grid min-h-full w-full max-w-6xl grid-cols-1 gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)]">
        {view === "coach" ? (
          <section
            aria-label="Pathways coaching"
            data-learning-scroll
            className="scrollbar-hide flex min-w-0 flex-col gap-4 xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
          >
            <header className="grid gap-1">
              <h1 className={STYLING_CLASSES.h1}>{VOCA_COACH_HEADER.title}</h1>
              <p className="text-sm font-bold text-muted-foreground">
                {VOCA_COACH_HEADER.subtitle}
              </p>
            </header>
            <CoachTodayTraining />
            <CoachPathway />
            <CoachWeekProgress />
          </section>
        ) : (
          <section
            aria-label="Voca AI tutor"
            className={cn(
              panelClass,
              "flex min-w-0 flex-col gap-4 p-4 sm:p-6 xl:min-h-0",
            )}
          >
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div className="grid gap-1">
                <h1 className={STYLING_CLASSES.h1}>Tutoring with Voca</h1>
                <p className="text-sm font-bold text-muted-foreground">
                  {VOCA_LANGUAGE_PAIR.subtitle}
                </p>
              </div>
              <span className="rounded-full border border-[color:var(--mode-border)] bg-background px-3 py-1.5 text-xs font-extrabold">
                {VOCA_LANGUAGE_PAIR.badge}
              </span>
            </header>

            <div
              ref={threadRef}
              data-learning-scroll
              className="scrollbar-hide grid min-h-0 flex-1 content-start gap-4 overflow-y-auto xl:pr-1"
            >
              {messages.length ? (
                messages.map((message) => (
                  <VocaMessageRow key={message.id} message={message} />
                ))
              ) : (
                <div className="grid h-full min-h-72 content-center justify-items-center gap-3 py-8 text-center">
                  <VocaMark />
                  <h2 className="text-2xl font-black sm:text-3xl">
                    {VOCA_EMPTY_STATE.heading}
                  </h2>
                  <p className="max-w-md text-sm leading-6 font-semibold text-muted-foreground">
                    {VOCA_EMPTY_STATE.description}
                  </p>
                </div>
              )}
            </div>
            <div className="grid gap-3">
              <div className="flex flex-wrap gap-2">
                {VOCA_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendPrompt(suggestion)}
                    className={chipClass}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              <form
                onSubmit={submitDraft}
                className="flex flex-wrap items-center gap-2 rounded-2xl border border-[color:var(--mode-border)] bg-background p-2 sm:flex-nowrap"
              >
                <button
                  type="button"
                  aria-label="Attach a file"
                  className={iconButtonClass}
                >
                  <Paperclip className="size-5" aria-hidden="true" />
                </button>
                <VocaModelMenu modelId={modelId} onChange={setModelId} />
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  aria-label="Ask your tutor anything"
                  placeholder="Ask your tutor anything..."
                  className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm font-bold outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  aria-label="Use voice input"
                  className={iconButtonClass}
                >
                  <Mic className="size-5" aria-hidden="true" />
                </button>
                <Button
                  type="submit"
                  variant="learningAction"
                  size="icon"
                  aria-label="Send prompt"
                  disabled={!draft.trim()}
                  className="shrink-0 rounded-xl"
                >
                  <ArrowRight className="size-5" aria-hidden="true" />
                </Button>
              </form>
            </div>
          </section>
        )}
        <aside
          aria-label="Tutor settings"
          data-learning-scroll
          className="scrollbar-hide flex min-w-0 flex-col gap-4 xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
        >
          <div className={cn(panelClass, "p-3")}>
            <LearningStatus />
          </div>

          <div className={cn(panelClass, "grid grid-cols-2 gap-2 p-2")}>
            {VOCA_VIEWS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={view === id}
                onClick={() => setView(id)}
                className={cn(
                  "cursor-pointer rounded-xl border px-3 py-2.5 text-sm font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                  view === id
                    ? "border-[color:var(--mode-action)] bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)]"
                    : "border-[color:var(--mode-border)] bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {view === "coach" ? (
            <>
              <CoachGoalCard />
              <CoachInsightCard />
              <CoachRemindersCard />
            </>
          ) : (
            <>
              <section
                aria-labelledby="voca-mode-title"
                className={cn(panelClass, "grid gap-3 p-4")}
              >
                <h2 id="voca-mode-title" className="text-base font-extrabold">
                  Tutor mode
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  {VOCA_MODES.map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={mode === id}
                      onClick={() => setMode(id)}
                      className={cn(
                        "cursor-pointer rounded-xl border px-3 py-2.5 text-sm font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                        mode === id
                          ? "border-[color:var(--mode-action)] bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)]"
                          : "border-[color:var(--mode-border)] bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="grid gap-1">
                  <h3 className="text-sm font-extrabold">Thinking level</h3>
                  <p className="text-xs font-semibold text-muted-foreground">
                    How much effort the tutor puts into each reply.
                  </p>
                </div>
                <fieldset className="grid gap-2">
                  <legend className="sr-only">Thinking level</legend>
                  {VOCA_THINKING_LEVELS.map(({ id, label, description }) => (
                    <label
                      key={id}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors",
                        thinking === id
                          ? "border-[color:var(--mode-action)] bg-accent"
                          : "border-[color:var(--mode-border)] bg-background hover:bg-accent",
                      )}
                    >
                      <input
                        type="radio"
                        name="voca-thinking-level"
                        value={id}
                        checked={thinking === id}
                        onChange={() => setThinking(id)}
                        className="mt-1 size-4 shrink-0 cursor-pointer accent-[color:var(--mode-action)]"
                      />
                      <span className="grid gap-0.5">
                        <span className="text-sm font-extrabold">{label}</span>
                        <span className="text-xs font-semibold text-muted-foreground">
                          {description}
                        </span>
                      </span>
                    </label>
                  ))}
                </fieldset>
              </section>

              <section
                aria-labelledby="voca-usage-title"
                className={cn(panelClass, "grid gap-3 p-4")}
              >
                <h2 id="voca-usage-title" className="text-base font-extrabold">
                  AI prompts today
                </h2>
                <div className="h-2 overflow-hidden rounded-full bg-[color:var(--mode-surface)]">
                  <div
                    className={cn(
                      "h-full rounded-full bg-[color:var(--mode-action)]",
                      VOCA_PROMPT_USAGE.progressClass,
                    )}
                  />
                </div>
                <p className="text-xs font-bold text-muted-foreground">
                  {VOCA_PROMPT_USAGE.summary}
                </p>
                <Button
                  asChild
                  variant="learningAction"
                  size="sm"
                  className="h-auto min-h-11 w-full"
                >
                  <SectionLink href={PRO_CHECKOUT_PATH}>
                    Upgrade for unlimited
                  </SectionLink>
                </Button>
              </section>
            </>
          )}
        </aside>
      </div>
    </LearningViewport>
  );
}
