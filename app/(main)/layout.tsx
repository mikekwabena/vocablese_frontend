"use client";

import { useState } from "react";
import {
  LearningLanguagesProvider,
  LearningStatus,
} from "@/components/feed-wrapper";
import { MobileHeader } from "@/components/navigation/mobile-header";
import { Sidebar } from "@/components/navigation/sidebar";
import { SectionNavigationProvider } from "@/components/navigation/sidebarItem";
import { Topbar } from "@/components/navigation/topbar";
import {
  PageTitleProvider,
  usePageTitle,
} from "@/components/ui/page-top-bar-context";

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
      className="learning-app min-h-dvh bg-background text-foreground [--app-sidebar-width:288px] data-[sidebar-collapsed=true]:[--app-sidebar-width:72px]"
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

      <main className="max-lg:pt-12 lg:pt-20 h-full flex justify-end">
        <div className="w-full lg:pl-[var(--app-sidebar-width)]">
          {children}
        </div>
      </main>
    </div>
  );
};

const MainLayout = ({ children }: Props) => (
  <PageTitleProvider>
    <LearningLanguagesProvider>
      <SectionNavigationProvider>
        <MainLayoutContent>{children}</MainLayoutContent>
      </SectionNavigationProvider>
    </LearningLanguagesProvider>
  </PageTitleProvider>
);

export default MainLayout;
