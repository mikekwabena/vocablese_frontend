"use client";

import { useEffect, useRef } from "react";

import {
  DASHBOARD_NO_PAGE_BACKGROUND,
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
}: {
  page?: DashboardPageBackgroundPage;
  defaultArtwork?: string;
} = {}) {
  const { settings, theme } = useDashboardScene();
  const background = settings.pageBackground[page];
  const { overlayOpacity } = background;
  const version =
    background.version ??
    defaultArtwork ??
    DASHBOARD_THEME_ARTWORK[theme].pageBackground;
  const backdropRef = useRef<HTMLDivElement>(null);
  const visible = version !== DASHBOARD_NO_PAGE_BACKGROUND;

  useEffect(() => {
    const backdrop = backdropRef.current;
    if (!backdrop) return;

    backdrop.style.setProperty(
      "--page-background-image",
      `url("${dashboardArtworkPath("terrain", version)}")`,
    );
    backdrop.style.setProperty(
      "--page-background-overlay",
      `${overlayOpacity}`,
    );
  }, [version, overlayOpacity, visible]);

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
