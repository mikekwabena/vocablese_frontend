import type { JOURNEY_COMPETENCE_LEVELS } from "../constants/game-constants";
import type {
  NumeracyCategory,
  SyntaxCategory,
} from "../constants/modes-constants";
import type { ENGLISH_VOCABULARY_BY_LANGUAGE } from "../constants/languages-constants";
import type { ReactNode } from "react";

export type TopBarProps = {
  className?: string;
  title: string;
  actions?: ReactNode;
};

export type ModeItemProps = {
  label: string;
  description: string;
  imageSrc: string;
  buttonLabel: string;
  href: string;
  tone: "sky" | "amber" | "teal" | "violet";
  MainGame?: boolean;
};

/** Local practice stack and vocabulary selected from the word bank. */
export type WordStackEntry = {
  wordId: string;
  meaningIds: readonly string[];
};

export type WordStack = {
  id: string;
  learnerId: string;
  name: string;
  stackSize: number;
  languages: readonly [keyof typeof ENGLISH_VOCABULARY_BY_LANGUAGE, "en"];
  entries: readonly WordStackEntry[];
};

/** Scene layers of Dashboard that the development window can toggle. */
export type DashboardSceneLayerKey =
  | "terrain"
  | "backgroundClouds"
  | "islands"
  | "foregroundClouds"
  | "interaction";

/** Colour themes that pick different default Dashboard artwork. */
export type DashboardSceneTheme = "light" | "dark";

/** Pages with configurable background artwork. */
export type DashboardPageBackgroundPage =
  | "dashboard"
  | "cardMatcher"
  | "journey"
  | "journeyPathway"
  | "journeyCheckpoint"
  | "numeracyLesson"
  | "syntaxGrammar"
  | "wordStacker";

/** Vertical anchor for page background artwork inside its backdrop. */
export type DashboardPageBackgroundPosition = "top" | "center" | "bottom";

/** Visibility and opacity chosen for one Dashboard scene layer. */
export type DashboardSceneLayerSettings = {
  visible: boolean;
  opacity: number;
  version: string;
};

/** Development layer settings for every Dashboard scene layer. */
export type DashboardSceneSettings = {
  layers: Record<DashboardSceneLayerKey, DashboardSceneLayerSettings>;
  layout: "auto" | "wide" | "narrow";
  islands: Record<string, { visible: boolean; version: string }>;
  animateClouds: boolean;
  cloudDuration: number;
  /** Island sprite size multiplier, where 1 is the fitted size. */
  spriteScale: number;
  /** Island sprite motion range multiplier, where 1 is the baseline travel. */
  spriteMotion: number;
  /** Island sprite animation speed multiplier, where 1 is the baseline loop. */
  spriteSpeed: number;
  /** Independent backdrop settings for each supported page. */
  pageBackground: Record<
    DashboardPageBackgroundPage,
    {
      version: string | null;
      overlayOpacity: number;
      position: DashboardPageBackgroundPosition;
    }
  >;
};

/** Identity details that Clerk provides for the signed-in account. */
export type ClerkProfile = {
  clerkUserId: string;
  displayName: string;
  username: string | null;
  avatarUrl: string | null;
  dateJoined: number | null;
};

/** Recorded Journey checkpoint performance, including skipped lessons. */
export type JourneyCheckpointStars = 1 | 2 | 3;

/** Learning state belonging to one course in the user snapshot. */
export type MasterUserCourse = {
  courseId: string;
  language: WordStack["languages"][0];
  enrolled: boolean;
  onboarding: {
    assessedLevel: TrainingProgress["level"];
  };
  mainStack: WordStack;
  customStacks: readonly WordStack[];
  lastAccessedAt: number | null;
  progress: {
    completedLessons: number;
    nextLessonId: string | null;
    /** The last checkpoint in the completed sequence on the Journey v2 map. */
    highestJourneyCheckpoint?: number;
    journeyCheckpointStars?: Partial<Record<number, JourneyCheckpointStars>>;
    numeracy?: Partial<Record<NumeracyCategory["id"], number>>;
    syntax?: Partial<Record<SyntaxCategory["id"], number>>;
  };
};

export type TrainingProgress = {
  level: (typeof JOURNEY_COMPETENCE_LEVELS)[number] | null;
  completed: number[];
};

/** The app-owned user snapshot linked to a verified Clerk identity. */
export type MasterUser = {
  id: string | null;
  clerk: ClerkProfile;
  onboardingComplete: boolean;
  isPremium: boolean;
  hasPathways: boolean;
  lives: number;
  nextHeartAt: number | null;
  proExpiresAt: number | null;
  totalXp: number;
  gems: number;
  credits: {
    /** Vocablese Credits in integer hundredths, independent of currency. */
    balanceMinor: number;
  };
  preferences: {
    selectedLanguage: string | null;
    dailyGoal: number;
  };
  progress: {
    wordsLearned: number;
    streak: {
      currentDays: number;
    };
  };
  courses: readonly MasterUserCourse[];
  trainingByLanguage: Partial<
    Record<string, { completed: number[]; level?: TrainingProgress["level"] }>
  >;
};

/** Common gameplay state for an active run. */
export type GameSession = {
  gameId: string;
  mode: string;
  difficulty: "easy" | "normal" | "hard" | "ultra";
  courseId: string;
  status:
    | "ready"
    | "in-progress"
    | "round-complete"
    | "hearts-depleted"
    | "completed"
    | "failed"
    | "abandoned";
  lives: {
    strikes: number;
    strikesPerLife: number;
    livesLost: number;
  };
  exit?: {
    reason: "illegal-exit";
    source: "browser-history";
    occurredAt: number;
    livesLost: number;
  };
};

/** Visual treatment of a placeholder post in the Community feed. */
export type CommunityPostKind = "question" | "word" | "guild";

/** One placeholder post in the Community feed. */
export type CommunityPost = {
  id: string;
  kind: CommunityPostKind;
  author: string;
  /** Author initials, or empty for the guild shield avatar. */
  initials: string;
  badge?: string;
  rep: number;
  meta: string;
  title: string;
  body?: string;
  gloss?: string;
  audioDuration?: string;
  status?: string;
  actionLabel?: string;
  tags: readonly string[];
  comments: number;
  votes: number;
};

/** One language group row in the Community sidebar. */
export type CommunityLanguageGroup = {
  id: string;
  name: string;
  members: number;
};

/** One guild league row in the Community sidebar. */
export type CommunityLeagueMember = {
  rank: number;
  name: string;
  initials: string;
  rep: number;
};

/** Tutor mode selected on the Voca page. */
export type VocaTutorMode = "explain" | "quiz" | "chat";

/** Views selectable from the Voca settings rail. */
export type VocaView = "coach" | "tutor";

/** Stage state of one step in the My Coach learning pathway. */
export type VocaPathwayState = "completed" | "current" | "next" | "upcoming";

/** How much effort the tutor spends on each reply. */
export type VocaThinkingLevel = "light" | "medium" | "high";

/** One message in the placeholder Voca tutor conversation. */
export type VocaMessage = {
  id: string;
  role: "user" | "tutor";
  text: string;
  /** Small uppercase heading on tutor replies, e.g. "Quick quiz · Greetings". */
  title?: string;
  /** Two-column gloss table shown inside a tutor reply. */
  columns?: {
    headings: readonly [string, string];
    values: readonly [string, string];
  };
  note?: string;
  actions?: readonly string[];
};
