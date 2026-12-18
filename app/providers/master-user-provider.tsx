"use client";

import { useAuth } from "@clerk/nextjs";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  convertCurrencyMinorUnits,
  getLocalWordBank,
  LOCAL_PRACTICE_HAS_PREMIUM,
} from "@/app/constants/game-constants";
import {
  DEFAULT_LEARNING_COURSE,
  MAP_COURSES,
  STARTER_LEARNING_COURSES,
} from "@/app/constants/languages-map";
import {
  getWalletOrderDetails,
  LEARNING_STATUS_PLACEHOLDERS,
  MASTER_USER_DEFAULTS,
  HEART_ECONOMY_STORAGE_KEY,
  SHOP_HEART_REFILL,
  type WalletOrder,
} from "@/app/constants/modes-constants";
import type {
  MasterUser,
  MasterUserCourse,
  TrainingProgress,
  WordStack,
  WordStackEntry,
} from "@/app/types/global.types";

/** Shared updates for the current signed-in session. */
type StackUpdate = Pick<WordStack, "name" | "entries">;
type WalletTransactionResult = { id: number; success: boolean };
type MasterUserState = {
  masterUser: MasterUser;
  walletTransaction: WalletTransactionResult | null;
  addWalletFunds: (amountMinor: number) => number;
  purchaseWalletOrder: (order: WalletOrder) => number;
  loseHeart: () => void;
  purchaseHearts: (hearts: number) => void;
  addCourse: (courseId: string) => void;
  removeCourse: (courseId: string) => void;
  selectCourse: (courseId: string) => void;
  createStack: (language: WordStack["languages"][0]) => string;
  updateStack: (id: string, update: (stack: WordStack) => StackUpdate) => void;
  deleteStack: (id: string) => void;
  updateTraining: (
    language: string,
    update: (progress: TrainingProgress) => TrainingProgress,
    learnedEntry?: WordStackEntry,
  ) => void;
};

const MasterUserContext = createContext<MasterUserState | null>(null);

/** Build the initial frontend snapshot from the current local practice data. */
function createMasterUser(clerkUserId: string): MasterUser {
  const courses = MAP_COURSES.map<MasterUserCourse>((course) => ({
    courseId: course.code,
    language: course.language,
    enrolled: STARTER_LEARNING_COURSES.some((code) => code === course.code),
    onboarding: MASTER_USER_DEFAULTS.courseOnboarding,
    mainStack: createMainStack(course.language, clerkUserId),
    customStacks: [],
    progress: MASTER_USER_DEFAULTS.courseProgress,
  }));
  return {
    ...MASTER_USER_DEFAULTS.account,
    clerkUserId,
    isPremium: LOCAL_PRACTICE_HAS_PREMIUM,
    lives: LEARNING_STATUS_PLACEHOLDERS.lives,
    nextHeartAt: null,
    proExpiresAt: null,
    gems: LEARNING_STATUS_PLACEHOLDERS.diamonds,
    preferences: {
      selectedLanguage:
        courses.find(({ courseId }) => courseId === DEFAULT_LEARNING_COURSE)
          ?.language ?? courses[0].language,
      dailyGoal: MASTER_USER_DEFAULTS.dailyGoal,
    },
    courses,
    trainingByLanguage: {},
  };
}

/** Apply elapsed regeneration intervals and subscription expiry. */
function refreshHearts(user: MasterUser, now: number): MasterUser {
  const { regenerationCap, regenerationMs } = SHOP_HEART_REFILL;
  if (user.isPremium) {
    return user.proExpiresAt !== null && now >= user.proExpiresAt
      ? {
          ...user,
          isPremium: false,
          proExpiresAt: null,
          lives: regenerationCap,
          nextHeartAt: null,
        }
      : user;
  }
  if (user.lives >= regenerationCap) {
    return user.nextHeartAt === null ? user : { ...user, nextHeartAt: null };
  }
  const nextHeartAt = user.nextHeartAt ?? now + regenerationMs;
  if (now < nextHeartAt) {
    return user.nextHeartAt === nextHeartAt ? user : { ...user, nextHeartAt };
  }
  const restored = 1 + Math.floor((now - nextHeartAt) / regenerationMs);
  const lives = Math.min(regenerationCap, user.lives + restored);
  return {
    ...user,
    lives,
    nextHeartAt:
      lives >= regenerationCap ? null : nextHeartAt + restored * regenerationMs,
  };
}

/** Recover the development heart economy without persisting vocabulary or profile data. */
function getInitialUser(clerkUserId: string): MasterUser {
  const user = createMasterUser(clerkUserId);
  if (typeof window === "undefined" || process.env.NODE_ENV === "production")
    return user;
  try {
    const stored = window.localStorage.getItem(
      `${HEART_ECONOMY_STORAGE_KEY}:${clerkUserId}`,
    );
    if (!stored) return user;
    const saved = JSON.parse(stored) as Partial<MasterUser>;
    const { lives, gems, nextHeartAt, isPremium, proExpiresAt } = saved;
    if (
      typeof lives !== "number" ||
      !Number.isInteger(lives) ||
      lives < 0 ||
      lives > SHOP_HEART_REFILL.fullLives ||
      typeof gems !== "number" ||
      !Number.isSafeInteger(gems) ||
      gems < 0
    )
      return user;
    return refreshHearts(
      {
        ...user,
        lives,
        gems,
        isPremium: isPremium === true,
        nextHeartAt:
          typeof nextHeartAt === "number" && Number.isFinite(nextHeartAt)
            ? nextHeartAt
            : null,
        proExpiresAt:
          typeof proExpiresAt === "number" && Number.isFinite(proExpiresAt)
            ? proExpiresAt
            : null,
      },
      Date.now(),
    );
  } catch {
    return user;
  }
}

/** Seed the Main stack with the entire local bank only in development and tests. */
function createMainStack(
  language: WordStack["languages"][0],
  learnerId: string,
): WordStack {
  const entries =
    process.env.NODE_ENV === "production"
      ? []
      : getLocalWordBank(language).map(({ wordId, meanings }) => ({
          wordId,
          meaningIds: meanings.map(({ id }) => id),
        }));
  return {
    id: `stack-ID-001-${language}`,
    learnerId,
    name: "Main",
    stackSize: entries.length,
    languages: [language, "en"],
    entries,
  };
}

/** Mount one snapshot per authenticated identity. */
export function MasterUserProvider({ children }: { children: ReactNode }) {
  const { isLoaded, userId } = useAuth();

  if (!isLoaded || !userId) return <>{children}</>;

  return (
    <MasterUserSession key={userId} clerkUserId={userId}>
      {children}
    </MasterUserSession>
  );
}

/** Keep authenticated pages gated while public routes remain accessible. */
export function MasterUserGate({ children }: { children: ReactNode }) {
  const { isLoaded } = useAuth();
  const state = useContext(MasterUserContext);

  if (!isLoaded)
    return (
      <p className="p-4" role="status">
        Loading your learning profile...
      </p>
    );
  return state ? <>{children}</> : null;
}

/** Own the session data and apply course and stack mutations atomically. */
function MasterUserSession({
  clerkUserId,
  children,
}: {
  clerkUserId: string;
  children: ReactNode;
}) {
  const [session, setSession] = useState(() => ({
    masterUser: getInitialUser(clerkUserId),
    walletTransaction: null as WalletTransactionResult | null,
  }));
  const { masterUser, walletTransaction } = session;
  const nextStackNumber = useRef(1);
  const nextTransactionNumber = useRef(1);

  /** Save only the approved development balance and entitlement fields. */
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const { lives, gems, nextHeartAt, isPremium, proExpiresAt } = masterUser;
    try {
      window.localStorage.setItem(
        `${HEART_ECONOMY_STORAGE_KEY}:${clerkUserId}`,
        JSON.stringify({ lives, gems, nextHeartAt, isPremium, proExpiresAt }),
      );
    } catch {
      // The active in-memory balance remains usable if browser storage is unavailable.
    }
  }, [clerkUserId, masterUser]);

  /** Reconcile elapsed intervals whenever the app is active or reopened. */
  useEffect(() => {
    function refresh() {
      const now = Date.now();
      setSession((current) => {
        const updated = refreshHearts(current.masterUser, now);
        return updated === current.masterUser
          ? current
          : { ...current, masterUser: updated };
      });
    }
    refresh();
    const interval = window.setInterval(refresh, 1000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  /** Preserve existing updates while keeping transaction receipts atomic. */
  function setMasterUser(update: (current: MasterUser) => MasterUser) {
    setSession((current) => {
      const user = update(current.masterUser);
      return user === current.masterUser
        ? current
        : { ...current, masterUser: user };
    });
  }

  /** Change the account balance atomically with its regeneration schedule. */
  function loseHeart() {
    const now = Date.now();
    setMasterUser((current) => {
      const user = refreshHearts(current, now);
      if (user.isPremium || user.lives === 0) return user;
      return refreshHearts({ ...user, lives: user.lives - 1 }, now);
    });
  }

  function purchaseHearts(hearts: number) {
    const now = Date.now();
    setMasterUser((current) => {
      const user = refreshHearts(current, now);
      const bundle = SHOP_HEART_REFILL.bundles.find(
        (item) => item.hearts === hearts,
      );
      if (
        !bundle ||
        user.isPremium ||
        user.gems < bundle.cost ||
        user.lives + hearts > SHOP_HEART_REFILL.fullLives
      )
        return user;
      return refreshHearts(
        { ...user, lives: user.lives + hearts, gems: user.gems - bundle.cost },
        now,
      );
    });
  }

  /** Perform only simulated transactions in development and test builds. */
  function runWalletTransaction(
    update: (current: MasterUser) => MasterUser | null,
  ) {
    const id = nextTransactionNumber.current++;
    setSession((current) => {
      const updated =
        process.env.NODE_ENV === "production"
          ? null
          : update(current.masterUser);
      return {
        masterUser: updated ?? current.masterUser,
        walletTransaction: { id, success: updated !== null },
      };
    });
    return id;
  }

  function addWalletFunds(amountMinor: number) {
    return runWalletTransaction((current) => {
      if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) return null;
      const { wallet } = current;
      const credit = convertCurrencyMinorUnits(
        amountMinor,
        wallet.activeCurrency,
        wallet.baseCurrency,
      );
      const balance = wallet.balance + credit;
      if (credit <= 0 || !Number.isSafeInteger(balance)) return null;
      return { ...current, wallet: { ...wallet, balance } };
    });
  }

  function purchaseWalletOrder(order: WalletOrder) {
    const now = Date.now();
    return runWalletTransaction((current) => {
      const details = getWalletOrderDetails(order);
      if (!details || (order.kind === "pro" && current.isPremium)) return null;
      const { wallet } = current;
      const cost = convertCurrencyMinorUnits(
        details.priceMinor,
        details.currency,
        wallet.baseCurrency,
      );
      if (wallet.balance < cost) return null;
      const gems = current.gems + (order.kind === "gems" ? order.gems : 0);
      if (!Number.isSafeInteger(gems)) return null;
      const expiry = new Date(now);
      if (order.kind === "pro") {
        if (order.plan === "monthly") expiry.setMonth(expiry.getMonth() + 1);
        else expiry.setFullYear(expiry.getFullYear() + 1);
      }
      return {
        ...current,
        wallet: { ...wallet, balance: wallet.balance - cost },
        gems,
        isPremium: current.isPremium || order.kind === "pro",
        proExpiresAt:
          order.kind === "pro" ? expiry.getTime() : current.proExpiresAt,
        nextHeartAt: order.kind === "pro" ? null : current.nextHeartAt,
      };
    });
  }

  function addCourse(courseId: string) {
    setMasterUser((current) => ({
      ...current,
      courses: current.courses.map((course) =>
        course.courseId === courseId ? { ...course, enrolled: true } : course,
      ),
    }));
  }

  function removeCourse(courseId: string) {
    setMasterUser((current) => {
      const remaining = current.courses.filter(
        (course) => course.enrolled && course.courseId !== courseId,
      );
      if (remaining.length === 0) return current;

      const selectedLanguage = remaining.some(
        ({ language }) => language === current.preferences.selectedLanguage,
      )
        ? current.preferences.selectedLanguage
        : remaining[0].language;

      return {
        ...current,
        preferences: { ...current.preferences, selectedLanguage },
        courses: current.courses.map((course) =>
          course.courseId === courseId
            ? { ...course, enrolled: false }
            : course,
        ),
      };
    });
  }

  function selectCourse(courseId: string) {
    setMasterUser((current) => {
      const course = current.courses.find(
        (item) => item.enrolled && item.courseId === courseId,
      );
      if (!course || course.language === current.preferences.selectedLanguage)
        return current;
      return {
        ...current,
        preferences: {
          ...current.preferences,
          selectedLanguage: course.language,
        },
      };
    });
  }

  function createStack(language: WordStack["languages"][0]) {
    const number = nextStackNumber.current++;
    const stack: WordStack = {
      id: `stack-custom-${number}`,
      learnerId: clerkUserId,
      name: `Custom ${number}`,
      stackSize: 0,
      languages: [language, "en"],
      entries: [],
    };
    changeCourseStacks((course) =>
      course.language === language
        ? [...course.customStacks, stack]
        : course.customStacks,
    );
    return stack.id;
  }

  function updateStack(id: string, update: (stack: WordStack) => StackUpdate) {
    changeCourseStacks((course) =>
      course.customStacks.map((stack) => {
        if (stack.id !== id) return stack;
        const changes = update(stack);
        return { ...stack, ...changes, stackSize: changes.entries.length };
      }),
    );
  }

  function deleteStack(id: string) {
    changeCourseStacks((course) =>
      course.customStacks.filter((stack) => stack.id !== id),
    );
  }

  function changeCourseStacks(
    update: (course: MasterUserCourse) => readonly WordStack[],
  ) {
    setMasterUser((current) => ({
      ...current,
      courses: current.courses.map((course) => ({
        ...course,
        customStacks: update(course),
      })),
    }));
  }

  /** Apply a training update and unlock its word once for this course. */
  function updateTraining(
    language: string,
    update: (progress: TrainingProgress) => TrainingProgress,
    learnedEntry?: WordStackEntry,
  ) {
    setMasterUser((current) => {
      const course = current.courses.find((item) => item.language === language);
      const saved =
        current.trainingByLanguage[language] ??
        MASTER_USER_DEFAULTS.trainingProgress;
      const previous: TrainingProgress = {
        completed: saved.completed,
        level: course ? course.onboarding.assessedLevel : (saved.level ?? null),
      };
      const training = update(previous);
      if (training === previous) return current;

      const newlyLearned =
        learnedEntry &&
        course &&
        !course.mainStack.entries.some(
          ({ wordId }) => wordId === learnedEntry.wordId,
        );
      const courses = current.courses.map((item) => {
        if (item !== course) return item;
        const entries = newlyLearned
          ? [...item.mainStack.entries, learnedEntry]
          : item.mainStack.entries;
        return {
          ...item,
          enrolled: true,
          onboarding: { assessedLevel: training.level },
          mainStack: { ...item.mainStack, entries, stackSize: entries.length },
          progress: {
            ...item.progress,
            completedLessons: training.completed.length,
          },
        };
      });

      return {
        ...current,
        courses,
        trainingByLanguage: {
          ...current.trainingByLanguage,
          [language]: course ? { completed: training.completed } : training,
        },
        progress: {
          ...current.progress,
          wordsLearned:
            current.progress.wordsLearned + Number(Boolean(newlyLearned)),
        },
      };
    });
  }

  return (
    <MasterUserContext.Provider
      value={{
        masterUser,
        walletTransaction,
        addWalletFunds,
        purchaseWalletOrder,
        loseHeart,
        purchaseHearts,
        addCourse,
        removeCourse,
        selectCourse,
        createStack,
        updateStack,
        deleteStack,
        updateTraining,
      }}
    >
      {children}
    </MasterUserContext.Provider>
  );
}

/** Access the signed-in user's shared data from a learning screen. */
export function useMasterUser() {
  const state = useContext(MasterUserContext);
  if (!state) throw new Error("Master user data requires MasterUserProvider.");
  return state;
}
