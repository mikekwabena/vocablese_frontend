import type { WordStack } from "../types/global.types";
import {
  ENGLISH_VOCABULARY_BY_LANGUAGE,
  ENGLISH_WORD_DEFINITIONS,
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

/** Number of checkpoints shown on each training pathway. */
export const TRAIN_REVIEW_BATCH_SIZE = 10;
/** Temporary Premium default for the frontend practice account. */
export const LOCAL_PRACTICE_HAS_PREMIUM = false;

/** Resolve local vocabulary independently of stack membership. */
export function getLocalWordBank(language: WordStack["languages"][0]) {
  const pairs: readonly VocabularyPair[] =
    ENGLISH_VOCABULARY_BY_LANGUAGE[language];
  return pairs.map(([wordId, en, translation, Groups = [], definition]) => ({
    wordId,
    Groups,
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
  }));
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

/** Words drawn into one game from the selected stack and its new/weak split. */
export const CARD_MATCHER_GAME_WORDS = 100;
export const CARD_MATCHER_NEW_WORD_SHARE = 0.8;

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
  image: "/images/logo/v2/happy-voca-flying.png",
  message: "Your Game is loading....",
  delayMs: 1000,
} as const;

/** Copy and preview reward shown before a Card Matcher run begins. */
export const CARD_MATCHER_SETUP = {
  description:
    "Make fewer mistakes to build your streak and climb the leagues!",
  previewXp: 20,
} as const;

/** Training pathway artwork, available stars, and sample vocabulary. */
export const TRAIN_REVIEW_LANDSCAPE =
  "/images/sections/training/79bb2615-b4dc-4d3d-af66-8e1d5576fb11.png";
export const TRAIN_REVIEW_STAR_SLOTS = [1, 2, 3] as const;
export const TRAIN_REVIEW_CHECKPOINTS = [
  {
    words: { es: "hola", fr: "bonjour" },
    meaning: "hello",
    options: ["hello", "please", "goodbye"],
  },
  {
    words: { es: "gracias", fr: "merci" },
    meaning: "thank you",
    options: ["excuse me", "thank you", "please"],
  },
  {
    words: { es: "agua", fr: "eau" },
    meaning: "water",
    options: ["coffee", "milk", "water"],
  },
  {
    words: { es: "pan", fr: "pain" },
    meaning: "bread",
    options: ["bread", "rice", "fruit"],
  },
  {
    words: { es: "casa", fr: "maison" },
    meaning: "house",
    options: ["street", "house", "shop"],
  },
  {
    words: { es: "libro", fr: "livre" },
    meaning: "book",
    options: ["paper", "desk", "book"],
  },
  {
    words: { es: "amigo", fr: "ami" },
    meaning: "friend",
    options: ["friend", "teacher", "sister"],
  },
  {
    words: { es: "perro", fr: "chien" },
    meaning: "dog",
    options: ["cat", "dog", "bird"],
  },
  {
    words: { es: "rojo", fr: "rouge" },
    meaning: "red",
    options: ["green", "blue", "red"],
  },
  {
    words: { es: "mañana", fr: "demain" },
    meaning: "tomorrow",
    options: ["tomorrow", "today", "yesterday"],
  },
] as const;

/** Language-independent competence levels and localized onboarding labels. */
export const TRAIN_REVIEW_COMPETENCE_LEVELS = [
  "new",
  "words",
  "phrases",
] as const;
export const TRAIN_REVIEW_ONBOARDING = {
  en: {
    title: "Choose your starting level",
    question: (language: string) => `How much ${language} do you know?`,
    options: [
      "I’m just starting",
      "I know a few words",
      "I can use familiar phrases",
    ],
    back: "Back to pathway",
    confirm: "Confirm",
  },
  es: {
    title: "Elige tu nivel inicial",
    question: (language: string) => `¿Cuánto sabes de ${language}?`,
    options: [
      "Estoy empezando",
      "Sé algunas palabras",
      "Puedo usar frases sencillas",
    ],
    back: "Volver al recorrido",
    confirm: "Confirmar",
  },
  fr: {
    title: "Choisissez votre niveau de départ",
    question: (language: string) => `Quel est votre niveau en ${language} ?`,
    options: [
      "Je débute",
      "Je connais quelques mots",
      "Je peux utiliser des phrases simples",
    ],
    back: "Retour au parcours",
    confirm: "Confirmer",
  },
} as const;
