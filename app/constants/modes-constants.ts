import {
  BookOpen,
  Calculator,
  CalendarClock,
  ChartColumn,
  Clock3,
  Coins,
  Hash,
  Heart,
  Layers,
  Lightbulb,
  Map,
  Mountain,
  Move,
  Ruler,
  Shuffle,
  Snowflake,
  Timer,
  Zap,
} from "lucide-react";

import type { ModeItemProps } from "../types/global.types";

/** Artwork behind the Orthography topic selector. */
export const ORTHOGRAPHY_CLIFF_ARTWORK =
  "/images/backgrounds/orthography-cliff-v1.png";

/** Routes shared by navigation, games, and learning status. */
export const DASHBOARD_PATH = "/dashboard";
export const LEADERS_PATH = "/leaders";
export const TRAIN_REVIEW_PATH = "/train_review";
export const JOURNEY_VIEW_PARAM = "view";
export const JOURNEY_PATHWAY_VIEW = "pathway";
export const ORTHOGRAPHY_PATH = `${TRAIN_REVIEW_PATH}?${JOURNEY_VIEW_PARAM}=orthography`;
export const ORTHOGRAPHY_TOPIC_PARAM = "topic";

/** Full-screen Orthography references. */
export const ORTHOGRAPHY_TOPICS = [
  {
    id: "alphabet",
    label: "Alphabet & Characters",
    artwork: "/images/backgrounds/orthography-alphabet-wide-v1.png",
  },
  {
    id: "letter-sounds",
    label: "Letter–Sound Relationships",
    artwork: "/images/backgrounds/orthography-letter-sounds-wide-v1.png",
  },
  {
    id: "spelling",
    label: "Spelling Rules",
    artwork: "/images/backgrounds/orthography-spelling-wide-v1.png",
  },
] as const;

export const NUMERACY_PATH = `${TRAIN_REVIEW_PATH}?${JOURNEY_VIEW_PARAM}=numeracy`;
export const NUMERACY_CLASSROOM_PARAM = "classroom";
export const SYNTAX_CATEGORY_PARAM = "category";
export const SYNTAX_PATH = `${TRAIN_REVIEW_PATH}?${JOURNEY_VIEW_PARAM}=syntax-grammar`;
export const JOURNEY_PATHWAY_URL = `${TRAIN_REVIEW_PATH}?${JOURNEY_VIEW_PARAM}=${JOURNEY_PATHWAY_VIEW}`;
export const CARD_MATCHER_PATH = "/card-matcher";
export const WORD_STACKER_PATH = "/word-stacker";
export const COMMUNITY_PATH = "/community";
export const VOCA_PATH = "/voca";
export const VOCA_COACH_PATH = `${VOCA_PATH}?view=coach`;
export const SHOP_PATH = "/shop";
export const STRIPE_PATH = "/stripe";
export const PRO_CHECKOUT_PATH = `${STRIPE_PATH}?order=pro`;
export const PATHWAYS_CHECKOUT_PATH = `${STRIPE_PATH}?order=pathways`;
export const PROFILE_CREDITS_PATH = `${STRIPE_PATH}?returnTo=profile`;

/** Vocabulary required to unlock Card Matcher and Word Stacker. */
export const LEARNED_WORDS_TO_UNLOCK_MODES = 30;

export function requiresLearnedVocabulary(href: string) {
  return href === CARD_MATCHER_PATH || href === WORD_STACKER_PATH;
}

/** Map labels, pin positions, and available destinations for the Journey hub. */
export const JOURNEY_HUB_DESTINATIONS = [
  {
    id: "orthography",
    label: "Orthography",
    description: "Alphabet, spelling and characters",
    Icon: BookOpen,
    anchor:
      "left-[var(--orthography-pin-x,20%)] top-[var(--orthography-pin-y,29%)]",
    card: "left-3 top-0 -translate-y-1/2",
    pointer: "-left-1 top-1/2 -translate-y-1/2",
    href: ORTHOGRAPHY_PATH,
  },
  {
    id: "syntax-grammar",
    label: "Syntax & Grammar",
    description: "Sentence structure and grammar",
    Icon: Layers,
    anchor:
      "left-[var(--syntax-grammar-pin-x,94%)] top-[var(--syntax-grammar-pin-y,54%)]",
    card: "right-3 top-0 -translate-y-1/2",
    pointer: "-right-1 top-1/2 -translate-y-1/2",
    href: SYNTAX_PATH,
  },
  {
    id: "numeracy",
    label: "Numeracy",
    description: "Numbers and arithmetic",
    Icon: Calculator,
    anchor: "left-[var(--numeracy-pin-x,27%)] top-[var(--numeracy-pin-y,60%)]",
    card: "left-3 top-0 -translate-y-1/2",
    pointer: "-left-1 top-1/2 -translate-y-1/2",
    href: NUMERACY_PATH,
  },
  {
    id: JOURNEY_PATHWAY_VIEW,
    label: "Journey Mode",
    description: "Follow the guided learning path",
    Icon: Mountain,
    anchor: "left-[var(--pathway-pin-x,21%)] top-[var(--pathway-pin-y,87%)]",
    card: "left-3 top-0 -translate-y-1/2",
    pointer: "-left-1 top-1/2 -translate-y-1/2",
    href: JOURNEY_PATHWAY_URL,
  },
] as const;

/** Landmark positions in pixels of the Ancient Civilisation artwork. */
export const JOURNEY_HUB_ARTWORK_FRAME = {
  width: 1402,
  height: 1122,
  pins: {
    orthography: { x: 557, y: 330 },
    "syntax-grammar": { x: 1235, y: 619 },
    numeracy: { x: 613, y: 679 },
    pathway: { x: 559, y: 978 },
  },
} as const;

/** The dashed trail joins the same landmarks used to place the pins. */
const {
  orthography,
  "syntax-grammar": syntax,
  numeracy,
  pathway,
} = JOURNEY_HUB_ARTWORK_FRAME.pins;
export const JOURNEY_HUB_TRAIL = `M ${pathway.x} ${pathway.y}
  C 560 943 612 913 667 888
  C 692 864 750 857 748 832
  C 746 807 677 807 634 763
  C 615 744 584 717 ${numeracy.x} ${numeracy.y}
  C 693 609 858 723 1000 694 S 1209 652 ${syntax.x} ${syntax.y}
  C 1154 597 1003 607 906 562 C 833 529 838 481 765 447
  S 574 412 ${orthography.x} ${orthography.y}`;

/** Riverbanks, dry islands, and current in Ancient Civilisation source pixels. */
export const JOURNEY_HUB_RIVER = {
  banks: `M 943 515 C 914 521 891 525 861 525
    C 876 530 892 535 864 544 C 795 558 701 555 643 574
    C 611 585 632 599 683 608 C 770 623 880 625 964 641
    C 1006 650 1029 659 986 670 C 907 688 758 703 687 739
    C 647 759 668 780 717 791 C 780 808 864 817 928 837
    C 974 851 1040 878 981 899 C 907 924 811 963 678 1001
    C 610 1020 589 1030 647 1044 C 729 1064 814 1079 844 1122
    H 968 C 922 1080 845 1066 779 1047 C 741 1037 742 1030 785 1014
    C 884 978 1009 963 1075 922 C 1115 897 1109 871 1071 850
    C 999 813 867 808 784 780 C 743 768 729 763 766 750
    C 828 728 965 715 1034 689 C 1091 669 1083 649 1040 635
    C 950 604 812 606 720 592 C 638 580 729 571 775 567
    C 843 560 916 550 916 535 C 907 531 935 524 953 520 Z
    M 758 790 Q 794 793 825 809 Q 788 807 754 795 Z
    M 917 833 C 946 828 981 839 1018 858 C 1048 882 1005 874 983 868
    C 955 859 932 845 917 833 Z
    M 754 1008 Q 785 1002 800 1006 Q 779 1014 747 1018 Z`,
  current: `M 928 521 C 840 531 952 536 848 554
    C 766 567 621 566 657 587 C 699 614 959 607 1032 651
    C 1103 692 697 705 705 761 C 711 801 1029 811 1062 880
    C 1092 934 820 977 711 1021 C 650 1047 874 1048 934 1137`,
  rippleCount: 7,
  durationSeconds: 31,
} as const;

/** Registered portrait artwork and its arena floor aperture in source pixels. */
export const SYNTAX_ARENA = {
  backdrop: "file:syntax-grammar/colosseum-wide-v2.png",
  shellArtwork: "file:syntax-grammar/word-classes-v2.1.png",
  width: 1024,
  height: 1536,
  wheelStepInterval: 180,
  opening:
    "M 237 737 C 238 659 350 601 486 596 C 623 588 737 637 773 703 C 794 739 784 771 755 790 C 700 825 606 842 506 841 C 398 840 309 824 260 792 C 242 778 235 759 237 737 Z",
} as const;

/** Timing and geometry for the Colosseum centre highlight. */
export const SYNTAX_LIGHT_SWEEP = {
  initialDelay: { min: 0, max: 30000, step: 100, default: 10000 },
  repeatInterval: { min: 1000, max: 60000, step: 100, default: 14900 },
  speed: { min: 0.25, max: 3, step: 0.05, default: 1 },
  opacity: { min: 0, max: 1, step: 0.05, default: 0.6 },
  duration: 900,
  start: { x: 235, y: 842 },
  end: { x: 790, y: 594 },
  halfWidth: 54,
} as const;

/** Syntax & Grammar categories and their lesson topics. */
export const SYNTAX_CATEGORIES = [
  {
    id: "word-classes",
    interiorArtwork:
      "file:syntax-grammar/colosseum-interior-word-classes-v1.1.png",
    label: "Word Classes",
    artwork: SYNTAX_ARENA.shellArtwork,
    lessons: [
      {
        title: "Parts of Speech",
        summary: "Recognise the roles words play in a sentence.",
      },
      {
        title: "Nouns",
        summary: "Identify words that name people, places, objects and ideas.",
      },
      {
        title: "Pronouns",
        summary: "Practise using pronouns to refer to people or things.",
      },
      {
        title: "Adjectives & Adverbs",
        summary:
          "Describe and compare things, and see how modifiers change meaning.",
      },
    ],
  },
  {
    id: "sentence-structure",
    interiorArtwork:
      "file:syntax-grammar/colosseum-interior-sentence-structure-v1.2.png",
    label: "Sentence Structure",
    artwork: "file:syntax-grammar/sentence-structure-v2.2.png",
    lessons: [
      {
        title: "Word Order",
        summary: "See how the order of words affects sentence meaning.",
      },
      {
        title: "Phrases",
        summary: "Recognise groups of words that act together.",
      },
      {
        title: "Main Clauses",
        summary: "Identify clauses that can stand on their own.",
      },
      {
        title: "Subordinate Clauses",
        summary: "Connect dependent clauses to a main clause.",
      },
      {
        title: "Relative Clauses",
        summary: "Recognise clauses that give more information about a noun.",
      },
    ],
  },
  {
    id: "verbs-tenses",
    interiorArtwork:
      "file:syntax-grammar/colosseum-interior-verbs-tenses-v1.3.png",
    label: "Verbs & Tenses",
    artwork: "file:syntax-grammar/verbs-tenses-v2.3.png",
    lessons: [
      {
        title: "Conjugation",
        summary: "Recognise how verb forms change with the subject.",
      },
      {
        title: "Tense",
        summary: "Place actions in the past, present or future.",
      },
      {
        title: "Aspect",
        summary: "Describe actions as ongoing, habitual or completed.",
      },
      {
        title: "Mood",
        summary: "Recognise forms used for commands, wishes and possibilities.",
      },
      {
        title: "Voice",
        summary: "Identify who performs or receives an action.",
      },
    ],
  },
  {
    id: "grammatical-agreement",
    interiorArtwork:
      "file:syntax-grammar/colosseum-interior-grammatical-agreement-v1.4.png",
    label: "Grammatical Agreement",
    artwork: "file:syntax-grammar/grammatical-agreement-v2.4.png",
    lessons: [
      {
        title: "Subject–Verb Agreement",
        summary: "Match verb forms to their subjects.",
      },
      {
        title: "Number",
        summary: "Recognise how forms change for singular and plural.",
      },
      {
        title: "Gender",
        summary: "Recognise gender agreement where the language uses it.",
      },
      {
        title: "Noun Classes",
        summary: "Identify noun classes and the forms that agree with them.",
      },
      {
        title: "Grammatical Cases",
        summary: "Recognise forms that mark subject, object or possession.",
      },
    ],
  },
  {
    id: "sentence-formation",
    interiorArtwork:
      "file:syntax-grammar/colosseum-interior-sentence-formation-v1.5.png",
    label: "Sentence Formation",
    artwork: "file:syntax-grammar/sentence-formation-v2.5.png",
    lessons: [
      {
        title: "Questions",
        summary: "Use question words and recognise common question patterns.",
      },
      {
        title: "Negation",
        summary: "Recognise how phrases and sentences express a negative.",
      },
      {
        title: "Conditionals",
        summary: "Connect conditions to possible or hypothetical outcomes.",
      },
    ],
  },
  {
    id: "connecting-words",
    interiorArtwork:
      "file:syntax-grammar/colosseum-interior-connecting-words-v1.6.png",
    label: "Connecting Words",
    artwork: "file:syntax-grammar/connecting-words-v2.6.png",
    lessons: [
      {
        title: "Prepositions & Postpositions",
        summary: "Describe position, direction, time and relationships.",
      },
      {
        title: "Conjunctions",
        summary:
          "Connect words, phrases and clauses to express a relationship.",
      },
    ],
  },
] as const;

export type SyntaxCategory = (typeof SYNTAX_CATEGORIES)[number];

/** Numeracy markers anchored to their building in each campus illustration. */
export const NUMERACY_SUBCATEGORIES = [
  {
    id: "number-foundations",
    classroomArtwork: "file:numeracy/classroom-number-foundations-v1.png",
    lessons: [
      {
        title: "Counting",
        summary: "Count objects and say how many there are.",
      },
      {
        title: "Number order",
        summary: "Put numbers in order and say which comes next.",
      },
      {
        title: "Place value",
        summary: "Read numbers in ones, tens and hundreds.",
      },
      {
        title: "Ordinals",
        summary: "Say which item comes first, second or third.",
      },
    ],
    label: "Number Foundations",
    description: "numbers, counting and ordinals",
    Icon: Hash,
    anchor:
      "[--portrait-pin-x:25.49%] [--portrait-pin-y:28.45%] [--wide-pin-x:36.74%] [--wide-pin-y:30.66%]",
    card: "left-3 top-0 -translate-y-1/2",
    pointer: "-left-1 top-1/2 -translate-y-1/2",
  },
  {
    id: "time-calendar",
    classroomArtwork: "file:numeracy/classroom-time-calendar-v1.png",
    lessons: [
      {
        title: "Time",
        summary: "Learn to tell the time and say how long something will take.",
      },
      { title: "Date", summary: "Say and understand days, months and dates." },
      { title: "Age", summary: "Ask someone?s age and say how old you are." },
      {
        title: "Schedules",
        summary: "Read a timetable and say when something starts or ends.",
      },
    ],
    label: "Time & Calendar",
    description: "time, dates, age and schedules",
    Icon: CalendarClock,
    anchor:
      "[--portrait-pin-x:50.10%] [--portrait-pin-y:15.56%] [--wide-pin-x:50.69%] [--wide-pin-y:16.85%]",
    card: "left-3 top-0 -translate-y-1/2",
    pointer: "-left-1 top-1/2 -translate-y-1/2",
  },
  {
    id: "money-shopping",
    classroomArtwork: "file:numeracy/classroom-money-shopping-v1.png",
    lessons: [
      {
        title: "Prices",
        summary: "Read prices and ask how much something costs.",
      },
      { title: "Currency", summary: "Recognise and name units of money." },
      { title: "Paying", summary: "Use numbers when paying for items." },
      {
        title: "Change",
        summary: "Ask for and check the change from a purchase.",
      },
    ],
    label: "Money & Shopping",
    description: "prices, currency and transactions",
    Icon: Coins,
    anchor:
      "[--portrait-pin-x:73.34%] [--portrait-pin-y:29.10%] [--wide-pin-x:63.26%] [--wide-pin-y:31.40%]",
    card: "right-3 top-0 -translate-y-1/2",
    pointer: "-right-1 top-1/2 -translate-y-1/2",
  },
  {
    id: "arithmetic",
    classroomArtwork: "file:numeracy/classroom-arithmetic-v1.png",
    lessons: [
      { title: "Addition", summary: "Add numbers and describe the total." },
      {
        title: "Subtraction",
        summary: "Subtract numbers and describe what is left.",
      },
      { title: "Fractions", summary: "Describe equal parts of a whole." },
      {
        title: "Percentages",
        summary: "Read and talk about quantities as percentages.",
      },
    ],
    label: "Arithmetic",
    description: "calculations, fractions and percentages",
    Icon: Calculator,
    anchor:
      "[--portrait-pin-x:24.51%] [--portrait-pin-y:56.05%] [--wide-pin-x:36.74%] [--wide-pin-y:58.66%]",
    card: "left-3 top-0 -translate-y-1/2",
    pointer: "-left-1 top-1/2 -translate-y-1/2",
  },
  {
    id: "applied-numeracy",
    classroomArtwork: "file:numeracy/classroom-applied-numeracy-v1.png",
    lessons: [
      { title: "Data", summary: "Read a chart and compare what it shows." },
      { title: "Ratios", summary: "Describe how two quantities relate." },
      {
        title: "Comparisons",
        summary: "Compare quantities and explain the difference.",
      },
      { title: "Problems", summary: "Use numbers to solve everyday problems." },
    ],
    label: "Applied Numeracy",
    description: "practical problems, ratios, data and comparisons",
    Icon: ChartColumn,
    anchor:
      "[--portrait-pin-x:78.22%] [--portrait-pin-y:57.36%] [--wide-pin-x:64.30%] [--wide-pin-y:59.67%]",
    card: "right-3 top-0 -translate-y-1/2",
    pointer: "-right-1 top-1/2 -translate-y-1/2",
  },
  {
    id: "measurement",
    classroomArtwork: "file:numeracy/classroom-measurement-v1.png",
    lessons: [
      {
        title: "Length",
        summary: "Measure and compare the lengths of everyday objects.",
      },
      { title: "Mass", summary: "Talk about how much something weighs." },
      {
        title: "Capacity",
        summary: "Compare how much different containers hold.",
      },
      { title: "Temperature", summary: "Read and describe temperatures." },
    ],
    label: "Measurement",
    description: "units, dimensions and temperature",
    Icon: Ruler,
    anchor:
      "[--portrait-pin-x:50.00%] [--portrait-pin-y:70.64%] [--wide-pin-x:50.00%] [--wide-pin-y:72.01%]",
    card: "bottom-3 left-0 -translate-x-1/2",
    pointer: "-bottom-1 left-1/2 -translate-x-1/2",
  },
] as const;

export type NumeracyCategory = (typeof NUMERACY_SUBCATEGORIES)[number];

/** Primary navigation shared by the desktop sidebar and mobile bar. */
export const SIDEBAR_NAVIGATION_ITEMS = [
  {
    label: "Dashboard",
    href: DASHBOARD_PATH,
    iconSrc: "/images/side-bar/dashboard.png",
  },
  {
    label: "Train & Review",
    href: TRAIN_REVIEW_PATH,
    iconSrc: "/images/side-bar/train-review.png",
  },
  {
    label: "Card Matcher",
    href: CARD_MATCHER_PATH,
    iconSrc: "/images/side-bar/card-matcher.png?v=2",
  },
  {
    label: "Word Stacker",
    href: WORD_STACKER_PATH,
    iconSrc: "/images/side-bar/word-stacker.png?v=2",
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

/** Board shown in the static Card Matcher preview on the marketing homepage. */
export const CARD_MATCHER_MARKETING_PREVIEW = {
  checkpoints: [10, 30, 60],
  lives: 5,
  cloudClue: "One of the light structures that covers a bird.",
  rapidPair: { english: "feather", spanish: "pluma" },
  rows: [
    ["feather", "mujer"],
    ["hair", "pluma"],
    ["meat", "carne"],
    ["woman", "pelo"],
  ],
} as const;

/** Primary tabs in the order displayed on mobile. */
export const MOBILE_NAVIGATION_PATHS = [
  DASHBOARD_PATH,
  TRAIN_REVIEW_PATH,
  CARD_MATCHER_PATH,
  WORD_STACKER_PATH,
  SHOP_PATH,
  "/profile",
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

/** Copy and simulated delay shown on the shared loading screen while switching course. */
export const COURSE_SWITCH_LOADING = {
  message: "Loading course…",
  delayMs: 1000,
} as const;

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
    href: CARD_MATCHER_PATH,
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
