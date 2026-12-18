import {
  BookOpen,
  Clock3,
  Heart,
  Lightbulb,
  Map,
  Move,
  Shuffle,
  Snowflake,
  Timer,
  Zap,
} from "lucide-react";

import type { ModeItemProps } from "../types/global.types";
import { CURRENCY_CONSTANTS } from "./game-constants";

/** Routes shared by navigation, games, and learning status. */
export const DASHBOARD_PATH = "/dashboard";
export const LEADERS_PATH = "/leaders";
export const TRAIN_REVIEW_PATH = "/train-review";
export const SHOP_PATH = "/shop";
export const STRIPE_PATH = "/stripe";
export const PRO_CHECKOUT_PATH = `${STRIPE_PATH}?order=pro`;
export const PROFILE_WALLET_PATH = `${STRIPE_PATH}?returnTo=profile`;

/** Primary navigation shared by the desktop sidebar and mobile drawer. */
export const SIDEBAR_NAVIGATION_ITEMS = [
  {
    label: "Dashboard",
    href: DASHBOARD_PATH,
    iconSrc: "/images/side-bar/dashboard.png",
  },
  {
    label: "Card Matcher",
    href: "/card-matcher",
    iconSrc: "/images/side-bar/card-matcher.png",
  },
  {
    label: "Word Stacker",
    href: "/word-stacker",
    iconSrc: "/images/side-bar/word-stacker.png",
  },
  {
    label: "Train & Review",
    href: TRAIN_REVIEW_PATH,
    iconSrc: "/images/side-bar/train-review.png",
  },
  {
    label: "LeaderBoards",
    href: LEADERS_PATH,
    iconSrc: "/images/side-bar/leaderboards.png",
  },
  {
    label: "Explore Dictionary",
    href: "/dictionary",
    iconSrc: "/images/side-bar/dictionary.png",
  },
  {
    label: "Profile",
    href: "/profile",
    iconSrc: "/images/side-bar/profile.png",
  },
  {
    label: "Shop",
    href: SHOP_PATH,
    iconSrc: "/images/side-bar/shop.png",
  },
] as const;

/** Placeholder quests for the Train & Review feedback panel. */
export const TRAIN_REVIEW_DAILY_QUESTS = [
  { label: "Earn XP", current: 4, target: 10, icon: Zap },
  { label: "Spend 5 minutes", current: 2, target: 5, icon: Clock3 },
  { label: "Learn 5 new words", current: 1, target: 5, icon: BookOpen },
] as const;

/** Learning status shown in the feed and compact navigation headers. */
export const LEARNING_STATUS_PLACEHOLDERS = {
  lives: 5,
  diamonds: 1240,
} as const;

/** Preliminary Profile social lists until friend data is available. */
export const PROFILE_SOCIAL_PLACEHOLDERS = {
  following: [
    { name: "Re", xp: 573992 },
    { name: "Scott", xp: 124892 },
    { name: "Earl", xp: 63735 },
  ],
  followers: [
    { name: "Sofia", xp: 320 },
    { name: "Mateo", xp: 285 },
  ],
} as const;

/** Promotions displayed below the learning status header. */
export const PREMIUM_PROMOTIONS = {
  pro: {
    title: "Upgrade to Pro",
    description: "Get unlimited hearts and more!",
    action: "Upgrade today",
    icon: Heart,
  },
  pathways: {
    title: "Explore Pathways",
    description: "Add Pathways to your Pro plan.",
    action: "View Pathways",
    icon: Map,
  },
  boosters: {
    title: "Explore Boosters",
    description: "Explore boosters for your practice.",
    action: "View boosters",
    icon: Zap,
  },
} as const;

/** Artwork and copy for the Shop Pathways banner. */
export const SHOP_PATHWAYS_BANNER = {
  badge: "VOCABLESE PATHWAYS",
  title: "Your own Personal Coach",
  benefit: {
    introduction: "Build",
    vocabulary: "your own vocabulary",
    connector: "in",
    duration: "10 minutes a day",
  },
  action: "Upgrade to Pathways",
  background: "/images/shop/violet-gold-silk-banner.png",
  mascot: "/images/shop/standing-voca-sheen-pro.png",
} as const;

/** Shop offers and pack options agreed in the preliminary product layout. */
export const SHOP_PRO_FEATURES = [
  "Pro Words",
  "Optional Time",
  "Unlimited Hearts",
] as const;
export const SHOP_PRO_PLANS = {
  monthly: {
    label: "Monthly",
    period: "month",
    priceMinor: 1099,
    currency: "usd",
  },
  annual: {
    label: "Annual",
    period: "year",
    priceMinor: 7999,
    currency: "usd",
  },
} as const;
export const SHOP_HEART_REFILL = {
  regenerationCap: 5,
  fullLives: 10,
  regenerationMs: 30 * 60 * 1000,
  bundles: [
    { hearts: 1, cost: 100 },
    { hearts: 5, cost: 350 },
  ],
} as const;
/** Temporary per-account storage for the frontend heart economy. */
export const HEART_ECONOMY_STORAGE_KEY = "vocablese:heart-economy";
export const SHOP_GEM_PACKS = [
  { gems: 250, pricePence: 89 },
  { gems: 1200, pricePence: 429 },
  { gems: 3000, pricePence: 849 },
  { gems: 6500, pricePence: 1699 },
  { gems: 11000, pricePence: 2639 },
  { gems: 23000, pricePence: 4349 },
] as const;

/** Resolve wallet orders from the catalogue rather than client-supplied prices. */
export type WalletOrder =
  | { kind: "pro"; plan: keyof typeof SHOP_PRO_PLANS }
  | { kind: "gems"; gems: number };

export function getWalletOrderDetails(order: WalletOrder) {
  if (order.kind === "pro") {
    const plan = SHOP_PRO_PLANS[order.plan];
    return (
      plan && {
        title: "Get Pro",
        description: `${plan.label} plan`,
        priceMinor: plan.priceMinor,
        currency: plan.currency,
        period: plan.period,
      }
    );
  }

  const pack = SHOP_GEM_PACKS.find(({ gems }) => gems === order.gems);
  return (
    pack && {
      title: "Purchase Gems",
      description: `${new Intl.NumberFormat("en-GB").format(pack.gems)} Gems`,
      priceMinor: pack.pricePence,
      currency: "gbp" as const,
      period: null,
    }
  );
}
export const SHOP_HELPER_PACKS = ["×5", "×10", "×25"] as const;
export const SHOP_GAME_HELPERS = [
  { label: "Hints", icon: Lightbulb, packs: SHOP_HELPER_PACKS },
  { label: "Row Blaster", icon: Zap, packs: SHOP_HELPER_PACKS },
  { label: "Shuffle", icon: Shuffle, packs: SHOP_HELPER_PACKS },
  { label: "Repositioner", icon: Move, packs: SHOP_HELPER_PACKS },
] as const;
export const SHOP_TIMER_HELPERS = [
  { label: "Extender", icon: Timer, packs: ["30s", "90s", "180s"] },
  { label: "Freeze", icon: Snowflake, packs: ["×3", "×5", "×10"] },
] as const;

export const MASTER_USER_DEFAULTS = {
  account: {
    id: null,
    profile: { displayName: "Learner", avatarUrl: null },
    onboardingComplete: false,
    hasPathways: false,
    totalXp: 0,
    wallet: {
      baseCurrency: CURRENCY_CONSTANTS.baseCurrency,
      activeCurrency: CURRENCY_CONSTANTS.baseCurrency,
      balance: 0,
      conversionRate:
        CURRENCY_CONSTANTS.conversionRates[CURRENCY_CONSTANTS.baseCurrency],
    },
    progress: { wordsLearned: 0, streak: { currentDays: 0 } },
  },
  dailyGoal: 10,
  courseOnboarding: { assessedLevel: null },
  trainingProgress: { level: null, completed: [] },
  courseProgress: { completedLessons: 0, nextLessonId: null },
};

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
