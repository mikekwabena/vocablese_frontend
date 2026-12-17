"use client";

import { ArrowUp } from "lucide-react";
import { useRef } from "react";

type Props = {
  children: React.ReactNode;
};

const WordStackerLayout = ({ children }: Props) => {
  const viewport = useRef<HTMLDivElement>(null);

  function scrollToTop() {
    const container = viewport.current;
    if (!container) return;

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? "instant"
      : "smooth";
    const panels = container.querySelectorAll<HTMLElement>(
      "[data-word-stacker-scroll]",
    );

    for (const area of [container, ...panels]) {
      if (area.scrollTop > 0) area.scrollTo({ top: 0, behavior });
    }
  }

  return (
    <div className="relative h-[calc(100dvh-3rem)] w-full bg-accent/35 lg:h-[calc(100dvh-5rem)]">
      <div ref={viewport} className="scrollbar-hide h-full overflow-y-auto">
        {children}
      </div>
      <button
        type="button"
        aria-label="Back to top"
        title="Back to top"
        onClick={scrollToTop}
        className="absolute right-3 bottom-3 z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)] shadow-sm hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:right-6 lg:right-8"
      >
        <ArrowUp aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
};

export default WordStackerLayout;
