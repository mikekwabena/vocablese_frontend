"use client";

import {
  PREMIUM_PROMOTIONS,
  PROFILE_WALLET_PATH,
  PRO_CHECKOUT_PATH,
  SHOP_HEART_REFILL,
  SHOP_GEM_PACKS,
  SHOP_PATH,
  SHOP_PATHWAYS_BANNER,
  SHOP_PRO_FEATURES,
  SHOP_PRO_PLANS,
} from "@/app/constants/modes-constants";
import {
  convertCurrencyMinorUnits,
  formatCurrencyMinorUnits,
} from "@/app/constants/game-constants";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { cn } from "@/lib/utils";
import { ArrowRight, Gem, Heart, Infinity, Wallet } from "lucide-react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { useRef, useState, type FormEvent } from "react";
import { JourneyHero } from "./journey/journey-hero";
import { SectionLink } from "./navigation/sidebarItem";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

/** Show the current Premium offer and link to the shop. */
export function Promo({
  offer = "pro",
}: {
  offer?: keyof typeof PREMIUM_PROMOTIONS;
}) {
  const { title, description, action, icon: Icon } = PREMIUM_PROMOTIONS[offer];

  return (
    <Card className="gap-3 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-5">
      <h3 className="flex items-center gap-2 text-lg font-extrabold">
        <Icon
          aria-hidden="true"
          className="size-5 shrink-0 text-[color:var(--mode-action)]"
        />
        {title}
      </h3>
      <p className="text-muted-foreground">{description}</p>
      <Button variant="learningAction" className="w-full" size="lg" asChild>
        <SectionLink href={SHOP_PATH}>{action}</SectionLink>
      </Button>
    </Card>
  );
}

/** Show the dashboard-style Pro upgrade offer in the Profile content. */
export function ProfileUpgradeBanner({
  headingClassName,
}: {
  headingClassName: string;
}) {
  const { masterUser } = useMasterUser();
  if (masterUser.isPremium) return null;

  const { title, description, action } = PREMIUM_PROMOTIONS.pro;

  return (
    <Card className="grid h-[max(330px,calc((100vh-80px)*0.28125))] grid-cols-[minmax(0,3fr)_minmax(0,2fr)] grid-rows-[minmax(0,1fr)] gap-0 overflow-x-clip overflow-y-visible rounded-2xl border border-border bg-[color:var(--journey-hero-surface)] bg-[image:var(--journey-hero-image)] bg-cover bg-center bg-no-repeat p-0 ring-0">
      <div className="flex min-w-0 flex-col items-start justify-center gap-3 py-6 pl-4 sm:gap-4 sm:pl-8">
        <h2
          className={cn(
            "text-2xl tracking-tight text-foreground sm:text-4xl xl:text-6xl",
            headingClassName,
          )}
        >
          {title}
        </h2>
        <p className="text-foreground sm:text-xl xl:text-2xl">{description}</p>
        <Button
          variant="learningAction"
          size="lg"
          asChild
          className="mt-2 w-full max-w-[250px] gap-2 px-2 sm:gap-6 sm:px-6"
        >
          <SectionLink href={SHOP_PATH}>
            {action}
            <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
          </SectionLink>
        </Button>
      </div>
      <div aria-hidden="true" className="relative min-h-0 min-w-0">
        <div className="absolute inset-0">
          <JourneyHero />
        </div>
      </div>
    </Card>
  );
}

/** Display the shared wallet and its development funding entry point. */
export function ProfileWalletCard() {
  const { masterUser } = useMasterUser();
  const { wallet } = masterUser;
  const balance = convertCurrencyMinorUnits(
    wallet.balance,
    wallet.baseCurrency,
    wallet.activeCurrency,
  );

  return (
    <Card className="flex-row flex-wrap items-center justify-between gap-4 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-6">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-accent text-[color:var(--mode-action)]">
          <Wallet aria-hidden="true" className="size-8" />
        </span>
        <div className="min-w-0 border-l border-border pl-4">
          <h2 className="text-lg font-extrabold">Wallet balance</h2>
          <p className="text-3xl font-black tabular-nums">
            {formatCurrencyMinorUnits(balance, wallet.activeCurrency)}
          </p>
        </div>
      </div>
      {process.env.NODE_ENV === "production" ? (
        <Button type="button" variant="learningAction" disabled>
          Add funds
        </Button>
      ) : (
        <Button variant="learningAction" asChild>
          <SectionLink href={PROFILE_WALLET_PATH}>Add funds</SectionLink>
        </Button>
      )}
    </Card>
  );
}

/** Advertise Pathways using the Shop's gold banner. */
export function ShopPathwaysBanner() {
  const { badge, title, benefit, action, background, mascot } =
    SHOP_PATHWAYS_BANNER;

  return (
    <Card className="@container relative isolate shrink-0 gap-0 overflow-hidden rounded-2xl border-2 border-amber-300 bg-[#140c20] p-0 text-white shadow-sm ring-0">
      <Image
        src={background}
        alt=""
        fill
        sizes="(min-width: 1280px) 70vw, 100vw"
        className="-z-10 object-cover"
      />
      <div className="grid items-center gap-2 p-5 @min-[440px]:min-h-64 @min-[440px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @min-[680px]:min-h-[330px] @min-[680px]:p-8">
        <div className="flex min-w-0 flex-col items-start gap-3">
          <span className="rounded-full border-2 border-amber-300 px-4 py-1 text-[clamp(0.75rem,2.6cqw,1.25rem)] font-black text-amber-200">
            {badge}
          </span>
          <h2 className="text-[clamp(1.75rem,5.2cqw,3.5rem)] leading-tight font-black tracking-tight text-white">
            {title}
          </h2>
          <p className="text-[clamp(1rem,2.5cqw,1.375rem)] text-violet-200">
            {benefit.introduction} <strong>{benefit.vocabulary}</strong>{" "}
            {benefit.connector} <strong>{benefit.duration}</strong>
          </p>
          <Button
            type="button"
            variant="amber"
            size="lg"
            disabled
            className="mt-2 h-auto min-h-12 w-full max-w-lg rounded-full border-2 border-amber-200 bg-linear-to-b from-amber-100 via-amber-400 to-amber-600 px-4 py-3 text-center text-[clamp(0.875rem,2.7cqw,1.5rem)] font-black text-[#171019] uppercase shadow-[0_4px_0_#a76c15] disabled:hover:translate-y-0"
          >
            {action}
          </Button>
        </div>
        <Image
          src={mascot}
          alt=""
          width={1254}
          height={1254}
          className="mx-auto h-auto max-h-72 w-full object-contain @max-[439px]:max-w-48 @min-[680px]:max-h-80"
        />
      </div>
    </Card>
  );
}

/** Show Pro benefits and the current provisional heart-refill state. */
export function ShopProCard() {
  const { masterUser } = useMasterUser();
  const [quickShop, setQuickShop] = useState(false);

  return (
    <Card className="shrink-0 gap-5 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-6">
      <h2 className="text-2xl font-black">Pro: Unlock Premium features</h2>
      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        {SHOP_PRO_FEATURES.map((feature) => (
          <div key={feature} className="flex min-w-0 items-center gap-2">
            <span className="rounded-xl border border-[color:var(--mode-border)] bg-accent px-3 py-2 text-center font-extrabold">
              {feature}
            </span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
          </div>
        ))}
        <span className="font-semibold text-muted-foreground">And more...</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {Object.values(SHOP_PRO_PLANS).map((plan) => (
          <div
            key={plan.period}
            className="rounded-xl border border-border bg-background p-3"
          >
            <p className="font-bold text-muted-foreground">{plan.label}</p>
            <p className="text-lg font-extrabold tabular-nums">
              {formatCurrencyMinorUnits(plan.priceMinor, plan.currency)}
              <span className="text-sm font-semibold text-muted-foreground">
                {" "}
                / {plan.period}
              </span>
            </p>
          </div>
        ))}
      </div>
      <h3 className="text-xl font-extrabold">Hearts</h3>
      <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-14 shrink-0 place-items-center rounded-xl border border-border bg-background">
            <Heart
              aria-hidden="true"
              className="size-8 fill-destructive text-destructive"
            />
          </span>
          <div>
            <h4 className="font-extrabold">Refill Hearts</h4>
            <p className="text-muted-foreground">
              Fill up your hearts to continue learning at your own pace.
            </p>
          </div>
        </div>
        <HeartPurchaseOptions onBuyGems={() => setQuickShop(true)} />
        {quickShop && (
          <QuickShop initialTab="gems" onClose={() => setQuickShop(false)} />
        )}
      </div>
      <div className="grid items-center gap-3 border-t border-border pt-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative grid size-14 shrink-0 place-items-center rounded-xl border border-border bg-background">
            <Heart
              aria-hidden="true"
              className="size-9 fill-destructive text-destructive"
            />
            <Infinity
              aria-hidden="true"
              className="absolute size-5 stroke-white"
            />
          </span>
          <div>
            <h4 className="font-extrabold">Infinite Hearts</h4>
            <p className="text-muted-foreground">
              Play, play and play some more. Hearts never run out!
            </p>
          </div>
        </div>
        {masterUser.isPremium || process.env.NODE_ENV === "production" ? (
          <Button
            type="button"
            variant="learningAction"
            disabled
            className="w-full min-w-36 disabled:hover:translate-y-0"
          >
            {masterUser.isPremium ? "Pro active" : "Get Pro"}
          </Button>
        ) : (
          <Button variant="learningAction" className="w-full min-w-36" asChild>
            <SectionLink href={PRO_CHECKOUT_PATH}>Get Pro</SectionLink>
          </Button>
        )}
      </div>
    </Card>
  );
}

/** Shared availability rules for all heart purchases. */
export function HeartPurchaseOptions({ onBuyGems }: { onBuyGems: () => void }) {
  const { masterUser, purchaseHearts } = useMasterUser();
  const { lives, gems, isPremium } = masterUser;
  return (
    <div className="grid gap-2">
      {SHOP_HEART_REFILL.bundles.map(({ hearts, cost }) => (
        <Button
          key={hearts}
          type="button"
          variant="learningAction"
          disabled={
            isPremium ||
            lives + hearts > SHOP_HEART_REFILL.fullLives ||
            gems < cost
          }
          onClick={() => purchaseHearts(hearts)}
        >
          <Heart aria-hidden="true" className="size-4" /> +{hearts} · {cost}{" "}
          Gems
        </Button>
      ))}
      {!isPremium &&
        SHOP_HEART_REFILL.bundles.some(
          ({ hearts, cost }) =>
            lives + hearts <= SHOP_HEART_REFILL.fullLives && gems < cost,
        ) && (
          <button
            type="button"
            className="font-bold underline"
            onClick={onBuyGems}
          >
            Purchase gems
          </button>
        )}
    </div>
  );
}

/** Buy the existing small gem packs through the development wallet. */
export function QuickGemPurchases() {
  const { masterUser, purchaseWalletOrder, addWalletFunds } = useMasterUser();
  const { wallet } = masterUser;
  const [amount, setAmount] = useState("");
  const [fundingOpen, setFundingOpen] = useState(false);
  const development = process.env.NODE_ENV !== "production";
  const fundingMinor = Math.round(Number(amount) * 100);

  function submitFunds(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!Number.isSafeInteger(fundingMinor) || fundingMinor <= 0) return;
    addWalletFunds(fundingMinor);
    setAmount("");
    setFundingOpen(false);
  }

  return (
    <div className="grid w-full gap-3 text-left">
      <p className="font-bold">
        Wallet:{" "}
        {formatCurrencyMinorUnits(
          convertCurrencyMinorUnits(
            wallet.balance,
            wallet.baseCurrency,
            wallet.activeCurrency,
          ),
          wallet.activeCurrency,
        )}
      </p>
      {SHOP_GEM_PACKS.slice(0, 2).map(({ gems, pricePence }) => (
        <Button
          key={gems}
          type="button"
          variant="learningAction"
          disabled={!development || wallet.balance < pricePence}
          onClick={() => purchaseWalletOrder({ kind: "gems", gems })}
        >
          <Gem aria-hidden="true" className="size-4" />{" "}
          {gems.toLocaleString("en-GB")} gems ·{" "}
          {formatCurrencyMinorUnits(pricePence, "gbp")}
        </Button>
      ))}
      <Button
        type="button"
        variant="default"
        disabled={!development}
        onClick={() => setFundingOpen((open) => !open)}
      >
        Add wallet funds
      </Button>
      {fundingOpen && (
        <form onSubmit={submitFunds} className="grid gap-2">
          <label className="font-bold">
            Amount ({wallet.activeCurrency.toUpperCase()})
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background p-2"
            />
          </label>
          <Button
            type="submit"
            disabled={!Number.isSafeInteger(fundingMinor) || fundingMinor <= 0}
          >
            Add funds
          </Button>
        </form>
      )}
    </div>
  );
}

/** Open the same quick shop from either account status icon. */
export function QuickShop({
  initialTab,
  onClose,
}: {
  initialTab: "hearts" | "gems";
  onClose: () => void;
}) {
  const { masterUser } = useMasterUser();
  const [tab, setTab] = useState(initialTab);
  const returnFocus = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[130] bg-[#241145]/50" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={() => {
            const active = document.activeElement;
            returnFocus.current = active instanceof HTMLElement ? active : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocus.current?.focus({ preventScroll: true });
          }}
          className="learning-app fixed top-1/2 left-1/2 z-[140] grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-3xl border border-border bg-card p-5 text-foreground shadow-xl"
        >
          <Dialog.Title className="text-xl font-black">Quick Shop</Dialog.Title>
          <div className="flex justify-between font-bold">
            <span>Hearts: {masterUser.isPremium ? "∞" : masterUser.lives}</span>
            <span>Gems: {masterUser.gems.toLocaleString("en-GB")}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant={tab === "hearts" ? "learningAction" : "default"}
              aria-pressed={tab === "hearts"}
              onClick={() => setTab("hearts")}
            >
              Hearts
            </Button>
            <Button
              type="button"
              variant={tab === "gems" ? "learningAction" : "default"}
              aria-pressed={tab === "gems"}
              onClick={() => setTab("gems")}
            >
              Gems
            </Button>
          </div>
          {tab === "hearts" ? (
            <HeartPurchaseOptions onBuyGems={() => setTab("gems")} />
          ) : (
            <QuickGemPurchases />
          )}
          <div className="flex justify-between gap-2">
            <SectionLink
              href={SHOP_PATH}
              className="self-center font-bold underline"
              onClick={onClose}
            >
              Full Shop
            </SectionLink>
            <Dialog.Close asChild>
              <Button type="button" variant="default">
                Close
              </Button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
