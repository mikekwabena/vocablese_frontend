import type { TRAIN_REVIEW_COMPETENCE_LEVELS } from "../constants/game-constants";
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

/** Identity details that Clerk provides for the signed-in account. */
export type ClerkProfile = {
  clerkUserId: string;
  displayName: string;
  username: string | null;
  avatarUrl: string | null;
  dateJoined: number | null;
};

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
  };
};

export type TrainingProgress = {
  level: (typeof TRAIN_REVIEW_COMPETENCE_LEVELS)[number] | null;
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
};
