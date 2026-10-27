import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { SidebarItem } from "./sidebarItem";

import { ClerkLoading, ClerkLoaded, UserButton } from "@clerk/nextjs";
import { Loader, Settings } from "lucide-react";
import { House, BookOpen, Blocks, Target, Layers } from "lucide-react";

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
          <Image
            src="/images/logo/v2/mascot-left-logo1_v2.svg"
            width={200}
            height={40}
            alt="Mascot"
          />
          {/* <h1 className="text-2xl font-extrabold text-green-600 tracking-wide">
            Vocablese
          </h1> */}
        </div>
      </Link>
      <div className="flex flex-col gap-y-2 flex-1">
        <SidebarItem label="Dashboard" href="/journey" icon="house" />
        <SidebarItem
          label="Explore Dictionary"
          href="/dictionary"
          icon="book"
        />
        <SidebarItem label="Word Stacker" href="/word-stacker" icon="blocks" />
        <SidebarItem
          label="Train & Review"
          href="/train-review"
          icon="target"
        />

        <SidebarItem label="Card Matcher" href="/card-matcher" icon="layers" />
      </div>
      <div className="p-4">
        <div className="pb-6 pt-6 border-t-2 border-gray-200">
          <h2 className="flex flex-row">
            <Settings className="mr-3" /> Settings
          </h2>
        </div>
        {/* <ClerkLoading>
          <Loader className="h-5 w-5 text-muted-foreground animate-spin" />
        </ClerkLoading>
        <ClerkLoaded>
          <UserButton />
        </ClerkLoaded> */}
      </div>
    </div>
  );
};
