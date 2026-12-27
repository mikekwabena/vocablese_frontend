import {
  BookOpen,
  Calculator,
  Clock3,
  Heart,
  Layers,
  Lightbulb,
  Map,
  Mountain,
  Move,
  Shuffle,
  Snowflake,
  Timer,
  Zap,
} from "lucide-react";

import type { ModeItemProps } from "../types/global.types";

/** Routes shared by navigation, games, and learning status. */
export const DASHBOARD_PATH = "/dashboard";
export const LEADERS_PATH = "/leaders";
export const JOURNEY_PATH = "/journey";
export const JOURNEY_V2_PATH = "/journey_v2";
export const JOURNEY_VIEW_PARAM = "view";
export const JOURNEY_PATHWAY_VIEW = "pathway";
export const JOURNEY_PATHWAY_URL = `${JOURNEY_V2_PATH}?${JOURNEY_VIEW_PARAM}=${JOURNEY_PATHWAY_VIEW}`;
export const WORD_STACKER_PATH = "/word-stacker";
export const COMMUNITY_PATH = "/community";
export const VOCA_PATH = "/voca";
export const VOCA_COACH_PATH = `${VOCA_PATH}?view=coach`;
export const SHOP_PATH = "/shop";
export const STRIPE_PATH = "/stripe";
export const PRO_CHECKOUT_PATH = `${STRIPE_PATH}?order=pro`;
export const PATHWAYS_CHECKOUT_PATH = `${STRIPE_PATH}?order=pathways`;
export const PROFILE_CREDITS_PATH = `${STRIPE_PATH}?returnTo=profile`;

/** Map labels, pin positions, and available destinations for the Journey hub. */
export const JOURNEY_HUB_DESTINATIONS = [
  {
    id: "orthography",
    label: "Orthography",
    description: "Alphabet, spelling and characters",
    Icon: BookOpen,
    anchor: "left-[31%] top-[29%]",
    position: "-translate-x-1/2",
    pinPosition: "left-1/2",
    href: `${JOURNEY_V2_PATH}?${JOURNEY_VIEW_PARAM}=orthography`,
  },
  {
    id: "syntax-grammar",
    label: "Syntax & Grammar",
    description: "Sentence structure and grammar",
    Icon: Layers,
    anchor: "left-[94%] top-[54%]",
    position: "-translate-x-[94%]",
    pinPosition: "left-[94%]",
    href: `${JOURNEY_V2_PATH}?${JOURNEY_VIEW_PARAM}=syntax-grammar`,
  },
  {
    id: "numeracy",
    label: "Numeracy",
    description: "Numbers and arithmetic",
    Icon: Calculator,
    anchor: "left-[43%] top-[60%]",
    position: "-translate-x-[90%] @min-[48rem]:-translate-x-1/2",
    pinPosition: "left-[90%] @min-[48rem]:left-1/2",
    href: `${JOURNEY_V2_PATH}?${JOURNEY_VIEW_PARAM}=numeracy`,
  },
  {
    id: JOURNEY_PATHWAY_VIEW,
    label: "Journey Mode",
    description: "Follow the guided learning path",
    Icon: Mountain,
    anchor: "left-[30%] top-[87%]",
    position: "-translate-x-1/2",
    pinPosition: "left-1/2",
    href: JOURNEY_PATHWAY_URL,
  },
] as const;

/** Dashed trail through the pin tips in normalized map coordinates. */
export const JOURNEY_HUB_TRAIL =
  "M 300 870 C 290 806 372 774 463 748 S 533 686 446 661 C 401 647 373 631 430 600 C 519 543 694 631 813 594 S 913 569 940 540 C 867 514 705 539 611 483 C 557 451 564 407 476 382 S 328 355 310 290";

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
    iconSrc: "/images/side-bar/card-matcher.png?v=2",
  },
  {
    label: "Word Stacker",
    href: WORD_STACKER_PATH,
    iconSrc: "/images/side-bar/word-stacker.png?v=2",
  },
  {
    label: "Journey",
    href: JOURNEY_V2_PATH,
    iconSrc: "/images/side-bar/train-review.png",
  },
  {
    label: "LeaderBoards",
    href: LEADERS_PATH,
    iconSrc: "/images/side-bar/leaderboards.png",
  },
  {
    label: "Community",
    href: COMMUNITY_PATH,
    iconSrc: "/images/side-bar/community.png",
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
  {
    label: "Explore Dictionary",
    href: "/dictionary",
    iconSrc: "/images/side-bar/dictionary.png",
  },
  {
    label: "Voca",
    href: VOCA_PATH,
    iconSrc: "/images/side-bar/Premium_focused_2.png",
  },
] as const;

/** Destination labels and artwork for the shared app loading screen. */
export const APP_LOADING_SCREEN = {
  image: "/images/logo/v2/happy-voca-flying.png",
  destinations: {
    ...Object.fromEntries(
      SIDEBAR_NAVIGATION_ITEMS.map(({ href, label }) => [href, label]),
    ),
    [DASHBOARD_PATH]: "Dashboard",
    [COMMUNITY_PATH]: "Community",
    "/dashboard_v1": "Dashboard v1",
    "/languages": "Languages",
    "/learn": "Learn",
    "/dictionary_old": "Explore Dictionary",
    [STRIPE_PATH]: "Checkout",
  } as Record<string, string>,
  fallbackMessage: "Loading your learning profile...",
};

/** Placeholder quests for the Journey feedback panel. */
export const JOURNEY_DAILY_QUESTS = [
  { label: "Earn XP", current: 4, target: 10, icon: Zap },
  { label: "Spend 5 minutes", current: 2, target: 5, icon: Clock3 },
  { label: "Learn 5 new words", current: 1, target: 5, icon: BookOpen },
] as const;

/** Learning status shown in the feed and compact navigation headers. */
export const LEARNING_STATUS_PLACEHOLDERS = {
  lives: 5,
  diamonds: 1240,
} as const;

/** Language tiles shown in the Profile languages row before the +X tile. */
export const PROFILE_VISIBLE_LANGUAGES = 5;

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
    pricePence: 1099,
  },
  annual: {
    label: "Annual",
    period: "year",
    pricePence: 7999,
  },
} as const;
export const SHOP_PATHWAYS_PLANS = {
  monthly: { ...SHOP_PRO_PLANS.monthly, pricePence: 999 },
  annual: { ...SHOP_PRO_PLANS.annual, pricePence: 9999 },
} as const;

export const SHOP_SUBSCRIPTIONS = {
  pro: {
    name: "Pro",
    benefit: "Unlimited hearts and Premium Word Groups",
    plans: SHOP_PRO_PLANS,
  },
  pathways: {
    name: "Pathways",
    benefit: SHOP_PATHWAYS_BANNER.title,
    plans: SHOP_PATHWAYS_PLANS,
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
/** One credit costs £1; real currency conversion will be added later. */
export const SHOP_CREDIT_BUNDLES = [5, 10, 25, 100] as const;
/** Discount on Pro and Pathways plans paid from the credit balance. */
export const SHOP_SUBSCRIPTION_CREDIT_DISCOUNT_PENCE = 99;
/** Amounts granted by development-only player actions. */
export const DEV_CONTROL_AMOUNTS = {
  gems: 1000,
  credits: 100,
  seedWords: 100,
} as const;
export const DEV_CONTROL_ACCOUNT = {
  username: "m2e_mic-e",
  email: "m2e_mic-e@hotmail.com",
} as const;
/** Detached development controls start in a separate browser window. */
export const DEV_WINDOW_POPUP = {
  title: "Vocablese Dev window",
  features: "popup,width=1000,height=760",
  closeCheckInterval: 250,
} as const;

/** Opacity range (percent) for the development window background. */
export const DEV_WINDOW_OPACITY = {
  min: 0,
  max: 100,
  step: 5,
  default: 50,
} as const;
export const SHOP_GEM_PACKS = [
  { gems: 250, pricePence: 89 },
  { gems: 1200, pricePence: 429 },
  { gems: 3000, pricePence: 849 },
  { gems: 6500, pricePence: 1699 },
  { gems: 11000, pricePence: 2639 },
  { gems: 23000, pricePence: 4349 },
] as const;

/** Resolve GBP-priced purchases from the catalogue rather than client-supplied prices. */
export type ShopPaymentMethod = "cash" | "credits";

export type ShopSubscription = keyof typeof SHOP_SUBSCRIPTIONS;

export type ShopOrder =
  | { kind: ShopSubscription; plan: keyof typeof SHOP_PRO_PLANS }
  | { kind: "gems"; gems: number };

export function getShopOrderDetails(
  order: ShopOrder,
  method: ShopPaymentMethod = "cash",
) {
  if (method !== "cash" && method !== "credits") return null;

  if (order.kind !== "gems") {
    const subscription = SHOP_SUBSCRIPTIONS[order.kind];
    const plan = subscription.plans[order.plan];
    return (
      plan && {
        title: `Get ${subscription.name}`,
        description: `${plan.label} plan`,
        pricePence: plan.pricePence,
        totalPence:
          method === "credits"
            ? plan.pricePence - SHOP_SUBSCRIPTION_CREDIT_DISCOUNT_PENCE
            : plan.pricePence,
        period: plan.period,
      }
    );
  }

  const pack = SHOP_GEM_PACKS.find(({ gems }) => gems === order.gems);
  return (
    pack && {
      title: "Purchase Gems",
      description: `${new Intl.NumberFormat("en-GB").format(pack.gems)} Gems`,
      pricePence: pack.pricePence,
      totalPence: pack.pricePence,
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
    clerk: {
      clerkUserId: "",
      displayName: "Learner",
      username: null,
      avatarUrl: null,
      dateJoined: null,
    },
    onboardingComplete: false,
    isPremium: false,
    hasPathways: false,
    totalXp: 0,
    credits: { balanceMinor: 0 },
    progress: { wordsLearned: 0, streak: { currentDays: 0 } },
  },
  dailyGoal: 10,
  courseOnboarding: { assessedLevel: null },
  trainingProgress: { level: null, completed: [] },
  courseProgress: {
    completedLessons: 0,
    nextLessonId: null,
    highestJourneyCheckpoint: 0,
  },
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
    label: "Journey",
    description: "Strengthen your memory with focused practice.",
    imageSrc: "/images/train-review.png",
    buttonLabel: "Start practice",
    href: JOURNEY_V2_PATH,
    tone: "teal",
  },
  {
    label: "Word Stacker",
    description: "Build your vocabulary, one word at a time.",
    imageSrc: "/images/word-stacker.png",
    buttonLabel: "Start stacking",
    href: WORD_STACKER_PATH,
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
    href: COMMUNITY_PATH,
    tone: "violet",
  },
] satisfies ModeItemProps[];
