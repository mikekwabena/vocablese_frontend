"use client";

import { useEffect, useRef, useState } from "react";
import {
  MasterUserGate,
  useMasterUser,
} from "@/app/providers/master-user-provider";
import {
  DEV_CONTROL_AMOUNTS,
  DEV_WINDOW_OPACITY,
} from "@/app/constants/modes-constants";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import { getLocalWordBank } from "@/app/constants/game-constants";
import { ENGLISH_ABBREVIATION } from "@/app/constants/languages-map";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import type { WordStack } from "@/app/types/global.types";
import { Button } from "@/components/ui/button";
import {
  GameSystemProvider,
  useGameSystem,
} from "@/app/providers/game-system-provider";
import { DashboardSceneProvider } from "@/app/providers/dashboard-scene-provider";
import { DashboardSceneControls } from "@/components/dashboard/dashboard-scene-controls";
import { DashboardPageBackgroundControls } from "@/components/dashboard/dashboard-page-background-controls";
import { LearningStatus } from "@/components/feed-wrapper";
import { MobileHeader } from "@/components/navigation/mobile-header";
import { Sidebar } from "@/components/navigation/sidebar";
import { SectionNavigationProvider } from "@/app/providers/section-navigation-provider";
import { Topbar } from "@/components/navigation/topbar";
import {
  PageTitleProvider,
  usePageTitle,
} from "@/app/providers/page-title-provider";

type Props = {
  children: React.ReactNode;
};

type DevControls = NonNullable<ReturnType<typeof useMasterUser>["devControls"]>;

function capitalize(value: string) {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

/** Resolve a stack's entries into English and translation rows for the viewer. */
function getDevStackRows(stack: WordStack) {
  const vocabulary = new Map(
    getLocalWordBank(stack.languages[0]).map((word) => [word.wordId, word]),
  );
  const rows: { id: string; en: string; translation: string }[] = [];
  for (const { wordId, meaningIds } of stack.entries) {
    const word = vocabulary.get(wordId);
    if (!word) continue;
    for (const meaningId of meaningIds) {
      const meaning = word.meanings.find(({ id }) => id === meaningId);
      if (!meaning) continue;
      rows.push({
        id: `${wordId}-${meaningId}`,
        en: meaning.en,
        translation: meaning.translation,
      });
    }
  }
  return rows;
}

/** Development flyout: balance actions and a viewer for the loaded stack. */
function DevControlWindow({
  devControls,
  immersive,
  devWindowOpacity,
  onDevWindowOpacityChange,
  topNavHidden,
  onTopNavHiddenChange,
}: {
  devControls: DevControls;
  immersive: boolean;
  devWindowOpacity: number;
  onDevWindowOpacityChange: (opacity: number) => void;
  topNavHidden: boolean;
  onTopNavHiddenChange: (hidden: boolean) => void;
}) {
  const { masterUser } = useMasterUser();
  const { active } = useLearningLanguages();
  const [stackId, setStackId] = useState("");
  const panelRef = useRef<HTMLElement>(null);
  const course = masterUser.courses.find(
    ({ courseId }) => courseId === active.code,
  );
  const stacks = course ? [course.mainStack, ...course.customStacks] : [];
  const stack = stacks.find(({ id }) => id === stackId) ?? stacks[0];
  const rows = stack ? getDevStackRows(stack) : [];

  useEffect(() => {
    panelRef.current?.style.setProperty(
      "--dev-window-opacity",
      `${devWindowOpacity}%`,
    );
  }, [devWindowOpacity]);

  return (
    <section
      id="dev-control-window"
      ref={panelRef}
      aria-label="Development controls"
      className={`fixed inset-y-0 right-0 left-0 z-40 overflow-y-auto border-l border-border p-4 shadow-lg sm:p-6 ${STYLING_CLASSES.devWindowSurface} ${STYLING_CLASSES.devWindowTheme} ${immersive ? "lg:left-0" : "lg:left-[var(--app-sidebar-width)]"}`}
    >
      <div className="mx-auto grid max-w-6xl gap-6 lg:h-full lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <div className="grid content-start gap-3">
          <section
            aria-label="Dev window opacity"
            className="grid gap-1 rounded-xl border border-[color:var(--mode-border)] bg-card p-3"
          >
            <label
              htmlFor="dev-window-opacity"
              className="flex items-center justify-between gap-2 text-sm font-bold"
            >
              Dev window opacity
              <span className="tabular-nums">{devWindowOpacity}%</span>
            </label>
            <input
              id="dev-window-opacity"
              type="range"
              min={DEV_WINDOW_OPACITY.min}
              max={DEV_WINDOW_OPACITY.max}
              step={DEV_WINDOW_OPACITY.step}
              value={devWindowOpacity}
              onChange={(event) =>
                onDevWindowOpacityChange(Number(event.target.value))
              }
              className="w-full cursor-pointer accent-[var(--mode-action)]"
            />
          </section>
          <Button
            variant="learningAction"
            type="button"
            className="h-auto min-h-14 justify-start text-left"
            onClick={devControls.addCredits}
          >
            £{DEV_CONTROL_AMOUNTS.credits} credit
          </Button>
          <Button
            variant="learningAction"
            type="button"
            className="h-auto min-h-14 justify-start text-left"
            onClick={devControls.addGems}
          >
            {DEV_CONTROL_AMOUNTS.gems.toLocaleString("en-GB")} Gems
          </Button>
          <Button
            variant="learningAction"
            type="button"
            className="h-auto min-h-14 justify-start text-left"
            onClick={devControls.maxHearts}
          >
            Max Hearts
          </Button>
          <Button
            variant="learningAction"
            type="button"
            className="h-auto min-h-14 justify-start text-left"
            onClick={devControls.reset}
          >
            Reset State of App
          </Button>
        </div>

        <div className="flex min-h-0 flex-col items-center gap-4 border-t border-[color:var(--mode-border)] pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <label htmlFor="dev-stack-select" className="sr-only">
            Stack
          </label>
          <select
            id="dev-stack-select"
            value={stack?.id ?? ""}
            onChange={(event) => setStackId(event.target.value)}
            className="h-14 w-full max-w-xl rounded-2xl border-2 border-[color:var(--mode-action)] bg-card px-4 text-center text-lg font-extrabold text-[color:var(--mode-action)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {stacks.length === 0 && <option value="">No stacks</option>}
            {stacks.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          <div className="flex min-h-0 w-full max-w-xl flex-1 flex-col rounded-2xl border-2 border-[color:var(--mode-action)] bg-card p-4">
            <div className="grid grid-cols-2 gap-4 border-b-2 border-[color:var(--mode-action)] pb-2 text-base font-extrabold">
              <span>{capitalize(ENGLISH_ABBREVIATION)}</span>
              <span>{capitalize(active.abbreviation)}</span>
            </div>
            <ul
              aria-label="Loaded stack words"
              className="scrollbar-hide mt-2 min-h-0 flex-1 overflow-y-auto"
            >
              {rows.map((row) => (
                <li
                  key={row.id}
                  className="grid grid-cols-2 gap-4 px-1 py-2 text-base font-semibold"
                >
                  <span className="wrap-anywhere">{row.en}</span>
                  <span className="wrap-anywhere">{row.translation}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-4 border-t border-[color:var(--mode-border)] pt-4 lg:col-span-2">
          <DashboardSceneControls
            topNavHidden={topNavHidden}
            onTopNavHiddenChange={onTopNavHiddenChange}
          />
          <DashboardPageBackgroundControls />
        </div>
      </div>
    </section>
  );
}

const MainLayoutContent = ({ children }: Props) => {
  const { title, actions } = usePageTitle();
  const { devControls } = useMasterUser();
  const { immersive } = useGameSystem();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [devOpen, setDevOpen] = useState(false);
  const [topNavHidden, setTopNavHidden] = useState(true);
  const [devWindowOpacity, setDevWindowOpacity] = useState<number>(
    DEV_WINDOW_OPACITY.default,
  );
  const learningStatus = <LearningStatus />;
  const devToggle = devControls
    ? { open: devOpen, toggle: () => setDevOpen((open) => !open) }
    : undefined;

  return (
    <div
      data-sidebar-collapsed={sidebarCollapsed}
      data-immersive={immersive}
      className={`learning-app min-h-dvh bg-background text-foreground [--app-sidebar-width:288px] data-[sidebar-collapsed=true]:[--app-sidebar-width:72px] lg:pt-[var(--app-header-height)] ${immersive ? "[--app-header-height:0rem]" : topNavHidden ? "[--app-header-height:3rem] lg:[--app-header-height:0rem]" : "[--app-header-height:3rem] lg:[--app-header-height:5rem]"}`}
    >
      {!immersive && (
        <>
          <MobileHeader status={learningStatus} devToggle={devToggle} />
          {!topNavHidden && (
            <Topbar
              title={title}
              actions={
                <>
                  {actions}
                  <div className="ml-auto min-w-0 xl:hidden">
                    {learningStatus}
                  </div>
                </>
              }
              className="hidden lg:left-[var(--app-sidebar-width)] lg:flex"
            />
          )}
          <Sidebar
            className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[var(--app-sidebar-width)]"
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed((collapsed) => !collapsed)}
            devToggle={devToggle}
          />
        </>
      )}

      <main
        className={
          immersive
            ? "learning-main-scroll h-dvh overflow-hidden"
            : "learning-main-scroll h-full max-lg:pt-[var(--app-header-height)] lg:h-[calc(100dvh-var(--app-header-height))] lg:overflow-hidden"
        }
      >
        <div
          className={
            immersive
              ? "h-full w-full bg-background"
              : "min-h-[calc(100dvh-var(--app-header-height))] w-full bg-background lg:min-h-full lg:pl-[var(--app-sidebar-width)]"
          }
        >
          {children}
        </div>
      </main>
      {devControls && devOpen && (
        <DevControlWindow
          devControls={devControls}
          immersive={immersive}
          devWindowOpacity={devWindowOpacity}
          onDevWindowOpacityChange={setDevWindowOpacity}
          topNavHidden={topNavHidden}
          onTopNavHiddenChange={setTopNavHidden}
        />
      )}
    </div>
  );
};

const MainLayout = ({ children }: Props) => (
  <MasterUserGate>
    <GameSystemProvider>
      <PageTitleProvider>
        <SectionNavigationProvider>
          <DashboardSceneProvider>
            <MainLayoutContent>{children}</MainLayoutContent>
          </DashboardSceneProvider>
        </SectionNavigationProvider>
      </PageTitleProvider>
    </GameSystemProvider>
  </MasterUserGate>
);

export default MainLayout;
