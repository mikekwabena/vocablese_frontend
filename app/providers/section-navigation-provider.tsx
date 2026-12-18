"use client";

import {
  createContext,
  useContext,
  useMemo,
  useRef,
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

export function useSectionNavigation() {
  return useContext(SectionNavigationContext);
}

export function useSectionNavigationGuard() {
  return useSectionNavigation()?.register;
}
