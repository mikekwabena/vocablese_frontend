"use client";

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
} from "lucide-react";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useMemo,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";

/** Allow the active section to defer a navigation action for confirmation. */
type SectionNavigationGuard = (navigate: () => void) => void;
type SectionNavigationContextValue = {
  register: (guard: SectionNavigationGuard) => () => void;
  intercept: (navigate: () => void) => boolean;
};

const SectionNavigationContext =
  createContext<SectionNavigationContextValue | null>(null);

export function SectionNavigationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const currentGuard = useRef<SectionNavigationGuard | null>(null);
  const value = useMemo<SectionNavigationContextValue>(
    () => ({
      register(guard) {
        currentGuard.current = guard;
        return () => {
          if (currentGuard.current === guard) currentGuard.current = null;
        };
      },
      intercept(navigate) {
        const guard = currentGuard.current;
        if (!guard) return false;
        guard(navigate);
        return true;
      },
    }),
    [],
  );

  return (
    <SectionNavigationContext.Provider value={value}>
      {children}
    </SectionNavigationContext.Provider>
  );
}

export function useSectionNavigationGuard() {
  return useContext(SectionNavigationContext)?.register;
}

export function SectionLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const navigation = useContext(SectionNavigationContext);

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
};

type SidebarItemProps = {
  label: string;
  href: string;
  icon?: keyof typeof icons;
  iconSrc?: string;
  collapsed?: boolean;
};

export const SidebarItem = ({
  label,
  href,
  icon,
  iconSrc,
  collapsed = false,
}: SidebarItemProps) => {
  const pathname = usePathname();

  const active =
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  const Icon = icon ? icons[icon] : null;

  return (
    <Button
      variant={active ? "sidebarOutline" : "sidebar"}
      className={cn(
        "h-[52px] shrink-0 focus-visible:outline-offset-[-3px] focus-visible:outline-sidebar-ring",
        active
          ? "border-[color:var(--sidebar-active-border)] bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        collapsed
          ? "justify-center gap-0 px-0 has-[>svg]:px-0"
          : "justify-start",
      )}
      asChild
    >
      <SectionLink
        href={href}
        aria-current={active ? "page" : undefined}
        title={collapsed ? label : undefined}
      >
        {Icon ? (
          <Icon
            className={cn("size-8 shrink-0", !collapsed && "mr-5")}
            strokeWidth={2}
            aria-hidden="true"
          />
        ) : iconSrc ? (
          <Image
            src={iconSrc}
            alt=""
            className={collapsed ? undefined : "mr-5"}
            height={32}
            width={32}
          />
        ) : null}

        <span className={collapsed ? "sr-only" : undefined}>{label}</span>
      </SectionLink>
    </Button>
  );
};
