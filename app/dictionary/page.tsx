import type { Metadata } from "next";
import { DictionaryWorkspace } from "@/components/dictionary/dictionary-workspace";
import { dictionaryEntries } from "@/lib/dictionary-data";

export const metadata: Metadata = { title: "Explore Dictionary · Vocablese" };

export default function DictionaryPage() {
  // Replace this import with an awaited database query when connecting your backend.
  return <DictionaryWorkspace entries={dictionaryEntries} />;
}
