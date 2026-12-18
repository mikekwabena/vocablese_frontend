import { DASHBOARD_PATH } from "@/app/constants/modes-constants";
import { cn } from "@/lib/utils";

import { ClerkLoading, ClerkLoaded, UserButton } from "@clerk/nextjs";
import { Bell, Loader } from "lucide-react";
import type { TopBarProps } from "@/app/types/global.types";
import { SectionLink } from "./sidebarItem";

export const Topbar = ({ title, actions, className }: TopBarProps) => {
  const hasUnreadNotifications = true;

  return (
    <div
      className={cn(
        "flex flex-col border-b-2 border-border bg-sidebar text-card-foreground lg:fixed lg:top-0 lg:right-0 lg:h-20",
        className,
      )}
    >
      <div className="flex flex-row ">
        <div className="flex w-1/5  min-w-[300px]">
          <div className="flex flex-row">
            <SectionLink href={DASHBOARD_PATH}>
              <div className="h-20 pl-8 flex items-center ">
                <h1 className="items-center text-2xl font-extrabold tracking-wide">
                  {title}
                </h1>
              </div>
            </SectionLink>
          </div>
          <div className="flex flex-row"></div>
        </div>
        <div className="flex w-3/5 items-center">{actions}</div>

        <div className="flex w-1/5 justify-end pr-6  ">
          <button
            className="relative pr-8"
            aria-label="Notifications — unread notifications"
          >
            <Bell className="h-6 w-6" />
            {hasUnreadNotifications && (
              <span className="absolute right-8 top-6.5 h-2.5 w-2.5 rounded-full bg-destructive" />
            )}
          </button>
          <ClerkLoading>
            <Loader className="h-5 w-5 text-muted-foreground animate-spin" />
          </ClerkLoading>
          <ClerkLoaded>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: {
                    width: "48px",
                    height: "48px",
                  },
                },
              }}
            />
          </ClerkLoaded>
        </div>
      </div>
    </div>
  );
};
