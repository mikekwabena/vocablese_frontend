"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import MarketHeroAlt from "@/components/marketing/marketing-hero-alt";
import MarketingSpotlightSection from "@/components/marketing/marketing-spotlight-section";
import AdventureDoorwaySection from "@/components/marketing/adventure-doorway-section";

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
        height: "1500px",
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

      <MarketHeroAlt />
      {/* <AdventureDoorwaySection /> */}
    </div>
  );
};
