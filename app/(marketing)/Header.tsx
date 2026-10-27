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

  return (
    <header
      className={`sticky top-0 z-50 h-20 w-full  px-4 transition-colors duration-200 ${
        isScrolled
          ? "border-b-2 border-slate-200 bg-[#DCD8FC] " //bg-[#DCD8FC]  bg-[#fff]  bg-[#5347a3]
          : "border-transparent bg-[#DCD8FC]"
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
            <SignInButton mode="modal" forceRedirectUrl="/journey">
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
