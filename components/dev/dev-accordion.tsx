"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Collapsible Dev window section styled like an Angular expansion panel. */
export function DevAccordion({
  title,
  actions,
  defaultOpen = false,
  children,
}: {
  title: string;
  /** Controls shown beside the toggle, outside the button. */
  actions?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <section className="rounded-xl border border-[color:var(--mode-border)] bg-card">
      <div className="flex h-11 items-center gap-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => setOpen((current) => !current)}
          className="flex h-full min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-left focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span className="truncate text-base font-extrabold">{title}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform",
              open && "rotate-180",
            )}
          />
        </button>
        {actions && (
          <div className="flex h-full shrink-0 items-center pr-3">
            {actions}
          </div>
        )}
      </div>
      <div
        id={contentId}
        hidden={!open}
        className={open ? "grid gap-3 px-3 pt-1 pb-3" : "hidden"}
      >
        {children}
      </div>
    </section>
  );
}
