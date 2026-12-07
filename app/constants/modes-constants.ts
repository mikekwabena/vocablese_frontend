import type { ModeItemProps } from "../types/global.types";

/** Routes shared by navigation, games, and learning status. */
export const DASHBOARD_PATH = "/dashboard";
export const LEADERS_PATH = "/leaders";
export const TRAIN_REVIEW_PATH = "/train-review";

/** Primary navigation shared by the desktop sidebar and mobile drawer. */
export const SIDEBAR_NAVIGATION_ITEMS = [
  { label: "Dashboard", href: DASHBOARD_PATH, icon: "house" },
  { label: "Card Matcher", href: "/card-matcher", icon: "layers" },
  { label: "Word Stacker", href: "/word-stacker", icon: "blocks" },
  { label: "Train & Review", href: TRAIN_REVIEW_PATH, icon: "target" },
  { label: "LeaderBoards", href: LEADERS_PATH, icon: "trophy" },
  { label: "Explore Dictionary", href: "/dictionary", icon: "book" },
  { label: "Profile", href: "/profile", icon: "user" },
] as const;

/** Learning status shown in the feed and compact navigation headers. */
const defaultLearningLanguage = {
  label: "Spanish",
  flagSrc: "/images/flags/es.svg",
} as const;

export const TRAIN_REVIEW_LANGUAGES = {
  es: defaultLearningLanguage,
  fr: { label: "French" },
} as const;

export type TrainReviewLanguage = keyof typeof TRAIN_REVIEW_LANGUAGES;

export function getTrainReviewLanguage(
  value: string | null,
): TrainReviewLanguage {
  return value && Object.hasOwn(TRAIN_REVIEW_LANGUAGES, value)
    ? (value as TrainReviewLanguage)
    : "es";
}

export const LEARNING_STATUS_LANGUAGES = {
  [DASHBOARD_PATH]: defaultLearningLanguage,
  [LEADERS_PATH]: defaultLearningLanguage,
  "/card-matcher": { label: "Chichewa", flagSrc: "/images/flags/mw.svg" },
  "/profile": defaultLearningLanguage,
  [TRAIN_REVIEW_PATH]: defaultLearningLanguage,
} as const;

export const LEARNING_STATUS_PLACEHOLDERS = {
  lives: 5,
  diamonds: 1240,
} as const;

export const GAME_MODES = [
  {
    label: "Card Matcher",
    description: "Match words and menaings. Make them stick.",
    imageSrc: "/images/card-matcher.png",
    buttonLabel: "Play now",
    href: "/card-matcher",
    tone: "violet",
    MainGame: true,
  },
  {
    label: "Train & Review",
    description: "Strengthen your memory with focused practice.",
    imageSrc: "/images/train-review.png",
    buttonLabel: "Start practice",
    href: TRAIN_REVIEW_PATH,
    tone: "teal",
  },
  {
    label: "Word Stacker",
    description: "Build your vocabulary, one word at a time.",
    imageSrc: "/images/word-stacker.png",
    buttonLabel: "Start stacking",
    href: "/word-stacker",
    tone: "amber",
  },
  {
    label: "Explore Dictionary",
    description: "Discover meanings and save new words.",
    imageSrc: "/images/explore-dictionary.png",
    buttonLabel: "Explore words",
    href: "/dictionary",
    tone: "sky",
  },

  {
    label: "Community",
    description:
      "Join the community, and interact with us to help us learn together!.",
    imageSrc: "/images/card-matcher.png",
    buttonLabel: "Join today",
    href: "/card-matcher",
    tone: "violet",
  },
] satisfies ModeItemProps[];
