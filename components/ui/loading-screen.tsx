"use client";

import Image from "next/image";
import { X } from "lucide-react";

import { APP_LOADING_SCREEN } from "@/app/constants/modes-constants";
import { Button } from "@/components/ui/button";

/** Shared loading view for a destination or game. */
export function LoadingScreen({
  message,
  onCancel,
}: {
  message: string;
  onCancel?: () => void;
}) {
  return (
    <section
      aria-label={message}
      className="grid h-full min-h-0 place-items-center px-4 py-8 text-center"
    >
      {onCancel && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-20">
          <div className="mx-auto flex w-full max-w-[70rem] justify-end px-4 pt-4 sm:pt-6">
            <Button
              type="button"
              variant="ghost"
              aria-label="Cancel loading"
              className="pointer-events-auto grid size-12 place-items-center rounded-2xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] p-0 text-[color:var(--mode-action)] shadow-lg hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              onClick={onCancel}
            >
              <X aria-hidden="true" className="size-6" />
            </Button>
          </div>
        </div>
      )}
      <div className="grid justify-items-center gap-4 sm:gap-6">
        <Image
          src={APP_LOADING_SCREEN.image}
          alt=""
          width={1405}
          height={1120}
          priority
          sizes="(min-width: 640px) 16rem, 13rem"
          className="h-auto w-52 sm:w-64"
        />
        <div aria-hidden="true" className="game-loading-bar">
          <span className="game-loading-bar__fill" />
        </div>
        <p role="status" className="text-lg font-extrabold sm:text-xl">
          {message}
        </p>
      </div>
    </section>
  );
}
