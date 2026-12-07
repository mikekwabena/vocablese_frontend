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
import MarketHero from "@/components/marketing/marketing-hero";
import MarketHeroAlt from "@/components/marketing/marketing-hero-alt";

export default function Home() {
  return (
    <>
      {/* <div className="mainPage w-full min-h-[500px]  h-[calc(100vh-80px)] lg:h-[88vh] "> */}
      {/* "radial-gradient(ellipse at 76% 39%, #9379d2 0%, transparent 48%), linear-gradient(140deg, #382074 0%, #6346aa 57%, #9574cc 100%)", */}
      <div
        className="w-full relative isolate flex  h-[calc(100vh-160px)] flex-col overflow-hidden text-white"
        style={{
          background:
            "radial-gradient(ellipse at 76% 45%, #d5c8ff 25%, transparent 48%), linear-gradient(140deg, #DCD8FC 0%, #DCD8FC 57%, #a285d4 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="cloud pointer-events-none absolute top-[450px] -right-40 scale-150 opacity-[0.04] md:top-[220px]"
        />
        {/* className="cloud pointer-events-none absolute bottom-[230px] -left-28 scale-125 opacity-[0.13] md:bottom-20" */}
        <div
          aria-hidden="true"
          className="cloud pointer-events-none absolute bottom-[230px] -left-28 scale-125 opacity-[0.07] md:bottom-20"
        />
        {/* className="cloud pointer-events-none absolute top-[185px] left-[43%] scale-50 opacity-[0.08]" */}
        <div
          aria-hidden="true"
          className="cloud pointer-events-none absolute top-[185px] left-[43%] scale-50 opacity-[0.08]"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block cloud pointer-events-none absolute top-[650px] left-[60%] scale-120 opacity-[0.05]"
        />
        {/* lg:max-w-screen-lg max-w-[1320px]*/}
        <div className="flex h-full w-full flex-col  lg:flex-row mx-auto items-center justify-center   ">
          <ClerkLoading>
            <Loader className="h-5 w-5 animate-spin text-muted-foreground" />
          </ClerkLoading>

          <MarketHero />

          <ClerkLoaded>
            {/* <div className="order-1 pb-15 pt-0 lg:py-0 lg:order-none flex w-[250]w lg:w-1/5 shrink-0 flex-col items-center lg:items-start bg-purple-300">
              <h1 className="max-w-[480px] min-w-[250px] text-left text-xl font-extrabold lg:text-4xl">
                Effortless Language Learning App
              </h1>

              <p className="max-w-[480px] py-4 hidden lg:flex ">
                Welcome to our innovative language learning app! With
                interactive lessons, native speaker practice, and personalized
                pathways, fluency is within reach.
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
                    forceRedirectUrl="/dashboard"
                    signUpForceRedirectUrl="/dashboard"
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
                    <Link href="/dashboard">Continue Learning</Link>
                  </Button>
                </div>
              </Show>
              <div className="flex items-center justify-center pt-4 min-w-[250px] ">
                <AppStoreButtonDefault />
              </div>
            </div> */}

            {/* <div className=" box-border min-h-[350px] lg:min-h-[0px] h-full w-4/5 lg:w-3/5 min-w-0 max-w-[1080px] shrink bg-sky-400 ">
              <div className="relative h-full w-full">
                <Image
                  src="/images/mobile-preview_v2.svg.svg"
                  alt="Vocablese mobile app preview"
                  fill
                  className="object-contain "
                  sizes="(min-width: 1350px) 1080px, 80vw"
                />
              </div>
            </div> */}
          </ClerkLoaded>
        </div>
      </div>
    </>
  );
}
