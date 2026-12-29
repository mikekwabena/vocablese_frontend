"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTheme } from "next-themes";
import {
  MasterUserGate,
  useMasterUser,
} from "@/app/providers/master-user-provider";
import {
  DEV_CONTROL_AMOUNTS,
  DEV_WINDOW_OPACITY,
  DEV_WINDOW_POPUP,
} from "@/app/constants/modes-constants";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import {
  getLocalWordBank,
  JOURNEY_CHECKPOINT_DENSITIES,
  JOURNEY_CHECKPOINT_JIGGLE_TIMING,
  JOURNEY_CHECKPOINT_WORD_COUNTS,
  journeyCheckpointDistance,
  JOURNEY_PATHWAY_PREVIEW,
  JOURNEY_TRAIL_STYLES,
  type JourneyTrailStyle,
  JOURNEY_ZOOM_STREAK_CONTROLS,
  JOURNEY_PATH_BEND_RANGES,
  JOURNEY_PATH_BEND_SEGMENTS,
  JOURNEY_V2_ARTWORK,
} from "@/app/constants/game-constants";
import { ENGLISH_ABBREVIATION } from "@/app/constants/languages-map";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import type { WordStack } from "@/app/types/global.types";
import { Button } from "@/components/ui/button";
import {
  GameSystemProvider,
  useGameSystem,
} from "@/app/providers/game-system-provider";
import {
  DashboardSceneProvider,
  useDashboardScene,
} from "@/app/providers/dashboard-scene-provider";
import {
  WORD_STACKER_ISLAND_DEFAULTS,
  WORD_STACKER_SKYLINE_LEVELS,
  WORD_STACKER_SPRITE_ADJUSTMENTS,
  WORD_STACKER_SPRITE_SCALE,
} from "@/app/constants/languages-constants";
import {
  DashboardArtworkPreviews,
  DashboardSceneControls,
} from "@/components/dashboard/dashboard-scene-controls";
import { DashboardPageBackgroundControls } from "@/components/dashboard/dashboard-page-background-controls";
import { SYNTAX_LIGHT_SWEEP } from "@/app/constants/modes-constants";
import { DevAccordion } from "@/components/dev/dev-accordion";
import { LearningStatus } from "@/components/feed-wrapper";
import { MobileHeader } from "@/components/navigation/mobile-header";
import { MobileNavigation } from "@/components/navigation/mobile-sidebar";
import { Sidebar } from "@/components/navigation/sidebar";
import { SectionNavigationProvider } from "@/app/providers/section-navigation-provider";
import { Topbar } from "@/components/navigation/topbar";
import {
  PageTitleProvider,
  usePageTitle,
} from "@/app/providers/page-title-provider";

type Props = {
  children: React.ReactNode;
};

type DevControls = NonNullable<ReturnType<typeof useMasterUser>["devControls"]>;

function capitalize(value: string) {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

/** Resolve a stack's entries into English and translation rows for the viewer. */
function getDevStackRows(stack: WordStack) {
  const vocabulary = new Map(
    getLocalWordBank(stack.languages[0]).map((word) => [word.wordId, word]),
  );
  const rows: { id: string; en: string; translation: string }[] = [];
  for (const { wordId, meaningIds } of stack.entries) {
    const word = vocabulary.get(wordId);
    if (!word) continue;
    for (const meaningId of meaningIds) {
      const meaning = word.meanings.find(({ id }) => id === meaningId);
      if (!meaning) continue;
      rows.push({
        id: `${wordId}-${meaningId}`,
        en: meaning.en,
        translation: meaning.translation,
      });
    }
  }
  return rows;
}

/** Preview each skyline sprite without changing course progress. */
function WordStackerSpriteControls() {
  const {
    wordStackerSprites,
    setWordStackerSprites,
    wordStackerSpriteScale,
    setWordStackerSpriteScale,
    wordStackerSpriteAdjustments,
    setWordStackerSpriteAdjustments,
    wordStackerUnlockAll,
    setWordStackerUnlockAll,
  } = useDashboardScene();

  return (
    <DevAccordion title="Word Stacker sprites">
      <Button
        type="button"
        size="sm"
        variant={wordStackerUnlockAll ? "learningAction" : "ghost"}
        aria-pressed={wordStackerUnlockAll}
        onClick={() => setWordStackerUnlockAll((current) => !current)}
        className="w-fit border border-border aria-[pressed=false]:text-foreground"
      >
        Unlock all
      </Button>
      <label className="grid gap-1 text-sm font-bold text-muted-foreground">
        <span className="flex items-center justify-between gap-2">
          Sprite scale
          <span className="tabular-nums">
            {wordStackerSpriteScale.toFixed(2)}
          </span>
        </span>
        <input
          type="range"
          min={WORD_STACKER_SPRITE_SCALE.min}
          max={WORD_STACKER_SPRITE_SCALE.max}
          step={WORD_STACKER_SPRITE_SCALE.step}
          value={wordStackerSpriteScale}
          onChange={(event) =>
            setWordStackerSpriteScale(event.currentTarget.valueAsNumber)
          }
          className="w-full cursor-pointer accent-[var(--mode-action)]"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {WORD_STACKER_SKYLINE_LEVELS.map(({ name, sprites }) => (
          <fieldset
            key={name}
            className="grid min-w-0 gap-3 rounded-lg border border-border p-3 text-sm font-bold"
          >
            <legend className="px-1">{name}</legend>
            <select
              aria-label={`${name} sprite`}
              value={
                wordStackerSprites[name] ??
                WORD_STACKER_ISLAND_DEFAULTS[name].spriteIndex
              }
              onChange={(event) => {
                const index = Number(event.currentTarget.value);
                setWordStackerSprites((current) => ({
                  ...current,
                  [name]: index,
                }));
              }}
              className="rounded-lg border border-border bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {sprites.map(({ label, src }, index) => (
                <option key={src} value={index}>
                  {label}
                </option>
              ))}
            </select>
            {WORD_STACKER_SPRITE_ADJUSTMENTS.map(
              ({ key, label, min, max, step, default: initial }) => {
                const value =
                  wordStackerSpriteAdjustments[name]?.[key] ??
                  (key === "scale"
                    ? initial
                    : WORD_STACKER_ISLAND_DEFAULTS[name][key]);
                return (
                  <label key={key} className="grid gap-1 text-muted-foreground">
                    <span className="flex items-center justify-between gap-2">
                      {label}
                      <span className="tabular-nums">
                        {key === "scale" ? value.toFixed(2) : `${value} px`}
                      </span>
                    </span>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={value}
                      onChange={(event) => {
                        const updated = event.currentTarget.valueAsNumber;
                        setWordStackerSpriteAdjustments((current) => ({
                          ...current,
                          [name]: { ...current[name], [key]: updated },
                        }));
                      }}
                      className="w-full cursor-pointer accent-[var(--mode-action)]"
                    />
                  </label>
                );
              },
            )}
          </fieldset>
        ))}
      </div>
    </DevAccordion>
  );
}

/** Preview and swap the artwork inside a scene's viewport. */
function SceneArtworkControls({
  title,
  label,
  defaultLabel,
  defaultArtwork,
  selection,
  onSelect,
  fullWidthPreviews,
  children,
}: {
  title: string;
  label: string;
  defaultLabel: string;
  defaultArtwork: string;
  selection: string | null;
  onSelect: (value: string | null) => void;
  fullWidthPreviews?: boolean;
  children?: React.ReactNode;
}) {
  const { theme, terrainOptions } = useDashboardScene();

  return (
    <DevAccordion title={title}>
      {children}
      <label className="grid gap-1 text-sm font-bold">
        {label}
        <select
          value={selection ?? "scene-default"}
          onChange={(event) =>
            onSelect(
              event.currentTarget.value === "scene-default"
                ? null
                : event.currentTarget.value,
            )
          }
          className="rounded-lg border border-border bg-background px-3 py-2 text-foreground"
        >
          <option value="scene-default">{defaultLabel}</option>
          {terrainOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <DashboardArtworkPreviews
        layer="terrain"
        label={label}
        artwork={terrainOptions}
        selectedArtwork={selection ?? defaultArtwork}
        fullWidth={fullWidthPreviews}
        theme={theme}
        onSelect={onSelect}
      />
    </DevAccordion>
  );
}

function WordStackerBackgroundControls() {
  const { theme, wordStackerBackground, setWordStackerBackground } =
    useDashboardScene();

  return (
    <SceneArtworkControls
      title="Word Stacker background"
      label="Skyline artwork"
      defaultLabel="Follow app theme"
      defaultArtwork={`word-stacker-${theme}`}
      selection={wordStackerBackground}
      onSelect={setWordStackerBackground}
    />
  );
}

/** Render Journey's preview settings with their current values. */
function JourneyRangeControl({
  label,
  ariaLabel,
  value,
  onChange,
  range,
  unit = "%",
}: {
  label: string;
  ariaLabel?: string;
  value: number;
  onChange: (value: number) => void;
  range: { min: number; max: number; step?: number };
  unit?: string;
}) {
  return (
    <label className="grid gap-1 text-sm font-bold">
      <span className="flex justify-between gap-2">
        {label}
        <span className="tabular-nums">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        aria-label={ariaLabel ?? label}
        min={range.min}
        max={range.max}
        step={range.step}
        value={value}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        className="w-full cursor-pointer accent-[var(--mode-action)]"
      />
    </label>
  );
}

/** Preset the zoom reset distance by the checkpoints covered between resets. */
function JourneyCheckpointDensity({
  distance,
  onChange,
}: {
  distance: number;
  onChange: (value: number) => void;
}) {
  const active = JOURNEY_CHECKPOINT_DENSITIES.reduce((closest, density) =>
    Math.abs(journeyCheckpointDistance(density) - distance) <
    Math.abs(journeyCheckpointDistance(closest) - distance)
      ? density
      : closest,
  );

  return (
    <div className="grid gap-1 text-sm font-bold">
      <span className="flex justify-between gap-2">
        Checkpoint density
        <span className="tabular-nums">{active} per reset</span>
      </span>
      <div
        role="group"
        aria-label="Checkpoint density"
        className="flex flex-wrap gap-2"
      >
        {JOURNEY_CHECKPOINT_DENSITIES.map((density) => (
          <Button
            key={density}
            type="button"
            size="sm"
            variant={density === active ? "learningAction" : "ghost"}
            aria-pressed={density === active}
            onClick={() => onChange(journeyCheckpointDistance(density))}
            className="border border-border aria-[pressed=false]:text-foreground"
          >
            {density}
          </Button>
        ))}
      </div>
    </div>
  );
}

function JourneyArtworkControls() {
  const {
    journeyBackground,
    setJourneyBackground,
    journeyPathX,
    setJourneyPathX,
    journeyHorizonY,
    setJourneyHorizonY,
    journeyPathWidth,
    setJourneyPathWidth,
    journeyTrailStyle,
    setJourneyTrailStyle,
    journeyCheckpointDriftRate,
    setJourneyCheckpointDriftRate,
    journeyZoomReset,
    setJourneyZoomReset,
    journeyZoomDistance,
    setJourneyZoomDistance,
    journeyZoomFade,
    setJourneyZoomFade,
    journeyZoomStreaks,
    setJourneyZoomStreaks,
    journeySkipTransition,
    setJourneySkipTransition,
    journeyPathBends,
    setJourneyPathBends,
  } = useDashboardScene();
  const controls = [
    {
      label: "Path X",
      value: journeyPathX,
      onChange: setJourneyPathX,
      range: JOURNEY_PATHWAY_PREVIEW.pathX,
    },
    {
      label: "Horizon Y",
      value: journeyHorizonY,
      onChange: setJourneyHorizonY,
      range: JOURNEY_PATHWAY_PREVIEW.horizonY,
    },
    {
      label: "Path width",
      value: journeyPathWidth,
      onChange: setJourneyPathWidth,
      range: JOURNEY_PATHWAY_PREVIEW.pathWidth,
    },
  ];

  return (
    <SceneArtworkControls
      title="Train & Review"
      label="Pathway artwork"
      fullWidthPreviews
      defaultLabel="Default Journey artwork"
      defaultArtwork={JOURNEY_V2_ARTWORK.viewport}
      selection={journeyBackground}
      onSelect={setJourneyBackground}
    >
      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-bold">Trail style</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(JOURNEY_TRAIL_STYLES) as JourneyTrailStyle[]).map(
            (style) => (
              <Button
                key={style}
                type="button"
                size="sm"
                variant={
                  journeyTrailStyle === style ? "learningAction" : "ghost"
                }
                aria-pressed={journeyTrailStyle === style}
                onClick={() => setJourneyTrailStyle(style)}
                className="border border-border aria-[pressed=false]:text-foreground"
              >
                {JOURNEY_TRAIL_STYLES[style].label}
              </Button>
            ),
          )}
        </div>
      </fieldset>
      {controls.map((control) => (
        <JourneyRangeControl key={control.label} {...control} />
      ))}
      <JourneyRangeControl
        label="Checkpoint drift rate"
        unit="×"
        value={journeyCheckpointDriftRate}
        range={JOURNEY_PATHWAY_PREVIEW.checkpointDriftRate}
        onChange={setJourneyCheckpointDriftRate}
      />
      <JourneyRangeControl
        label="Zoom reset"
        value={journeyZoomReset}
        range={JOURNEY_PATHWAY_PREVIEW.zoomReset}
        onChange={setJourneyZoomReset}
      />
      <JourneyRangeControl
        label="Zoom distance"
        unit="px"
        value={journeyZoomDistance}
        range={JOURNEY_PATHWAY_PREVIEW.zoomDistance}
        onChange={setJourneyZoomDistance}
      />
      <JourneyCheckpointDensity
        distance={journeyZoomDistance}
        onChange={setJourneyZoomDistance}
      />
      <JourneyRangeControl
        label="Zoom fade"
        unit="ms"
        value={journeyZoomFade}
        range={JOURNEY_PATHWAY_PREVIEW.zoomFade}
        onChange={setJourneyZoomFade}
      />
      <JourneyRangeControl
        label="Skip transition"
        unit=" ms"
        value={journeySkipTransition}
        range={JOURNEY_PATHWAY_PREVIEW.skipTransition}
        onChange={setJourneySkipTransition}
      />
      <fieldset className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-2">
        <legend className="px-1 text-sm font-bold">Zoom Streaks</legend>
        {(
          Object.keys(
            JOURNEY_ZOOM_STREAK_CONTROLS,
          ) as (keyof typeof JOURNEY_ZOOM_STREAK_CONTROLS)[]
        ).map((key) => {
          const range = JOURNEY_ZOOM_STREAK_CONTROLS[key];
          return (
            <JourneyRangeControl
              key={key}
              label={range.label}
              unit={range.unit}
              range={range}
              value={journeyZoomStreaks[key]}
              onChange={(value) =>
                setJourneyZoomStreaks((current) => ({
                  ...current,
                  [key]: value,
                }))
              }
            />
          );
        })}
      </fieldset>
      <ColosseumSweepControls />
      <JourneyRangeControl
        label="Blend"
        value={journeyPathBends.blend}
        range={JOURNEY_PATH_BEND_RANGES.blend}
        onChange={(blend) =>
          setJourneyPathBends((current) => ({ ...current, blend }))
        }
      />
      <div className="grid gap-3 md:grid-cols-3">
        {JOURNEY_PATH_BEND_SEGMENTS.map((segment) => (
          <fieldset
            key={segment}
            className="grid min-w-0 gap-2 rounded-lg border border-border p-3"
          >
            <legend className="px-1 text-sm font-bold">
              {capitalize(segment)}
            </legend>
            {(["frequency", "amplitude", "growth", "opacity"] as const).map(
              (setting) => (
                <JourneyRangeControl
                  key={setting}
                  label={capitalize(setting)}
                  ariaLabel={capitalize(segment) + " " + setting}
                  unit={
                    setting === "amplitude" || setting === "growth" ? "%" : ""
                  }
                  value={journeyPathBends.segments[segment][setting]}
                  range={
                    segment === "distance" && setting === "frequency"
                      ? JOURNEY_PATH_BEND_RANGES.distanceFrequency
                      : JOURNEY_PATH_BEND_RANGES[setting]
                  }
                  onChange={(value) =>
                    setJourneyPathBends((current) => ({
                      ...current,
                      segments: {
                        ...current.segments,
                        [segment]: {
                          ...current.segments[segment],
                          [setting]: value,
                        },
                      },
                    }))
                  }
                />
              ),
            )}
          </fieldset>
        ))}
      </div>
    </SceneArtworkControls>
  );
}

/** Tune the timing of the repeating Colosseum floor highlight. */
function ColosseumSweepControls() {
  const {
    syntaxSweepDelay,
    setSyntaxSweepDelay,
    syntaxSweepInterval,
    setSyntaxSweepInterval,
    syntaxSweepSpeed,
    setSyntaxSweepSpeed,
    syntaxSweepOpacity,
    setSyntaxSweepOpacity,
  } = useDashboardScene();
  return (
    <fieldset className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-2">
      <legend className="px-1 text-sm font-bold">Colosseum light sweep</legend>
      <JourneyRangeControl
        label="Initial delay"
        unit=" ms"
        value={syntaxSweepDelay}
        range={SYNTAX_LIGHT_SWEEP.initialDelay}
        onChange={setSyntaxSweepDelay}
      />
      <JourneyRangeControl
        label="Repeat interval"
        unit=" ms"
        value={syntaxSweepInterval}
        range={SYNTAX_LIGHT_SWEEP.repeatInterval}
        onChange={setSyntaxSweepInterval}
      />
      <JourneyRangeControl
        label="Sweep speed"
        unit="×"
        value={syntaxSweepSpeed}
        range={SYNTAX_LIGHT_SWEEP.speed}
        onChange={setSyntaxSweepSpeed}
      />
      <JourneyRangeControl
        label="Sweep opacity"
        unit="%"
        value={Math.round(syntaxSweepOpacity * 100)}
        range={{
          min: 0,
          max: 100,
          step: SYNTAX_LIGHT_SWEEP.opacity.step * 100,
        }}
        onChange={(value) => setSyntaxSweepOpacity(value / 100)}
      />
    </fieldset>
  );
}

type DetachedDevWindow = {
  popup: Window;
  document: Document;
};

/** Keep the popup styling in sync and restore the docked panel when it closes. */
function useDetachedDevWindow() {
  const [detached, setDetached] = useState<DetachedDevWindow | null>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);

  useLayoutEffect(() => {
    if (!detached) return;
    const { popup, document: popupDocument } = detached;

    const title = popupDocument.createElement("title");
    title.textContent = DEV_WINDOW_POPUP.title;
    const base = popupDocument.createElement("base");
    base.href = document.baseURI;
    const selector = "style, link[rel='stylesheet']";
    let stylesMarkup: string | undefined;

    function syncStyles() {
      const styles = [...document.head.querySelectorAll(selector)];
      const markup = styles.map((style) => style.outerHTML).join("");
      if (markup === stylesMarkup) return;
      stylesMarkup = markup;
      popupDocument.head.replaceChildren(
        title,
        base,
        ...styles.map((style) => popupDocument.importNode(style, true)),
      );
    }

    function syncTheme() {
      popupDocument.documentElement.setAttribute(
        "class",
        document.documentElement.className,
      );
      popupDocument.documentElement.setAttribute(
        "lang",
        document.documentElement.lang,
      );
      popupDocument.documentElement.style.setProperty(
        "color-scheme",
        document.documentElement.style.colorScheme,
      );
      popupDocument.body.setAttribute("class", document.body.className);
    }

    function restoreDockedPanel() {
      setDetached((current) => (current === detached ? null : current));
    }

    function closePopup() {
      if (!popup.closed) popup.close();
    }

    syncStyles();
    syncTheme();

    const stylesObserver = new MutationObserver(syncStyles);
    stylesObserver.observe(document.head, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    });

    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "lang"],
    });
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });

    popup.addEventListener("pagehide", restoreDockedPanel);
    window.addEventListener("pagehide", closePopup);
    const closeCheck = window.setInterval(() => {
      if (popup.closed) restoreDockedPanel();
    }, DEV_WINDOW_POPUP.closeCheckInterval);

    return () => {
      stylesObserver.disconnect();
      themeObserver.disconnect();
      popup.removeEventListener("pagehide", restoreDockedPanel);
      window.removeEventListener("pagehide", closePopup);
      window.clearInterval(closeCheck);
      closePopup();
    };
  }, [detached]);

  function undock() {
    const popup = window.open("", "_blank", DEV_WINDOW_POPUP.features);
    if (!popup) {
      setPopupBlocked(true);
      return;
    }

    setPopupBlocked(false);
    setDetached({ popup, document: popup.document });
    popup.focus();
  }

  function dock() {
    setDetached(null);
  }

  function toggleDock() {
    if (detached) {
      dock();
      window.focus();
    } else {
      undock();
    }
  }

  return { detached, popupBlocked, toggleDock, undock, dock };
}

/** Development flyout: balance actions and a viewer for the loaded stack. */
function DevControlWindow({
  docking,
  devControls,
  immersive,
  devWindowOpacity,
  onDevWindowOpacityChange,
  topNavHidden,
  onTopNavHiddenChange,
}: {
  docking: ReturnType<typeof useDetachedDevWindow>;
  devControls: DevControls;
  immersive: boolean;
  devWindowOpacity: number;
  onDevWindowOpacityChange: (opacity: number) => void;
  topNavHidden: boolean;
  onTopNavHiddenChange: (hidden: boolean) => void;
}) {
  const { masterUser } = useMasterUser();
  const { active } = useLearningLanguages();
  const {
    theme,
    journeyCheckpointWords,
    setJourneyCheckpointWords,
    journeyJiggleWait,
    setJourneyJiggleWait,
    journeyJiggleInterval,
    setJourneyJiggleInterval,
    journeyJiggleStagger,
    setJourneyJiggleStagger,
  } = useDashboardScene();
  const { setTheme } = useTheme();
  const [stackId, setStackId] = useState("");
  const { detached, popupBlocked, toggleDock } = docking;
  const panelRef = useRef<HTMLElement>(null);
  const course = masterUser.courses.find(
    ({ courseId }) => courseId === active.code,
  );
  const stacks = course ? [course.mainStack, ...course.customStacks] : [];
  const stack = stacks.find(({ id }) => id === stackId) ?? stacks[0];
  const rows = stack ? getDevStackRows(stack) : [];

  useLayoutEffect(() => {
    panelRef.current?.style.setProperty(
      "--dev-window-opacity",
      `${devWindowOpacity}%`,
    );
  }, [detached, devWindowOpacity]);

  const panel = (
    <section
      id="dev-control-window"
      ref={panelRef}
      aria-label="Development controls"
      className={`fixed inset-y-0 right-0 left-0 z-40 overflow-y-auto border-l border-border p-4 shadow-lg sm:p-6 ${STYLING_CLASSES.devWindowSurface} ${STYLING_CLASSES.devWindowTheme} ${detached ? "learning-app" : immersive ? "lg:left-0" : "lg:left-[var(--app-sidebar-width)]"}`}
    >
      <div className="mx-auto grid max-w-6xl content-start gap-3">
        <DevAccordion
          title="Dev window"
          actions={
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="whitespace-nowrap border border-border py-0 text-foreground"
              onClick={toggleDock}
            >
              {detached ? "Dock" : "Undock"}
            </Button>
          }
        >
          <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-bold">
            <input
              type="checkbox"
              role="switch"
              checked={theme === "dark"}
              onChange={(event) =>
                setTheme(event.currentTarget.checked ? "dark" : "light")
              }
              className="accent-[var(--mode-action)]"
            />
            Dark mode
          </label>
          <label
            htmlFor="dev-window-opacity"
            className="flex items-center justify-between gap-2 text-sm font-bold"
          >
            Dev window opacity
            <span className="tabular-nums">{devWindowOpacity}%</span>
          </label>
          <input
            id="dev-window-opacity"
            type="range"
            min={DEV_WINDOW_OPACITY.min}
            max={DEV_WINDOW_OPACITY.max}
            step={DEV_WINDOW_OPACITY.step}
            value={devWindowOpacity}
            onChange={(event) =>
              onDevWindowOpacityChange(Number(event.target.value))
            }
            className="w-full cursor-pointer accent-[var(--mode-action)]"
          />
        </DevAccordion>
        {popupBlocked && (
          <p role="status" className="text-sm text-muted-foreground">
            Allow pop-ups for this site to undock the Dev window.
          </p>
        )}
        <DevAccordion title="Player actions">
          <Button
            variant="learningAction"
            type="button"
            className="h-auto min-h-14 justify-start text-left"
            onClick={() => devControls.loadWords(active.code)}
          >
            Load {DEV_CONTROL_AMOUNTS.seedWords} words
          </Button>
          <Button
            variant="learningAction"
            type="button"
            className="h-auto min-h-14 justify-start text-left"
            onClick={devControls.addCredits}
          >
            £{DEV_CONTROL_AMOUNTS.credits} credit
          </Button>
          <Button
            variant="learningAction"
            type="button"
            className="h-auto min-h-14 justify-start text-left"
            onClick={devControls.addGems}
          >
            {DEV_CONTROL_AMOUNTS.gems.toLocaleString("en-GB")} Gems
          </Button>
          <Button
            variant="learningAction"
            type="button"
            className="h-auto min-h-14 justify-start text-left"
            onClick={devControls.maxHearts}
          >
            Max Hearts
          </Button>
          <Button
            variant="learningAction"
            type="button"
            className="h-auto min-h-14 justify-start text-left"
            onClick={devControls.clearHearts}
          >
            Clear hearts
          </Button>
          <Button
            variant="learningAction"
            type="button"
            className="h-auto min-h-14 justify-start text-left"
            onClick={devControls.clearGems}
          >
            Clear gems
          </Button>
          <Button
            variant="learningAction"
            type="button"
            className="h-auto min-h-14 justify-start text-left"
            onClick={devControls.reset}
          >
            Reset State of App
          </Button>
        </DevAccordion>

        <DevAccordion title="Checkpoint">
          <label className="grid w-full max-w-xs gap-1 text-sm font-bold">
            Words per checkpoint
            <select
              value={journeyCheckpointWords}
              onChange={(event) => {
                const value = Number(event.currentTarget.value);
                const count = JOURNEY_CHECKPOINT_WORD_COUNTS.find(
                  (option) => option === value,
                );
                if (count !== undefined) setJourneyCheckpointWords(count);
              }}
              className="rounded-lg border border-border bg-card p-2 text-foreground"
            >
              {JOURNEY_CHECKPOINT_WORD_COUNTS.map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </label>
          <JourneyRangeControl
            label="Jiggle wait"
            unit="ms"
            value={journeyJiggleWait}
            range={JOURNEY_CHECKPOINT_JIGGLE_TIMING.wait}
            onChange={setJourneyJiggleWait}
          />
          <JourneyRangeControl
            label="Jiggle interval"
            unit="ms"
            value={journeyJiggleInterval}
            range={JOURNEY_CHECKPOINT_JIGGLE_TIMING.interval}
            onChange={setJourneyJiggleInterval}
          />
          <JourneyRangeControl
            label="Jiggle stagger"
            unit="ms"
            value={journeyJiggleStagger}
            range={JOURNEY_CHECKPOINT_JIGGLE_TIMING.stagger}
            onChange={setJourneyJiggleStagger}
          />
        </DevAccordion>

        <DevAccordion title="Stack viewer">
          <label htmlFor="dev-stack-select" className="sr-only">
            Stack
          </label>
          <select
            id="dev-stack-select"
            value={stack?.id ?? ""}
            onChange={(event) => setStackId(event.target.value)}
            className="mx-auto h-14 w-full max-w-xl rounded-2xl border-2 border-[color:var(--mode-action)] bg-card px-4 text-center text-lg font-extrabold text-[color:var(--mode-action)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {stacks.length === 0 && <option value="">No stacks</option>}
            {stacks.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          <div className="mx-auto flex max-h-[60vh] min-h-64 w-full max-w-xl flex-col rounded-2xl border-2 border-[color:var(--mode-action)] bg-card p-4">
            <div className="grid grid-cols-2 gap-4 border-b-2 border-[color:var(--mode-action)] pb-2 text-base font-extrabold">
              <span>{capitalize(ENGLISH_ABBREVIATION)}</span>
              <span>{capitalize(active.abbreviation)}</span>
            </div>
            <ul
              aria-label="Loaded stack words"
              className="scrollbar-hide mt-2 min-h-0 flex-1 overflow-y-auto"
            >
              {rows.map((row) => (
                <li
                  key={row.id}
                  className="grid grid-cols-2 gap-4 px-1 py-2 text-base font-semibold"
                >
                  <span className="wrap-anywhere">{row.en}</span>
                  <span className="wrap-anywhere">{row.translation}</span>
                </li>
              ))}
            </ul>
          </div>
        </DevAccordion>

        <DashboardSceneControls
          topNavHidden={topNavHidden}
          onTopNavHiddenChange={onTopNavHiddenChange}
        />
        <DashboardPageBackgroundControls />
        <WordStackerBackgroundControls />
        <WordStackerSpriteControls />
        <JourneyArtworkControls />
      </div>
    </section>
  );

  return detached ? createPortal(panel, detached.document.body) : panel;
}

const MainLayoutContent = ({ children }: Props) => {
  const { title, actions } = usePageTitle();
  const { devControls } = useMasterUser();
  const { immersive } = useGameSystem();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [devOpen, setDevOpen] = useState(false);
  const [topNavHidden, setTopNavHidden] = useState(true);
  const [devWindowOpacity, setDevWindowOpacity] = useState<number>(
    DEV_WINDOW_OPACITY.default,
  );
  const docking = useDetachedDevWindow();
  const learningStatus = <LearningStatus />;
  const devToggle = devControls
    ? {
        open: devOpen,
        toggle: () => {
          if (devOpen) docking.dock();
          else docking.undock();
          setDevOpen(!devOpen);
        },
      }
    : undefined;

  return (
    <div
      data-sidebar-collapsed={sidebarCollapsed}
      data-immersive={immersive}
      className={`learning-app min-h-dvh bg-background text-foreground [--app-sidebar-width:288px] data-[sidebar-collapsed=true]:[--app-sidebar-width:72px] lg:pt-[var(--app-header-height)] ${immersive ? "[--app-header-height:0rem]" : topNavHidden ? "learning-app-with-mobile-nav [--app-header-height:3rem] lg:[--app-header-height:0rem]" : "learning-app-with-mobile-nav [--app-header-height:3rem] lg:[--app-header-height:5rem]"}`}
    >
      {!immersive && (
        <>
          <MobileHeader status={learningStatus} />
          <MobileNavigation devToggle={devToggle} />
          {!topNavHidden && (
            <Topbar
              title={title}
              actions={
                <>
                  {actions}
                  <div className="ml-auto min-w-0 xl:hidden">
                    {learningStatus}
                  </div>
                </>
              }
              className="hidden lg:left-[var(--app-sidebar-width)] lg:flex"
            />
          )}
          <Sidebar
            className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[var(--app-sidebar-width)]"
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed((collapsed) => !collapsed)}
            devToggle={devToggle}
          />
        </>
      )}

      <main
        className={
          immersive
            ? "learning-main-scroll h-dvh overflow-hidden"
            : "learning-main-scroll h-full max-lg:pt-[var(--app-header-height)] max-lg:pb-[var(--learning-bottom-nav-height)] lg:h-[var(--learning-content-height)] lg:overflow-hidden"
        }
      >
        <div
          className={
            immersive
              ? "h-full w-full bg-background"
              : "min-h-[var(--learning-content-height)] w-full bg-background lg:min-h-full lg:pl-[var(--app-sidebar-width)]"
          }
        >
          {children}
        </div>
      </main>
      {devControls && devOpen && (
        <DevControlWindow
          docking={docking}
          devControls={devControls}
          immersive={immersive}
          devWindowOpacity={devWindowOpacity}
          onDevWindowOpacityChange={setDevWindowOpacity}
          topNavHidden={topNavHidden}
          onTopNavHiddenChange={setTopNavHidden}
        />
      )}
    </div>
  );
};

const MainLayout = ({ children }: Props) => (
  <MasterUserGate>
    <GameSystemProvider>
      <PageTitleProvider>
        <SectionNavigationProvider>
          <DashboardSceneProvider>
            <MainLayoutContent>{children}</MainLayoutContent>
          </DashboardSceneProvider>
        </SectionNavigationProvider>
      </PageTitleProvider>
    </GameSystemProvider>
  </MasterUserGate>
);

export default MainLayout;
