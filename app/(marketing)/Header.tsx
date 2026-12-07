"use client";

import { useEffect, useState } from "react";
import {
  ClerkLoaded,
  ClerkLoading,
  Show,
  SignInButton,
  UserButton,
} from "@clerk/nextjs";
import Image from "next/image";
import { Loader } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DASHBOARD_PATH } from "@/app/constants/modes-constants";
import Link from "next/link";

export const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  //  style={{
  //       background:
  //         "radial-gradient(ellipse at 76% 45%, #d5c8ff 25%, transparent 48%), linear-gradient(140deg, #DCD8FC 0%, #DCD8FC 57%, #a285d4 100%)",
  //     }}

  return (
    // : "border-transparent bg-[#DCD8FC]"
    <header
      className={`sticky top-0 z-50 h-20 w-full  px-4 transition-colors duration-200 ${
        isScrolled
          ? "border-b-2 border-slate-200 bg-linear-[90deg,#DCD8FC_0%,#DCD8FC_90%,#D0C7F4_100%]" //bg-[#DCD8FC]  bg-[#fff]  bg-[#5347a3]
          : "border-transparent   bg-linear-[90deg,#DCD8FC_0%,#DCD8FC_90%,#D0C7F4_100%]" //bg-linear-[90deg,#DCD8FC_0%,#DCD8FC_90%,#a285d4_100%]
      }`}
    >
      <div className="mx-auto flex h-full items-center justify-between lg:max-w-screen-lg">
        <Link href={"/"}>
          <div className="flex items-center gap-x-3 pb-7 pl-4 pt-8">
            <Image
              src="/images/logo/v2/monochrome-purple-cockatoo-logo-text-large.png"
              width={200}
              height={40}
              alt="Monochrom Logo"
            />
          </div>
        </Link>

        <ClerkLoading>
          <Loader className="h-5 w-5 animate-spin text-muted-foreground" />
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

          <Show when="signed-out">
            <SignInButton mode="modal" forceRedirectUrl={DASHBOARD_PATH}>
              <Button size="lg" variant="ghost">
                Login
              </Button>
            </SignInButton>
          </Show>
        </ClerkLoaded>
      </div>
    </header>
  );
};
