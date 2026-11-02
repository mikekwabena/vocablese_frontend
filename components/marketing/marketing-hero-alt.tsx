"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ClerkLoaded, SignInButton, SignUpButton, Show } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AppStoreButtonDefault } from "../ui/mobile-app-buttons";
import AdventureDoorwaySection from "./adventure-doorway-section";
import TwinBurstSection from "./twin-burst-section";

const languages = [
  "Yoruba",
  "Chichewa",
  "Swahili",
  "Twi",
  "Spanish",
  "French",
  "Portuguese",
  "Italian",
];

const modes = [
  {
    category: "01 / EXPLORE",
    title: "Dictionary",
    description: "Discover words and their meanings across languages.",
  },
  {
    category: "02 / BUILD",
    title: "Word Stacker",
    description: "Build your vocabulary, one word at a time.",
  },
  {
    category: "03 / PRACTISE",
    title: "Train & Review",
    description: "Revisit what you've learned and keep it fresh.",
  },
  {
    category: "04 / PLAY",
    title: "Card Matcher",
    description: "Make connections with a playful matching game.",
  },
];

type ComingSoonProps = {
  mascotSrc?: string;
};

export default function MarketHeroAlt({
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
      <div className=" h-[1000]">
        <ClerkLoaded>
          <main className="relative z-10 flex w-full flex-col items-center justify-center">
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />

            <h1 className="mb-6 text-[clamp(46px,8.5vw,59px)] leading-[1.04] font-black tracking-[-2.7px] md:text-[clamp(60px,6.5vw,88px)] md:tracking-[-4px]">
              Your next adventure
              <br />
              <p className=" text-[#8250DB]">
                begins with a <span className="text-[#ffe789]">word.</span>
              </p>
            </h1>
            <br />
            <br />
            <br />

            {/* <div className="flex items-center h-1/5 justify-center w-[500px]  min-w-[250px] ">
              <AppStoreButtonDefault />
            </div> */}
            {/* <div className="flex w-full max-w-[1320px] flex-col items-center justify-center ">
              <div className="box-border w-4/5 min-w-0 max-w-[1080px]  p-6 lg:w-3/5">
                <div className="relative aspect-square w-full">
                  <Image
                    src="/images/mobile-preview_v2.svg.svg"
                    alt="Vocablese mobile app preview"
                    fill
                    className="object-contain "
                    sizes="(min-width: 1320px) 744px, (min-width: 1024px) 60vw, 80vw"
                  />
                </div>
              </div>
            </div> */}
          </main>
        </ClerkLoaded>
      </div>
    </>
  );
}

{
  /* <div className="flex items-center h-1/5 justify-center w-[500px]  min-w-[250px] bg-cyan-600 ">
                <AppStoreButtonDefault />
              </div> */
}
