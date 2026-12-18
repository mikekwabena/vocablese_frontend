"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { GAME_STRIKES_PER_LIFE } from "@/app/constants/game-constants";
import type { GameSession } from "@/app/types/global.types";
import { useMasterUser } from "@/app/providers/master-user-provider";

/** Shared game lifecycle and penalties exposed to individual modes. */
type GameIdentity = Pick<GameSession, "mode" | "difficulty" | "courseId">;
type GameSystem = {
  session: GameSession | null;
  canPlay: boolean;
  startGame: (identity: GameIdentity) => void;
  recordMistake: () => void;
  recordRestart: () => void;
  quitGame: () => void;
  setStatus: (status: GameSession["status"]) => void;
};

const GameSystemContext = createContext<GameSystem | null>(null);

/** Own session-level rules while the master user owns the heart balance. */
export function GameSystemProvider({ children }: { children: ReactNode }) {
  const { masterUser, loseHeart } = useMasterUser();
  const [activeSession, setActiveSession] = useState<GameSession | null>(null);
  const canPlay = masterUser.isPremium || masterUser.lives > 0;
  const unfinished =
    activeSession?.status === "in-progress" ||
    activeSession?.status === "round-complete";
  const session =
    activeSession && !canPlay && unfinished
      ? { ...activeSession, status: "hearts-depleted" as const }
      : activeSession;

  /** Start a fresh run and capture the difficulty's strike threshold. */
  function startGame(identity: GameIdentity) {
    if (!canPlay) return;
    setActiveSession({
      ...identity,
      gameId: crypto.randomUUID(),
      status: "in-progress",
      lives: {
        strikes: 0,
        strikesPerLife: GAME_STRIKES_PER_LIFE[identity.difficulty],
        livesLost: 0,
      },
    });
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
    if (!unfinished) return;
    if (canPlay && !masterUser.isPremium) loseHeart();
    setStatus(canPlay ? "abandoned" : "failed");
  }

  return (
    <GameSystemContext.Provider
      value={{
        session,
        canPlay,
        startGame,
        recordMistake,
        recordRestart,
        quitGame,
        setStatus,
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
