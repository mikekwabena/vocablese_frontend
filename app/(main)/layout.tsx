"use client";

import { Suspense, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  DASHBOARD_PATH,
  LEADERS_PATH,
  TRAIN_REVIEW_LANGUAGES,
  TRAIN_REVIEW_PATH,
  getTrainReviewLanguage,
} from "@/app/constants/modes-constants";
import { LearningStatus } from "@/components/feed-wrapper";
import { MobileHeader } from "@/components/navigation/mobile-header";
import { Sidebar } from "@/components/navigation/sidebar";
import { Topbar } from "@/components/navigation/topbar";
import {
  PageTitleProvider,
  usePageTitle,
} from "@/components/ui/page-top-bar-context";

type Props = {
  children: React.ReactNode;
};

/** Use the selected training language in the compact learning status. */
function TrainReviewLearningStatus() {
  const parameters = useSearchParams();
  const language = getTrainReviewLanguage(parameters.get("language"));

  return (
    <LearningStatus
      page={TRAIN_REVIEW_PATH}
      language={TRAIN_REVIEW_LANGUAGES[language]}
    />
  );
}

const MainLayoutContent = ({ children }: Props) => {
  const { title, actions } = usePageTitle();
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const learningStatus =
    pathname === TRAIN_REVIEW_PATH ? (
      <Suspense fallback={<LearningStatus page={TRAIN_REVIEW_PATH} />}>
        <TrainReviewLearningStatus />
      </Suspense>
    ) : pathname === DASHBOARD_PATH ||
      pathname === LEADERS_PATH ||
      pathname === "/card-matcher" ||
      pathname === "/profile" ? (
      <LearningStatus page={pathname} />
    ) : null;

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
            {learningStatus && (
              <div className="ml-auto min-w-0 xl:hidden">{learningStatus}</div>
            )}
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
    <MainLayoutContent>{children}</MainLayoutContent>
  </PageTitleProvider>
);

export default MainLayout;
