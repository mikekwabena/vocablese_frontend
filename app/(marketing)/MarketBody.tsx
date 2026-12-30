"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import TrainReviewSpotlight from "@/components/marketing/continuous-rope-section";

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
      className="relative isolate h-[1250px] w-full bg-[linear-gradient(to_bottom,#eae0ff,#c4b5fd,#a78bfa)]"
    >
      <div
        ref={gradientRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,#7c3aed,#5347a3,#200162)] opacity-0"
      />
      <TrainReviewSpotlight />
    </div>
  );
};
