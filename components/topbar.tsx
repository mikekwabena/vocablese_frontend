import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { SidebarItem } from "./sidebarItem";

import { ClerkLoading, ClerkLoaded, UserButton } from "@clerk/nextjs";
import { Bell, Loader } from "lucide-react";

type Props = {
  className?: string;
};

export const Topbar = ({ className }: Props) => {
  const hasUnreadNotifications = true;
  return (
    <div
      className={cn(
        // "flex w-200 lg:h-16 lg:fixed left-0 top-0 right-0 px-4 border-r-2 flex-col bg-blue-500",
        // "flex w-[calc(100%-256px)] lg:h-20 lg:fixed  lg:ml-[256px] left-0 top-0 right-0 border-r-0 flex-col bg-blue-500",
        "flex w-[calc(100%-288px)] lg:h-20 lg:fixed  lg:ml-[288px] left-0 top-0 right-0 border-b-2 flex-col ",
        className,
      )}
    >
      {/* <div className="flex flex-row bg-emerald-400"> */}
      <div className="flex flex-row ">
        {/* <div className="flex w-4/5 bg-fuchsia-600"> */}
        <div className="flex w-4/5 ">
          <Link href={"/journey"}>
            {/* <div className="h-full flex items-center "> */}
            <div className="h-20 pl-8 flex items-center ">
              {/* <Image
                src="/images/logo/v2/mascot-left-logo1_v2.svg"
                width={200}
                height={20}
                alt="Mascot"
              /> */}
              <h1 className="items-center text-2xl font-extrabold text-[#020203] tracking-wide">
                Your Learning Space
              </h1>
            </div>
          </Link>
        </div>
        {/* <div className="flex w-1/5 justify-end pr-6 bg-amber-600"> */}
        <div className="flex w-1/5 justify-end pr-6 ">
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
