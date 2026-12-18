"use client";

import { useState } from "react";
import { MasterUserGate } from "@/app/providers/master-user-provider";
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const learningStatus = <LearningStatus />;

  return (
    <div
      data-sidebar-collapsed={sidebarCollapsed}
      className="learning-app min-h-dvh bg-background text-foreground [--app-sidebar-width:288px] data-[sidebar-collapsed=true]:[--app-sidebar-width:72px] lg:pt-20"
    >
      <MobileHeader status={learningStatus} />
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
      />

      <main className="learning-main-scroll h-full max-lg:pt-12 lg:h-[calc(100dvh-5rem)] lg:overflow-y-auto">
        <div className="min-h-[calc(100dvh-3rem)] w-full bg-background lg:min-h-full lg:pl-[var(--app-sidebar-width)]">
          {children}
        </div>
      </main>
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
