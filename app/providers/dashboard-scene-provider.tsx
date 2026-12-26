"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTheme } from "next-themes";

import {
  DASHBOARD_THEME_ARTWORK,
  createDashboardSceneDefaults,
} from "@/app/constants/dashboard-constants";
import {
  WORD_STACKER_SPRITE_SCALE,
  type WordStackerSpriteAdjustments,
  type WordStackerSpriteSelections,
} from "@/app/constants/languages-constants";
import type {
  DashboardSceneLayerKey,
  DashboardSceneLayerSettings,
  DashboardSceneSettings,
  DashboardSceneTheme,
} from "@/app/types/global.types";

/** Active theme and shared scene settings for the dashboard and Dev window. */
type DashboardSceneContextValue = {
  theme: DashboardSceneTheme;
  wordStackerSprites: WordStackerSpriteSelections;
  wordStackerSpriteScale: number;
  wordStackerSpriteAdjustments: WordStackerSpriteAdjustments;
  setWordStackerSpriteAdjustments: React.Dispatch<
    React.SetStateAction<WordStackerSpriteAdjustments>
  >;
  wordStackerUnlockAll: boolean;
  setWordStackerUnlockAll: React.Dispatch<React.SetStateAction<boolean>>;
  setWordStackerSpriteScale: React.Dispatch<React.SetStateAction<number>>;
  setWordStackerSprites: React.Dispatch<
    React.SetStateAction<WordStackerSpriteSelections>
  >;
  settings: DashboardSceneSettings;
  setLayer: (
    layer: DashboardSceneLayerKey,
    patch: Partial<DashboardSceneLayerSettings>,
  ) => void;
  resetLayers: () => void;
  setSettings: React.Dispatch<React.SetStateAction<DashboardSceneSettings>>;
};

const DashboardSceneContext = createContext<DashboardSceneContextValue | null>(
  null,
);

/** Follow the theme's default artwork until the Dev window overrides it. */
function switchThemeArtwork(
  settings: DashboardSceneSettings,
  previousTheme: DashboardSceneTheme,
  theme: DashboardSceneTheme,
) {
  const previous = DASHBOARD_THEME_ARTWORK[previousTheme];
  const next = DASHBOARD_THEME_ARTWORK[theme];
  const terrainUntouched = settings.layers.terrain.version === previous.terrain;
  const backgroundUntouched =
    settings.pageBackground.version === previous.pageBackground;
  const foregroundUntouched =
    settings.layers.foregroundClouds.opacity === previous.foregroundOpacity;

  if (!terrainUntouched && !backgroundUntouched && !foregroundUntouched)
    return settings;

  return {
    ...settings,
    layers: {
      ...settings.layers,
      ...(terrainUntouched && {
        terrain: { ...settings.layers.terrain, version: next.terrain },
      }),
      ...(foregroundUntouched && {
        foregroundClouds: {
          ...settings.layers.foregroundClouds,
          opacity: next.foregroundOpacity,
        },
      }),
    },
    pageBackground: backgroundUntouched
      ? { ...settings.pageBackground, version: next.pageBackground }
      : settings.pageBackground,
  };
}

/** Share the Dev window layer toggles with the Dashboard scene. */
export const DashboardSceneProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const { resolvedTheme } = useTheme();
  const theme: DashboardSceneTheme =
    resolvedTheme === "dark" ? "dark" : "light";
  const [wordStackerSprites, setWordStackerSprites] =
    useState<WordStackerSpriteSelections>({});
  const [wordStackerSpriteScale, setWordStackerSpriteScale] = useState<number>(
    WORD_STACKER_SPRITE_SCALE.default,
  );
  const [wordStackerSpriteAdjustments, setWordStackerSpriteAdjustments] =
    useState<WordStackerSpriteAdjustments>({});
  const [wordStackerUnlockAll, setWordStackerUnlockAll] = useState(false);
  const artworkThemeRef = useRef<DashboardSceneTheme>(theme);
  const [settings, setSettings] = useState<DashboardSceneSettings>(() =>
    createDashboardSceneDefaults(theme),
  );

  useEffect(() => {
    const previousTheme = artworkThemeRef.current;
    if (previousTheme === theme) return;

    artworkThemeRef.current = theme;
    setSettings((current) => switchThemeArtwork(current, previousTheme, theme));
  }, [theme]);

  const value = useMemo<DashboardSceneContextValue>(
    () => ({
      theme,
      wordStackerSprites,
      setWordStackerSprites,
      wordStackerSpriteScale,
      setWordStackerSpriteScale,
      wordStackerSpriteAdjustments,
      setWordStackerSpriteAdjustments,
      wordStackerUnlockAll,
      setWordStackerUnlockAll,
      settings,
      setSettings,
      setLayer(layer, patch) {
        setSettings((current) => ({
          ...current,
          layers: {
            ...current.layers,
            [layer]: { ...current.layers[layer], ...patch },
          },
        }));
      },
      resetLayers() {
        setSettings(createDashboardSceneDefaults(theme));
      },
    }),
    [
      settings,
      theme,
      wordStackerSprites,
      wordStackerSpriteScale,
      wordStackerSpriteAdjustments,
      wordStackerUnlockAll,
    ],
  );

  return (
    <DashboardSceneContext.Provider value={value}>
      {children}
    </DashboardSceneContext.Provider>
  );
};

export const useDashboardScene = () => {
  const context = useContext(DashboardSceneContext);

  if (!context) {
    throw new Error(
      "useDashboardScene must be used within DashboardSceneProvider",
    );
  }

  return context;
};
