"use client";

import { Button } from "@/components/ui/button";
import {
  House,
  BookOpen,
  Blocks,
  Target,
  Layers,
  Trophy,
  Medal,
  Award,
  Crown,
  ListOrdered,
  TrendingUp,
} from "lucide-react";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const icons = {
  house: House,
  book: BookOpen,
  blocks: Blocks,
  target: Target,
  layers: Layers,
  trophy: Trophy,
  medal: Medal,
  award: Award,
  crown: Crown,
  listOrdered: ListOrdered,
  trendingUp: TrendingUp,
};

type SidebarItemProps = {
  label: string;
  href: string;
  icon?: keyof typeof icons;
  iconSrc?: string;
};

export const SidebarItem = ({
  label,
  href,
  icon,
  iconSrc,
}: SidebarItemProps) => {
  const pathname = usePathname();

  const active =
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  const Icon = icon ? icons[icon] : null;

  return (
    <Button
      variant={active ? "sidebarOutline" : "sidebar"}
      className="h-[52px] justify-start"
      asChild
    >
      <Link href={href} aria-current={active ? "page" : undefined}>
        {Icon ? (
          <Icon className="mr-5 !h-8 !w-8 shrink-0" strokeWidth={2} />
        ) : iconSrc ? (
          <Image src={iconSrc} alt="" className="mr-5" height={32} width={32} />
        ) : null}

        {label}
      </Link>
    </Button>
  );
};
