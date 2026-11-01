import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { SidebarItem } from "./sidebarItem";

import { ClerkLoading, ClerkLoaded, UserButton } from "@clerk/nextjs";
import { Bell, Loader } from "lucide-react";
import { TopBarProps } from "@/app/types/global.types";
import { ThemeSelector } from "../theme/theme-selector";

export const Topbar = ({ title, actions, className }: TopBarProps) => {
  const hasUnreadNotifications = true;

  return (
    <div
      className={cn(
        // "flex w-200 lg:h-16 lg:fixed left-0 top-0 right-0 px-4 border-r-2 flex-col bg-blue-500",
        // "flex w-[calc(100%-256px)] lg:h-20 lg:fixed  lg:ml-[256px] left-0 top-0 right-0 border-r-0 flex-col bg-blue-500",
        "flex w-[calc(100%-288px)] lg:h-20 lg:fixed  lg:ml-[288px] left-0 top-0 right-0 border-b-2 flex-col bg-white",
        className,
      )}
    >
      <div className="flex flex-row ">
        <div className="flex w-1/5  min-w-[300px]">
          <div className="flex flex-row">
            <Link href={"/journey"}>
              <div className="h-20 pl-8 flex items-center ">
                <h1 className="items-center text-2xl font-extrabold tracking-wide">
                  {title}
                </h1>
              </div>
            </Link>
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
              <span className="absolute right-8 top-6.5 h-2.5 w-2.5 rounded-full bg-red-500  " />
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
