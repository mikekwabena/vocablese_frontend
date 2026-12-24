"use client";

import { useUser } from "@clerk/nextjs";
import { CircleHelp } from "lucide-react";
import { useState, type ReactNode } from "react";

import { useDictionary } from "@/app/providers/dictionary-provider";
import { LearningStatus } from "@/components/feed-wrapper";
import { MobileHeader } from "@/components/navigation/mobile-header";
import { Sidebar } from "@/components/navigation/sidebar";
import styles from "./dictionary.module.css";

/** Frame the public dictionary in the shared learning shell when signed in. */
export function DictionaryShell({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useUser();
  const { notice } = useDictionary();
  const [collapsed, setCollapsed] = useState(true);
  /** The app chrome only renders once the signed-in learner snapshot exists. */
  const signedIn = Boolean(isLoaded && isSignedIn);

  return (
    <div
      data-sidebar-collapsed={collapsed}
      className={`learning-app min-h-dvh bg-background text-foreground [--app-sidebar-width:288px] data-[sidebar-collapsed=true]:[--app-sidebar-width:72px] ${signedIn ? "max-lg:pt-[50px] lg:pl-[var(--app-sidebar-width)]" : ""}`}
    >
      {signedIn && (
        <>
          <MobileHeader status={<LearningStatus />} />
          <Sidebar
            className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[var(--app-sidebar-width)]"
            collapsed={collapsed}
            onToggle={() => setCollapsed((current) => !current)}
          />
        </>
      )}
      <main
        id="dictionary-main"
        className={`min-w-0 outline-none ${signedIn ? "max-lg:[--app-header-height:3.125rem] lg:[--app-header-height:0rem]" : "[--app-header-height:0rem]"}`}
      >
        {children}
      </main>
      <div
        role="status"
        aria-live="polite"
        className={`${styles.toast} ${notice ? styles.toastVisible : ""}`}
      >
        {notice && (
          <>
            <CircleHelp className="size-[18px] shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </>
        )}
      </div>
    </div>
  );
}
