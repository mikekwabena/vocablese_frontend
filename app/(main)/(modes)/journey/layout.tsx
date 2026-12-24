import type { Metadata } from "next";

import { LearningViewport } from "@/components/feed-wrapper";

/** Browser title for the training and review mode. */
export const metadata: Metadata = {
  title: "Journey | Vocablese",
};

export default function JourneyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LearningViewport>{children}</LearningViewport>;
}
