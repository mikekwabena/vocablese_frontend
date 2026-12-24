"use client";

import {
  PATHWAYS_CHECKOUT_PATH,
  PREMIUM_PROMOTIONS,
  PROFILE_CREDITS_PATH,
  PRO_CHECKOUT_PATH,
  SHOP_HEART_REFILL,
  SHOP_GEM_PACKS,
  SHOP_CREDIT_BUNDLES,
  SHOP_PATH,
  SHOP_PATHWAYS_BANNER,
  SHOP_PATHWAYS_PLANS,
  SHOP_PRO_FEATURES,
  SHOP_PRO_PLANS,
  VOCA_COACH_PATH,
  type ShopPaymentMethod,
} from "@/app/constants/modes-constants";
import {
  formatCredits,
  formatCurrencyMinorUnits,
} from "@/app/constants/game-constants";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Gem,
  Heart,
  Infinity,
  Sparkle,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { useEffect, useId, useRef, useState } from "react";
import { DashboardHero } from "./dashboard/dashboard-hero";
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
    <Card className="grid h-[max(330px,calc((100vh-80px)*0.28125))] grid-cols-[minmax(0,3fr)_minmax(0,2fr)] grid-rows-[minmax(0,1fr)] gap-0 overflow-x-clip overflow-y-visible rounded-2xl border border-border bg-[color:var(--dashboard-hero-surface)] bg-[image:var(--dashboard-hero-image)] bg-cover bg-center bg-no-repeat p-0 ring-0">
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
          <DashboardHero />
        </div>
      </div>
    </Card>
  );
}

/** Display the shared credit balance and its development purchase entry point. */
export function CreditsBalanceCard({
  checkoutHref = PROFILE_CREDITS_PATH,
}: {
  checkoutHref?: string;
}) {
  const { masterUser } = useMasterUser();
  const balance = masterUser.credits.balanceMinor;

  return (
    <Card className="shrink-0 flex-row flex-wrap items-center justify-between gap-4 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-6">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-accent text-[color:var(--mode-action)]">
          <Wallet aria-hidden="true" className="size-8" />
        </span>
        <div className="min-w-0 border-l border-border pl-4">
          <h2 className="text-lg font-extrabold">Credit balance</h2>
          <p className="text-3xl font-black tabular-nums">
            {formatCredits(balance)}
          </p>
        </div>
      </div>
      {process.env.NODE_ENV === "production" ? (
        <Button type="button" variant="learningAction" disabled>
          Buy credits
        </Button>
      ) : (
        <Button variant="learningAction" asChild>
          <SectionLink href={checkoutHref}>Buy credits</SectionLink>
        </Button>
      )}
    </Card>
  );
}

const pathwaysButtonClass =
  "mt-2 h-auto min-h-12 w-full max-w-lg rounded-full border-2 px-4 py-3 text-center text-[clamp(0.875rem,2.7cqw,1.5rem)] font-black uppercase";

/** Advertise Pathways or provide access to Voca for active subscribers. */
export function ShopPathwaysBanner() {
  const { masterUser } = useMasterUser();
  const canUpgrade =
    process.env.NODE_ENV !== "production" && !masterUser.hasPathways;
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
          <p className="font-bold text-amber-100">
            {Object.values(SHOP_PATHWAYS_PLANS)
              .map(
                ({ pricePence, period }) =>
                  `${formatCurrencyMinorUnits(pricePence, "gbp")}/${period}`,
              )
              .join(" · ")}
          </p>
          {masterUser.hasPathways ? (
            <Button
              asChild
              variant="ghost"
              size="lg"
              className={cn(
                pathwaysButtonClass,
                "relative border-emerald-400 bg-emerald-950 bg-linear-to-b from-[#012e21] via-[#078364] to-[#013125] text-white hover:border-emerald-200 hover:bg-emerald-950 focus-visible:outline-emerald-300 active:translate-y-0 active:shadow-none",
              )}
            >
              <SectionLink href={VOCA_COACH_PATH}>
                Pathways
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 fill-emerald-100 text-emerald-100"
                >
                  <Sparkle className="absolute -top-3 right-2 size-7 fill-current drop-shadow-[0_0_6px_#34d399]" />
                  <Sparkle className="absolute bottom-2 left-0 size-2.5 fill-current drop-shadow-[0_0_3px_#34d399]" />
                  <Sparkle className="absolute -bottom-1 left-2 size-2 fill-current drop-shadow-[0_0_3px_#34d399]" />
                  <Sparkle className="absolute bottom-1 left-4 size-2.5 fill-current drop-shadow-[0_0_3px_#34d399]" />
                </span>
              </SectionLink>
            </Button>
          ) : (
            <Button
              type={canUpgrade ? undefined : "button"}
              variant="amber"
              size="lg"
              asChild={canUpgrade}
              disabled={!canUpgrade}
              className={cn(
                pathwaysButtonClass,
                "border-amber-200 bg-linear-to-b from-amber-100 via-amber-400 to-amber-600 text-[#171019] shadow-[0_4px_0_#a76c15] disabled:hover:translate-y-0",
              )}
            >
              {canUpgrade ? (
                <SectionLink href={PATHWAYS_CHECKOUT_PATH}>
                  {action}
                </SectionLink>
              ) : (
                action
              )}
            </Button>
          )}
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
              {formatCurrencyMinorUnits(plan.pricePence, "gbp")}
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

/** Display the time remaining until the next automatic heart regeneration. */
export function HeartRegenerationTimer({
  nextHeartAt,
}: {
  nextHeartAt: number;
}) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const update = () => setNow(Date.now());
    const interval = window.setInterval(update, 1000);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", update);
    };
  }, []);

  const seconds = Math.max(0, Math.ceil((nextHeartAt - now) / 1000));
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainder = String(seconds % 60).padStart(2, "0");

  return (
    <span
      role="timer"
      aria-label={`Next heart in ${minutes}:${remainder}`}
      className="shrink-0 whitespace-nowrap text-[10px] font-semibold text-muted-foreground tabular-nums sm:text-xs"
    >
      {minutes}:{remainder}
    </span>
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

/** Select an approved credit bundle at its GBP purchase price. */
export function CreditBundleOptions({
  quantity,
  onChange,
  disabled = false,
}: {
  quantity: number;
  onChange: (quantity: number) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset
      className="grid grid-cols-2 gap-3"
      disabled={disabled}
      aria-label="Credit bundles"
    >
      {SHOP_CREDIT_BUNDLES.map((bundle) => (
        <label
          key={bundle}
          className="flex cursor-pointer flex-wrap items-center gap-2 rounded-xl border border-border bg-background p-3 font-bold has-checked:border-[color:var(--mode-action)] has-checked:bg-accent"
        >
          <input
            type="radio"
            name="credit-bundle"
            checked={quantity === bundle}
            onChange={() => onChange(bundle)}
            className="size-4 shrink-0 accent-[var(--mode-action)]"
          />
          <span className="flex-1">{bundle} credits</span>
          <span>{formatCurrencyMinorUnits(bundle * 100, "gbp")}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Choose cash or the available in-app credit balance for a product purchase. */
export function ShopPaymentOptions({
  method,
  balance,
  onChange,
  disabled = false,
}: {
  method: ShopPaymentMethod;
  balance: number;
  onChange: (method: ShopPaymentMethod) => void;
  disabled?: boolean;
}) {
  const name = useId();
  return (
    <fieldset
      className="grid gap-2"
      aria-label="Payment method"
      disabled={disabled}
    >
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background p-3 font-bold has-checked:border-[color:var(--mode-action)] has-checked:bg-accent">
        <input
          type="radio"
          name={name}
          checked={method === "cash"}
          onChange={() => onChange("cash")}
          className="size-4 accent-[var(--mode-action)]"
        />
        Pay in GBP
      </label>
      <label className="flex cursor-pointer flex-wrap items-center gap-3 rounded-xl border border-border bg-background p-3 font-bold has-checked:border-[color:var(--mode-action)] has-checked:bg-accent">
        <input
          type="radio"
          name={name}
          checked={method === "credits"}
          onChange={() => onChange("credits")}
          className="size-4 accent-[var(--mode-action)]"
        />
        <span className="flex-1">Use credits</span>
        <span className="text-sm">{formatCredits(balance)} available</span>
      </label>
    </fieldset>
  );
}

/** Buy the existing small gem packs with cash or optional credits. */
export function QuickGemPurchases() {
  const { masterUser, purchaseShopOrder } = useMasterUser();
  const balance = masterUser.credits.balanceMinor;
  const [method, setMethod] = useState<ShopPaymentMethod>("cash");
  const development = process.env.NODE_ENV !== "production";

  return (
    <div className="grid w-full gap-3 text-left">
      <ShopPaymentOptions
        method={method}
        balance={balance}
        onChange={setMethod}
        disabled={!development}
      />
      {SHOP_GEM_PACKS.slice(0, 2).map(({ gems, pricePence }) => (
        <Button
          key={gems}
          type="button"
          variant="learningAction"
          disabled={
            !development || (method === "credits" && balance < pricePence)
          }
          onClick={() => purchaseShopOrder({ kind: "gems", gems }, method)}
        >
          <Gem aria-hidden="true" className="size-4" />{" "}
          {gems.toLocaleString("en-GB")} gems ·{" "}
          {formatCurrencyMinorUnits(pricePence, "gbp")}
        </Button>
      ))}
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
            <span className="flex items-center gap-2">
              Hearts: {masterUser.isPremium ? "∞" : masterUser.lives}
              {!masterUser.isPremium &&
                masterUser.lives < SHOP_HEART_REFILL.regenerationCap &&
                masterUser.nextHeartAt !== null && (
                  <HeartRegenerationTimer
                    nextHeartAt={masterUser.nextHeartAt}
                  />
                )}
            </span>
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
