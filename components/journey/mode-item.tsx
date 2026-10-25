"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

type ModeItemProps = {
  label: string;
  description: string;
  imageSrc: string;
  buttonLabel: string;
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  href: string;
  bgColor: string;
  borderColor: string;
  badgeColor?: string;
  MainGame?: boolean;
};

export const ModeItem = ({
  label,
  description,
  imageSrc,
  buttonLabel,
  buttonVariant = "super",
  href,
  bgColor,
  borderColor,
  badgeColor,
  MainGame,
}: ModeItemProps) => {
  // borderColor = "#303030";
  return (
    <div
      className="flex h-full w-full flex-row items-center gap-4 rounded-xl border border-[1px] p-6"
      style={{ backgroundColor: bgColor, borderColor: borderColor }}
    >
      <div className="flex min-w-0 flex-1 flex-col items-start gap-4">
        {MainGame && (
          <Badge
            variant="outline"
            className="flex items-center gap-1 rounded-full px-3 py-4 text-lg text-white"
            style={{ backgroundColor: badgeColor }}
          >
            <Star className="!h-24 !w-24 shrink-0" fill="currentColor" />
            Main Game
          </Badge>
        )}
        <h3 className="break-words text-4xl font-bold text-violet-950 ">
          {label}
        </h3>

        <p>{description}</p>

        <Button className="w-[250px]" asChild size="lg" variant={buttonVariant}>
          <Link href={href}>
            {buttonLabel}
            <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <div className="relative aspect-square w-1/3 max-w-48 shrink-0">
        <Image
          src={imageSrc}
          alt=""
          fill
          sizes="(max-width: 768px) 25vw, 192px"
          className="object-contain"
        />
      </div>
    </div>
  );
};
