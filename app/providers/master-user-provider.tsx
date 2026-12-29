"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { getLocalWordBank } from "@/app/constants/game-constants";
import {
  DEFAULT_LEARNING_COURSE,
  MAP_COURSES,
  STARTER_LEARNING_COURSES,
} from "@/app/constants/languages-map";
import {
  APP_LOADING_SCREEN,
  COURSE_SWITCH_LOADING,
  getShopOrderDetails,
  DEV_CONTROL_AMOUNTS,
  DEV_CONTROL_ACCOUNT,
  LEARNING_STATUS_PLACEHOLDERS,
  NUMERACY_SUBCATEGORIES,
  type NumeracyCategory,
  SYNTAX_CATEGORIES,
  type SyntaxCategory,
  MASTER_USER_DEFAULTS,
  HEART_ECONOMY_STORAGE_KEY,
  SHOP_HEART_REFILL,
  SHOP_CREDIT_BUNDLES,
  type ShopOrder,
  type ShopPaymentMethod,
} from "@/app/constants/modes-constants";
import type {
  ClerkProfile,
  JourneyCheckpointStars,
  MasterUser,
  MasterUserCourse,
  TrainingProgress,
  WordStack,
  WordStackEntry,
} from "@/app/types/global.types";
import { LoadingScreen } from "@/components/ui/loading-screen";

/** Shared updates for the current signed-in session. */
type StackUpdate = Pick<WordStack, "name" | "entries">;
type JourneyCheckpointAction = "complete" | "skip" | "scene-shortcut";
type ShopTransactionResult = { id: number; success: boolean };
type DevControls = {
  dashboardModesUnlocked: boolean;
  toggleDashboardModesUnlocked: () => void;
  resetVersion: number;
  reset: () => void;
  clearHearts: () => void;
  clearGems: () => void;
  maxHearts: () => void;
  addGems: () => void;
  addCredits: () => void;
  loadWords: (courseId: string) => void;
};
type ListBackgroundFiles = () => Promise<string[]>;

type MasterUserState = {
  listBackgroundFiles: ListBackgroundFiles;
  masterUser: MasterUser;
  devControls: DevControls | null;
  shopTransaction: ShopTransactionResult | null;
  purchaseCredits: (quantity: number) => number;
  purchaseShopOrder: (order: ShopOrder, method?: ShopPaymentMethod) => number;
  loseHeart: () => void;
  purchaseHearts: (hearts: number) => void;
  addCourse: (courseId: string) => void;
  removeCourse: (courseId: string) => void;
  selectCourse: (courseId: string) => void;
  createStack: (language: WordStack["languages"][0]) => string;
  updateStack: (id: string, update: (stack: WordStack) => StackUpdate) => void;
  deleteStack: (id: string) => void;
  completeJourneyCheckpoint: (
    courseId: string,
    checkpoint: number,
    action?: JourneyCheckpointAction,
  ) => void;
  unlockJourneyWord: (courseId: string, entry: WordStackEntry) => void;
  completeNumeracyLesson: (
    courseId: string,
    category: NumeracyCategory["id"],
    lesson: number,
    entries: readonly WordStackEntry[],
  ) => void;
  completeSyntaxLesson: (
    courseId: string,
    category: SyntaxCategory["id"],
    lesson: number,
    entries: readonly WordStackEntry[],
  ) => void;
  updateTraining: (
    language: string,
    update: (progress: TrainingProgress) => TrainingProgress,
    learnedEntry?: WordStackEntry,
  ) => void;
};

const MasterUserContext = createContext<MasterUserState | null>(null);

/** Build the initial frontend snapshot from the current local practice data. */
function createMasterUser(clerk: ClerkProfile): MasterUser {
  const courses = MAP_COURSES.map<MasterUserCourse>((course) => ({
    courseId: course.code,
    language: course.language,
    enrolled: STARTER_LEARNING_COURSES.some((code) => code === course.code),
    onboarding: MASTER_USER_DEFAULTS.courseOnboarding,
    mainStack: createMainStack(course.language, clerk.clerkUserId),
    customStacks: [],
    lastAccessedAt: null,
    progress: MASTER_USER_DEFAULTS.courseProgress,
  }));
  return {
    ...MASTER_USER_DEFAULTS.account,
    clerk,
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
function getInitialUser(clerk: ClerkProfile): MasterUser {
  const user = createMasterUser(clerk);
  if (typeof window === "undefined" || process.env.NODE_ENV === "production")
    return user;
  try {
    const stored = window.localStorage.getItem(
      `${HEART_ECONOMY_STORAGE_KEY}:${clerk.clerkUserId}`,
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

/** Start each course with an empty Main stack. */
function createMainStack(
  language: WordStack["languages"][0],
  learnerId: string,
): WordStack {
  return {
    id: `stack-ID-001-${language}`,
    learnerId,
    name: "Main",
    stackSize: 0,
    languages: [language, "en"],
    entries: [],
  };
}

/** Add a word once to a learner's Main stack. */
function appendLearnedWord(stack: WordStack, entry: WordStackEntry) {
  if (stack.entries.some(({ wordId }) => wordId === entry.wordId)) return stack;

  const entries = [...stack.entries, entry];
  return { ...stack, entries, stackSize: entries.length };
}

/** Point the session at another enrolled course and mark it as recently used. */
function applyCourseSelection(user: MasterUser, courseId: string) {
  const course = user.courses.find(
    (item) => item.enrolled && item.courseId === courseId,
  );
  if (!course || course.language === user.preferences.selectedLanguage) {
    return user;
  }

  const accessedAt = Date.now();
  return {
    ...user,
    preferences: { ...user.preferences, selectedLanguage: course.language },
    courses: user.courses.map((item) =>
      item === course ? { ...item, lastAccessedAt: accessedAt } : item,
    ),
  };
}

/** Mount one snapshot per authenticated identity. */
export function MasterUserProvider({
  children,
  listBackgroundFiles,
}: {
  children: ReactNode;
  listBackgroundFiles: ListBackgroundFiles;
}) {
  const { isLoaded, userId } = useAuth();
  const { isLoaded: userLoaded, user } = useUser();
  const primaryEmail = user?.primaryEmailAddress;
  const canUseDevControls =
    process.env.NODE_ENV === "development" &&
    Boolean(
      user &&
      user.id === userId &&
      (user.username === DEV_CONTROL_ACCOUNT.username ||
        (primaryEmail?.verification?.status === "verified" &&
          primaryEmail.emailAddress.toLowerCase() ===
            DEV_CONTROL_ACCOUNT.email)),
    );

  if (!isLoaded || !userLoaded || !userId) return <>{children}</>;

  const fullName =
    user?.fullName ??
    [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const clerk: ClerkProfile = {
    clerkUserId: userId,
    displayName:
      fullName ||
      user?.username ||
      MASTER_USER_DEFAULTS.account.clerk.displayName,
    username: user?.username ?? null,
    avatarUrl: user?.imageUrl ?? null,
    dateJoined: user?.createdAt ? user.createdAt.getTime() : null,
  };

  return (
    <MasterUserSession
      key={userId}
      clerk={clerk}
      canUseDevControls={canUseDevControls}
      listBackgroundFiles={listBackgroundFiles}
    >
      {children}
    </MasterUserSession>
  );
}

/** Keep authenticated pages gated while public routes remain accessible. */
export function MasterUserGate({ children }: { children: ReactNode }) {
  const { isLoaded, userId } = useAuth();
  const state = useContext(MasterUserContext);
  const pathname = usePathname();

  if (!isLoaded || (userId && !state)) {
    const destination = pathname && APP_LOADING_SCREEN.destinations[pathname];
    return (
      <div className="learning-app h-dvh bg-background text-foreground">
        <LoadingScreen
          message={
            destination
              ? `Loading ${destination}…`
              : APP_LOADING_SCREEN.fallbackMessage
          }
        />
      </div>
    );
  }
  return state ? (
    <Fragment key={state.devControls?.resetVersion ?? 0}>{children}</Fragment>
  ) : null;
}

/** Own the session data and apply course and stack mutations atomically. */
function MasterUserSession({
  clerk,
  canUseDevControls,
  listBackgroundFiles,
  children,
}: {
  clerk: ClerkProfile;
  canUseDevControls: boolean;
  listBackgroundFiles: ListBackgroundFiles;
  children: ReactNode;
}) {
  const clerkUserId = clerk.clerkUserId;
  const [session, setSession] = useState(() => ({
    masterUser: getInitialUser(clerk),
    shopTransaction: null as ShopTransactionResult | null,
  }));
  const { masterUser: savedUser, shopTransaction } = session;
  /** Clerk identity details follow the latest account snapshot on every render. */
  const masterUser = { ...savedUser, clerk };
  const [resetVersion, setResetVersion] = useState(0);
  const [dashboardModesUnlocked, setDashboardModesUnlocked] = useState(false);
  const [courseLoading, setCourseLoading] = useState(false);
  const nextStackNumber = useRef(1);
  const nextTransactionNumber = useRef(1);
  const courseLoadTimer = useRef(0);

  /** Save only the approved development balance and entitlement fields. */
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const { lives, gems, nextHeartAt, isPremium, proExpiresAt } = savedUser;
    try {
      window.localStorage.setItem(
        `${HEART_ECONOMY_STORAGE_KEY}:${clerkUserId}`,
        JSON.stringify({ lives, gems, nextHeartAt, isPremium, proExpiresAt }),
      );
    } catch {
      // The active in-memory balance remains usable if browser storage is unavailable.
    }
  }, [clerkUserId, savedUser]);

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

  /** Cancel a pending course switch when the session unmounts. */
  useEffect(
    () => () => {
      window.clearTimeout(courseLoadTimer.current);
    },
    [],
  );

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
  function runShopTransaction(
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
        shopTransaction: { id, success: updated !== null },
      };
    });
    return id;
  }

  function purchaseCredits(quantity: number) {
    return runShopTransaction((current) => {
      if (!SHOP_CREDIT_BUNDLES.some((bundle) => bundle === quantity))
        return null;
      const balanceMinor = current.credits.balanceMinor + quantity * 100;
      if (!Number.isSafeInteger(balanceMinor)) return null;
      return { ...current, credits: { balanceMinor } };
    });
  }

  function purchaseShopOrder(
    order: ShopOrder,
    method: ShopPaymentMethod = "cash",
  ) {
    const now = Date.now();
    return runShopTransaction((current) => {
      const details = getShopOrderDetails(order, method);
      if (
        !details ||
        (order.kind === "pro" && current.isPremium) ||
        (order.kind === "pathways" && current.hasPathways)
      )
        return null;
      const cost = details.totalPence;
      if (method === "credits" && current.credits.balanceMinor < cost)
        return null;
      const gems = current.gems + (order.kind === "gems" ? order.gems : 0);
      if (!Number.isSafeInteger(gems)) return null;
      const expiry = new Date(now);
      if (order.kind === "pro") {
        if (order.plan === "monthly") expiry.setMonth(expiry.getMonth() + 1);
        else expiry.setFullYear(expiry.getFullYear() + 1);
      }
      return {
        ...current,
        credits:
          method === "credits"
            ? { balanceMinor: current.credits.balanceMinor - cost }
            : current.credits,
        gems,
        isPremium: current.isPremium || order.kind === "pro",
        hasPathways: current.hasPathways || order.kind === "pathways",
        proExpiresAt:
          order.kind === "pro" ? expiry.getTime() : current.proExpiresAt,
        nextHeartAt: order.kind === "pro" ? null : current.nextHeartAt,
      };
    });
  }

  /** Add the course's starter words to its Main stack without changing lesson progress. */
  function loadDevWords(courseId: string) {
    setMasterUser((current) => {
      const course = current.courses.find((item) => item.courseId === courseId);
      if (!course) return current;

      const existing = new Set(
        course.mainStack.entries.map(({ wordId }) => wordId),
      );
      const words = getLocalWordBank(course.language)
        .slice(0, DEV_CONTROL_AMOUNTS.seedWords)
        .filter(({ wordId }) => !existing.has(wordId))
        .map(({ wordId, meanings }) => ({
          wordId,
          meaningIds: meanings.map(({ id }) => id),
        }));
      if (words.length === 0) return current;

      const entries = [...course.mainStack.entries, ...words];
      return {
        ...current,
        courses: current.courses.map((item) =>
          item === course
            ? {
                ...item,
                mainStack: {
                  ...item.mainStack,
                  entries,
                  stackSize: entries.length,
                },
              }
            : item,
        ),
      };
    });
  }

  /** Reset or grant development data without recording real purchases. */
  const devControls: DevControls | null =
    canUseDevControls && process.env.NODE_ENV === "development"
      ? {
          resetVersion,
          dashboardModesUnlocked,
          toggleDashboardModesUnlocked: () =>
            setDashboardModesUnlocked((current) => !current),
          loadWords: loadDevWords,
          reset: () => {
            setSession({
              masterUser: createMasterUser(clerk),
              shopTransaction: null,
            });
            setDashboardModesUnlocked(false);
            setResetVersion((version) => version + 1);
          },
          clearHearts: () => {
            const now = Date.now();
            setMasterUser((current) => {
              const user = refreshHearts(current, now);
              return refreshHearts(
                { ...user, lives: 0, nextHeartAt: null },
                now,
              );
            });
          },
          clearGems: () =>
            setMasterUser((current) =>
              current.gems === 0 ? current : { ...current, gems: 0 },
            ),
          maxHearts: () =>
            setMasterUser((current) => ({
              ...current,
              lives: SHOP_HEART_REFILL.fullLives,
              nextHeartAt: null,
            })),
          addGems: () =>
            setMasterUser((current) => {
              const gems = current.gems + DEV_CONTROL_AMOUNTS.gems;
              return Number.isSafeInteger(gems)
                ? { ...current, gems }
                : current;
            }),
          addCredits: () =>
            setMasterUser((current) => {
              const balanceMinor =
                current.credits.balanceMinor +
                DEV_CONTROL_AMOUNTS.credits * 100;
              return Number.isSafeInteger(balanceMinor)
                ? { ...current, credits: { balanceMinor } }
                : current;
            }),
        }
      : null;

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

  /** Show the shared loading screen, then apply the pending course switch. */
  function selectCourse(courseId: string) {
    if (
      courseLoadTimer.current ||
      applyCourseSelection(masterUser, courseId) === masterUser
    ) {
      return;
    }

    setCourseLoading(true);
    courseLoadTimer.current = window.setTimeout(() => {
      courseLoadTimer.current = 0;
      setMasterUser((current) => applyCourseSelection(current, courseId));
      setCourseLoading(false);
    }, COURSE_SWITCH_LOADING.delayMs);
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

  /** Record sequential Journey completion or an explicitly skipped scene prefix. */
  function completeJourneyCheckpoint(
    courseId: string,
    checkpoint: number,
    action: JourneyCheckpointAction = "complete",
  ) {
    setMasterUser((current) => {
      const course = current.courses.find((item) => item.courseId === courseId);
      if (!course || !Number.isSafeInteger(checkpoint) || checkpoint < 1) {
        return current;
      }

      const completed = course.progress.highestJourneyCheckpoint ?? 0;
      if (action !== "scene-shortcut" && checkpoint > completed + 1)
        return current;
      if (action !== "complete" && checkpoint <= completed) return current;

      const previousStars = course.progress.journeyCheckpointStars;
      const earnedStars: JourneyCheckpointStars = action === "complete" ? 3 : 1;
      if ((previousStars?.[checkpoint] ?? 0) >= earnedStars) return current;

      const journeyCheckpointStars = { ...previousStars };
      const first = action === "scene-shortcut" ? completed + 1 : checkpoint;
      for (let number = first; number < checkpoint; number++) {
        journeyCheckpointStars[number] ??= 1;
      }
      journeyCheckpointStars[checkpoint] = earnedStars;

      return {
        ...current,
        courses: current.courses.map((item) =>
          item === course
            ? {
                ...item,
                progress: {
                  ...item.progress,
                  highestJourneyCheckpoint: Math.max(completed, checkpoint),
                  journeyCheckpointStars,
                },
              }
            : item,
        ),
      };
    });
  }

  /** Release the next lesson and add clean quiz results in one course update. */
  function completeNumeracyLesson(
    courseId: string,
    categoryId: NumeracyCategory["id"],
    lesson: number,
    entries: readonly WordStackEntry[],
  ) {
    completeClassroomLesson("numeracy", courseId, categoryId, lesson, entries);
  }

  function completeSyntaxLesson(
    courseId: string,
    categoryId: SyntaxCategory["id"],
    lesson: number,
    entries: readonly WordStackEntry[],
  ) {
    completeClassroomLesson("syntax", courseId, categoryId, lesson, entries);
  }

  /** Enforce lesson order and record clean quiz results for the active course. */
  function completeClassroomLesson(
    track: "numeracy" | "syntax",
    courseId: string,
    categoryId: NumeracyCategory["id"] | SyntaxCategory["id"],
    lesson: number,
    entries: readonly WordStackEntry[],
  ) {
    const categories =
      track === "numeracy" ? NUMERACY_SUBCATEGORIES : SYNTAX_CATEGORIES;
    const category = categories.find(({ id }) => id === categoryId);
    if (
      !category ||
      !Number.isSafeInteger(lesson) ||
      lesson < 0 ||
      lesson >= category.lessons.length
    )
      return;

    setMasterUser((current) => {
      const course = current.courses.find((item) => item.courseId === courseId);
      if (!course) return current;

      const trackProgress:
        Partial<Record<typeof categoryId, number>> | undefined =
        course.progress[track];
      const completed = trackProgress?.[categoryId] ?? 0;
      if (lesson > completed) return current;

      const mainStack = entries.reduce(appendLearnedWord, course.mainStack);
      const nextCompleted = Math.max(completed, lesson + 1);
      if (nextCompleted === completed && mainStack === course.mainStack)
        return current;

      const updatedCourse = {
        ...course,
        mainStack,
        progress: {
          ...course.progress,
          [track]: {
            ...trackProgress,
            [categoryId]: nextCompleted,
          },
        },
      };
      return {
        ...current,
        courses: current.courses.map((item) =>
          item === course ? updatedCourse : item,
        ),
        progress: {
          ...current.progress,
          wordsLearned:
            current.progress.wordsLearned +
            mainStack.stackSize -
            course.mainStack.stackSize,
        },
      };
    });
  }

  /** Unlock a word already known by the learner without completing a checkpoint. */
  function unlockJourneyWord(courseId: string, entry: WordStackEntry) {
    setMasterUser((current) => {
      const course = current.courses.find((item) => item.courseId === courseId);
      if (!course) return current;

      const mainStack = appendLearnedWord(course.mainStack, entry);
      if (mainStack === course.mainStack) return current;

      return {
        ...current,
        courses: current.courses.map((item) =>
          item === course ? { ...item, mainStack } : item,
        ),
        progress: {
          ...current.progress,
          wordsLearned: current.progress.wordsLearned + 1,
        },
      };
    });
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

      const mainStack =
        course && learnedEntry
          ? appendLearnedWord(course.mainStack, learnedEntry)
          : course?.mainStack;
      const newlyLearned = mainStack !== course?.mainStack;
      const courses = current.courses.map((item) => {
        if (item !== course || !mainStack) return item;
        return {
          ...item,
          enrolled: true,
          onboarding: { assessedLevel: training.level },
          mainStack,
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
        devControls,
        shopTransaction,
        listBackgroundFiles,
        purchaseCredits,
        purchaseShopOrder,
        loseHeart,
        purchaseHearts,
        addCourse,
        removeCourse,
        selectCourse,
        createStack,
        updateStack,
        deleteStack,
        completeJourneyCheckpoint,
        unlockJourneyWord,
        completeNumeracyLesson,
        completeSyntaxLesson,
        updateTraining,
      }}
    >
      {children}
      {courseLoading && (
        <div className="learning-app fixed inset-0 z-[150] bg-background text-foreground">
          <LoadingScreen message={COURSE_SWITCH_LOADING.message} />
        </div>
      )}
    </MasterUserContext.Provider>
  );
}

/** Access the signed-in user's shared data from a learning screen. */
export function useMasterUser() {
  const state = useContext(MasterUserContext);
  if (!state) throw new Error("Master user data requires MasterUserProvider.");
  return state;
}
