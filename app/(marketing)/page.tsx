import { Button } from "@/components/ui/button";
import {
  ClerkLoaded,
  ClerkLoading,
  Show,
  SignInButton,
  SignUpButton,
} from "@clerk/nextjs";
import { Loader } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import "./marketing.scss";
import { AppStoreButtonDefault } from "@/components/ui/mobile-app-buttons";

export default function Home() {
  return (
    <div className="mainPage w-full min-h-[500px]  h-[calc(100vh-80px)] lg:h-[88vh]">
      <div className="flex h-full w-full flex-col  lg:flex-row items-center justify-center">
        <ClerkLoading>
          <Loader className="h-5 w-5 animate-spin text-muted-foreground" />
        </ClerkLoading>

        <ClerkLoaded>
          <div className="order-1 pb-15 pt-0 lg:py-0 lg:order-none flex w-[250]w lg:w-1/5 shrink-0 flex-col items-center lg:items-start ">
            <h1 className="max-w-[480px] min-w-[250px] text-left text-xl font-extrabold lg:text-4xl">
              Effortless Language Learning App
            </h1>

            <p className="max-w-[480px] py-4 hidden lg:flex ">
              Welcome to our innovative language learning app! With interactive
              lessons, native speaker practice, and personalized pathways,
              fluency is within reach.
            </p>

            <Show when="signed-out">
              <div className="flex w-full max-w-[300px] flex-col gap-2">
                <SignUpButton mode="modal">
                  <Button size="lg" variant="super" className="w-full">
                    Start Learning
                  </Button>
                </SignUpButton>

                <SignInButton
                  mode="modal"
                  forceRedirectUrl="/journey"
                  signUpForceRedirectUrl="/journey"
                >
                  <Button size="lg" variant="ghost" className="w-full">
                    I already have an account
                  </Button>
                </SignInButton>
              </div>
            </Show>

            <Show when="signed-in">
              <div className="w-full max-w-[300px]">
                <Button size="lg" variant="super" className="w-full" asChild>
                  <Link href="/journey">Continue Learning</Link>
                </Button>
              </div>
            </Show>
            <div className="flex items-center justify-center pt-4 min-w-[250px] ">
              <AppStoreButtonDefault />
            </div>
          </div>

          <div className=" box-border min-h-[350px] lg:min-h-[0px] h-full w-4/5 lg:w-3/5 min-w-0 max-w-[1080px] shrink  ">
            <div className="relative h-full w-full">
              <Image
                src="/images/mobile-preview_v2.svg.svg"
                alt="Vocablese mobile app preview"
                fill
                className="object-contain "
                sizes="(min-width: 1350px) 1080px, 80vw"
              />
            </div>
          </div>
        </ClerkLoaded>
      </div>
    </div>
  );
}
