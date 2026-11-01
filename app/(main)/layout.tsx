"use client";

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

const MainLayoutContent = ({ children }: Props) => {
  const { title, actions } = usePageTitle();

  return (
    <>
      <MobileHeader />
      <Topbar
        title={title}
        actions={actions}
        className="hidden lg:flex text-[#200162]"
      />
      <Sidebar className="hidden lg:flex" />

      <main className="max-lg:pt-12 lg:pt-20 h-full flex justify-end">
        <div className="w-full lg:pl-[288px]">{children}</div>
      </main>
    </>
  );
};

const MainLayout = ({ children }: Props) => (
  <PageTitleProvider>
    <MainLayoutContent>{children}</MainLayoutContent>
  </PageTitleProvider>
);

export default MainLayout;
