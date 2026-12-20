"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  CARD_MATCHER_GAME_WORDS,
  CARD_MATCHER_NEW_WORD_SHARE,
  GAME_STRIKES_PER_LIFE,
} from "@/app/constants/game-constants";
import type {
  GameSession,
  WordStack,
  WordStackEntry,
} from "@/app/types/global.types";
import { useMasterUser } from "@/app/providers/master-user-provider";

/** Shared game lifecycle and penalties exposed to individual modes. */
type GameIdentity = Pick<GameSession, "mode" | "difficulty" | "courseId">;
type GameSystem = {
  session: GameSession | null;
  immersive: boolean;
  canPlay: boolean;
  prepareGame: (identity: GameIdentity) => void;
  recordTouch: () => void;
  recordMistake: () => void;
  recordRestart: () => void;
  quitGame: () => void;
  setStatus: (status: GameSession["status"]) => void;
  setImmersive: (immersive: boolean) => void;
  /** Build the game's word subset from a stack without changing the stack. */
  selectGameWords: (stack: WordStack) => WordStackEntry[];
};

/** Shuffle a copy of the entries so the source stack order is never changed. */
function shuffleEntries<T>(entries: readonly T[]): T[] {
  const order = [...entries];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  return order;
}

/**
 * Pick the most relevant words for one game from a stack without changing it.
 * New words are the latest additions at the end of the stack. The rest of the
 * selection holds weak words from the start of the stack, the oldest words,
 * which stand in for the lowest-accuracy words until those are tracked. The
 * returned copy is shuffled so the order of the game is never the same.
 */
function selectGameWords(stack: WordStack): WordStackEntry[] {
  const entries = stack.entries;
  if (entries.length <= CARD_MATCHER_GAME_WORDS) {
    return shuffleEntries(entries);
  }

  const newCount = Math.round(
    CARD_MATCHER_GAME_WORDS * CARD_MATCHER_NEW_WORD_SHARE,
  );
  const weakCount = CARD_MATCHER_GAME_WORDS - newCount;
  return shuffleEntries([
    ...entries.slice(entries.length - newCount),
    ...entries.slice(0, weakCount),
  ]);
}

const GameSystemContext = createContext<GameSystem | null>(null);

/** Own session-level rules while the master user owns the heart balance. */
export function GameSystemProvider({ children }: { children: ReactNode }) {
  const { masterUser, loseHeart } = useMasterUser();
  const [activeSession, setActiveSession] = useState<GameSession | null>(null);
  /** Hide the app chrome while a game is loading or in session. */
  const [immersive, setImmersive] = useState(false);
  const canPlay = masterUser.isPremium || masterUser.lives > 0;
  const unfinished =
    activeSession?.status === "in-progress" ||
    activeSession?.status === "round-complete";
  const ready = activeSession?.status === "ready";
  const session =
    activeSession && !canPlay && (ready || unfinished)
      ? { ...activeSession, status: "hearts-depleted" as const }
      : activeSession;

  /** Prepare a fresh board and capture the difficulty's strike threshold. */
  function prepareGame(identity: GameIdentity) {
    if (!canPlay) return;
    setActiveSession({
      ...identity,
      gameId: crypto.randomUUID(),
      status: "ready",
      lives: {
        strikes: 0,
        strikesPerLife: GAME_STRIKES_PER_LIFE[identity.difficulty],
        livesLost: 0,
      },
    });
  }

  /** Start gameplay only after the mode accepts its first touch. */
  function recordTouch() {
    if (!canPlay || !ready) return;
    setStatus("in-progress");
  }

  /** Count mistakes and deduct a heart when the configured threshold is met. */
  function recordMistake() {
    if (!activeSession || !canPlay || activeSession.status !== "in-progress")
      return;
    const { strikes, strikesPerLife } = activeSession.lives;
    const deduct = strikes + 1 >= strikesPerLife;
    if (deduct && !masterUser.isPremium) loseHeart();
    setActiveSession(
      (current) =>
        current && {
          ...current,
          lives: {
            ...current.lives,
            strikes: deduct ? 0 : strikes + 1,
            livesLost:
              current.lives.livesLost + Number(deduct && !masterUser.isPremium),
          },
        },
    );
  }

  function setStatus(status: GameSession["status"]) {
    setActiveSession((current) => current && { ...current, status });
  }

  function recordRestart() {
    if (unfinished && canPlay && !masterUser.isPremium) loseHeart();
  }

  function quitGame() {
    if (!ready && !unfinished) return;
    if (unfinished && canPlay && !masterUser.isPremium) loseHeart();
    setStatus(ready || canPlay ? "abandoned" : "failed");
  }

  return (
    <GameSystemContext.Provider
      value={{
        session,
        immersive,
        canPlay,
        prepareGame,
        recordTouch,
        recordMistake,
        recordRestart,
        quitGame,
        setStatus,
        setImmersive,
        selectGameWords,
      }}
    >
      {children}
    </GameSystemContext.Provider>
  );
}

export function useGameSystem() {
  const system = useContext(GameSystemContext);
  if (!system) throw new Error("Gameplay requires GameSystemProvider.");
  return system;
}
