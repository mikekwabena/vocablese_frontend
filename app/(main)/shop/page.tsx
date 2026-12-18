import type { Metadata } from "next";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";

import {
  SHOP_GAME_HELPERS,
  SHOP_GEM_PACKS,
  SHOP_TIMER_HELPERS,
  STRIPE_PATH,
} from "@/app/constants/modes-constants";
import {
  DailyQuestsCard,
  FeedWrapper,
  LearningViewport,
} from "@/components/feed-wrapper";
import {
  CreditsBalanceCard,
  ShopPathwaysBanner,
  ShopProCard,
} from "@/components/promo";
import { formatCurrencyMinorUnits } from "@/app/constants/game-constants";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SectionLink } from "@/components/navigation/sidebarItem";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";

export const metadata: Metadata = { title: "Shop | Vocablese" };

/** Format the agreed Gem bundle quantities. */
const gemQuantityFormat = new Intl.NumberFormat("en-GB");

function ShopGemsCard() {
  return (
    <Card className="shrink-0 gap-4 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-6">
      <h2 className="text-2xl font-black">Gems</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {SHOP_GEM_PACKS.map(({ gems, pricePence }) => (
          <div
            key={gems}
            className="flex min-w-0 flex-col items-center gap-3 rounded-xl border border-border bg-background p-3"
          >
            <Image
              src="/images/money-system/pile%20of%20gems.png"
              alt=""
              width={144}
              height={144}
              className="h-24 w-full object-contain sm:h-28"
            />
            <p className="text-xl font-extrabold tabular-nums">
              ×{gemQuantityFormat.format(gems)}
            </p>
            {process.env.NODE_ENV === "production" ? (
              <Button
                type="button"
                variant="learningAction"
                disabled
                className="w-full disabled:hover:translate-y-0"
              >
                {formatCurrencyMinorUnits(pricePence, "gbp")}
              </Button>
            ) : (
              <Button variant="learningAction" className="w-full" asChild>
                <SectionLink
                  href={`${STRIPE_PATH}?gems=${gems}`}
                  aria-label={`Purchase ${gemQuantityFormat.format(gems)} gems for ${formatCurrencyMinorUnits(pricePence, "gbp")}`}
                >
                  {formatCurrencyMinorUnits(pricePence, "gbp")}
                </SectionLink>
              </Button>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Display the specified products and quantities before purchasing is enabled. */
function ShopPackSection({
  title,
  helpers,
}: {
  title: string;
  helpers: readonly {
    label: string;
    icon: LucideIcon;
    packs: readonly string[];
  }[];
}) {
  return (
    <Card className="shrink-0 gap-4 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-6">
      <h2 className="text-2xl font-black">{title}</h2>
      {helpers.map(({ label, icon: Icon, packs }) => (
        <div key={label} className="grid gap-2 min-[480px]:grid-cols-3">
          {packs.map((pack) => (
            <button
              key={pack}
              type="button"
              disabled
              className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[color:var(--mode-border)] bg-background p-3 text-left"
            >
              <span className="flex min-w-0 flex-1 flex-col items-start gap-2 font-bold">
                <Icon
                  aria-hidden="true"
                  className="size-8 shrink-0 text-[color:var(--mode-action)]"
                />
                <span className="wrap-anywhere">{label}</span>
              </span>
              <span className="shrink-0 rounded-lg border border-border bg-accent px-2 py-1 font-extrabold tabular-nums">
                {pack}
              </span>
            </button>
          ))}
        </div>
      ))}
    </Card>
  );
}

export default function ShopPage() {
  return (
    <LearningViewport>
      <div className="mx-auto grid min-h-full w-full max-w-6xl grid-cols-1 gap-4 px-3 pt-4 pb-16 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)]">
        <SetPageTitle title="Shop" />
        <section
          aria-label="Shop offers"
          data-learning-scroll
          className="scrollbar-hide flex min-w-0 flex-col gap-4 xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
        >
          <ShopPathwaysBanner />
          <ShopProCard />
          <CreditsBalanceCard checkoutHref={STRIPE_PATH} />
          <ShopGemsCard />
          <ShopPackSection title="Game Helpers" helpers={SHOP_GAME_HELPERS} />
          <ShopPackSection title="Timers" helpers={SHOP_TIMER_HELPERS} />
        </section>
        <aside
          aria-label="Shop feedback"
          className="hidden min-h-0 min-w-0 xl:block xl:overflow-y-auto"
        >
          <FeedWrapper showStatus>
            <DailyQuestsCard />
          </FeedWrapper>
        </aside>
      </div>
    </LearningViewport>
  );
}
