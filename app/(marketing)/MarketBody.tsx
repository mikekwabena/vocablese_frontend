"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import MarketHeroAlt from "@/components/marketing/marketing-hero-alt";
import MarketingSpotlightSection from "@/components/marketing/marketing-spotlight-section";
import AdventureDoorwaySection from "@/components/marketing/adventure-doorway-section";
import TwinBurstSection from "@/components/marketing/twin-burst-section";
import PhoneBurstSection from "@/components/marketing/phone-burst-section";
import DashboardRopeSection from "@/components/marketing/dashboard-rope-section";
import ContinuousRopeSection from "@/components/marketing/continuous-rope-section";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const MarketBody = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const gradientRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.to(gradientRef.current, {
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 30%",
          end: "top 10%",
          scrub: 1,
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <div
      ref={sectionRef}
      className="marketBody section"
      style={{
        position: "relative",
        isolation: "isolate",
        // minHeight: "10vh",
        height: "1250px",
        background: "linear-gradient(to bottom, #eae0ff, #c4b5fd, #a78bfa)",
      }}
    >
      <div
        ref={gradientRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -1,
          opacity: 0,
          pointerEvents: "none",
          background: "linear-gradient(to bottom, #7c3aed, #5347a3, #200162)",
        }}
      />
      {/* Your section content goes here */}

      {/* <MarketHeroAlt /> */}
      {/* <AdventureDoorwaySection /> */}
      {/* <PhoneBurstSection /> */}

      <main className="relative z-10 flex w-full flex-col items-center justify-center">
        {/* <br />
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
        <br /> */}
        <ContinuousRopeSection />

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
    </div>
  );
};
