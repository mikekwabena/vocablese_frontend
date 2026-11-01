import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { SidebarItem } from "./sidebarItem";

import { ClerkLoading, ClerkLoaded, UserButton } from "@clerk/nextjs";
import { Loader, Settings } from "lucide-react";
import { House, BookOpen, Blocks, Target, Layers } from "lucide-react";
import { SettingsMenu } from "./settings-menu";

type Props = {
  className?: string;
};

export const Sidebar = ({ className }: Props) => {
  return (
    // "flex h-full lg:w-[256px] lg:fixed left-0 top-0 px-4 border-r-2 flex-col bg-teal-600",
    <div
      className={cn(
        "flex h-full lg:w-[288px] lg:fixed left-0 top-0 px-4 border-r-2 flex-col bg-[#F9F8FE]",
        className,
      )}
    >
      <Link href={"/journey"}>
        <div className="pt-8 pl-4 pb-7 flex items-center gap-x-3">
          {/* src="/images/logo/v2/mascot-left-logo1_v2.svg" */}
          <Image
            src="/images/logo/v2/vocablese-text-only.png"
            width={200}
            height={40}
            alt="Mascot"
          />
        </div>
      </Link>
      <div className="flex flex-col gap-y-2 flex-1">
        <SidebarItem label="Dashboard" href="/journey" icon="house" />
        <SidebarItem label="Card Matcher" href="/card-matcher" icon="layers" />
        <SidebarItem label="Word Stacker" href="/word-stacker" icon="blocks" />
        <SidebarItem
          label="Train & Review"
          href="/train-review"
          icon="target"
        />
        <SidebarItem label="LeaderBoards" href="/leaders" icon="trophy" />
        {/* <SidebarItem label="LeaderBoards" href="/journey" icon="crown" /> */}
        <SidebarItem
          label="Explore Dictionary"
          href="/dictionary"
          icon="book"
        />
      </div>
      <div className="p-4">
        <div className="mt-auto border-t border-violet-200 p-3 dark:border-violet-800">
          <SettingsMenu />
        </div>
      </div>
    </div>
  );
};
