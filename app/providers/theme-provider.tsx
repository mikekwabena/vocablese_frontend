"use client";

import { usePathname } from "next/navigation";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

import { LIGHT_ONLY_PUBLIC_PATHS } from "@/app/constants/styling-constants";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lightOnly =
    pathname === "/" ||
    LIGHT_ONLY_PUBLIC_PATHS.some(
      (path) => pathname === path || pathname?.startsWith(`${path}/`),
    );

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      forcedTheme={lightOnly ? "light" : undefined}
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
