"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";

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

export default function ComingSoon({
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
      <div
        className="relative isolate flex min-h-svh flex-col overflow-hidden text-white"
        style={{
          background:
            "radial-gradient(ellipse at 76% 39%, #9379d2 0%, transparent 48%), linear-gradient(140deg, #382074 0%, #6346aa 57%, #9574cc 100%)",
        }}
      >
        {/* Decorative clouds */}
        <div
          aria-hidden="true"
          className="cloud pointer-events-none absolute top-[450px] -right-40 scale-150 opacity-[0.13] md:top-[220px]"
        />
        <div
          aria-hidden="true"
          className="cloud pointer-events-none absolute bottom-[230px] -left-28 scale-125 opacity-[0.13] md:bottom-20"
        />
        <div
          aria-hidden="true"
          className="cloud pointer-events-none absolute top-[185px] left-[43%] scale-50 opacity-[0.08]"
        />

        <header className="relative z-10 mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 px-6 py-6 md:px-8 lg:px-16 lg:py-9">
          <div className="flex items-center gap-2.5 text-[28px] font-black tracking-[-1.6px] md:text-[34px]">
            <svg
              aria-hidden="true"
              viewBox="0 0 32 40"
              fill="none"
              className="h-9 w-7"
            >
              <path
                d="M7 34C-2 15 12 8 28 3c1 16-2 30-17 30L7 38"
                fill="white"
              />
              <path
                d="M8 32 23 12M13 25l-1-9m6 4 7-1"
                stroke="#6945ad"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>

            <span>vocablese</span>
          </div>

          <div className="flex shrink-0 items-center gap-2 rounded-full border border-white/25 px-3 py-2 text-[9px] font-extrabold tracking-widest uppercase md:px-4 md:py-3 md:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e8da80] shadow-[0_0_14px_#e8da8080]" />
            Coming soon
          </div>
        </header>

        <main className="relative z-10 flex flex-1 flex-col">
          <section
            aria-labelledby={titleId}
            className="mx-auto grid w-full max-w-[1320px] flex-1 items-center gap-5 px-6 pt-8 pb-5 text-center md:min-h-[610px] md:grid-cols-[1.05fr_1fr] md:px-8 md:py-12 md:text-left lg:px-16"
          >
            <div>
              <p className="mb-6 flex items-center justify-center gap-3 text-[10px] font-black tracking-[3px] text-[#e0d0ff] uppercase md:justify-start md:text-xs">
                <span
                  aria-hidden="true"
                  className="h-0.5 w-6 shrink-0 bg-[#d4beff]"
                />
                Your next chapter starts here
              </p>

              <h1
                id={titleId}
                className="mb-6 text-[clamp(46px,8.5vw,59px)] leading-[1.04] font-black tracking-[-2.7px] md:text-[clamp(60px,6.5vw,88px)] md:tracking-[-4px]"
              >
                A new world
                <br />
                of words.
                <span className="block text-[#ffe789]">Coming soon.</span>
              </h1>

              <p className="mx-auto mb-7 max-w-[400px] text-base leading-[1.7] text-[#eee5ff] md:mx-0 md:text-[19px]">
                Discover new words. Build your skills.
                <br />
                Play your way.
                <br />
                Your language adventure is almost here.
              </p>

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
                className="inline-flex cursor-pointer items-center gap-6 rounded-[14px] bg-[#ffe78e] px-6 py-4 text-[15px] font-black text-[#38216f] shadow-[0_5px_0_#cba94f] transition hover:-translate-y-0.5 hover:bg-[#ffedaa] focus-visible:outline-3 focus-visible:outline-offset-6 focus-visible:outline-[#ffe77b] active:translate-y-[3px] active:shadow-[0_2px_0_#cba94f] motion-reduce:transform-none motion-reduce:transition-none"
              >
                See what&apos;s coming
                <span aria-hidden="true">↗</span>
              </button>

              <p className="mt-5 text-[11px] text-[#d4c3ee] md:text-xs">
                A little curiosity. A whole new connection.
              </p>
            </div>

            {/* Mascot */}
            <div className="relative mx-auto mt-3 flex h-[355px] w-full max-w-[370px] items-center justify-center md:mt-0 md:h-[450px] md:max-w-none lg:h-[530px]">
              <div
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 size-[285px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 md:size-[350px] lg:size-[440px]"
              >
                <div className="absolute inset-7 rounded-full border border-white/10 bg-[#c1a5f1]/10" />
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

          <div className="mx-6 md:mx-8 lg:mx-16">
            <div className="mx-auto flex max-w-[1192px] flex-col items-center justify-between gap-4 border-t border-white/15 py-6 md:flex-row md:items-start md:gap-6">
              <p className="shrink-0 text-center text-[9px] leading-[1.8] font-black tracking-[1.8px] text-[#cbb8eb] md:text-left md:text-[11px]">
                MANY LANGUAGES.
                <br className="hidden md:block" /> ENDLESS CONNECTIONS.
              </p>

              <ul
                aria-label="Languages coming to Vocablese"
                className="flex flex-wrap justify-center gap-x-5 gap-y-3 text-xs font-extrabold text-[#efe7fb] md:justify-end md:text-sm"
              >
                {languages.map((language) => (
                  <li key={language}>{language}</li>
                ))}
              </ul>
            </div>
          </div>
        </main>

        <footer className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-wrap justify-between gap-3 px-6 pt-3 pb-6 text-[10px] text-[#cbb8eb] md:px-8 md:text-[11px] lg:px-16">
          <span>© {new Date().getFullYear()} Vocablese</span>
          <span className="tracking-widest">LET CURIOSITY TAKE FLIGHT.</span>
        </footer>
      </div>

      <section
        ref={detailsRef}
        id={detailsId}
        hidden={!showDetails}
        aria-labelledby={detailsTitleId}
        className="bg-[#faf7ff] px-6 py-12 text-[#38236d] md:py-[70px]"
      >
        <div className="mx-auto max-w-[1060px]">
          <h2
            id={detailsTitleId}
            className="mb-3 text-3xl font-black tracking-tight md:text-[34px]"
          >
            A little learning. A lot of discovery.
          </h2>

          <p className="leading-relaxed text-[#75658b]">
            Here&apos;s a glimpse of what we&apos;re building for your journey.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {modes.map((mode) => (
              <article
                key={mode.title}
                className="border-t-2 border-[#d9caef] py-5"
              >
                <p className="mb-3 text-[11px] font-black tracking-widest text-[#8c6bbe]">
                  {mode.category}
                </p>
                <h3 className="text-lg font-extrabold">{mode.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#75658b]">
                  {mode.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <style jsx>{`
        .cloud {
          width: 280px;
          height: 70px;
          border-radius: 100px;
          background: #dcd0f5;
        }

        .cloud::before,
        .cloud::after {
          content: "";
          position: absolute;
          border-radius: 50%;
          background: inherit;
        }

        .cloud::before {
          width: 110px;
          height: 110px;
          top: -55px;
          left: 40px;
        }

        .cloud::after {
          width: 145px;
          height: 145px;
          top: -82px;
          left: 110px;
        }

        .speech-bubble::after {
          content: "";
          position: absolute;
          bottom: -8px;
          right: 18px;
          width: 18px;
          height: 18px;
          background: #fffaf1;
          clip-path: polygon(0 0, 100% 0, 100% 100%);
        }

        .speech-bubble-lilac::after {
          right: auto;
          left: 18px;
          background: #e8dcff;
          transform: scaleX(-1);
        }

        .mascot-float {
          animation: mascot-float 5s ease-in-out infinite;
        }

        @keyframes mascot-float {
          50% {
            transform: translateY(-12px);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .mascot-float {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}
