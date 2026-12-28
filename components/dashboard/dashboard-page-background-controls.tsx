"use client";

import {
  DASHBOARD_NO_PAGE_BACKGROUND,
  DASHBOARD_PAGE_BACKGROUND_PAGES,
  DASHBOARD_PAGE_BACKGROUND_POSITIONS,
} from "@/app/constants/dashboard-constants";
import { useDashboardScene } from "@/app/providers/dashboard-scene-provider";
import type {
  DashboardPageBackgroundPage,
  DashboardSceneSettings,
} from "@/app/types/global.types";
import { DevAccordion } from "@/components/dev/dev-accordion";

type PageBackground =
  DashboardSceneSettings["pageBackground"][DashboardPageBackgroundPage];
const followTheme = "theme-default";

/** Choose artwork and overlay opacity independently for each page. */
export function DashboardPageBackgroundControls() {
  const { settings, setSettings, terrainOptions } = useDashboardScene();

  function updateBackground(
    page: DashboardPageBackgroundPage,
    patch: Partial<PageBackground>,
  ) {
    setSettings((current) => ({
      ...current,
      pageBackground: {
        ...current.pageBackground,
        [page]: { ...current.pageBackground[page], ...patch },
      },
    }));
  }

  return (
    <DevAccordion title="Page backgrounds">
      <div className="grid gap-3 sm:grid-cols-2">
        {DASHBOARD_PAGE_BACKGROUND_PAGES.map(({ key, label }) => {
          const { version, overlayOpacity, position } =
            settings.pageBackground[key];
          const overlayPercent = Math.round(overlayOpacity * 100);

          return (
            <fieldset
              key={key}
              className="grid min-w-0 gap-3 rounded-lg border border-border p-3"
            >
              <legend className="px-1 text-sm font-extrabold">{label}</legend>
              <label className="grid gap-1 text-sm font-bold text-muted-foreground">
                Artwork
                <select
                  className="min-w-0 rounded-lg border border-border bg-card p-2 text-foreground"
                  value={version ?? followTheme}
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    updateBackground(key, {
                      version: value === followTheme ? null : value,
                    });
                  }}
                >
                  <option value={followTheme}>
                    {key === "journey" ||
                    key === "journeyPathway" ||
                    key === "numeracyLesson" ||
                    key === "syntaxGrammar"
                      ? `Default ${label} artwork`
                      : "Follow app theme"}
                  </option>
                  <option value={DASHBOARD_NO_PAGE_BACKGROUND}>None</option>
                  {terrainOptions.map(([value, name]) => (
                    <option key={value} value={value}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm font-bold text-muted-foreground">
                Vertical position
                <select
                  className="min-w-0 rounded-lg border border-border bg-card p-2 text-foreground"
                  value={position}
                  onChange={(event) => {
                    const selected = DASHBOARD_PAGE_BACKGROUND_POSITIONS.find(
                      (option) => option.value === event.currentTarget.value,
                    );
                    if (selected) {
                      updateBackground(key, { position: selected.value });
                    }
                  }}
                >
                  {DASHBOARD_PAGE_BACKGROUND_POSITIONS.map(
                    ({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <label className="grid gap-1 text-sm font-bold text-muted-foreground">
                <span className="flex items-center justify-between gap-2">
                  Overlay opacity{" "}
                  <span className="tabular-nums">{overlayPercent}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={overlayPercent}
                  onChange={(event) =>
                    updateBackground(key, {
                      overlayOpacity: event.currentTarget.valueAsNumber / 100,
                    })
                  }
                  className="w-full cursor-pointer accent-[var(--mode-action)]"
                />
              </label>
            </fieldset>
          );
        })}
      </div>
    </DevAccordion>
  );
}
