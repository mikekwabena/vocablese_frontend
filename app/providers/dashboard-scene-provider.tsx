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
import { useMasterUser } from "@/app/providers/master-user-provider";
import { useTheme } from "next-themes";
import {
  JOURNEY_DEFAULT_CHECKPOINT_WORD_COUNT,
  JOURNEY_PATH_BEND_DEFAULTS,
  JOURNEY_PATHWAY_PREVIEW,
  type JourneyCheckpointWordCount,
} from "@/app/constants/game-constants";

import {
  DASHBOARD_THEME_ARTWORK,
  createDashboardSceneDefaults,
  dashboardTerrainOptions,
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
  terrainOptions: ReturnType<typeof dashboardTerrainOptions>;
  journeyBackground: string | null;
  journeyCheckpointWords: JourneyCheckpointWordCount;
  setJourneyCheckpointWords: (count: JourneyCheckpointWordCount) => void;
  journeyPathX: number;
  setJourneyPathX: (value: number) => void;
  journeyHorizonY: number;
  setJourneyHorizonY: (value: number) => void;
  journeyPathBends: typeof JOURNEY_PATH_BEND_DEFAULTS;
  setJourneyPathBends: React.Dispatch<
    React.SetStateAction<typeof JOURNEY_PATH_BEND_DEFAULTS>
  >;
  journeyPathWidth: number;
  setJourneyPathWidth: (value: number) => void;
  journeyZoomReset: number;
  setJourneyZoomReset: (value: number) => void;
  journeyZoomDistance: number;
  setJourneyZoomDistance: (value: number) => void;
  journeyZoomFade: number;
  setJourneyZoomFade: (value: number) => void;
  journeySkipTransition: number;
  setJourneySkipTransition: (value: number) => void;
  setJourneyBackground: React.Dispatch<React.SetStateAction<string | null>>;
  wordStackerSprites: WordStackerSpriteSelections;
  wordStackerSpriteScale: number;
  wordStackerSpriteAdjustments: WordStackerSpriteAdjustments;
  setWordStackerSpriteAdjustments: React.Dispatch<
    React.SetStateAction<WordStackerSpriteAdjustments>
  >;
  wordStackerUnlockAll: boolean;
  wordStackerBackground: string | null;
  setWordStackerBackground: React.Dispatch<React.SetStateAction<string | null>>;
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
  const foregroundUntouched =
    settings.layers.foregroundClouds.opacity === previous.foregroundOpacity;

  if (!terrainUntouched && !foregroundUntouched) return settings;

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
  };
}

/** Share the Dev window layer toggles with the Dashboard scene. */
export const DashboardSceneProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const { resolvedTheme } = useTheme();
  const { devControls, listBackgroundFiles } = useMasterUser();
  const canBrowseBackgrounds = Boolean(devControls);
  const [backgroundFiles, setBackgroundFiles] = useState<string[]>([]);
  const terrainOptions = useMemo(
    () => dashboardTerrainOptions(backgroundFiles),
    [backgroundFiles],
  );

  useEffect(() => {
    if (!canBrowseBackgrounds) return;
    let active = true;
    void listBackgroundFiles()
      .then((files) => {
        if (active) setBackgroundFiles(files);
      })
      .catch((error: unknown) =>
        console.error("Could not list shared backgrounds.", error),
      );
    return () => {
      active = false;
    };
  }, [canBrowseBackgrounds, listBackgroundFiles]);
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
  const [wordStackerBackground, setWordStackerBackground] = useState<
    string | null
  >(null);
  const [journeyBackground, setJourneyBackground] = useState<string | null>(
    null,
  );
  const [journeyCheckpointWords, setJourneyCheckpointWords] =
    useState<JourneyCheckpointWordCount>(JOURNEY_DEFAULT_CHECKPOINT_WORD_COUNT);
  const [journeyPathX, setJourneyPathX] = useState<number>(
    JOURNEY_PATHWAY_PREVIEW.pathX.default,
  );
  const [journeyHorizonY, setJourneyHorizonY] = useState<number>(
    JOURNEY_PATHWAY_PREVIEW.horizonY.default,
  );
  const [journeyPathBends, setJourneyPathBends] = useState(
    JOURNEY_PATH_BEND_DEFAULTS,
  );
  const [journeyPathWidth, setJourneyPathWidth] = useState<number>(
    JOURNEY_PATHWAY_PREVIEW.pathWidth.default,
  );
  const [journeyZoomReset, setJourneyZoomReset] = useState<number>(
    JOURNEY_PATHWAY_PREVIEW.zoomReset.default,
  );
  const [journeyZoomDistance, setJourneyZoomDistance] = useState<number>(
    JOURNEY_PATHWAY_PREVIEW.zoomDistance.default,
  );
  const [journeyZoomFade, setJourneyZoomFade] = useState<number>(
    JOURNEY_PATHWAY_PREVIEW.zoomFade.default,
  );
  const [journeySkipTransition, setJourneySkipTransition] = useState<number>(
    JOURNEY_PATHWAY_PREVIEW.skipTransition.default,
  );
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
      terrainOptions,
      wordStackerSprites,
      setWordStackerSprites,
      wordStackerSpriteScale,
      setWordStackerSpriteScale,
      wordStackerSpriteAdjustments,
      setWordStackerSpriteAdjustments,
      wordStackerUnlockAll,
      setWordStackerUnlockAll,
      wordStackerBackground,
      setWordStackerBackground,
      journeyBackground,
      setJourneyBackground,
      journeyCheckpointWords,
      setJourneyCheckpointWords,
      journeyPathX,
      setJourneyPathX,
      journeyHorizonY,
      setJourneyHorizonY,
      journeyPathBends,
      setJourneyPathBends,
      journeyPathWidth,
      setJourneyPathWidth,
      journeyZoomReset,
      setJourneyZoomReset,
      journeyZoomDistance,
      setJourneyZoomDistance,
      journeyZoomFade,
      setJourneyZoomFade,
      journeySkipTransition,
      setJourneySkipTransition,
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
      terrainOptions,
      theme,
      wordStackerSprites,
      wordStackerSpriteScale,
      wordStackerSpriteAdjustments,
      wordStackerUnlockAll,
      wordStackerBackground,
      journeyBackground,
      journeyCheckpointWords,
      journeyPathX,
      journeyHorizonY,
      journeyPathBends,
      journeyPathWidth,
      journeyZoomReset,
      journeyZoomDistance,
      journeyZoomFade,
      journeySkipTransition,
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
