"use client";

import { AlertDialog } from "radix-ui";
import { useRef, type ReactNode, type RefObject } from "react";

import { cn } from "@/lib/utils";

/** Accept a message and return the user's decision as a boolean. */
type ConfirmationDialogProps = {
  open: boolean;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  illustration?: ReactNode;
  confirmFocus?: RefObject<HTMLElement | null>;
  confirmDisabled?: boolean;
  children?: ReactNode;
  container?: HTMLElement;
  preventEscape?: boolean;
  onResolve: (confirmed: boolean) => void;
};

const actionClass =
  "min-h-11 rounded-xl border px-3 py-2 font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function ConfirmationDialog({
  open,
  message,
  confirmLabel,
  cancelLabel,
  illustration,
  confirmFocus,
  confirmDisabled = false,
  children,
  container,
  preventEscape = false,
  onResolve,
}: ConfirmationDialogProps) {
  const getReturnFocus = useRef<(() => HTMLElement | null) | null>(null);

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onResolve(false);
      }}
    >
      <AlertDialog.Portal container={container}>
        <AlertDialog.Overlay className="fixed inset-0 z-[110] bg-[#241145]/50" />
        <AlertDialog.Content
          aria-describedby={undefined}
          className="learning-app fixed top-1/2 left-1/2 z-[120] grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 justify-items-center gap-4 overflow-y-auto rounded-3xl border border-[color:var(--mode-border)] bg-[color:var(--mode-surface)] p-5 text-center text-foreground shadow-xl sm:gap-5 sm:p-7"
          onOpenAutoFocus={() => {
            const active = document.activeElement;
            getReturnFocus.current = () =>
              active instanceof HTMLElement ? active : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            getReturnFocus.current?.()?.focus({ preventScroll: true });
          }}
          onEscapeKeyDown={(event) => {
            if (preventEscape) event.preventDefault();
          }}
        >
          {illustration}
          <AlertDialog.Title className="text-xl leading-tight font-black sm:text-2xl">
            {message}
          </AlertDialog.Title>
          {children}
          <div className="grid w-full grid-cols-2 gap-3">
            <AlertDialog.Cancel
              className={cn(
                actionClass,
                "border-[color:var(--mode-action)] hover:bg-accent",
              )}
            >
              {cancelLabel}
            </AlertDialog.Cancel>
            <button
              type="button"
              disabled={confirmDisabled}
              className={cn(
                actionClass,
                "border-transparent bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)] not-disabled:hover:brightness-95",
              )}
              onClick={() => {
                getReturnFocus.current = confirmFocus
                  ? () => confirmFocus.current
                  : null;
                onResolve(true);
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
