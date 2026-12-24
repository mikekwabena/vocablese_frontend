import {
  CalendarDays,
  Car,
  Check,
  Globe2,
  Layers,
  Mail,
  MessageCircle,
  Smartphone,
  Target,
  Utensils,
  type LucideIcon,
} from "lucide-react";

import type { VocaMessage, VocaPathwayState } from "../types/global.types";

/** Voca page views offered by the rail switcher. */
export const VOCA_VIEWS = [
  { id: "coach", label: "My Coach" },
  { id: "tutor", label: "Tutor" },
] as const;

/** Language pair shown on the placeholder Voca tutor page. */
export const VOCA_LANGUAGE_PAIR = {
  subtitle: "Ask anything about English ↔ Nyanya",
  badge: "ENG ↔ NYA",
} as const;

/** Heading of the My Coach pathway view. */
export const VOCA_COACH_HEADER = {
  title: "Pathways",
  subtitle: "Your personal learning coach",
} as const;

/** Today's training summary shown above the learning pathway. */
export const VOCA_COACH_TRAINING = {
  title: "Today’s training",
  topic: "Food & ordering",
  icon: Utensils,
  heading: "10 words. One step closer.",
  description: "Review 4 words and learn 6 new ones.",
  progress: "0 / 10 practised",
  /** Nothing practised yet, so the progress bar starts empty. */
  progressClass: "w-0",
  duration: "About 8 minutes",
  steps: [
    { number: 1, title: "Review", description: "4 words to revisit" },
    { number: 2, title: "Learn", description: "6 new words" },
    { number: 3, title: "Practise", description: "Finish with Card Matcher" },
  ],
  primaryAction: "Start today’s session",
  secondaryAction: "View session",
} as const;

/** Learning pathway stages shown as a connected strip. */
export const VOCA_COACH_PATHWAY: readonly {
  id: string;
  label: string;
  status: string;
  state: VocaPathwayState;
  icon: LucideIcon;
}[] = [
  {
    id: "greetings",
    label: "Greetings",
    status: "Completed",
    state: "completed",
    icon: Check,
  },
  {
    id: "food",
    label: "Food & ordering",
    status: "Current",
    state: "current",
    icon: Utensils,
  },
  {
    id: "travel",
    label: "Getting around",
    status: "Next",
    state: "next",
    icon: Car,
  },
  {
    id: "everyday",
    label: "Everyday conversations",
    status: "Upcoming",
    state: "upcoming",
    icon: MessageCircle,
  },
];

/** Weekly totals shown beside the progress heading. */
export const VOCA_COACH_WEEK_STATS = [
  { id: "days", label: "4 / 7 days", icon: CalendarDays },
  { id: "words", label: "38 words practised", icon: Layers },
  { id: "accuracy", label: "86% review accuracy", icon: Target },
] as const;

/** Day tiles in the weekly progress card. */
export const VOCA_COACH_WEEK_DAYS = [
  { label: "Mon", complete: true },
  { label: "Tue", complete: true },
  { label: "Wed", complete: true },
  { label: "Thu", complete: true },
  { label: "Fri", complete: false },
  { label: "Sat", complete: false },
  { label: "Sun", complete: false },
] as const;

/** Goal summary in the My Coach rail. */
export const VOCA_COACH_GOAL = {
  title: "Your goal",
  items: [
    { id: "focus", label: "Everyday conversations", icon: MessageCircle },
    { id: "language", label: "Nyanja", icon: Globe2 },
    { id: "pace", label: "10 words a day", icon: CalendarDays },
  ],
  action: "Edit goal",
} as const;

/** Voca's insight card in the My Coach rail. */
export const VOCA_COACH_INSIGHT = {
  title: "Voca’s insight",
  image: "/images/sections/premium/Premium_happy_2.png",
  text: "Your greetings are getting stronger. Let’s give food vocabulary a little more practice.",
  note: "Based on your recent sessions",
} as const;

/** Training reminders card in the My Coach rail. */
export const VOCA_COACH_REMINDERS = {
  title: "Training reminders",
  time: "19:00",
  timezone: "Europe/London",
  toggleLabel: "Daily reminder",
  channels: [
    { id: "email", label: "Email", icon: Mail },
    { id: "push", label: "Mobile push", icon: Smartphone },
  ],
  manage: "Manage reminders",
} as const;

/** Tutor modes available in the right-hand settings card. */
export const VOCA_MODES = [
  { id: "explain", label: "Explain" },
  { id: "quiz", label: "Quiz" },
  { id: "chat", label: "Chat" },
] as const;

/** Thinking levels offered for each reply. */
export const VOCA_THINKING_LEVELS = [
  {
    id: "light",
    label: "Light",
    description: "Quick answers, fewest credits",
  },
  {
    id: "medium",
    label: "Medium",
    description: "Balanced speed and depth",
  },
  {
    id: "high",
    label: "High",
    description: "Step-by-step, most thorough",
  },
] as const;

/** Models listed in the composer dropdown. */
export const VOCA_MODELS: readonly {
  id: "balanced" | "fast" | "pro" | "voice";
  label: string;
  description: string;
  badge?: string;
}[] = [
  {
    id: "balanced",
    label: "Tutor Balanced",
    description: "Best for everyday practice",
  },
  {
    id: "fast",
    label: "Tutor Fast",
    description: "Instant replies for quick checks",
  },
  {
    id: "pro",
    label: "Tutor Pro",
    description: "Deepest grammar and culture notes",
    badge: "Pro",
  },
  {
    id: "voice",
    label: "Tutor Voice",
    description: "Pronunciation coaching, speaks back",
    badge: "New",
  },
];

/** Empty-state copy shown before the first prompt. */
export const VOCA_EMPTY_STATE = {
  heading: "What do you want to learn today?",
  description:
    "Ask for a lesson, a quiz, a translation, or a plain-English explanation. Your tutor knows your stack and your level.",
} as const;

/** Prompt suggestions pinned above the composer. */
export const VOCA_SUGGESTIONS = [
  "Quiz me on greetings",
  "Explain noun classes simply",
  "Make a stack about the market",
  "Fix my sentence",
] as const;

/** Free prompt allowance shown in the sidebar until billing exists. */
export const VOCA_PROMPT_USAGE = {
  used: 6,
  limit: 10,
  /** 6 of 10 prompts, so the bar sits at three fifths. */
  progressClass: "w-3/5",
  summary: "6 of 10 free prompts used",
} as const;

/** Placeholder tutor replies until the Voca model is connected. */
export const VOCA_SAMPLE_REPLIES: readonly {
  prompts: readonly string[];
  reply: Omit<VocaMessage, "id" | "role">;
}[] = [
  {
    prompts: ["Quiz me on greetings"],
    reply: {
      title: "Quick quiz · Greetings",
      text: "How do you say “Good morning, how are you?” in Nyanya?",
      columns: {
        headings: ["English", "Nyanya"],
        values: ["Good morning", "Mwadzuka bwanji?"],
      },
      note: "Reply with your answer and I'll mark it.",
      actions: ["Start 5-question quiz", "Show a hint"],
    },
  },
  {
    prompts: ["Explain noun classes simply"],
    reply: {
      title: "Explainer · Medium thinking",
      text: "Nyanya groups nouns into classes, and the class changes the prefix on verbs and adjectives.",
      columns: {
        headings: ["Singular", "Plural"],
        values: ["mwana (child)", "ana (children)"],
      },
    },
  },
  {
    prompts: ["Make a stack about the market"],
    reply: {
      title: "Stack builder · Market words",
      text: "Here are two market words to start a practice stack with:",
      columns: {
        headings: ["English", "Nyanya"],
        values: ["market", "msika"],
      },
      note: "Stack builder preview — the connected tutor will create the stack for you.",
    },
  },
  {
    prompts: ["Fix my sentence"],
    reply: {
      title: "Sentence check · Chat",
      text: "Send the sentence you want checked and I'll show a corrected version with a short explanation.",
      note: "Sentence checking preview — the connected tutor will rewrite your sentence here.",
    },
  },
];

/** Build a placeholder tutor reply for any prompt until the model is connected. */
export function createVocaReply(
  prompt: string,
  thinkingLabel: string,
): Omit<VocaMessage, "id" | "role"> {
  const match = VOCA_SAMPLE_REPLIES.find(({ prompts }) =>
    prompts.some(
      (entry) => entry.toLowerCase() === prompt.trim().toLowerCase(),
    ),
  );
  if (match) return match.reply;

  return {
    title: `Tutor · ${thinkingLabel} thinking`,
    text: `I’ll help you with “${prompt.trim()}” once the Voca model is connected. This preview shows how answers will appear.`,
    note: "Placeholder reply — no model is connected yet.",
  };
}
