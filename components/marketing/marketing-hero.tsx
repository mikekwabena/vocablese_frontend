"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ClerkLoaded, SignInButton, SignUpButton, Show } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { DASHBOARD_PATH } from "@/app/constants/modes-constants";
import Link from "next/link";

type ComingSoonProps = {
  mascotSrc?: string;
};

export default function MarketHero({
  mascotSrc = "/images/mascot-default-pose.png",
}: ComingSoonProps) {
  const [showDetails, setShowDetails] = useState(false);
  const detailsRef = useRef<HTMLElement>(null);
  const id = useId();
  const detailsId = `${id}-details`;
  const titleId = `${id}-title`;
  const detailsTitleId = `${id}-details-title`;

  useEffect(() => {
    if (!showDetails) return;

    detailsRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }, [showDetails]);

  return (
    <>
      <ClerkLoaded>
        <div className="relative isolate flex min-h-svh flex-col overflow-hidden text-white">
          <main className="relative z-10 flex flex-1 flex-col">
            <section
              aria-labelledby={titleId}
              className="mx-auto grid w-full max-w-[1320px] flex-1 items-center gap-5 px-6 pt-8 pb-5 text-center md:min-h-[610px] md:grid-cols-[1.05fr_1fr] md:px-8 md:py-12 md:text-left lg:px-16"
            >
              <div>
                <p className="mb-6 flex items-center justify-center gap-3 text-[10px] font-black tracking-[3px] text-[#8050e0] uppercase md:justify-start md:text-xs">
                  <span
                    aria-hidden="true"
                    className="h-0.5 w-6 shrink-0 bg-[#8050e0]"
                  />
                  Your next chapter starts here
                </p>

                <h1
                  id={titleId}
                  className="text-[#4516a1] mb-6 text-[clamp(46px,8.5vw,59px)] leading-[1.04] font-black tracking-[-2.7px] md:text-[clamp(60px,6.5vw,88px)] md:tracking-[-4px]"
                >
                  A new world
                  <br />
                  of words.
                  <span className="block text-[#ffe789]">Avaiable Now.</span>
                </h1>

                <p className="mx-auto mb-7 max-w-[400px] text-base leading-[1.7] text-[#8050e0] md:mx-0 md:text-[19px]">
                  Discover new words. Build your skills.
                  <br />
                  Play your way.
                  <br />
                  Your language adventure awaits!
                </p>

                <Show when="signed-out">
                  <div className="flex w-full max-w-[300px] flex-col gap-4">
                    <SignUpButton mode="modal">
                      <button
                        type="button"
                        aria-expanded={showDetails}
                        aria-controls={detailsId}
                        onClick={() => {
                          if (showDetails) {
                            detailsRef.current?.scrollIntoView({
                              behavior: window.matchMedia(
                                "(prefers-reduced-motion: reduce)",
                              ).matches
                                ? "auto"
                                : "smooth",
                            });
                          } else {
                            setShowDetails(true);
                          }
                        }}
                        className="inline-flex cursor-pointer justify-center items-center gap-6 rounded-[14px] bg-[#ffe78e] px-6 py-4 text-[15px] font-black text-[#38216f] shadow-[0_5px_0_#cba94f] transition hover:-translate-y-0.5 hover:bg-[#ffedaa] focus-visible:outline-3 focus-visible:outline-offset-6 focus-visible:outline-[#ffe77b] active:translate-y-[3px] active:shadow-[0_2px_0_#cba94f] motion-reduce:transform-none motion-reduce:transition-none"
                      >
                        Start Learning
                        <span aria-hidden="true">↗</span>
                      </button>
                    </SignUpButton>

                    <SignInButton
                      mode="modal"
                      forceRedirectUrl={DASHBOARD_PATH}
                      signUpForceRedirectUrl={DASHBOARD_PATH}
                    >
                      <Button
                        size="lg"
                        variant="ghost"
                        className="w-full cursor-pointer "
                      >
                        I Already Have An Account
                      </Button>
                    </SignInButton>
                  </div>
                </Show>

                <Show when="signed-in">
                  <div className="w-full max-w-[300px]">
                    <Button
                      size="lg"
                      variant="super"
                      className="w-full"
                      asChild
                    >
                      <Link href={DASHBOARD_PATH}>Continue Learning</Link>
                    </Button>
                  </div>
                </Show>

                <div className="flex w-full max-w-[300px] flex-col gap-2"></div>

                {/* <p className="mt-5 text-[11px] text-[#8050e0] md:text-xs">
                  A little curiosity. A whole new connection.
                </p> */}
              </div>

              {/* Mascot */}
              <div className="relative mx-auto mt-3 flex h-[355px] w-full max-w-[370px] items-center justify-center md:mt-0 md:h-[450px] md:max-w-none lg:h-[530px]">
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 size-[285px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25 md:size-[350px] lg:size-[440px]"
                >
                  <div className="absolute inset-7 rounded-full border border-white/20 bg-[#c1a5f1]/10" />
                </div>

                <span
                  aria-hidden="true"
                  className="absolute top-1 right-10 text-2xl text-[#ffe78e] lg:right-20 lg:text-4xl"
                >
                  ✦
                </span>

                <span
                  aria-hidden="true"
                  className="absolute bottom-6 left-7 text-xl text-[#ffe78e] lg:bottom-11 lg:left-14"
                >
                  ✦
                </span>

                <div
                  lang="es"
                  className="speech-bubble absolute top-11 -left-1 z-20 -rotate-[10deg] rounded-2xl bg-[#fffaf1] px-4 py-3 text-base font-black text-[#4c2b82] shadow-[0_8px_0_#35206422] lg:top-16 lg:px-6 lg:text-xl"
                >
                  ¡Hola!
                </div>

                <div className="mascot-float relative z-10 h-[350px] w-full md:h-[430px] lg:h-[510px]">
                  <Image
                    src={mascotSrc}
                    alt="Vocablese's cheerful white cockatoo mascot with a yellow crest"
                    fill
                    priority
                    sizes="(max-width: 767px) 370px, (max-width: 1320px) 45vw, 570px"
                    className="object-contain drop-shadow-[0_24px_19px_#2c175b35]"
                  />
                </div>

                <div
                  lang="sw"
                  className="speech-bubble speech-bubble-lilac absolute right-0 bottom-14 z-20 rotate-[9deg] rounded-2xl bg-[#e8dcff] px-4 py-3 text-base font-black text-[#4c2b82] shadow-[0_8px_0_#35206422] lg:bottom-24 lg:px-6 lg:text-lg"
                >
                  Jambo!
                </div>
              </div>
            </section>
          </main>
        </div>
      </ClerkLoaded>
    </>
  );
}
