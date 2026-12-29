import type { WordStack } from "../types/global.types";
import { dashboardArtworkPath } from "./dashboard-constants";
import {
  ENGLISH_VOCABULARY_BY_LANGUAGE,
  ENGLISH_WORD_DEFINITIONS,
  WORD_STACKER_LEVELS,
  type VocabularyPair,
} from "./languages-constants";

export const GameConstants = {
  MAX_ROWS_DISPLAYED: 6,
  DEFAULT_BUTTON_STYLES: `text-black font-bold py-3 px-6 md:py-4 md:px-8 border-2 border-b-4 border-gray-400 rounded-lg btn-style flex justify-center items-center`,
};

/** Initial strike thresholds for every game difficulty. */
export const GAME_STRIKES_PER_LIFE = {
  easy: 1,
  normal: 1,
  hard: 1,
  ultra: 1,
} as const;

/** Fixed development rates, expressed as currency units per GBP. */
export const CURRENCY_CONSTANTS = {
  baseCurrency: "gbp",
  conversionRates: {
    gbp: 1,
    usd: 1.25,
    eur: 1.15,
  },
} as const;

export type WalletCurrency = keyof typeof CURRENCY_CONSTANTS.conversionRates;

/** Convert integer minor units using the fixed development rates. */
export function convertCurrencyMinorUnits(
  amount: number,
  from: WalletCurrency,
  to: WalletCurrency,
) {
  const rates = CURRENCY_CONSTANTS.conversionRates;
  return Math.round((amount / rates[from]) * rates[to]);
}

export function formatCurrencyMinorUnits(
  amount: number,
  currency: WalletCurrency,
) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  }).format(amount / 100);
}

/** Display a currency-independent balance stored in hundredths of a credit. */
export function formatCredits(amountMinor: number) {
  return `${new Intl.NumberFormat("en-GB", {
    maximumFractionDigits: 2,
  }).format(amountMinor / 100)} credits`;
}

/** Journey checkpoint batch sizes and total new words. */
export const JOURNEY_TRAINING_BATCH_SIZE = 4;
export const JOURNEY_CHECKPOINT_WORD_COUNTS = [2, 4, 8, 12, 16, 20] as const;
export type JourneyCheckpointWordCount =
  (typeof JOURNEY_CHECKPOINT_WORD_COUNTS)[number];
export const JOURNEY_DEFAULT_CHECKPOINT_WORD_COUNT: JourneyCheckpointWordCount = 12;
export const JOURNEY_QUIZ_PAIRS_PER_BOARD = 4;

/** Temporary words drawn from the active bank for each Numeracy or Syntax & Grammar lesson. */
export const CLASSROOM_PREVIEW_LESSON_WORDS = 12;

/** Gentle periodic hint that jiggles the Journey checkpoint flashcard controls. */
export const JOURNEY_CHECKPOINT_JIGGLE = {
  duration: 700,
  keyframes: [
    { transform: "translate(0, 0) rotate(0deg)" },
    { transform: "translate(-2px, 0) rotate(-1deg)" },
    { transform: "translate(2px, 0) rotate(1deg)" },
    { transform: "translate(-1.5px, 0) rotate(-0.75deg)" },
    { transform: "translate(1.5px, 0) rotate(0.75deg)" },
    { transform: "translate(0, 0) rotate(0deg)" },
  ],
};

/** Dev timing ranges, in milliseconds, for the Journey checkpoint flashcard jiggle. */
export const JOURNEY_CHECKPOINT_JIGGLE_TIMING = {
  wait: { min: 0, max: 120000, step: 1000, default: 30000 },
  interval: { min: 500, max: 60000, step: 500, default: 5000 },
  stagger: { min: 0, max: 2000, step: 10, default: 130 },
} as const;

/** Resolve local vocabulary independently of stack membership. */
export function getLocalWordBank(language: WordStack["languages"][0]) {
  const pairs: readonly VocabularyPair[] =
    ENGLISH_VOCABULARY_BY_LANGUAGE[language];
  return pairs.map(
    ([
      wordId,
      en,
      translation,
      Groups = [],
      definition,
      level = WORD_STACKER_LEVELS[0].name,
    ]) => ({
      wordId,
      Groups,
      level,
      meanings: [
        {
          id: `meaning-ID-${wordId.slice(-3)}`,
          en,
          translation,
          definition: {
            en: definition?.en ?? ENGLISH_WORD_DEFINITIONS[en],
            [language]: definition?.translation ?? null,
          },
        },
      ],
    }),
  );
}

/** Card Matcher board layout. */
export const CARD_MATCHER_COLUMNS = [
  { side: "left", label: "English", language: "en" },
  { side: "right", label: "Translation", language: "translation" },
] as const;
export const CARD_MATCHER_SHORTCUT_ROWS = GameConstants.MAX_ROWS_DISPLAYED;
export const CARD_MATCHER_STARTING_FILL_PERCENT = 5;
export const CARD_MATCHER_FADE_MS = 3000;
export const CARD_MATCHER_NEWER_SLOT_CHANCE = 0.5;
export const CARD_MATCHER_OPENING_ORDER = [3, 5, 4, 0, 2, 1];

/** Brief feedback for a mismatched pair. */
export const CARD_MATCHER_MISMATCH = {
  duration: 300,
  keyframes: [
    { transform: "translateX(0) scale(1)" },
    { transform: "translateX(-3px) scale(1.02)" },
    { transform: "translateX(3px) scale(1.02)" },
    { transform: "translateX(-2px) scale(1.02)" },
    { transform: "translateX(2px) scale(1.01)" },
    { transform: "translateX(0) scale(1)" },
  ],
};

/** Rapid Matcher keyboard shortcuts for the Yes and No answers. */
export const CARD_MATCHER_RAPID_KEYS = { yes: "j", no: "f" } as const;

/** Rapid Matcher word count per difficulty. */
export const CARD_MATCHER_RAPID_STACK_SIZES = {
  easy: 20,
  normal: 40,
  hard: 100,
} as const;

/** Latest words drawn into one game from the selected stack. */
export const CARD_MATCHER_GAME_WORDS = 100;

/** Browser storage and default position shortcuts for Card Matcher. */
export const CARD_MATCHER_PREFERENCE_KEY = "vocablese:card-matcher-controls";
export const CARD_MATCHER_DEFAULT_PREFERENCES = {
  enabled: true,
  showHints: false,
  keys: ["q", "w", "e", "a", "s", "d", "u", "i", "o", "j", "k", "l"],
  rapidKeys: CARD_MATCHER_RAPID_KEYS,
};

export type CardMatcherPhase =
  "ready" | "playing" | "roundComplete" | "complete";

/** Matching game choices available in the setup panel with their setup artwork. */
export const CARD_MATCHER_GAME_MODES = [
  {
    id: "card-matcher",
    label: "Classic",
    title: "Classic",
    image: "/images/sections/matcher/card-matcher.png",
    available: true,
  },
  {
    id: "cloud-matcher",
    label: "Cloud",
    title: "Cloud",
    image: "/images/sections/matcher/cloud-matcher.png",
    available: true,
  },
  {
    id: "rapid-matcher",
    label: "Rapid",
    title: "Rapid",
    image: "/images/sections/matcher/rapid-matcher.png",
    available: true,
  },
] as const;

/** Cloud Matcher answer clouds per difficulty, stack minimum and feedback timing. */
export const CARD_MATCHER_CLOUD_ANSWER_COUNTS = {
  easy: 4,
  normal: 6,
  hard: 8,
} as const;
export const CARD_MATCHER_CLOUD_MINIMUM_PAIRS = 2;
export const CARD_MATCHER_CLOUD_FEEDBACK_MS = 650;

/** Clue text size bounds relative to the clue text core height. */
export const CARD_MATCHER_CLOUD_CLUE_TEXT_SCALE = {
  min: 0.16,
  max: 0.42,
  maxPx: 30,
} as const;

/** Answer-cloud focus: fade length and staggered finish time per load position. */
export const CARD_MATCHER_CLOUD_FOCUS_STAGGER = {
  durationMs: 1500,
  startMs: 1200,
  stepMs: 300,
} as const;

/** Difficulty choices determine the board size and match targets per round. */
export const CARD_MATCHER_DIFFICULTIES = [
  { id: "easy", label: "Easy", rows: 4, matchTargets: [10, 20, 30] },
  {
    id: "normal",
    label: "Normal",
    rows: 5,
    matchTargets: [10, 20, 40, 50],
  },
  { id: "hard", label: "Hard", rows: 6, matchTargets: [20, 30, 40, 60, 80] },
] as const;

/** Copy for confirming that an unfinished game will be discarded or restarted. */
export const CARD_MATCHER_QUIT_CONFIRMATION = {
  message: "You’re about to quit this game",
  confirmLabel: "Quit",
  cancelLabel: "Continue",
  restartLabel: "Restart",
} as const;

/** Loading screen shown for a simulated API delay before a round starts. */
export const CARD_MATCHER_LOADING = {
  message: "Your Game is loading....",
  delayMs: 1000,
} as const;

/** Copy and preview reward shown before a Card Matcher run begins. */
export const CARD_MATCHER_SETUP = {
  description:
    "Make fewer mistakes to build your streak and climb the leagues!",
  previewXp: 20,
} as const;

/** Reframed Journey scenes in playback order, with a common baked-in focal point. */
export const JOURNEY_V2_SCENES = [0, 1, 2, 4].map(
  (scene) =>
    `file:journey/weathered-stone-bridges-scenes/weathered-stone-bridges-${scene}-v2.png`,
);

/** Default Journey landscape from the shared terrain catalogue. */
export const JOURNEY_LANDSCAPE_ARTWORK = "2";
export const JOURNEY_LANDSCAPE = dashboardArtworkPath(
  "terrain",
  JOURNEY_LANDSCAPE_ARTWORK,
);

/** Journey page backdrop and first-person pathway artwork. */
export const JOURNEY_V2_ARTWORK = {
  page: JOURNEY_LANDSCAPE_ARTWORK,
  pathwayPage: "file:Weathered Stone Bridges Across a Quiet Canyon - Wide.png",
  viewport: JOURNEY_V2_SCENES[0],
} as const;

/** Numeracy campus artwork for different viewport proportions and the page backdrop. */
export const NUMERACY_ARTWORK = {
  portrait: "file:numeracy/campus-portrait-v2.png",
  wide: "file:numeracy/campus-wide-v3.png",
} as const;

/** Page background behind a running numeracy lesson. */
export const NUMERACY_LESSON_ARTWORK = "file:numeracy/black blackboard.jpg";

/** Developer tuning for Journey?s speed-sensitive zoom streaks. */
export const JOURNEY_ZOOM_STREAK_CONTROLS = {
  maxCount: {
    label: "Max streak count",
    unit: "",
    min: 3,
    max: 30,
    step: 1,
    default: 14,
  },
  maxWidth: {
    label: "Max streak width",
    unit: " px",
    min: 0.5,
    max: 25,
    step: 0.1,
    default: 14.1,
  },
  length: {
    label: "Streak length",
    unit: "%",
    min: 2.5,
    max: 150,
    step: 0.5,
    default: 85.5,
  },
  maxOpacity: {
    label: "Max opacity",
    unit: "",
    min: 0,
    max: 0.45,
    step: 0.01,
    default: 0.08,
  },
  centreGapRate: {
    label: "Centre gap rate",
    unit: "",
    min: 0.5,
    max: 2,
    step: 0.05,
    default: 1,
  },
  radialSpacingRate: {
    label: "Radial spacing at full speed",
    unit: "",
    min: 0.4,
    max: 1,
    step: 0.05,
    default: 0.7,
  },
  upperAngle: {
    label: "Upper zone boundary from horizon",
    unit: "°",
    min: 5,
    max: 85,
    step: 1,
    default: 62,
  },
  lowerAngle: {
    label: "Lower zone boundary from horizon",
    unit: "°",
    min: 5,
    max: 85,
    step: 1,
    default: 59,
  },
  fullSpeed: {
    label: "Full effect speed",
    unit: " zoom/s",
    min: 0.25,
    max: 6,
    step: 0.05,
    default: 2.4,
  },
} as const;

export const JOURNEY_ZOOM_STREAK_DEFAULTS: Record<
  keyof typeof JOURNEY_ZOOM_STREAK_CONTROLS,
  number
> = {
  maxCount: JOURNEY_ZOOM_STREAK_CONTROLS.maxCount.default,
  maxWidth: JOURNEY_ZOOM_STREAK_CONTROLS.maxWidth.default,
  length: JOURNEY_ZOOM_STREAK_CONTROLS.length.default,
  maxOpacity: JOURNEY_ZOOM_STREAK_CONTROLS.maxOpacity.default,
  centreGapRate: JOURNEY_ZOOM_STREAK_CONTROLS.centreGapRate.default,
  radialSpacingRate: JOURNEY_ZOOM_STREAK_CONTROLS.radialSpacingRate.default,
  upperAngle: JOURNEY_ZOOM_STREAK_CONTROLS.upperAngle.default,
  lowerAngle: JOURNEY_ZOOM_STREAK_CONTROLS.lowerAngle.default,
  fullSpeed: JOURNEY_ZOOM_STREAK_CONTROLS.fullSpeed.default,
};

/** Projection and scroll settings for the Journey pathway preview. */
export const JOURNEY_PATHWAY_PREVIEW = {
  pathX: { min: 20, max: 80, default: 52 },
  horizonY: { min: 35, max: 85, default: 63 },
  pathWidth: { min: 50, max: 200, default: 133, reference: 111 },
  zoomReset: { min: 100, max: 500, step: 5, default: 395 },
  zoomDistance: { min: 100, max: 10000, step: 10 },
  zoomFade: { min: 0, max: 20000, step: 100, default: 4200 },
  artworkPosition: "object-[55%_65%] origin-[55%_65%]",
  scrollWindowHeight: 16_384,
  scrollBuffer: 160,
  mouseDragThreshold: 5,
  skipTransition: { min: 0, max: 2000, default: 900 },
  pixelsPerCheckpoint: 104,
  initialPosition: 0.55,
  perspective: 2.2,
  bendLength: 2,
  bendPhase: 1.6,
  bendAmplitude: 0.22,
  bendAmplitudeFalloff: 1.55,
  checkpointDriftRate: { min: 0, max: 2, step: 0.05, default: 0.85 },
  bendProfileCheckpoints: 10,
  minimumGrowthBlend: 80,
  checkpointLanes: [-1, -0.6, -0.2, 0.2, 0.6, 1],
  foregroundDepth: -0.55,
  distantDepth: 60,
  markerDepth: 14,
  checkpointSpacing: 2,
  firstCheckpointPosition: 1.05,
  pathSamples: 384,
  trailPropsEnabled: false,
  stoneTrail: {
    widthToCheckpointRatio: 1.4,
    rowLength: 0.48,
    edgeRoughness: 0.32,
    grassPatchLength: 0.16,
    grassColours: ["#465322", "#55602a", "#626d2d", "#76813e", "#8a8c48"],
    stoneEdge: "#6f5d4566",
    sandCrackColour: "#795e43",
    stoneHighlight: "#ddc7a477",
    stoneOutline: [
      [-0.78, -0.37],
      [-0.2, -1],
      [0.61, -0.83],
      [1, -0.1],
      [0.54, 0.81],
      [-0.41, 0.91],
      [-1, 0.37],
    ],
  },
} as const;

/** Journey scene decorations with their ground-contact point within each PNG. */
export const JOURNEY_TRAIL_PROP_GROUPS = [
  {
    directory: "treasure-box",
    bandWidth: 1,
    width: 0.14,
    sprites: [
      ["treasure-chest-v3-001-timber-closed.png", 0.895],
      ["treasure-chest-v3-003-sandstone-closed.png", 0.844],
      ["treasure-chest-v3-005-plum-closed.png", 0.861],
    ],
  },
  {
    directory: "trail-elements",
    bandWidth: 3,
    width: 0.16,
    sprites: [
      ["journey-foreground-v1-001-boulder-low.png", 0.878],
      ["journey-foreground-v1-002-boulder-angular.png", 0.955],
      ["journey-foreground-v1-003-boulder-mossy.png", 0.88],
      ["journey-foreground-v1-004-boulder-cluster.png", 0.914],
    ],
  },
  {
    directory: "trail-elements",
    bandWidth: 3,
    width: 0.12,
    sprites: [
      ["journey-foreground-v1-005-shrub-round.png", 0.897],
      ["journey-foreground-v1-006-shrub-spreading.png", 0.88],
      ["journey-foreground-v1-007-shrub-spiky.png", 0.871],
    ],
  },
  {
    directory: "trail-elements",
    bandWidth: 3,
    width: 0.11,
    sprites: [
      ["journey-foreground-v1-008-grass-tall.png", 0.835],
      ["journey-foreground-v1-009-grass-wide.png", 0.871],
      ["journey-foreground-v1-010-grass-bent.png", 0.878],
    ],
  },
] as const;

/** Keep the prop anchors clustered on each side of the scene-start chest. */
export const JOURNEY_TRAIL_PROP_LAYOUT = [
  { groupIndex: 0, side: 1, depthOffset: 0, bandOffset: 0.55 },
  { groupIndex: 1, side: 1, depthOffset: 0.15, bandOffset: 0.93 },
  { groupIndex: 2, side: 1, depthOffset: 0.11, bandOffset: 0.53 },
  { groupIndex: 3, side: 1, depthOffset: -0.06, bandOffset: 0.92 },
  { groupIndex: 1, side: -1, depthOffset: -0.04, bandOffset: 0.78 },
  { groupIndex: 2, side: -1, depthOffset: 0.09, bandOffset: 0.94 },
  { groupIndex: 3, side: -1, depthOffset: -0.1, bandOffset: 1.06 },
] as const;

/** Trail finishes available in the Train & Review Dev controls. */
export const JOURNEY_TRAIL_STYLES = {
  flagstones: {
    label: "Worn Flagstones v3.1",
    surfaceColour: "#a18b6d",
    shoulderColour: "#a29a67",
    stoneColours: ["#a99880", "#b6a485", "#9e8e74", "#b8aa94"],
    grains: 8,
    grainOpacity: 0.27,
  },
  gravel: {
    label: "Packed Gravel v3.2",
    surfaceColour: "#9b845e",
    shoulderColour: "#a59b62",
    stoneColours: ["#d2bd95", "#a58c64", "#705f47", "#c7b18a"],
    grains: 64,
    grainOpacity: 0.62,
  },
  sand: {
    label: "Sand Path v1",
    surfaceColour: "#ad9369",
    shoulderColour: "#878455",
    stoneColours: ["#cdb68c", "#a3865e", "#88734c"],
    grains: 26,
    grainOpacity: 0.28,
  },
} as const;

export type JourneyTrailStyle = keyof typeof JOURNEY_TRAIL_STYLES;
export const JOURNEY_DEFAULT_TRAIL_STYLE: JourneyTrailStyle = "flagstones";

/** Dev controls for the three visible thirds of the Journey pathway. */
export const JOURNEY_PATH_BEND_SEGMENTS = [
  "distance",
  "middle",
  "foreground",
] as const;

export const JOURNEY_PATH_BEND_DEFAULTS = {
  blend: 76,
  segments: {
    distance: { frequency: 15.2, amplitude: 55, growth: 111, opacity: 0.75 },
    middle: { frequency: 6.5, amplitude: 90, growth: 235, opacity: 1 },
    foreground: { frequency: 3.5, amplitude: 100, growth: 294, opacity: 1 },
  },
};

export const JOURNEY_PATH_BEND_RANGES = {
  frequency: { min: 0, max: 12, step: 0.1 },
  distanceFrequency: { min: 0, max: 24, step: 0.1 },
  amplitude: { min: 0, max: 200 },
  growth: { min: 25, max: 500 },
  opacity: { min: 0, max: 1, step: 0.01 },
  blend: { min: 5, max: 100 },
} as const;

/** Checkpoint counts per zoom reset offered by the Journey Dev controls. */
export const JOURNEY_CHECKPOINT_DENSITIES = [5, 10, 20, 40] as const;
/** Development density until it is supplied by the course. */
export const JOURNEY_DEFAULT_CHECKPOINT_DENSITY = 10;

/** Scroll distance, in pixels, covered by a number of Journey checkpoints. */
export function journeyCheckpointDistance(density: number) {
  const { checkpointSpacing, pixelsPerCheckpoint } = JOURNEY_PATHWAY_PREVIEW;
  return density * checkpointSpacing * pixelsPerCheckpoint;
}

/** Checkpoints ahead of the learner before the Journey return pin appears. */
export const JOURNEY_RETURN_PIN_DISTANCE = 10;

/** Checkpoint interval for numbered labels on the Journey rail. */
export const JOURNEY_RAIL_LABEL_INTERVAL = 10;

/** Number of upcoming scene resets loaded per Journey rail batch. */
export const JOURNEY_RAIL_SCENE_LOOKAHEAD = 10;

/** Sample lesson summary shown until the Journey lesson catalog is available. */
export const JOURNEY_SAMPLE_LESSON = {
  checkpoint: 1,
  type: "Scenario",
  description:
    "Morning Routine. Learn what you say and do in your morning routine.",
} as const;

/** Competence levels shared by course progress and onboarding. */
export const JOURNEY_COMPETENCE_LEVELS = ["new", "words", "phrases"] as const;
