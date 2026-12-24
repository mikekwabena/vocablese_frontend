import type { ReactNode } from "react";

import { DictionaryProvider } from "@/app/providers/dictionary-provider";
import { DictionaryShell } from "@/components/dictionary/dictionary-shell";

export default function DictionaryLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <DictionaryProvider>
      <DictionaryShell>{children}</DictionaryShell>
    </DictionaryProvider>
  );
}
