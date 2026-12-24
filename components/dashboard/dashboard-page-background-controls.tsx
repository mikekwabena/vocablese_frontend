"use client";

import { useId } from "react";

import {
  DASHBOARD_ARTWORK,
  DASHBOARD_NO_PAGE_BACKGROUND,
  DASHBOARD_PAGE_BACKGROUND_PAGES,
} from "@/app/constants/dashboard-constants";
import { useDashboardScene } from "@/app/providers/dashboard-scene-provider";

/** Choose the Dashboard page background artwork and its overlay opacity. */
export function DashboardPageBackgroundControls() {
  const { settings, setSettings } = useDashboardScene();
  const idPrefix = useId();
  const { version, overlayOpacity, pages } = settings.pageBackground;
  const overlayPercent = Math.round(overlayOpacity * 100);

  return (
    <section aria-labelledby={`${idPrefix}-title`} className="grid gap-3">
      <h2 id={`${idPrefix}-title`} className="text-base font-extrabold">
        Page background
      </h2>
      <div className="flex flex-wrap items-start gap-4">
        <label className="grid gap-1 text-sm font-bold text-muted-foreground">
          Artwork
          <select
            className="rounded-lg border border-border bg-card p-2 text-foreground"
            value={version}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                pageBackground: {
                  ...current.pageBackground,
                  version: event.target.value,
                },
              }))
            }
          >
            <option value={DASHBOARD_NO_PAGE_BACKGROUND}>None</option>
            {DASHBOARD_ARTWORK.terrain.map(([value, name]) => (
              <option key={value} value={value}>
                {value ? `v${value} · ${name}` : name}
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor={`${idPrefix}-overlay`}
          className="grid min-w-56 flex-1 gap-1 text-sm font-bold text-muted-foreground"
        >
          <span className="flex items-center justify-between gap-2">
            Overlay opacity
            <span className="tabular-nums">{overlayPercent}%</span>
          </span>
          <input
            id={`${idPrefix}-overlay`}
            type="range"
            min={0}
            max={100}
            step={5}
            value={overlayPercent}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                pageBackground: {
                  ...current.pageBackground,
                  overlayOpacity: Number(event.target.value) / 100,
                },
              }))
            }
            className="w-full cursor-pointer accent-[var(--mode-action)]"
          />
        </label>
      </div>
      <fieldset className="grid gap-1">
        <legend className="text-sm font-bold text-muted-foreground">
          Also show on
        </legend>
        <div className="flex flex-wrap items-center gap-2">
          {DASHBOARD_PAGE_BACKGROUND_PAGES.map(({ key, label }) => (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card p-2 text-sm font-bold"
            >
              <input
                type="checkbox"
                checked={pages[key]}
                onChange={(event) =>
                  setSettings((current) => ({
                    ...current,
                    pageBackground: {
                      ...current.pageBackground,
                      pages: {
                        ...current.pageBackground.pages,
                        [key]: event.target.checked,
                      },
                    },
                  }))
                }
                className="size-4 cursor-pointer accent-[var(--mode-action)]"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
