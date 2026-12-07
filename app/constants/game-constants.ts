export const GameConstants = {
  MAX_ROWS_DISPLAYED: 6,
  DEFAULT_BUTTON_STYLES: `text-black font-bold py-3 px-6 md:py-4 md:px-8 border-2 border-b-4 border-gray-400 rounded-lg btn-style flex justify-center items-center`,
};

/** English–Chichewa pairs from the Vocablese WordPress game. */
export const CARD_MATCHER_WORD_PAIRS = [
  ["friend", "bwenzi"],
  ["water", "madzi"],
  ["house", "nyumba"],
  ["book", "buku"],
  ["child", "mwana"],
  ["mother", "mayi"],
  ["father", "bambo"],
  ["money", "ndalama"],
  ["work", "ntchito"],
  ["day", "tsiku"],
  ["food", "chakudya"],
  ["meat", "nyama"],
  ["bread", "buledi"],
  ["milk", "mkaka"],
  ["onion", "anyezi"],
  ["hat", "chipewa"],
  ["goat", "mbuzi"],
  ["corn", "chimanga"],
  ["bicycle", "njinga"],
  ["market", "msika"],
  ["eye", "diso"],
  ["ear", "khutu"],
  ["nose", "mphuno"],
  ["hand", "dzanja"],
  ["leg", "mwendo"],
  ["today", "lero"],
  ["tomorrow", "mawa"],
  ["yesterday", "dzulo"],
  ["journey", "ulendo"],
  ["farmer", "mlimi"],
] as const;

/** Card Matcher board layout, round length, and progress checkpoints. */
export const CARD_MATCHER_COLUMNS = [
  { side: "left", label: "English", language: "en", wordIndex: 0 },
  { side: "right", label: "Chichewa", language: "ny", wordIndex: 1 },
] as const;
export const CARD_MATCHER_SHORTCUT_ROWS = GameConstants.MAX_ROWS_DISPLAYED;
export const CARD_MATCHER_TARGET_MATCHES = 30;
export const CARD_MATCHER_TIME_LIMIT_MS = 120_000;
export const CARD_MATCHER_CLOCK_TICK_MS = 250;
export const CARD_MATCHER_OPENING_ORDER = [3, 5, 4, 0, 2, 1];
export const CARD_MATCHER_DECK_ORDER = CARD_MATCHER_WORD_PAIRS.map(
  (_, index) => index,
);

/** Browser storage and default position shortcuts for Card Matcher. */
export const CARD_MATCHER_PREFERENCE_KEY = "vocablese:card-matcher-controls";
export const CARD_MATCHER_DEFAULT_PREFERENCES = {
  enabled: true,
  showHints: false,
  keys: ["q", "w", "e", "a", "s", "d", "u", "i", "o", "j", "k", "l"],
};

export type CardMatcherPhase =
  "ready" | "playing" | "paused" | "complete" | "expired";

/** Round feedback and coaching copy for the Card Matcher feed. */
export const CARD_MATCHER_ROUND_MESSAGES: Partial<
  Record<CardMatcherPhase, string>
> = {
  paused: "Round paused",
  complete: "Round complete!",
  expired: "Time’s up!",
};

export const CARD_MATCHER_FEED_MESSAGES: Record<
  CardMatcherPhase,
  { title: string; detail: string }
> = {
  ready: {
    title: "Find your first pair",
    detail: "Match English words with their Chichewa translations.",
  },
  playing: {
    title: "You're on a roll!",
    detail: "Keep matching to reach your goal.",
  },
  paused: {
    title: "Take a breather",
    detail: "Resume when you're ready to keep matching.",
  },
  complete: {
    title: "You reached your goal!",
    detail: "Play another round to practise the words again.",
  },
  expired: {
    title: "Ready for another try?",
    detail: "Choose Play again to start a fresh round.",
  },
};

/** Difficulty choices determine the number of checkpoints and rows per column. */
export const CARD_MATCHER_DIFFICULTIES = [
  { id: "easy", label: "Easy", rounds: 4, rows: 4 },
  { id: "intermediate", label: "Intermediate", rounds: 4, rows: 5 },
  { id: "hard", label: "Hard", rounds: 5, rows: 6 },
] as const;

/** Copy and preview reward shown before a Card Matcher run begins. */
export const CARD_MATCHER_SETUP = {
  description:
    "Make fewer mistakes to build your streak and climb the leagues!",
  language: "Eng ↔ Chi",
  languageName: "English and Chichewa",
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
