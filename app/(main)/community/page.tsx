import type { Metadata } from "next";

import { CommunityFeed } from "@/components/community/community-feed";

export const metadata: Metadata = { title: "Community | Vocablese" };

/** Language community feed with contributions, guild and event panels. */
export default function CommunityPage() {
  return <CommunityFeed />;
}
