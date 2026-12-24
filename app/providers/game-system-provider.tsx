"use client";

import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import {
  CARD_MATCHER_GAME_WORDS,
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
  illegalExits: readonly GameSession[];
  historyExitGameId: string | null;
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
 * Pick the words for one game from a stack without changing it. The stack is
 * ordered oldest to newest, so the latest words sit at the end of the list.
 * Weak-word ranking arrives with performance tracking; until then the game
 * uses the latest words only. The returned copy is shuffled so the order of
 * the game is never the same.
 */
function selectGameWords(stack: WordStack): WordStackEntry[] {
  return shuffleEntries(stack.entries.slice(-CARD_MATCHER_GAME_WORDS));
}

const GameSystemContext = createContext<GameSystem | null>(null);

/** Own session-level rules while the master user owns the heart balance. */
export function GameSystemProvider({ children }: { children: ReactNode }) {
  const { masterUser, loseHeart } = useMasterUser();
  const [activeSession, setActiveSession] = useState<GameSession | null>(null);
  const [illegalExits, setIllegalExits] = useState<GameSession[]>([]);
  const [historyExitGameId, setHistoryExitGameId] = useState<string | null>(
    null,
  );
  const endedGameId = useRef<string | null>(null);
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
    if (
      !activeSession ||
      (!ready && !unfinished) ||
      endedGameId.current === activeSession.gameId
    )
      return;
    endedGameId.current = activeSession.gameId;
    if (unfinished && canPlay && !masterUser.isPremium) loseHeart();
    setStatus(ready || canPlay ? "abandoned" : "failed");
  }

  /** Close an active run before browser history navigation replaces its board. */
  const handleHistoryExit = useEffectEvent(() => {
    if (
      !activeSession ||
      (!ready && !unfinished) ||
      endedGameId.current === activeSession.gameId
    )
      return;

    endedGameId.current = activeSession.gameId;
    const livesLost = Number(unfinished && canPlay && !masterUser.isPremium);
    const endedSession: GameSession = {
      ...activeSession,
      status: ready || canPlay ? "abandoned" : "failed",
      lives: {
        ...activeSession.lives,
        livesLost: activeSession.lives.livesLost + livesLost,
      },
      ...(unfinished && {
        exit: {
          reason: "illegal-exit",
          source: "browser-history",
          occurredAt: Date.now(),
          livesLost,
        },
      }),
    };

    // Commit the penalty and close the board before the router handles traversal.
    flushSync(() => {
      if (livesLost) loseHeart();
      setActiveSession(endedSession);
      if (unfinished) setIllegalExits((current) => [...current, endedSession]);
      setHistoryExitGameId(endedSession.gameId);
      setImmersive(false);
    });
  });

  useEffect(() => {
    function onPopState() {
      handleHistoryExit();
    }

    window.addEventListener("popstate", onPopState, true);
    return () => window.removeEventListener("popstate", onPopState, true);
  }, []);

  return (
    <GameSystemContext.Provider
      value={{
        session,
        illegalExits,
        historyExitGameId,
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
