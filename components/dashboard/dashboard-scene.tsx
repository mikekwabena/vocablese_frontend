"use client";

import Image from "next/image";
import { ChevronRight, Star } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

import {
  DASHBOARD_ISLANDS,
  DASHBOARD_SCENE_ASSETS,
  dashboardArtworkPath,
  dashboardCloudLoopPath,
  dashboardCloudLoopSize,
  dashboardIslandPath,
  resolveDashboardCloud,
} from "@/app/constants/dashboard-constants";
import {
  GAME_MODES,
  requiresLearnedVocabulary,
} from "@/app/constants/modes-constants";
import { useDashboardScene } from "@/app/providers/dashboard-scene-provider";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import type { DashboardSceneLayerKey } from "@/app/types/global.types";
import { SectionLink } from "@/components/navigation/sidebarItem";
import { Button } from "@/components/ui/button";
import styles from "./dashboard-scene.module.css";

/** One fill size matches every layer because the artwork shares one canvas. */
const sceneImageSizes = "(min-width: 1280px) 70vw, 100vw";

/** Measure the lowest point of the full motion, independent of animation phase. */
function getSceneContentBottom(
  element: HTMLElement,
  spriteScale: number,
  spriteMotion: number,
) {
  if (
    !(element instanceof HTMLImageElement) ||
    !element.offsetParent ||
    element.dataset.locked === "true"
  ) {
    return element.getBoundingClientRect().bottom;
  }

  const style = getComputedStyle(element);
  const pulse =
    Number.parseFloat(style.getPropertyValue("--sprite-peak-scale")) || 1;
  const orbit =
    ((Number.parseFloat(style.getPropertyValue("--sprite-orbit-y")) || 0) /
      100) *
    spriteMotion;
  const height = element.offsetHeight;
  const center =
    element.offsetParent.getBoundingClientRect().top +
    element.offsetTop +
    height / 2;
  /** The pulse amplitude grows around the rest scale with the motion range. */
  const peakScale = 1 + (pulse - 1) * spriteMotion;
  return center + height * spriteScale * (peakScale / 2 + orbit);
}

/** One scene layer, hidden or faded by the Dev window controls. */
function SceneLayer({
  layer,
  className,
  children,
}: {
  layer: DashboardSceneLayerKey;
  className: string;
  children?: ReactNode;
}) {
  const { settings } = useDashboardScene();
  const { visible, opacity } = settings.layers[layer];
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    layerRef.current?.style.setProperty("--layer-opacity", `${opacity}`);
  }, [opacity, visible]);

  if (!visible) return null;

  return (
    <div
      ref={layerRef}
      className={`${styles.layer} ${className}`}
      data-dashboard-layer={layer}
    >
      {children}
    </div>
  );
}

/** Position the mode cards in the same layout slots as their islands. */
function DashboardInteractionCards({
  vocabularyModesAvailable,
}: {
  vocabularyModesAvailable: boolean;
}) {
  const { settings } = useDashboardScene();

  return DASHBOARD_ISLANDS.map((island) => {
    const mode = GAME_MODES.find(({ label }) => label === island.label);
    const locked = Boolean(
      mode && !vocabularyModesAvailable && requiresLearnedVocabulary(mode.href),
    );
    const action = (
      <>
        {mode?.buttonLabel}
        <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
      </>
    );

    return (
      <div
        key={island.id}
        className={`${styles.islandSlot} ${styles.cardSlot}`}
      >
        {mode && settings.islands[island.id].visible && (
          <div
            className={styles.modeCard}
            data-mode-tone={mode.tone}
            data-locked={locked}
          >
            {mode.MainGame && (
              <span className={styles.mainGameBadge}>
                <Star
                  aria-hidden="true"
                  className="size-3 shrink-0"
                  fill="currentColor"
                />
                Main Game
              </span>
            )}
            <h2 className={styles.cardTitle}>{mode.label}</h2>
            <Button
              asChild={!locked}
              disabled={locked}
              type={locked ? "button" : undefined}
              variant="learningAction"
              size="sm"
              className={styles.cardAction}
            >
              {locked ? (
                action
              ) : (
                <SectionLink
                  href={mode.href}
                  aria-label={`${mode.label}: ${mode.buttonLabel}`}
                >
                  {action}
                </SectionLink>
              )}
            </Button>
          </div>
        )}
      </div>
    );
  });
}

/** Layered floating-island scene, with navigation cards above the artwork. */
export function DashboardScene() {
  const { settings, theme } = useDashboardScene();
  const { vocabularyModesAvailable } = useLearningLanguages();
  const backgroundCloud = resolveDashboardCloud(
    settings.layers.backgroundClouds.version,
    theme,
  );
  const foregroundCloud = resolveDashboardCloud(
    settings.layers.foregroundClouds.version,
    theme,
  );
  const foreground = foregroundCloud.version;
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const islandsVisible = settings.layers.islands.visible;
  const interactionVisible = settings.layers.interaction.visible;

  useLayoutEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const tileSize = dashboardCloudLoopSize(foreground || "1.2");

    scene.style.setProperty("--cloud-duration", `${settings.cloudDuration}s`);
    scene.style.setProperty("--sprite-scale", `${settings.spriteScale}`);
    scene.style.setProperty("--sprite-motion", `${settings.spriteMotion}`);
    scene.style.setProperty("--sprite-speed", `${settings.spriteSpeed}`);
    scene.style.setProperty(
      "--cloud-tile-aspect",
      `${tileSize.width} / ${tileSize.height}`,
    );
  }, [
    foreground,
    settings.cloudDuration,
    settings.spriteMotion,
    settings.spriteScale,
    settings.spriteSpeed,
  ]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const content = canvas.querySelectorAll<HTMLElement>(
      `.${styles.sprite}, .${styles.modeCard}`,
    );
    const extendArtwork = () => {
      const canvasBottom = canvas.getBoundingClientRect().bottom;
      const bottom = Array.from(content).reduce(
        (lowest, element) =>
          Math.max(
            lowest,
            getSceneContentBottom(
              element,
              settings.spriteScale,
              settings.spriteMotion,
            ),
          ),
        canvasBottom,
      );
      canvas.style.setProperty(
        "--artwork-overflow",
        `${Math.ceil(bottom - canvasBottom)}px`,
      );
    };

    extendArtwork();
    const observer = new ResizeObserver(extendArtwork);
    observer.observe(canvas);
    content.forEach((element) => observer.observe(element));
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    motionPreference.addEventListener("change", extendArtwork);
    return () => {
      observer.disconnect();
      motionPreference.removeEventListener("change", extendArtwork);
    };
  }, [
    vocabularyModesAvailable,
    islandsVisible,
    interactionVisible,
    settings.islands,
    settings.layout,
    settings.spriteMotion,
    settings.spriteScale,
  ]);

  return (
    <div
      ref={sceneRef}
      className={styles.scene}
      data-layout={settings.layout}
      data-dashboard-scene
      data-learning-scroll
    >
      <div ref={canvasRef} className={styles.canvas}>
        <SceneLayer layer="terrain" className={styles.terrain}>
          <div
            className={styles.landscapeArtwork}
            data-labelled={Boolean(settings.layers.terrain.version)}
          >
            <Image
              src={dashboardArtworkPath(
                "terrain",
                settings.layers.terrain.version,
              )}
              alt=""
              fill
              sizes={sceneImageSizes}
              priority
            />
          </div>
        </SceneLayer>
        <SceneLayer
          layer="backgroundClouds"
          className={styles.backgroundClouds}
        >
          <div
            className={styles.landscapeArtwork}
            data-labelled={Boolean(backgroundCloud.version)}
          >
            <Image
              src={dashboardArtworkPath(
                "backgroundClouds",
                backgroundCloud.value,
                theme,
              )}
              data-cloud-palette={backgroundCloud.palette}
              alt=""
              fill
              sizes={sceneImageSizes}
            />
          </div>
        </SceneLayer>
        <SceneLayer
          layer="islands"
          className={`${styles.islands} ${styles.islandGrid}`}
        >
          {DASHBOARD_ISLANDS.map((island) => (
            <div
              className={styles.islandSlot}
              key={island.id}
              data-island={island.id}
            >
              {settings.islands[island.id].visible && (
                <Image
                  src={dashboardIslandPath(
                    island,
                    settings.islands[island.id].version,
                  )}
                  alt={island.label}
                  width={1254}
                  height={1254}
                  sizes="(min-width: 1280px) 30vw, 50vw"
                  className={styles.sprite}
                  data-locked={
                    !vocabularyModesAvailable &&
                    requiresLearnedVocabulary(`/${island.slug}`)
                  }
                />
              )}
            </div>
          ))}
        </SceneLayer>
        <SceneLayer
          layer="foregroundClouds"
          className={styles.foregroundClouds}
        >
          <Image
            src={DASHBOARD_SCENE_ASSETS.foregroundClouds}
            data-cloud-palette={foregroundCloud.palette}
            alt=""
            fill
            sizes={sceneImageSizes}
            className={foreground ? styles.staticFallback : undefined}
          />
          {foreground && (
            <div
              className={styles.cloudTrack}
              data-paused={!settings.animateClouds}
            >
              {[0, 1].map((index) => (
                <div key={index} className={styles.cloudTile}>
                  <Image
                    src={dashboardCloudLoopPath(foreground)}
                    data-cloud-palette={foregroundCloud.palette}
                    alt=""
                    fill
                    unoptimized
                  />
                </div>
              ))}
            </div>
          )}
        </SceneLayer>
        <SceneLayer
          layer="interaction"
          className={`${styles.interaction} ${styles.islandGrid}`}
        >
          <DashboardInteractionCards
            vocabularyModesAvailable={vocabularyModesAvailable}
          />
        </SceneLayer>
      </div>
    </div>
  );
}
