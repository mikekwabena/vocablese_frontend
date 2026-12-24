"use client";

import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import type { ModeItemProps } from "@/app/types/global.types";

export const ModeItem = ({
  label,
  description,
  imageSrc,
  buttonLabel,
  href,
  tone,
  MainGame,
}: ModeItemProps) => {
  return (
    <div
      data-mode-tone={tone}
      className="flex h-full w-full flex-row items-center gap-4 rounded-xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] p-0 shadow-elevation-8 hover:shadow-dashboard-card-hover motion-safe:transition-shadow motion-safe:duration-150"
    >
      {/* <div className="w-full bg-black flex"> */}
      <div className="w-full  flex">
        {/* <div className="flex min-w-0 flex-1 flex-col items-start gap-4 mx-6 py-4 bg-teal-400"> */}
        <div className="flex min-w-0 flex-1 flex-col items-start gap-4 mx-6 py-4 ">
          {MainGame && (
            <Badge
              variant="outline"
              className="flex items-center gap-1 rounded-full border-transparent bg-[color:var(--mode-action)] px-3 py-4 text-lg text-[color:var(--mode-action-foreground)]"
            >
              <Star className="!h-24 !w-24 shrink-0" fill="currentColor" />
              Main Game
            </Badge>
          )}
          <h3 className="break-words text-4xl font-extrabold text-foreground">
            {label}
          </h3>

          <p className="text-muted-foreground">{description}</p>

          <Button
            className="w-[250px]"
            asChild
            size="lg"
            variant="learningAction"
          >
            <Link href={href}>
              {buttonLabel}
              <span aria-hidden="true">↗</span>
            </Link>
          </Button>
        </div>
        {/* <div className="relative aspect-square w-1/3 max-w-48 shrink-0 bg-amber-400 mx-6 "> */}
        <div className="relative aspect-square w-1/3 max-w-48 shrink-0  mx-6 ">
          <Image
            src={imageSrc}
            alt=""
            fill
            sizes="(max-width: 768px) 25vw, 192px"
            className="object-contain"
          />
        </div>
      </div>
    </div>
  );
};
