"use client";

import { useSectionNavigation } from "@/app/providers/section-navigation-provider";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  House,
  Globe,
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
  UserRound,
  ShoppingBag,
} from "lucide-react";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps } from "react";

export function SectionLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const navigation = useSectionNavigation();

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        if (
          href !== pathname &&
          navigation?.intercept(() => router.push(href))
        ) {
          event.preventDefault();
        }
      }}
    />
  );
}

const icons = {
  house: House,
  globe: Globe,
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
  user: UserRound,
  shop: ShoppingBag,
};

type SidebarItemProps = {
  label: string;
  href: string;
  icon?: keyof typeof icons;
  iconSrc?: string;
  collapsed?: boolean;
  compact?: boolean;
  disabled?: boolean;
};

export const SidebarItem = ({
  label,
  href,
  icon,
  iconSrc,
  collapsed = false,
  compact = false,
  disabled = false,
}: SidebarItemProps) => {
  const pathname = usePathname();

  const active =
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  const Icon = icon ? icons[icon] : null;
  const iconClass = compact ? "size-7 shrink-0" : STYLING_CLASSES.sidebarIcon;

  const content = (
    <>
      {Icon ? (
        <Icon className={iconClass} strokeWidth={2} aria-hidden="true" />
      ) : iconSrc ? (
        <Image
          src={iconSrc}
          alt=""
          className={iconClass}
          height={39}
          width={39}
        />
      ) : null}
      <span className={collapsed || compact ? "sr-only" : undefined}>
        {label}
      </span>
    </>
  );

  return (
    <Button
      variant={active ? "sidebarOutline" : "sidebar"}
      className={cn(
        "focus-visible:outline-offset-[-3px] focus-visible:outline-sidebar-ring active:shadow-[0_2px_0_var(--sidebar-active-border)]",
        compact
          ? "size-11 gap-0 rounded-lg p-0 has-[>svg]:px-0 hover:translate-y-0 active:translate-y-0"
          : STYLING_CLASSES.sidebarRow,
        STYLING_CLASSES.sidebarLabel,
        active
          ? "border-[color:var(--sidebar-active-border)] bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        collapsed && "justify-center gap-0 px-0 has-[>svg]:px-0",
      )}
      asChild={!disabled}
      disabled={disabled}
      type={disabled ? "button" : undefined}
    >
      {disabled ? (
        content
      ) : (
        <SectionLink
          href={href}
          aria-current={active ? "page" : undefined}
          title={collapsed || compact ? label : undefined}
        >
          {content}
        </SectionLink>
      )}
    </Button>
  );
};
