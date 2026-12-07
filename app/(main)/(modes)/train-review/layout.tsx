import type { Metadata } from "next";

/** Browser title for the training and review mode. */
export const metadata: Metadata = {
  title: "Train & Review | Vocablese",
};

export default function TrainReviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
