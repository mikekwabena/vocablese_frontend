"use client";

import { useState } from "react";
import {
  MasterUserGate,
  useMasterUser,
} from "@/app/providers/master-user-provider";
import { DEV_CONTROL_AMOUNTS } from "@/app/constants/modes-constants";
import { Button } from "@/components/ui/button";
import { GameSystemProvider } from "@/app/providers/game-system-provider";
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

const MainLayoutContent = ({ children }: Props) => {
  const { title, actions } = usePageTitle();
  const { devControls } = useMasterUser();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [devOpen, setDevOpen] = useState(false);
  const learningStatus = <LearningStatus />;
  const devToggle = devControls
    ? { open: devOpen, toggle: () => setDevOpen((open) => !open) }
    : undefined;

  return (
    <div
      data-sidebar-collapsed={sidebarCollapsed}
      className="learning-app min-h-dvh bg-background text-foreground [--app-sidebar-width:288px] data-[sidebar-collapsed=true]:[--app-sidebar-width:72px] lg:pt-20"
    >
      <MobileHeader status={learningStatus} devToggle={devToggle} />
      <Topbar
        title={title}
        actions={
          <>
            {actions}
            <div className="ml-auto min-w-0 xl:hidden">{learningStatus}</div>
          </>
        }
        className="hidden lg:left-[var(--app-sidebar-width)] lg:flex"
      />
      <Sidebar
        className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[var(--app-sidebar-width)]"
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((collapsed) => !collapsed)}
        devToggle={devToggle}
      />

      <main className="learning-main-scroll h-full max-lg:pt-12 lg:h-[calc(100dvh-5rem)] lg:overflow-y-auto">
        <div className="min-h-[calc(100dvh-3rem)] w-full bg-background lg:min-h-full lg:pl-[var(--app-sidebar-width)]">
          {children}
        </div>
      </main>
      {devControls && devOpen && (
        <section
          id="dev-control-window"
          aria-label="Development controls"
          className="fixed inset-x-0 bottom-0 z-40 flex min-h-[28dvh] items-end border-t border-border bg-card/95 p-4 shadow-lg sm:p-6 lg:left-[var(--app-sidebar-width)]"
        >
          <div className="grid w-full max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <Button
              variant="learningAction"
              type="button"
              className="h-auto min-h-12 text-center"
              onClick={devControls.reset}
            >
              Reset State of App
            </Button>
            <Button
              variant="learningAction"
              type="button"
              className="h-auto min-h-12"
              onClick={devControls.maxHearts}
            >
              Max Hearts
            </Button>
            <Button
              variant="learningAction"
              type="button"
              className="h-auto min-h-12"
              onClick={devControls.addGems}
            >
              {DEV_CONTROL_AMOUNTS.gems.toLocaleString("en-GB")} Gems
            </Button>
            <Button
              variant="learningAction"
              type="button"
              className="h-auto min-h-12"
              onClick={devControls.addCredits}
            >
              £{DEV_CONTROL_AMOUNTS.credits} credit
            </Button>
            <Button
              variant="learningAction"
              type="button"
              className="h-auto min-h-12 text-center"
              onClick={devControls.clearBalances}
            >
              Clear
            </Button>
          </div>
        </section>
      )}
    </div>
  );
};

const MainLayout = ({ children }: Props) => (
  <MasterUserGate>
    <GameSystemProvider>
      <PageTitleProvider>
        <SectionNavigationProvider>
          <MainLayoutContent>{children}</MainLayoutContent>
        </SectionNavigationProvider>
      </PageTitleProvider>
    </GameSystemProvider>
  </MasterUserGate>
);

export default MainLayout;
