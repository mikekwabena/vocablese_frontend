"use client";

import { useEffect, useRef } from "react";

import {
  DASHBOARD_NO_PAGE_BACKGROUND,
  DASHBOARD_PAGE_BACKGROUND_OVERLAY_OPACITY,
  DASHBOARD_THEME_ARTWORK,
  dashboardArtworkPath,
} from "@/app/constants/dashboard-constants";
import { useDashboardScene } from "@/app/providers/dashboard-scene-provider";
import type { DashboardPageBackgroundPage } from "@/app/types/global.types";
import styles from "./dashboard-page-background.module.css";

/** Artwork behind the Dashboard columns, tinted by the background colour. */
export function DashboardPageBackground({
  page = "dashboard",
  defaultArtwork,
  fixedArtwork,
}: {
  page?: DashboardPageBackgroundPage;
  defaultArtwork?: string;
  fixedArtwork?: string;
} = {}) {
  const { settings, theme } = useDashboardScene();
  const background = settings.pageBackground[page];
  const overlayOpacity = fixedArtwork
    ? DASHBOARD_PAGE_BACKGROUND_OVERLAY_OPACITY
    : background.overlayOpacity;
  const position = fixedArtwork ? "center" : background.position;
  const version =
    background.version ??
    defaultArtwork ??
    DASHBOARD_THEME_ARTWORK[theme].pageBackground;
  const backdropRef = useRef<HTMLDivElement>(null);
  const visible =
    Boolean(fixedArtwork) || version !== DASHBOARD_NO_PAGE_BACKGROUND;
  const artwork = fixedArtwork ?? dashboardArtworkPath("terrain", version);

  useEffect(() => {
    const backdrop = backdropRef.current;
    if (!backdrop) return;

    backdrop.style.setProperty("--page-background-image", `url("${artwork}")`);
    backdrop.style.setProperty(
      "--page-background-overlay",
      `${overlayOpacity}`,
    );
    backdrop.style.setProperty("--page-background-position", position);
  }, [artwork, overlayOpacity, position, visible]);

  if (!visible) return null;

  return (
    <div
      ref={backdropRef}
      aria-hidden="true"
      className={styles.backdrop}
      data-dashboard-page-background
    />
  );
}
