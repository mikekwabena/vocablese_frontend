"use client";

import { useId } from "react";

import {
  DASHBOARD_ARTWORK,
  DASHBOARD_CLOUD_DURATION,
  DASHBOARD_ISLANDS,
  DASHBOARD_LAYOUTS,
  DASHBOARD_LAYER_CONTROLS,
  DASHBOARD_SPRITE_MOTION,
  DASHBOARD_SPRITE_SCALE,
  DASHBOARD_SPRITE_SPEED,
  dashboardArtworkPath,
  dashboardCloudOptions,
  dashboardIslandPath,
  resolveDashboardCloud,
} from "@/app/constants/dashboard-constants";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { DASHBOARD_PATH } from "@/app/constants/modes-constants";
import type {
  DashboardSceneSettings,
  DashboardSceneTheme,
} from "@/app/types/global.types";
import { useDashboardScene } from "@/app/providers/dashboard-scene-provider";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { DevAccordion } from "@/components/dev/dev-accordion";
import { Button } from "@/components/ui/button";
import styles from "./dashboard-scene.module.css";

/** Browse the shared artwork with the same controls in each Dev section. */
export function DashboardArtworkPreviews({
  layer: key,
  label,
  artwork,
  selectedArtwork,
  theme,
  onSelect,
  fullWidth = false,
}: {
  layer: keyof typeof DASHBOARD_ARTWORK;
  label: string;
  artwork: readonly (readonly [string, string])[];
  selectedArtwork: string;
  theme: DashboardSceneTheme;
  onSelect: (value: string) => void;
  fullWidth?: boolean;
}) {
  const isCloudLayer = key !== "terrain";
  return (
    <div
      className={`grid w-full gap-1 ${fullWidth ? "grid-cols-[repeat(auto-fill,minmax(min(100%,7.5rem),1fr))]" : "max-w-sm grid-cols-3"}`}
    >
      {artwork.map(([value, name]) => (
        <button
          key={value}
          type="button"
          title={name}
          aria-label={`${label} ${name}`}
          aria-pressed={selectedArtwork === value}
          onClick={() => onSelect(value)}
          className={`overflow-hidden rounded-md border-2 ${selectedArtwork === value ? "border-[color:var(--mode-action)]" : "border-border"}`}
        >
          <Image
            src={dashboardArtworkPath(key, value, theme)}
            data-cloud-palette={
              isCloudLayer
                ? resolveDashboardCloud(value, theme).palette
                : undefined
            }
            alt=""
            width={96}
            height={78}
            className={`aspect-[5/4] w-full object-cover ${key === "foregroundClouds" ? styles.foregroundCloudPreview : key === "backgroundClouds" ? styles.backgroundCloudPreview : ""}`}
          />
        </button>
      ))}
    </div>
  );
}

/** Toggle and fade each Dashboard scene layer from the Dev window. */
export function DashboardSceneControls({
  topNavHidden,
  onTopNavHiddenChange,
}: {
  topNavHidden: boolean;
  onTopNavHiddenChange: (hidden: boolean) => void;
}) {
  const {
    settings,
    theme,
    terrainOptions,
    setLayer,
    resetLayers,
    setSettings,
  } = useDashboardScene();
  const { devControls } = useMasterUser();
  const idPrefix = useId();
  const pathname = usePathname();

  return (
    <DevAccordion
      title="Dashboard settings"
      actions={
        <Button
          type="button"
          variant="learningAction"
          size="sm"
          className="whitespace-nowrap py-0"
          onClick={resetLayers}
        >
          Reset preview
        </Button>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 rounded-lg border border-border bg-card p-2 font-bold">
          <input
            type="checkbox"
            checked={topNavHidden}
            onChange={(event) => onTopNavHiddenChange(event.target.checked)}
            className="size-4 cursor-pointer accent-[var(--mode-action)]"
          />
          Hide desktop top navigation
        </label>
        <Button
          type="button"
          variant="learningAction"
          size="sm"
          disabled={pathname !== DASHBOARD_PATH}
          onClick={() => {
            const scene = document.querySelector<HTMLElement>(
              "[data-dashboard-scene]",
            );
            void scene?.requestFullscreen().catch(() => undefined);
          }}
        >
          Full screen
        </Button>
        <Button
          type="button"
          variant={
            devControls?.dashboardModesUnlocked ? "learningAction" : "ghost"
          }
          size="sm"
          aria-pressed={devControls?.dashboardModesUnlocked ?? false}
          onClick={devControls?.toggleDashboardModesUnlocked}
          className="border border-border aria-[pressed=false]:text-foreground"
        >
          Unlock all modes
        </Button>
        <label className="flex items-center gap-2 font-bold">
          Layout
          <select
            className="rounded-lg border border-border bg-card p-2"
            value={settings.layout}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                layout: event.target.value as DashboardSceneSettings["layout"],
              }))
            }
          >
            {DASHBOARD_LAYOUTS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <Button
          type="button"
          variant="learningAction"
          size="sm"
          onClick={() => {
            setSettings((current) => ({
              ...current,
              layers: Object.fromEntries(
                DASHBOARD_LAYER_CONTROLS.map(({ key }) => [
                  key,
                  {
                    ...current.layers[key],
                    visible: key === "terrain" || key === "backgroundClouds",
                  },
                ]),
              ) as DashboardSceneSettings["layers"],
            }));
          }}
        >
          Terrain + clouds only
        </Button>
        <Button
          type="button"
          variant="learningAction"
          size="sm"
          onClick={() => {
            setSettings((current) => ({
              ...current,
              layers: Object.fromEntries(
                DASHBOARD_LAYER_CONTROLS.map(({ key }) => [
                  key,
                  { ...current.layers[key], visible: true },
                ]),
              ) as DashboardSceneSettings["layers"],
            }));
          }}
        >
          All layers
        </Button>
        <Button
          type="button"
          variant="learningAction"
          size="sm"
          onClick={() => {
            const random = (count: number) => Math.floor(Math.random() * count);
            setSettings((current) => ({
              ...current,
              layers: {
                ...current.layers,
                islands: { ...current.layers.islands, visible: true },
                interaction: { ...current.layers.interaction, visible: true },
                ...Object.fromEntries(
                  Object.entries(DASHBOARD_ARTWORK).map(([key, variants]) => [
                    key,
                    {
                      ...current.layers[
                        key as keyof DashboardSceneSettings["layers"]
                      ],
                      visible: true,
                      version: variants[1 + random(variants.length - 1)][0],
                    },
                  ]),
                ),
              },
              islands: Object.fromEntries(
                DASHBOARD_ISLANDS.map((island) => [
                  island.id,
                  {
                    visible: true,
                    version: String(1 + random(island.versions.length)),
                  },
                ]),
              ),
            }));
          }}
        >
          Random combination
        </Button>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {DASHBOARD_LAYER_CONTROLS.map(({ key, label }) => {
          const { visible, opacity, version } = settings.layers[key];
          const percent = Math.round(opacity * 100);
          const opacityId = `${idPrefix}-${key}-opacity`;
          const isCloudLayer =
            key === "backgroundClouds" || key === "foregroundClouds";
          const artwork = isCloudLayer
            ? dashboardCloudOptions(key)
            : key === "terrain"
              ? terrainOptions
              : [];
          const cloud = isCloudLayer
            ? resolveDashboardCloud(version, theme)
            : null;
          const selectedArtwork = cloud?.value ?? version;

          return (
            <li
              key={key}
              className="grid content-start gap-2 rounded-xl border border-[color:var(--mode-border)] bg-card p-3"
            >
              <label className="flex cursor-pointer items-center gap-2 font-bold">
                <input
                  type="checkbox"
                  checked={visible}
                  onChange={(event) =>
                    setLayer(key, { visible: event.target.checked })
                  }
                  className="size-4 cursor-pointer accent-[var(--mode-action)]"
                />
                {label}
              </label>
              {(key === "terrain" ||
                key === "backgroundClouds" ||
                key === "foregroundClouds") && (
                <>
                  <select
                    aria-label={`${label} artwork`}
                    className="w-full rounded-lg border border-border bg-card p-2"
                    value={selectedArtwork}
                    onChange={(event) =>
                      setLayer(key, { version: event.target.value })
                    }
                  >
                    {artwork.map(([value, name]) => (
                      <option key={value} value={value}>
                        {key === "terrain" &&
                        value &&
                        !value.startsWith("file:")
                          ? `v${value} · ${name}`
                          : name}
                      </option>
                    ))}
                  </select>
                  <DashboardArtworkPreviews
                    layer={key}
                    label={label}
                    artwork={artwork}
                    selectedArtwork={selectedArtwork}
                    theme={theme}
                    onSelect={(value) => setLayer(key, { version: value })}
                  />
                </>
              )}
              {key === "islands" &&
                DASHBOARD_ISLANDS.map((island) => (
                  <div key={island.id} className="flex items-center gap-2">
                    <Image
                      src={dashboardIslandPath(
                        island,
                        settings.islands[island.id].version,
                      )}
                      alt=""
                      width={52}
                      height={52}
                      className="size-12 object-contain"
                    />
                    <label className="grid min-w-0 flex-1 gap-1 text-sm">
                      {island.label}
                      <select
                        className="w-full rounded-lg border border-border bg-card p-1"
                        value={settings.islands[island.id].version}
                        onChange={(event) =>
                          setSettings((current) => ({
                            ...current,
                            islands: {
                              ...current.islands,
                              [island.id]: {
                                ...current.islands[island.id],
                                version: event.target.value,
                              },
                            },
                          }))
                        }
                      >
                        <option value="">Original</option>
                        {island.versions.map((name, index) => (
                          <option key={name} value={String(index + 1)}>
                            v{index + 1} · {name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <input
                      type="checkbox"
                      aria-label={`Show ${island.label}`}
                      checked={settings.islands[island.id].visible}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          islands: {
                            ...current.islands,
                            [island.id]: {
                              ...current.islands[island.id],
                              visible: event.target.checked,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              {key === "islands" && (
                <>
                  <label
                    htmlFor={`${idPrefix}-islands-scale`}
                    className="grid gap-1 text-sm font-bold text-muted-foreground"
                  >
                    <span className="flex items-center justify-between gap-2">
                      Sprite scale
                      <span className="tabular-nums">
                        {settings.spriteScale.toFixed(2)}
                      </span>
                    </span>
                    <input
                      id={`${idPrefix}-islands-scale`}
                      type="range"
                      min={DASHBOARD_SPRITE_SCALE.min}
                      max={DASHBOARD_SPRITE_SCALE.max}
                      step={DASHBOARD_SPRITE_SCALE.step}
                      value={settings.spriteScale}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          spriteScale: Number(event.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-[var(--mode-action)]"
                    />
                  </label>
                  <label
                    htmlFor={`${idPrefix}-islands-motion`}
                    className="grid gap-1 text-sm font-bold text-muted-foreground"
                  >
                    <span className="flex items-center justify-between gap-2">
                      Motion range
                      <span className="tabular-nums">
                        {settings.spriteMotion.toFixed(2)}
                      </span>
                    </span>
                    <input
                      id={`${idPrefix}-islands-motion`}
                      type="range"
                      min={DASHBOARD_SPRITE_MOTION.min}
                      max={DASHBOARD_SPRITE_MOTION.max}
                      step={DASHBOARD_SPRITE_MOTION.step}
                      value={settings.spriteMotion}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          spriteMotion: Number(event.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-[var(--mode-action)]"
                    />
                  </label>
                  <label
                    htmlFor={`${idPrefix}-islands-speed`}
                    className="grid gap-1 text-sm font-bold text-muted-foreground"
                  >
                    <span className="flex items-center justify-between gap-2">
                      Motion speed
                      <span className="tabular-nums">
                        {settings.spriteSpeed.toFixed(2)}
                      </span>
                    </span>
                    <input
                      id={`${idPrefix}-islands-speed`}
                      type="range"
                      min={DASHBOARD_SPRITE_SPEED.min}
                      max={DASHBOARD_SPRITE_SPEED.max}
                      step={DASHBOARD_SPRITE_SPEED.step}
                      value={settings.spriteSpeed}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          spriteSpeed: Number(event.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-[var(--mode-action)]"
                    />
                  </label>
                </>
              )}
              <label
                htmlFor={opacityId}
                className="grid gap-1 text-sm font-bold text-muted-foreground"
              >
                <span className="flex items-center justify-between gap-2">
                  Opacity
                  <span className="tabular-nums">{percent}%</span>
                </span>
                <input
                  id={opacityId}
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={percent}
                  onChange={(event) =>
                    setLayer(key, { opacity: Number(event.target.value) / 100 })
                  }
                  className="w-full cursor-pointer accent-[var(--mode-action)]"
                />
              </label>
              {key === "foregroundClouds" && (
                <>
                  <label className="flex items-center gap-2 text-sm font-bold">
                    <input
                      type="checkbox"
                      checked={settings.animateClouds}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          animateClouds: event.target.checked,
                        }))
                      }
                    />
                    Animate horizontal loop
                  </label>
                  <label className="grid gap-1 text-sm font-bold">
                    <span className="flex justify-between">
                      Loop duration <span>{settings.cloudDuration}s</span>
                    </span>
                    <input
                      type="range"
                      min={DASHBOARD_CLOUD_DURATION.min}
                      max={DASHBOARD_CLOUD_DURATION.max}
                      step={DASHBOARD_CLOUD_DURATION.step}
                      value={settings.cloudDuration}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          cloudDuration: Number(event.target.value),
                        }))
                      }
                    />
                  </label>
                  {cloud?.version ? (
                    <Button asChild variant="learningAction" size="sm">
                      <a
                        href={dashboardArtworkPath(
                          "foregroundClouds",
                          cloud.value,
                          theme,
                        )}
                        download
                      >
                        Download loop PNG
                      </a>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      disabled
                      variant="learningAction"
                      size="sm"
                    >
                      Download loop PNG
                    </Button>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </DevAccordion>
  );
}
