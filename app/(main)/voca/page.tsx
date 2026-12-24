import type { Metadata } from "next";

import { VocaTutor } from "@/components/voca/voca-tutor";

export const metadata: Metadata = { title: "Voca | Vocablese" };

/** Voca AI tutor preview: prompt thread, tutor modes and placeholder settings. */
export default async function VocaPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const { view } = await searchParams;
  const initialView = view === "coach" ? "coach" : "tutor";

  return <VocaTutor key={initialView} initialView={initialView} />;
}
