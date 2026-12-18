"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Heart, Wallet } from "lucide-react";
import { Suspense, useEffect, useState, type FormEvent } from "react";

import {
  formatCredits,
  formatCurrencyMinorUnits,
} from "@/app/constants/game-constants";
import {
  getShopOrderDetails,
  SHOP_PATH,
  SHOP_CREDIT_BUNDLES,
  SHOP_PRO_PLANS,
  type ShopOrder,
  type ShopPaymentMethod,
} from "@/app/constants/modes-constants";
import {
  MasterUserGate,
  useMasterUser,
} from "@/app/providers/master-user-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CreditBundleOptions, ShopPaymentOptions } from "@/components/promo";

type CheckoutStep = "choose" | "order" | "funds";

/** Present the approved checkout layout using the authenticated simulated payment methods. */
function CheckoutContent({
  isProOrder,
  gemQuantity,
  returnPath,
}: {
  isProOrder: boolean;
  gemQuantity: string | null;
  returnPath: string;
}) {
  const router = useRouter();
  const { masterUser, shopTransaction, purchaseCredits, purchaseShopOrder } =
    useMasterUser();
  const [plan, setPlan] = useState<keyof typeof SHOP_PRO_PLANS>("monthly");
  const [step, setStep] = useState<CheckoutStep>(
    isProOrder ? "choose" : gemQuantity !== null ? "order" : "funds",
  );
  const [quantity, setQuantity] = useState<number>(SHOP_CREDIT_BUNDLES[0]);
  const [method, setMethod] = useState<ShopPaymentMethod>("cash");
  const [pending, setPending] = useState<number | null>(null);

  const order: ShopOrder | null = isProOrder
    ? { kind: "pro", plan }
    : gemQuantity !== null
      ? { kind: "gems", gems: Number(gemQuantity) }
      : null;
  const details = order ? getShopOrderDetails(order) : null;
  const receipt =
    pending !== null && shopTransaction?.id === pending
      ? shopTransaction
      : null;
  const returning = receipt?.success;
  const busy = (pending !== null && !receipt) || Boolean(returning);
  const balance = masterUser.credits.balanceMinor;
  const cost = details?.pricePence ?? 0;
  const remaining = Math.max(0, balance - cost);
  const usingCredits = method === "credits";
  const sufficient = !usingCredits || balance >= cost;
  const alreadyPro = isProOrder && masterUser.isPremium;

  useEffect(() => {
    if (returning) router.replace(returnPath);
  }, [returning, returnPath, router]);

  function submitFunds(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setPending(purchaseCredits(quantity));
  }

  function confirmPurchase() {
    if (!order || !details || !sufficient || busy || alreadyPro) return;
    setStep("order");
    setPending(purchaseShopOrder(order, method));
  }

  if (order && !details) {
    return (
      <Card className="mx-auto max-w-xl gap-4 border border-border p-6">
        <h1 className="text-2xl font-black">Order unavailable</h1>
        <Link href={SHOP_PATH} className="font-bold underline">
          Back to Shop
        </Link>
      </Card>
    );
  }

  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]">
      <Card className="min-w-0 justify-between gap-6 rounded-2xl border border-border bg-accent p-6 ring-0 sm:min-h-[28rem] sm:p-8">
        <div className="grid gap-4">
          <h1 className="text-3xl font-black sm:text-4xl">
            {details?.title ?? "Buy Vocablese Credits"}
          </h1>
          {step === "choose" ? (
            <p className="text-xl font-bold">
              Unlimited hearts and Premium Word Groups
            </p>
          ) : details ? (
            <>
              <p className="text-xl font-bold">{details.description}</p>
              <p className="text-3xl font-black tabular-nums">
                {formatCurrencyMinorUnits(details.pricePence, "gbp")}
                {details.period && (
                  <span className="text-lg"> / {details.period}</span>
                )}
              </p>
            </>
          ) : null}
          {(step !== "order" || !details) && (
            <p className="text-lg font-bold">
              Credit balance {formatCredits(balance)}
            </p>
          )}
        </div>
        <div
          className="grid h-32 place-items-center sm:h-48"
          aria-hidden="true"
        >
          {isProOrder ? (
            <Heart className="size-32 fill-amber-400 text-amber-500 sm:size-40" />
          ) : order ? (
            <Image
              src="/images/money-system/pile%20of%20gems.png"
              alt=""
              width={200}
              height={200}
              className="h-full w-full object-contain"
            />
          ) : (
            <Wallet className="size-32 text-[color:var(--mode-action)] sm:size-40" />
          )}
        </div>
      </Card>

      <Card className="min-w-0 gap-6 rounded-2xl border border-[color:var(--mode-border)] p-6 ring-0 sm:p-8">
        {step === "choose" && (
          <>
            <h2 className="text-3xl font-black">Choose your plan</h2>
            <fieldset className="grid gap-3" aria-label="Pro plan">
              {Object.entries(SHOP_PRO_PLANS).map(([key, option]) => (
                <label
                  key={key}
                  className="flex cursor-pointer flex-wrap items-center gap-3 rounded-xl border border-border bg-background p-4 font-bold has-checked:border-[color:var(--mode-action)] has-checked:bg-accent"
                >
                  <input
                    type="radio"
                    name="pro-plan"
                    checked={plan === key}
                    onChange={() => setPlan(key as keyof typeof SHOP_PRO_PLANS)}
                    className="size-5 shrink-0 accent-[var(--mode-action)]"
                  />
                  <span className="flex-1">{option.label}</span>
                  <span className="tabular-nums">
                    {formatCurrencyMinorUnits(option.pricePence, "gbp")} /{" "}
                    {option.period}
                  </span>
                </label>
              ))}
            </fieldset>
            <Button
              type="button"
              variant="learningAction"
              size="lg"
              onClick={() => setStep("order")}
            >
              Continue
            </Button>
          </>
        )}

        {step === "order" && (
          <>
            <h2 className="text-3xl font-black">Confirm your order</h2>
            <ShopPaymentOptions
              method={method}
              balance={balance}
              onChange={setMethod}
              disabled={busy}
            />
            <dl className="grid gap-3 font-bold">
              <div className="flex justify-between gap-2 rounded-xl bg-accent p-3">
                <dt>Order total</dt>
                <dd className="tabular-nums">
                  {formatCurrencyMinorUnits(cost, "gbp")}
                </dd>
              </div>
              {usingCredits && (
                <div className="flex justify-between gap-2 rounded-xl border border-[color:var(--mode-border)] bg-accent p-3">
                  <dt>{sufficient ? "Remaining credits" : "Credits needed"}</dt>
                  <dd className="tabular-nums">
                    {formatCredits(sufficient ? remaining : cost - balance)}
                  </dd>
                </div>
              )}
            </dl>
            <p
              role="status"
              className="text-center font-bold text-muted-foreground"
            >
              {alreadyPro
                ? "Pro already active"
                : !sufficient
                  ? "Insufficient credits. Buy credits from Profile or Shop, or pay in GBP."
                  : ""}
            </p>
            <Button
              type="button"
              variant="learningAction"
              size="lg"
              disabled={busy || alreadyPro || !sufficient}
              onClick={confirmPurchase}
            >
              Confirm purchase
            </Button>
            {isProOrder && (
              <button
                type="button"
                className="self-center font-bold text-[color:var(--mode-action)] underline"
                disabled={busy}
                onClick={() => {
                  setPending(null);
                  setStep("choose");
                }}
              >
                Back to plans
              </button>
            )}
          </>
        )}

        {step === "funds" && (
          <form className="flex flex-col gap-6" onSubmit={submitFunds}>
            <h2 className="text-3xl font-black">Buy credits</h2>
            <CreditBundleOptions
              quantity={quantity}
              onChange={setQuantity}
              disabled={busy}
            />
            <Button
              type="submit"
              variant="learningAction"
              size="lg"
              disabled={busy}
            >
              Buy {quantity} credits
            </Button>
          </form>
        )}
        {receipt && !receipt.success && (
          <p role="alert" className="font-bold text-destructive">
            Unable to complete the test transaction.
          </p>
        )}
        <p className="text-center text-sm text-muted-foreground">
          Simulated transaction
        </p>
      </Card>
    </div>
  );
}

function CheckoutRoute() {
  const parameters = useSearchParams();
  return (
    <CheckoutContent
      key={parameters.toString()}
      isProOrder={parameters.get("order") === "pro"}
      gemQuantity={parameters.get("gems")}
      returnPath={
        parameters.get("returnTo") === "profile" ? "/profile" : SHOP_PATH
      }
    />
  );
}

export default function StripePage() {
  return (
    <MasterUserGate>
      <main className="learning-app min-h-dvh bg-background px-4 py-8 text-foreground sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-8">
          <header className="grid items-center gap-4 sm:grid-cols-3">
            <Link
              href={SHOP_PATH}
              className="flex items-center gap-2 font-bold text-[color:var(--mode-action)]"
            >
              <ArrowLeft aria-hidden="true" className="size-5" />
              Back to Shop
            </Link>
            <Image
              src="/images/logo/v2/vocablese-text-only.png"
              alt="Vocablese"
              width={200}
              height={40}
              className="justify-self-center dark:brightness-0 dark:invert"
            />
          </header>
          {process.env.NODE_ENV === "production" ? (
            <Card className="gap-3 border border-border p-6">
              <h1 className="text-2xl font-black">
                Test transactions unavailable
              </h1>
            </Card>
          ) : (
            <Suspense fallback={<p role="status">Loading checkout…</p>}>
              <CheckoutRoute />
            </Suspense>
          )}
        </div>
      </main>
    </MasterUserGate>
  );
}
