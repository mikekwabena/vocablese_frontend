"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Heart, Wallet } from "lucide-react";
import { Suspense, useEffect, useState, type FormEvent } from "react";

import {
  convertCurrencyMinorUnits,
  formatCurrencyMinorUnits,
} from "@/app/constants/game-constants";
import {
  getWalletOrderDetails,
  SHOP_PATH,
  SHOP_PRO_PLANS,
  type WalletOrder,
} from "@/app/constants/modes-constants";
import {
  MasterUserGate,
  useMasterUser,
} from "@/app/providers/master-user-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type CheckoutStep = "choose" | "order" | "funds";
type PendingTransaction = { id: number; kind: "funds" | "purchase" };

/** Keep amounts in integer minor units throughout the simulated checkout. */
function parseAmount(value: string): number | null {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return null;
  const amount = Math.round(Number(value) * 100);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

/** Present the approved checkout layout using the authenticated test wallet. */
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
  const { masterUser, walletTransaction, addWalletFunds, purchaseWalletOrder } =
    useMasterUser();
  const { wallet } = masterUser;
  const [plan, setPlan] = useState<keyof typeof SHOP_PRO_PLANS>("monthly");
  const [step, setStep] = useState<CheckoutStep>(
    isProOrder ? "choose" : gemQuantity !== null ? "order" : "funds",
  );
  const [amount, setAmount] = useState("");
  const [pending, setPending] = useState<PendingTransaction | null>(null);

  const order: WalletOrder | null = isProOrder
    ? { kind: "pro", plan }
    : gemQuantity !== null
      ? { kind: "gems", gems: Number(gemQuantity) }
      : null;
  const details = order ? getWalletOrderDetails(order) : null;
  const receipt =
    pending && walletTransaction?.id === pending.id ? walletTransaction : null;
  const returning =
    receipt?.success && (pending?.kind === "purchase" || !order);
  const busy = Boolean(pending && !receipt) || Boolean(returning);
  const currentStep =
    step === "funds" && order && pending?.kind === "funds" && receipt?.success
      ? "order"
      : step;
  const balance = convertCurrencyMinorUnits(
    wallet.balance,
    wallet.baseCurrency,
    wallet.activeCurrency,
  );
  const cost = details
    ? convertCurrencyMinorUnits(
        details.priceMinor,
        details.currency,
        wallet.baseCurrency,
      )
    : 0;
  const price = convertCurrencyMinorUnits(
    cost,
    wallet.baseCurrency,
    wallet.activeCurrency,
  );
  const shortfall = convertCurrencyMinorUnits(
    Math.max(0, cost - wallet.balance),
    wallet.baseCurrency,
    wallet.activeCurrency,
  );
  const remaining = convertCurrencyMinorUnits(
    Math.max(0, wallet.balance - cost),
    wallet.baseCurrency,
    wallet.activeCurrency,
  );
  const sufficient = wallet.balance >= cost;
  const alreadyPro = isProOrder && masterUser.isPremium;
  const fundingAmount = parseAmount(amount);
  const format = (value: number) =>
    formatCurrencyMinorUnits(value, wallet.activeCurrency);

  useEffect(() => {
    if (returning) router.replace(returnPath);
  }, [returning, returnPath, router]);

  function openFunding() {
    setPending(null);
    setAmount(shortfall > 0 ? (shortfall / 100).toFixed(2) : "");
    setStep("funds");
  }

  function submitFunds(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || fundingAmount === null) return;
    setPending({ id: addWalletFunds(fundingAmount), kind: "funds" });
  }

  function confirmPurchase() {
    if (!order || !details || !sufficient || busy || alreadyPro) return;
    setStep("order");
    setPending({ id: purchaseWalletOrder(order), kind: "purchase" });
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
            {details?.title ?? "Add funds to your wallet"}
          </h1>
          {currentStep === "choose" ? (
            <p className="text-xl font-bold">
              Unlimited hearts and Premium Word Groups
            </p>
          ) : details ? (
            <>
              <p className="text-xl font-bold">{details.description}</p>
              <p className="text-3xl font-black tabular-nums">
                {formatCurrencyMinorUnits(details.priceMinor, details.currency)}
                {details.period && (
                  <span className="text-lg"> / {details.period}</span>
                )}
              </p>
            </>
          ) : null}
          {(currentStep !== "order" || !details) && (
            <p className="text-lg font-bold">
              Wallet balance {format(balance)}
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
        {currentStep === "choose" && (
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
                    {formatCurrencyMinorUnits(
                      option.priceMinor,
                      option.currency,
                    )}{" "}
                    / {option.period}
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

        {currentStep === "order" && (
          <>
            <h2 className="text-3xl font-black">
              {sufficient ? "Confirm your order" : "Wallet balance"}
            </h2>
            <dl className="grid gap-3 font-bold">
              <div className="flex justify-between gap-2 rounded-xl bg-accent p-3">
                <dt>{sufficient ? "Wallet balance" : "Available balance"}</dt>
                <dd className="tabular-nums">{format(balance)}</dd>
              </div>
              <div className="flex justify-between gap-2 rounded-xl bg-accent p-3">
                <dt>Order total</dt>
                <dd className="tabular-nums">{format(price)}</dd>
              </div>
              <div className="flex justify-between gap-2 rounded-xl border border-[color:var(--mode-border)] bg-accent p-3">
                <dt>{sufficient ? "Remaining balance" : "Amount needed"}</dt>
                <dd className="tabular-nums">
                  {format(sufficient ? remaining : shortfall)}
                </dd>
              </div>
            </dl>
            <p
              role="status"
              className={
                sufficient
                  ? "flex items-center justify-center gap-2 font-bold text-green-700 dark:text-green-300"
                  : "text-center font-bold text-amber-700 dark:text-amber-300"
              }
            >
              {sufficient && <Check aria-hidden="true" className="size-5" />}
              {alreadyPro
                ? "Pro already active"
                : sufficient
                  ? "Sufficient funds"
                  : "Insufficient funds"}
            </p>
            <Button
              type="button"
              variant="learningAction"
              size="lg"
              disabled={busy || alreadyPro}
              onClick={sufficient ? confirmPurchase : openFunding}
            >
              {sufficient ? "Confirm purchase" : "Add funds"}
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

        {currentStep === "funds" && (
          <form className="flex flex-col gap-6" onSubmit={submitFunds}>
            <h2 className="text-3xl font-black">Add funds</h2>
            {order && (
              <p className="text-lg font-bold">
                Amount needed {format(shortfall)}
              </p>
            )}
            <label className="grid gap-2 font-bold">
              Amount to add ({wallet.activeCurrency.toUpperCase()})
              <input
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="h-14 w-full rounded-xl border border-border bg-background px-4 text-xl focus-visible:outline-2 focus-visible:outline-ring"
                required
              />
            </label>
            <Button
              type="submit"
              variant="learningAction"
              size="lg"
              disabled={busy || fundingAmount === null}
            >
              Add funds
            </Button>
            {order && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setPending(null);
                  setStep("order");
                }}
                className="self-center font-bold text-[color:var(--mode-action)] underline"
              >
                Back to order
              </button>
            )}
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
