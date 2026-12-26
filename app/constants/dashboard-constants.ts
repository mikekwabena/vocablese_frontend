import type {
  DashboardPageBackgroundPage,
  DashboardSceneLayerKey,
  DashboardSceneSettings,
  DashboardSceneTheme,
} from "../types/global.types";

const root = "/images/sections/dashboard/v2";

/** Available local draft artwork, in studio version order. */
export const DASHBOARD_ARTWORK = {
  terrain: [
    ["", "Original"],
    ["1", "Low-poly terrain"],
    ["2", "Ancient civilisation"],
    ["3", "Mystical ravines"],
    ["3.1", "Darker mystical ravines"],
    ["3.2", "Mystical ravines study 3.2"],
    ["3.3", "Mystical ravines study 3.3"],
    ["3.5", "Mystical ravines study 3.5"],
    ["3.6", "Mystical ravines study 3.6"],
    ["3.7", "Mystical ravines study 3.7"],
    ["3.8", "Mystical ravines study 3.8"],
    ["3.9", "Mystical ravines study 3.9"],
    ["4", "Turquoise archipelago"],
    ["5", "Coastal map"],
    ["6", "Tropical wilderness"],
    ["7", "Volcanic coastline"],
    ["8", "River valley"],
  ],
  backgroundClouds: [
    ["", "Original"],
    ["1", "Sparse cumulus"],
    ["2", "Dense cumulus"],
    ["3", "Dramatic clouds"],
    ["3.1", "Darker dramatic clouds"],
    ["4", "Sweeping clouds"],
    ["5", "Soft celestial"],
    ["6", "Dense celestial"],
  ],
  foregroundClouds: [
    ["", "Original"],
    ["1.1", "Cirrostratus (1132 px loop)"],
    ["1.2", "Cirrostratus (2264 px loop)"],
    ["2.1", "Cirrocumulus (1132 px loop)"],
    ["2.2", "Cirrocumulus (2264 px loop)"],
    ["3.1", "Cirrus (1132 px loop)"],
    ["3.2", "Cirrus (2264 px loop)"],
    ["4.1", "Altostratus (1132 px loop)"],
    ["4.2", "Altostratus (2264 px loop)"],
  ],
} as const;

export const DASHBOARD_ISLANDS = [
  {
    id: "001",
    label: "Card Matcher",
    folder: "001_Card_Matcher",
    slug: "card-matcher",
    versions: [
      "Bronze tower",
      "Cyan command centre",
      "Neon gaming HQ",
      "Corporate campus",
    ],
  },
  {
    id: "002",
    label: "Word Stacker",
    folder: "002_Word_Stacker",
    slug: "word-stacker",
    versions: [
      "Urban construction",
      "Concrete foundations",
      "Steel-frame site",
      "High-rise cranes",
      "City construction",
    ],
  },
  {
    id: "003",
    label: "Journey",
    folder: "003_Train_and_Review",
    slug: "train-review",
    versions: ["Castle academy", "Woodland range"],
  },
  {
    id: "004",
    label: "Explore Dictionary",
    folder: "004_Explore_Dictionary",
    slug: "explore-dictionary",
    versions: [
      "Circular city library",
      "Marble library",
      "Renaissance library",
      "Grand reading hall",
      "Dutch library",
    ],
  },
  {
    id: "005",
    label: "Community",
    folder: "005_Community",
    slug: "community",
    versions: [
      "Imperial council",
      "Garden guild",
      "Merchant guild",
      "Autumn guild",
      "Countryside guild",
    ],
  },
] as const;

export const DASHBOARD_LAYOUTS = [
  { value: "auto", label: "Auto" },
  { value: "wide", label: "Normal" },
  { value: "narrow", label: "Thin" },
] as const;
export const DASHBOARD_CLOUD_DURATION = {
  min: 15,
  max: 180,
  step: 5,
  default: 90,
};

/** Island sprite size multiplier, where 1 is the fitted slot size. */
export const DASHBOARD_SPRITE_SCALE = {
  min: 0.05,
  max: 2,
  step: 0.01,
  default: 0.85,
} as const;

/** Island sprite motion range multiplier; 1 is baseline and 2 doubles the travel. */
export const DASHBOARD_SPRITE_MOTION = {
  min: 0,
  max: 2,
  step: 0.01,
  default: 1,
} as const;

/** Island sprite motion speed; 0.5 is half speed and 3 is three times as fast. */
export const DASHBOARD_SPRITE_SPEED = {
  min: 0.5,
  max: 3,
  step: 0.01,
  default: 1,
} as const;

/** Terrain JPG studies exported with their own file name, keyed by version. */
export const DASHBOARD_TERRAIN_FILES: Record<string, string> = {
  "3.2": "v4.2-001_v3.2.jpg",
  "3.3": "v4.2-001_v3.3.jpg",
  "3.5": "4v4.2-001_v3.5.jpg",
  "3.6": "4v4.2-001_v3.6.jpg",
  "3.7": "4v4.2-001_v3.7.jpg",
  "3.8": "4v4.2-001_v3.8.jpg",
  "3.9": "v4.2-001_v3.9.jpg",
};

/** Resolve scene artwork, including the active palette for background clouds. */
export function dashboardArtworkPath(
  layer: keyof typeof DASHBOARD_ARTWORK,
  version: string,
  theme: DashboardSceneTheme = "light",
) {
  if (layer === "backgroundClouds") {
    const source = version
      ? `${root}/02_Background_Clouds/v4.2-002_v${version}.png`
      : DASHBOARD_SCENE_ASSETS.backgroundClouds;
    const hasDarkVariant = DASHBOARD_ARTWORK.backgroundClouds.some(
      ([value]) => value === version,
    );
    return theme === "dark" && hasDarkVariant
      ? source.replace(/\.png$/, "-dark-v1.png")
      : source;
  }
  if (!version) return DASHBOARD_SCENE_ASSETS[layer];
  if (layer === "terrain") {
    const terrainFile = DASHBOARD_TERRAIN_FILES[version];
    return `${root}/01_Distant_Terrain/${terrainFile ?? `v4.2-001_v${version}.png`}`;
  }
  return dashboardCloudLoopPath(version);
}

export function dashboardIslandPath(
  island: (typeof DASHBOARD_ISLANDS)[number],
  version: string,
) {
  const asset = `${root}/03_Floating_Islands/${island.folder}/v4.2-003-${island.id}`;
  if (island.slug === "community") return `${asset}_v${version || "0"}.1.png`;
  const suffix = version ? `_v${version}` : `-${island.slug}`;
  return `${asset}${suffix}.png`;
}

/** Loop export dimensions for each foreground cloud revision suffix. */
export const DASHBOARD_CLOUD_LOOP_SIZES = {
  "1": { width: 4167, height: 1132 },
  "2": { width: 4167, height: 2264 },
} as const;

export function dashboardCloudLoopSize(version: string) {
  const revision = version.split(".")[1] ?? "2";
  return (
    DASHBOARD_CLOUD_LOOP_SIZES[
      revision as keyof typeof DASHBOARD_CLOUD_LOOP_SIZES
    ] ?? DASHBOARD_CLOUD_LOOP_SIZES["2"]
  );
}

export function dashboardCloudLoopPath(version: string) {
  const [cloudType, revision = "2"] = version.split(".");
  const size = dashboardCloudLoopSize(version);
  return `${root}/04_Foreground_Clouds/02_Loop_Exports/v4.2-004_v${cloudType}.${revision}_loop-${size.width}x${size.height}.png`;
}

/** Artwork for the layered Dashboard scene, ordered by layer z-index. */
export const DASHBOARD_SCENE_ASSETS = {
  terrain:
    "/images/sections/dashboard/v2/01_Distant_Terrain/v4.2-001-distant-terrain.png",
  backgroundClouds:
    "/images/sections/dashboard/v2/02_Background_Clouds/v4.2-002-background-clouds.png",
  islands:
    "/images/sections/dashboard/v2/03_Floating_Islands/00_Combined_Layer/v4.2-003-floating-islands.png",
  foregroundClouds:
    "/images/sections/dashboard/v2/04_Foreground_Clouds/00_Base/v4.2-004-foreground-clouds.png",
} as const;

/** Scene layers listed with toggle and opacity controls in the Dev window. */
export const DASHBOARD_LAYER_CONTROLS: readonly {
  key: DashboardSceneLayerKey;
  label: string;
}[] = [
  { key: "terrain", label: "Distant terrain" },
  { key: "backgroundClouds", label: "Background clouds" },
  { key: "islands", label: "Floating islands" },
  { key: "foregroundClouds", label: "Foreground clouds" },
  { key: "interaction", label: "Interaction cards" },
];

/** Page background choice that paints only the page colour, with no artwork. */
export const DASHBOARD_NO_PAGE_BACKGROUND = "none";

/** Game sections listed with page background checkboxes in the Dev window. */
export const DASHBOARD_PAGE_BACKGROUND_PAGES: readonly {
  key: DashboardPageBackgroundPage;
  label: string;
}[] = [
  { key: "cardMatcher", label: "Card Matcher" },
  { key: "journey", label: "Journey" },
  { key: "wordStacker", label: "Word Stacker" },
];

/** Sections that share the Dashboard page background by default. */
export const DASHBOARD_PAGE_BACKGROUND_DEFAULTS: readonly DashboardPageBackgroundPage[] =
  ["cardMatcher", "wordStacker"];

/** Default terrain, page background and foreground opacity for each colour theme. */
export const DASHBOARD_THEME_ARTWORK: Record<
  DashboardSceneTheme,
  { terrain: string; pageBackground: string; foregroundOpacity: number }
> = {
  light: { terrain: "3.3", pageBackground: "3.3", foregroundOpacity: 0.6 },
  dark: { terrain: "3.7", pageBackground: "3.7", foregroundOpacity: 0.4 },
};

/** Island versions chosen as defaults by island slug; the rest keep Original. */
export const DASHBOARD_ISLAND_DEFAULT_VERSIONS: Record<string, string> = {
  "word-stacker": "5",
  community: "5",
};

/** Scene and page background defaults for the active colour theme. */
export function createDashboardSceneDefaults(
  theme: DashboardSceneTheme,
): DashboardSceneSettings {
  const artwork = DASHBOARD_THEME_ARTWORK[theme];

  return {
    layers: {
      terrain: { visible: true, opacity: 1, version: artwork.terrain },
      backgroundClouds: { visible: true, opacity: 1, version: "2" },
      islands: { visible: true, opacity: 1, version: "" },
      foregroundClouds: {
        visible: true,
        opacity: artwork.foregroundOpacity,
        version: "1.2",
      },
      interaction: { visible: true, opacity: 1, version: "" },
    },
    layout: "auto",
    islands: Object.fromEntries(
      DASHBOARD_ISLANDS.map(({ id, slug }) => [
        id,
        {
          visible: true,
          version: DASHBOARD_ISLAND_DEFAULT_VERSIONS[slug] ?? "",
        },
      ]),
    ),
    animateClouds: true,
    cloudDuration: DASHBOARD_CLOUD_DURATION.default,
    spriteScale: DASHBOARD_SPRITE_SCALE.default,
    spriteMotion: DASHBOARD_SPRITE_MOTION.default,
    spriteSpeed: DASHBOARD_SPRITE_SPEED.default,
    pageBackground: {
      version: artwork.pageBackground,
      overlayOpacity: 0.75,
      pages: Object.fromEntries(
        DASHBOARD_PAGE_BACKGROUND_PAGES.map(({ key }) => [
          key,
          DASHBOARD_PAGE_BACKGROUND_DEFAULTS.includes(key),
        ]),
      ) as Record<DashboardPageBackgroundPage, boolean>,
    },
  };
}
