"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <select
      aria-label="Colour theme"
      value={mounted ? theme : "system"}
      onChange={(event) => setTheme(event.target.value)}
      disabled={!mounted}
      className="rounded-md border border-input bg-background px-3 py-2 text-foreground"
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}
