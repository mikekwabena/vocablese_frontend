"use client";

import { ArrowLeft, Check, ChevronRight, LogOut, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Dialog } from "radix-ui";
import {
  Suspense,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

import { dashboardArtworkPath } from "@/app/constants/dashboard-constants";
import type { JourneyCheckpointStars } from "@/app/types/global.types";
import {
  getLocalWordBank,
  journeyCheckpointDistance,
  JOURNEY_LANDSCAPE,
  JOURNEY_PATHWAY_PREVIEW,
  JOURNEY_TRAIL_STYLES,
  JOURNEY_TRAIL_PROP_GROUPS,
  JOURNEY_TRAIL_PROP_LAYOUT,
  type JourneyTrailStyle,
  JOURNEY_PATH_BEND_DEFAULTS,
  JOURNEY_RAIL_LABEL_INTERVAL,
  JOURNEY_RAIL_SCENE_LOOKAHEAD,
  JOURNEY_RETURN_PIN_DISTANCE,
  JOURNEY_SAMPLE_LESSON,
  JOURNEY_V2_ARTWORK,
  JOURNEY_V2_SCENES,
  JOURNEY_ZOOM_STREAK_DEFAULTS,
  NUMERACY_ARTWORK,
  CLASSROOM_PREVIEW_LESSON_WORDS,
} from "@/app/constants/game-constants";
import {
  DASHBOARD_PATH,
  JOURNEY_HUB_ARTWORK_FRAME,
  JOURNEY_HUB_DESTINATIONS,
  JOURNEY_HUB_RIVER,
  JOURNEY_HUB_TRAIL,
  JOURNEY_PATHWAY_VIEW,
  TRAIN_REVIEW_PATH,
  JOURNEY_VIEW_PARAM,
  NUMERACY_CLASSROOM_PARAM,
  NUMERACY_PATH,
  NUMERACY_SUBCATEGORIES,
  ORTHOGRAPHY_CLIFF_ARTWORK,
  ORTHOGRAPHY_PATH,
  ORTHOGRAPHY_TOPICS,
  ORTHOGRAPHY_TOPIC_PARAM,
  SYNTAX_ARENA,
  SYNTAX_CATEGORIES,
  SYNTAX_CATEGORY_PARAM,
  SYNTAX_LIGHT_SWEEP,
  SYNTAX_PATH,
  type SyntaxCategory,
  type NumeracyCategory,
} from "@/app/constants/modes-constants";
import type { MapCourse } from "@/app/constants/languages-map";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import { useDashboardScene } from "@/app/providers/dashboard-scene-provider";
import { useGameSystem } from "@/app/providers/game-system-provider";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { DashboardPageBackground } from "@/components/dashboard/dashboard-page-background";
import { DailyQuestsCard, FeedWrapper } from "@/components/feed-wrapper";
import { GameControls } from "@/components/game-modes/matcher-boards";
import { JourneyCheckpointTraining } from "@/components/journey/checkpoint-training";
import { SectionLink } from "@/components/navigation/sidebarItem";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import { cn } from "@/lib/utils";

type PathHorizon = { x: number; y: number };

type JourneyPathBends = typeof JOURNEY_PATH_BEND_DEFAULTS;
type JourneyArea = (typeof JOURNEY_HUB_DESTINATIONS)[number]["id"];

/** Evaluate a smooth transition and its integral at a point along the projected depth. */
function sampleTransition(position: number, centre: number, span: number) {
  const distance = position - centre + span / 2;
  const progress = Math.max(0, Math.min(1, distance / span));
  return {
    weight: progress ** 2 * (3 - 2 * progress),
    integral:
      span * progress ** 3 * (1 - progress / 2) + Math.max(0, distance - span),
  };
}

/** Blend settings across each third and integrate frequency to keep the phase continuous. */
function createBendProfile({ blend, segments }: JourneyPathBends) {
  const { distance, middle, foreground } = segments;
  const span = blend / 300;
  const { minimumGrowthBlend } = JOURNEY_PATHWAY_PREVIEW;
  const growthSpan =
    (minimumGrowthBlend + (100 - minimumGrowthBlend) * (blend / 100)) / 300;
  const getTransitions = (position: number, transitionSpan = span) =>
    [
      sampleTransition(position, 1 / 3, transitionSpan),
      sampleTransition(position, 2 / 3, transitionSpan),
    ] as const;
  const frequencyArea = (position: number, first: number, second: number) =>
    distance.frequency * position +
    (middle.frequency - distance.frequency) * first +
    (foreground.frequency - middle.frequency) * second;
  const [firstEnd, secondEnd] = getTransitions(1);
  const foregroundPhase = frequencyArea(
    1,
    firstEnd.integral,
    secondEnd.integral,
  );

  return (position: number) => {
    const [first, second] = getTransitions(position);
    const [growthFirst, growthSecond] = getTransitions(position, growthSpan);
    const blendSetting = (
      setting: "amplitude" | "growth" | "opacity",
      firstWeight = first.weight,
      secondWeight = second.weight,
    ) =>
      distance[setting] +
      (middle[setting] - distance[setting]) * firstWeight +
      (foreground[setting] - middle[setting]) * secondWeight;
    return {
      amplitude: blendSetting("amplitude") / 100,
      phase:
        foregroundPhase -
        frequencyArea(position, first.integral, second.integral),
      /** Checkpoint size growth rate for the visible depth third. */
      growth:
        blendSetting("growth", growthFirst.weight, growthSecond.weight) / 100,
      opacity: blendSetting("opacity"),
    };
  };
}

/** Match adjacent bend slopes without overshooting the checkpoint lanes. */
function routeTangent(previous: number, next: number) {
  return previous * next > 0 ? (2 * previous * next) / (previous + next) : 0;
}

/** Sample the original bend profile in world space and anchor it to six lanes. */
function createJourneyRoute(
  getBend: ReturnType<typeof createBendProfile>,
  bends: JourneyPathBends,
) {
  const {
    bendLength,
    bendPhase,
    bendProfileCheckpoints,
    checkpointLanes,
    checkpointSpacing,
    firstCheckpointPosition,
    initialPosition,
    perspective,
  } = JOURNEY_PATHWAY_PREVIEW;
  const referenceScale = (offset: number) =>
    perspective /
    (perspective +
      firstCheckpointPosition +
      offset * checkpointSpacing -
      initialPosition);
  const referenceBends = Array.from(
    { length: bendProfileCheckpoints + 1 },
    (_, index) => getBend(referenceScale(index)),
  );
  const phasePerProfile =
    referenceBends[bendProfileCheckpoints].phase - referenceBends[0].phase;
  const initialPhase = (initialPosition - bendPhase) / bendLength;
  const maxAmplitude =
    Math.max(
      ...Object.values(bends.segments).map(({ amplitude }) => amplitude),
    ) / 100;
  const assignedLanes = new Map<number, number>();

  function laneAt(index: number) {
    const existingLane = assignedLanes.get(index);
    if (existingLane !== undefined) return existingLane;

    const profile = Math.floor(index / bendProfileCheckpoints);
    const bend = referenceBends[index - profile * bendProfileCheckpoints];
    const preferredLane = maxAmplitude
      ? (bend.amplitude / maxAmplitude) *
        Math.sin(
          (initialPhase + bend.phase + profile * phasePerProfile) * Math.PI,
        )
      : 0;
    const lane =
      checkpointLanes.reduce((closest, candidate) =>
        Math.abs(candidate - preferredLane) < Math.abs(closest - preferredLane)
          ? candidate
          : closest,
      ) * maxAmplitude;
    assignedLanes.set(index, lane);
    return lane;
  }

  return (position: number) => {
    const routeIndex = (position - firstCheckpointPosition) / checkpointSpacing;
    const index = Math.floor(routeIndex);
    const progress = routeIndex - index;
    const from = laneAt(index);
    const to = laneAt(index + 1);
    const delta = to - from;
    const startTangent = routeTangent(from - laneAt(index - 1), delta);
    const endTangent = routeTangent(delta, laneAt(index + 2) - to);

    return (
      from +
      progress *
        (startTangent +
          progress *
            (3 * delta -
              2 * startTangent -
              endTangent +
              progress * (startTangent + endTangent - 2 * delta)))
    );
  };
}

/** Project the fixed route and checkpoints through the same moving camera. */
function createPathProjection(
  camera: number,
  width: number,
  height: number,
  horizon: PathHorizon,
  getBend: ReturnType<typeof createBendProfile>,
  getRouteOffset: ReturnType<typeof createJourneyRoute>,
  driftRate: number,
) {
  const { perspective, bendAmplitude, bendAmplitudeFalloff } =
    JOURNEY_PATHWAY_PREVIEW;
  const maxAmplitude = Math.min(width, height) * bendAmplitude;
  const driftExponent = bendAmplitudeFalloff * driftRate;
  const checkpointWidth = Math.max(38, Math.min(width, height) * 0.094);

  return (position: number) => {
    const scale = perspective / (perspective + position - camera);
    const { growth, opacity } = getBend(scale);
    const xOffset =
      maxAmplitude * scale ** driftExponent * getRouteOffset(position);
    return {
      x: width * horizon.x + xOffset,
      y: height * (horizon.y + (1 - horizon.y) * scale),
      scale,
      checkpointWidth: checkpointWidth * scale * growth,
      opacity,
    };
  };
}

/** Draw the selected finish along the projected trail. */
function drawJourneyTrail(
  context: CanvasRenderingContext2D,
  camera: number,
  pathWidth: number,
  trailStyle: JourneyTrailStyle,
  projectPoint: ReturnType<typeof createPathProjection>,
) {
  const {
    foregroundDepth,
    distantDepth,
    perspective,
    pathSamples,
    stoneTrail,
  } = JOURNEY_PATHWAY_PREVIEW;
  const {
    widthToCheckpointRatio,
    rowLength,
    edgeRoughness,
    grassPatchLength,
    grassColours,
    stoneEdge,
    sandCrackColour,
    stoneHighlight,
    stoneOutline,
  } = stoneTrail;
  const { surfaceColour, shoulderColour, stoneColours, grains, grainOpacity } =
    JOURNEY_TRAIL_STYLES[trailStyle];
  const start = Math.max(0, camera + foregroundDepth);
  const end = camera + distantDepth;
  const trailWidthRatio = (widthToCheckpointRatio * pathWidth) / 2;

  /** Vary each patch by route position so it stays fixed while scrolling. */
  function variation(row: number, sample: number) {
    const value = Math.sin(row * 13.91 + sample * 78.23) * 43758.54;
    return value - Math.floor(value);
  }

  /** Blend uneven patches of different sizes along each verge. */
  function edgeVariation(position: number, spacing: number, seed: number) {
    const patch = position / spacing;
    const index = Math.floor(patch);
    const progress = patch - index;
    const blend = progress ** 2 * (3 - 2 * progress);
    const first = variation(index, seed);
    return first + (variation(index + 1, seed) - first) * blend;
  }

  /** Roughen both edges around the nominal width in route coordinates. */
  function sampleTrail(position: number) {
    const { x, y, scale, opacity, checkpointWidth } = projectPoint(position);
    const halfWidth = checkpointWidth * trailWidthRatio;
    const edgeOffset = (seed: number) => {
      const broadPatch = edgeVariation(position, 0.44, seed);
      const finePatch = edgeVariation(position, 0.1, seed + 1);
      return (
        halfWidth *
        edgeRoughness *
        (0.42 - 0.85 * broadPatch - 0.2 * finePatch) *
        Math.min(1, scale / 0.3)
      );
    };
    return {
      x,
      y,
      halfWidth,
      left: x - halfWidth - edgeOffset(140),
      right: x + halfWidth + edgeOffset(170),
      opacity: opacity * Math.min(1, scale / 0.12),
    };
  }

  const nearScale = projectPoint(start).scale;
  const farScale = projectPoint(end).scale;
  const edges = Array.from({ length: pathSamples + 1 }, (_, index) => {
    const scale = nearScale + (farScale - nearScale) * (index / pathSamples);
    return sampleTrail(camera + perspective * (1 / scale - 1));
  });
  const near = edges[0];
  const far = edges[pathSamples];
  const base = context.createLinearGradient(0, near.y, 0, far.y);
  for (let index = 0; index <= pathSamples; index += 16) {
    const point = edges[index];
    const stop = (near.y - point.y) / (near.y - far.y);
    const alpha = Math.round(point.opacity * 255)
      .toString(16)
      .padStart(2, "0");
    base.addColorStop(
      Math.min(1, Math.max(0, stop)),
      `${surfaceColour}${alpha}`,
    );
  }

  /** Trace both verges with a width-relative feather around the soil. */
  function traceTrail(margin: number) {
    context.beginPath();
    context.moveTo(near.left - near.halfWidth * margin, near.y);
    for (const point of edges) {
      context.lineTo(point.left - point.halfWidth * margin, point.y);
    }
    for (let index = pathSamples; index >= 0; index--) {
      const point = edges[index];
      context.lineTo(point.right + point.halfWidth * margin, point.y);
    }
    context.closePath();
  }

  context.save();
  context.fillStyle = base;
  context.globalAlpha = 0.18;
  traceTrail(0.045);
  context.fill();
  context.globalAlpha = 0.32;
  traceTrail(0.022);
  context.fill();
  context.globalAlpha = 1;
  traceTrail(0);
  context.fill();
  context.clip();
  context.globalCompositeOperation = "source-atop";

  /** Let the olive shoulders follow the same irregular outline. */
  context.fillStyle = shoulderColour;
  context.globalAlpha = 0.24;
  for (const edge of ["left", "right"] as const) {
    context.beginPath();
    context.moveTo(near[edge], near.y);
    for (const point of edges) {
      context.lineTo(point[edge], point.y);
    }
    for (let index = pathSamples; index >= 0; index--) {
      const point = edges[index];
      context.lineTo(point.x + (point[edge] - point.x) * 0.86, point.y);
    }
    context.closePath();
    context.fill();
  }

  const firstRow = Math.floor(start / rowLength);
  for (let row = firstRow; row * rowLength < end; row++) {
    const front = Math.max(start, row * rowLength);
    const back = Math.min(end, (row + 1) * rowLength);
    const rowHeight = sampleTrail(front).y - sampleTrail(back).y;
    if (rowHeight < 1) continue;
    const detail = Math.min(1, (rowHeight - 1) / 3);
    const count = trailStyle === "flagstones" ? 2 + (row % 2) : 0;

    for (let column = 0; column < count; column++) {
      const sample = column * 12;
      const depth =
        front + (back - front) * (0.25 + variation(row, sample) * 0.5);
      const centre = sampleTrail(depth);
      const across =
        -0.64 +
        (1.28 * column) / (count - 1) +
        (variation(row, sample + 1) - 0.5) * 0.29;
      const x = centre.x + across * centre.halfWidth;
      const slabWidth =
        centre.halfWidth * (0.2 + variation(row, sample + 2) * 0.2);
      const slabHeight = rowHeight * (0.23 + variation(row, sample + 3) * 0.24);
      const points = stoneOutline.map(([offsetX, offsetY], index) => ({
        x: x + offsetX * slabWidth,
        y:
          centre.y +
          offsetY *
            slabHeight *
            (0.78 + variation(row, sample + 4 + index) * 0.43),
      }));

      context.beginPath();
      context.moveTo(points[0].x, points[0].y);
      for (const point of points.slice(1)) context.lineTo(point.x, point.y);
      context.closePath();
      context.globalAlpha = detail * 0.86;
      context.fillStyle =
        stoneColours[(row * 7 + column * 3) % stoneColours.length];
      context.fill();
      context.strokeStyle = stoneEdge;
      context.lineWidth = Math.min(1.4, rowHeight * 0.09);
      context.stroke();
      context.beginPath();
      context.moveTo(points[0].x, points[0].y);
      context.lineTo(points[1].x, points[1].y);
      context.lineTo(points[2].x, points[2].y);
      context.strokeStyle = stoneHighlight;
      context.stroke();
    }

    const dust = sampleTrail((front + back) / 2);
    context.globalAlpha = detail * grainOpacity;
    for (let grain = 0; grain < grains; grain++) {
      context.fillStyle = stoneColours[(row + grain) % stoneColours.length];
      const x =
        dust.x + (variation(row, 200 + grain * 2) * 2 - 1) * dust.halfWidth;
      const y = dust.y + (variation(row, 201 + grain * 2) - 0.5) * rowHeight;
      context.fillRect(
        x,
        y,
        Math.min(2.2, rowHeight / 9),
        Math.min(1.2, rowHeight / 14),
      );
    }

    if (trailStyle === "sand" && row % 3 === 0) {
      const x = dust.x + (variation(row, 340) - 0.5) * dust.halfWidth;
      const reach = (variation(row, 341) < 0.5 ? -1 : 1) * dust.halfWidth;
      const y = dust.y + (variation(row, 342) - 0.5) * rowHeight;
      context.globalAlpha = detail * 0.54;
      context.strokeStyle = sandCrackColour;
      context.lineWidth = Math.min(1.6, rowHeight * 0.07);
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + reach * 0.16, y - rowHeight * 0.12);
      context.lineTo(x + reach * 0.31, y - rowHeight * 0.04);
      context.moveTo(x + reach * 0.16, y - rowHeight * 0.12);
      context.lineTo(x + reach * 0.2, y - rowHeight * 0.23);
      context.stroke();
    }
  }
  context.restore();

  /** Project small grass tufts over the verge and onto the surrounding terrain. */
  context.save();
  for (
    let patch = Math.floor(start / grassPatchLength);
    patch * grassPatchLength < end;
    patch++
  ) {
    const patchStart = patch * grassPatchLength;
    const front = Math.max(start, patchStart);
    const back = Math.min(end, patchStart + grassPatchLength);
    const patchHeight = sampleTrail(front).y - sampleTrail(back).y;
    if (patchHeight < 0.6) continue;
    const detail = Math.min(1, (patchHeight - 0.6) / 2);

    for (const side of [-1, 1]) {
      for (let blade = 0; blade < 3; blade++) {
        const seed = (side < 0 ? 80 : 110) + blade * 6;
        const depth = patchStart + variation(patch, seed) * grassPatchLength;
        if (depth < start || depth > end) continue;

        const point = sampleTrail(depth);
        const edge = side < 0 ? point.left : point.right;
        const x =
          edge +
          side * point.halfWidth * (variation(patch, seed + 1) * 0.26 - 0.14);
        const length =
          point.halfWidth * (0.016 + variation(patch, seed + 2) * 0.05);
        const lean = -side * length * (0.15 + variation(patch, seed + 3) * 0.8);

        context.fillStyle =
          grassColours[
            Math.floor(variation(patch, seed + 4) * grassColours.length)
          ];
        context.globalAlpha =
          point.opacity * detail * (0.22 + variation(patch, seed + 5) * 0.36);
        context.beginPath();
        context.moveTo(x - length * 0.12, point.y);
        context.quadraticCurveTo(
          x + lean * 0.3,
          point.y - length * 0.58,
          x + lean,
          point.y - length * 0.66,
        );
        context.quadraticCurveTo(
          x + lean * 0.75,
          point.y - length * 0.22,
          x + length * 0.12,
          point.y,
        );
        context.closePath();
        context.fill();
      }
    }
  }
  context.restore();
}

/** Draw scene props in depth order using the same world positions as the trail. */
function drawJourneyTrailProps(
  context: CanvasRenderingContext2D,
  viewport: { width: number; height: number },
  camera: number,
  scene: { cycle: number; zoomDistance: number },
  projectPoint: ReturnType<typeof createPathProjection>,
  images: ReadonlyMap<string, HTMLImageElement>,
) {
  const {
    checkpointSpacing,
    firstCheckpointPosition,
    distantDepth,
    perspective,
  } = JOURNEY_PATHWAY_PREVIEW;
  const routeIndex = (camera - firstCheckpointPosition) / checkpointSpacing;
  const nearest = Math.max(0, Math.floor(routeIndex) - 2);
  const furthest = Math.floor(routeIndex + distantDepth / checkpointSpacing);
  const baseSize = Math.min(viewport.width, viewport.height);
  const farScale = perspective / (perspective + distantDepth);
  const fadeSpan = 1 / 3 - farScale;

  /** Keep each scene's sprite choices and positions stable when revisiting it. */
  function variation(index: number, seed: number) {
    const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
    return value - Math.floor(value);
  }

  const checkpointsPerScene = scene.zoomDistance / journeyCheckpointDistance(1);
  context.save();
  for (let index = furthest; index >= nearest; index--) {
    const cycle = Math.floor(index / checkpointsPerScene);
    const first = Math.ceil(cycle * checkpointsPerScene);
    const last = Math.ceil((cycle + 1) * checkpointsPerScene) - 1;
    const middlePairStart = Math.floor((first + last) / 2);
    if (cycle > scene.cycle || first === last || index !== middlePairStart)
      continue;

    const midpoint =
      firstCheckpointPosition + (index + 0.5) * checkpointSpacing;
    const side = variation(index, 0) < 0.5 ? -1 : 1;
    const props = JOURNEY_TRAIL_PROP_LAYOUT.map((slot, slotIndex) => ({
      slot,
      slotIndex,
      position:
        midpoint +
        checkpointSpacing *
          (slot.depthOffset +
            Math.sign(slot.depthOffset) *
              (variation(index, slotIndex + 12) - 0.5) *
              0.06),
    })).sort((a, b) => b.position - a.position);

    for (const { slot, slotIndex, position } of props) {
      if (position < camera + JOURNEY_PATHWAY_PREVIEW.foregroundDepth) continue;

      const group = JOURNEY_TRAIL_PROP_GROUPS[slot.groupIndex];
      const spriteIndex = Math.floor(
        variation(index, slotIndex + 1) * group.sprites.length,
      );
      const [file, groundAnchor] = group.sprites[spriteIndex];
      const image = images.get(file);
      if (!image?.naturalWidth) continue;

      const point = projectPoint(position);
      const distanceFade = sampleTransition(
        point.scale,
        farScale + fadeSpan / 2,
        fadeSpan,
      ).weight;
      if (!distanceFade) continue;

      const diameter = point.checkpointWidth;
      const bandWidth = group.bandWidth * diameter;
      const spriteWidth = Math.min(
        baseSize * group.width * point.scale,
        bandWidth * 0.84,
      );
      const spriteHeight =
        (spriteWidth * image.naturalHeight) / image.naturalWidth;
      const top = point.y - spriteHeight * groundAnchor;
      if (top >= viewport.height) continue;

      const offset = diameter * slot.bandOffset;
      const halfSpriteWidth = spriteWidth / 2;
      const centreInBand = Math.max(
        halfSpriteWidth,
        Math.min(offset, bandWidth - halfSpriteWidth),
      );
      const x = point.x + side * slot.side * (diameter / 2 + centreInBand);
      const exitFade = Math.min(1, (viewport.height - top) / spriteHeight);
      context.globalAlpha = point.opacity * distanceFade * exitFade;
      context.drawImage(
        image,
        x - spriteWidth / 2,
        top,
        spriteWidth,
        spriteHeight,
      );
    }
  }
  context.restore();
}

/** Keep checkpoint numbers and button placement tied to the route projection. */
function getVisibleCheckpoints(
  height: number,
  camera: number,
  horizonY: number,
  projectPoint: ReturnType<typeof createPathProjection>,
) {
  const {
    checkpointSpacing,
    firstCheckpointPosition,
    markerDepth,
    foregroundDepth,
  } = JOURNEY_PATHWAY_PREVIEW;
  const nearest = Math.max(
    0,
    Math.ceil(
      (camera + foregroundDepth - firstCheckpointPosition) / checkpointSpacing,
    ),
  );
  const furthest = Math.floor(
    (camera + markerDepth - firstCheckpointPosition) / checkpointSpacing,
  );
  const horizon = height * horizonY;

  return Array.from(
    { length: Math.max(0, furthest - nearest + 1) },
    (_, offset) => {
      const index = nearest + offset;
      const { x, y, checkpointWidth, opacity } = projectPoint(
        firstCheckpointPosition + index * checkpointSpacing,
      );
      return {
        number: index + 1,
        x,
        y: y - horizon,
        width: checkpointWidth,
        opacity,
        layer: furthest - index + 1,
      };
    },
  ).filter(
    (checkpoint) => checkpoint.y - checkpoint.width / 4 < height - horizon,
  );
}

type JourneyCheckpoint = ReturnType<typeof getVisibleCheckpoints>[number];

/** Keep the gold setting fixed while the emerald face depresses. */
function JourneyCheckpointButton({
  checkpoint,
  nextCheckpoint,
  sceneShortcut,
  stars,
  onSelect,
}: {
  checkpoint: JourneyCheckpoint;
  nextCheckpoint: number;
  sceneShortcut: boolean;
  stars?: JourneyCheckpointStars;
  onSelect: (checkpoint: number) => void;
}) {
  const locked = checkpoint.number > nextCheckpoint;
  const canSkipHere = locked && sceneShortcut;
  return (
    <span
      className="journey-checkpoint-base"
      hidden={checkpoint.opacity === 0}
      data-locked={locked ? "" : undefined}
      data-stars={stars}
      ref={(element) => {
        if (!element) return;
        element.style.setProperty(
          "--journey-checkpoint-x",
          `${checkpoint.x}px`,
        );
        element.style.setProperty(
          "--journey-checkpoint-y",
          `${checkpoint.y}px`,
        );
        element.style.setProperty(
          "--journey-checkpoint-width",
          `${checkpoint.width}px`,
        );
        element.style.setProperty(
          "--journey-checkpoint-opacity",
          String(checkpoint.opacity),
        );
        element.style.setProperty(
          "--journey-checkpoint-layer",
          String(checkpoint.layer),
        );
      }}
    >
      <button
        type="button"
        className="journey-checkpoint-button"
        disabled={locked && !canSkipHere}
        aria-current={checkpoint.number === nextCheckpoint ? "step" : undefined}
        onClick={() => onSelect(checkpoint.number)}
        aria-label={
          canSkipHere
            ? `Skip to lesson ${checkpoint.number}`
            : stars
              ? `Checkpoint ${checkpoint.number}, ${stars} of 3 stars`
              : `Checkpoint ${checkpoint.number}`
        }
      >
        {canSkipHere ? (
          <span>Skip</span>
        ) : stars === 3 ? (
          <span className="journey-checkpoint-emblem" aria-hidden="true" />
        ) : locked ? null : (
          checkpoint.number
        )}
      </button>
      {stars && (
        <span className="journey-checkpoint-stars" aria-hidden="true">
          {[1, 2, 3].map((slot) => (
            <span key={slot} data-filled={slot <= stars} />
          ))}
        </span>
      )}
    </span>
  );
}

/** Drag the pathway vertically or pan the mini-map while preserving clicks. */
function useJourneyMouseDrag(axis: "pathway" | "map", enabled = true) {
  const drag = useRef<{
    pointerId: number;
    x: number;
    y: number;
    started: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  function stopDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;

    drag.current = null;
    event.currentTarget.removeAttribute("data-dragging");
  }

  return {
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      suppressClick.current = false;
      if (!enabled || event.pointerType !== "mouse" || event.button !== 0)
        return;

      drag.current = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        started: false,
      };
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      const pending = drag.current;
      if (!pending || pending.pointerId !== event.pointerId) return;
      if ((event.buttons & 1) === 0) {
        stopDrag(event);
        return;
      }

      const dx = axis === "map" ? event.clientX - pending.x : 0;
      const dy = event.clientY - pending.y;
      const scroller = event.currentTarget;
      if (!pending.started) {
        if (Math.hypot(dx, dy) < JOURNEY_PATHWAY_PREVIEW.mouseDragThreshold)
          return;

        scroller.setPointerCapture(event.pointerId);
        scroller.setAttribute("data-dragging", "");
        pending.started = true;
        suppressClick.current = true;
      }

      // Use relative movement so rebasing the native scrollbar cannot interrupt a drag.
      if (axis === "map") scroller.scrollLeft -= dx;
      scroller.scrollTop += axis === "pathway" ? dy : -dy;
      pending.x = event.clientX;
      pending.y = event.clientY;
    },
    onPointerUp: stopDrag,
    onPointerCancel: stopDrag,
    onLostPointerCapture: stopDrag,
    onPointerLeave(event: PointerEvent<HTMLDivElement>) {
      if (!drag.current?.started) stopDrag(event);
    },
    onClickCapture(event: MouseEvent<HTMLDivElement>) {
      if (!suppressClick.current || event.detail === 0) return;

      suppressClick.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}

/** Draw a feathered beam that widens away from the focal point. */
function paintZoomBeam(
  context: CanvasRenderingContext2D,
  from: { x: number; y: number },
  to: { x: number; y: number },
  angle: number,
  thickness: number,
  opacity: number,
) {
  const gradient = context.createLinearGradient(from.x, from.y, to.x, to.y);
  gradient.addColorStop(0, "rgba(255, 249, 226, 0)");
  gradient.addColorStop(0.68, `rgba(255, 249, 226, ${opacity})`);
  gradient.addColorStop(0.9, `rgba(255, 249, 226, ${opacity * 0.6})`);
  gradient.addColorStop(1, "rgba(255, 249, 226, 0)");
  context.fillStyle = gradient;
  for (const [width, alpha] of [
    [1, 0.25],
    [0.62, 0.28],
    [0.28, 0.47],
  ]) {
    const offsetX = (Math.sin(angle) * thickness * width) / 2;
    const offsetY = (-Math.cos(angle) * thickness * width) / 2;
    context.globalAlpha = alpha;
    context.beginPath();
    context.moveTo(from.x + offsetX * 0.08, from.y + offsetY * 0.08);
    context.lineTo(to.x + offsetX, to.y + offsetY);
    context.lineTo(to.x - offsetX, to.y - offsetY);
    context.lineTo(from.x - offsetX * 0.08, from.y - offsetY * 0.08);
    context.closePath();
    context.fill();
  }
}

/** Draw short rays on their own layer, leaving the route and controls clear. */
function drawZoomStreaks(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizon: { x: number; y: number },
  intensity: number,
  phase: number,
  tuning: typeof JOURNEY_ZOOM_STREAK_DEFAULTS,
) {
  const count = Math.round(3 + (tuning.maxCount - 3) * intensity);
  const radius = Math.hypot(width, height) * 0.68;
  const centreGap = 0.22 * tuning.centreGapRate;
  const radialSpacing = 0.72 * (1 + (tuning.radialSpacingRate - 1) * intensity);
  const fullSpeedLength = 0.145;
  const speedLength = 0.035 + intensity * (fullSpeedLength - 0.035);
  const length = (speedLength / fullSpeedLength) * (tuning.length / 100);
  const innerEdge = centreGap / Math.max(1, tuning.length / 50) ** 2;
  const origin = { x: width * horizon.x, y: height * horizon.y };
  const top = (tuning.upperAngle * Math.PI) / 180;
  const bottom = (tuning.lowerAngle * Math.PI) / 180;
  const thickness = 0.5 + (tuning.maxWidth - 0.5) * intensity ** 1.7;

  context.save();
  context.beginPath();
  context.moveTo(origin.x, origin.y);
  context.arc(origin.x, origin.y, radius * 2, -top, bottom);
  context.closePath();
  context.moveTo(origin.x, origin.y);
  context.arc(origin.x, origin.y, radius * 2, Math.PI - bottom, Math.PI + top);
  context.closePath();
  context.clip();

  for (let index = 0; index < count; index++) {
    const offset = ((index * 0.618 + 0.19) % 1) * (top + bottom) - top;
    const angle = index % 2 === 0 ? offset : Math.PI - offset;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    const travel = (((phase + index * 0.618) % 1) + 1) % 1;
    const end = centreGap + travel * radialSpacing + speedLength;
    const start = Math.max(innerEdge, end - length);
    const from = { x: origin.x + x * start, y: origin.y + y * start };
    const to = { x: origin.x + x * end, y: origin.y + y * end };
    const fade = Math.min(travel * 5, (1 - travel) * 5, 1);
    paintZoomBeam(
      context,
      from,
      to,
      angle,
      thickness,
      tuning.maxOpacity * intensity * fade,
    );
  }
  context.restore();
}

/** Recenter the native scroll window without changing the position on the route. */
function usePathwayScroll(
  startingCheckpoint: number,
  pathX: number,
  horizonY: number,
  pathWidth: number,
  trailStyle: JourneyTrailStyle,
  driftRate: number,
  bends: JourneyPathBends,
  zoomReset: number,
  zoomDistance: number,
  zoomFade: number,
  streakTuning: typeof JOURNEY_ZOOM_STREAK_DEFAULTS,
) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streakCanvasRef = useRef<HTMLCanvasElement>(null);
  const instantJump = useRef(false);
  const startingScrollPosition = journeyCheckpointDistance(
    startingCheckpoint - 1,
  );
  const scrollOrigin = useRef(startingScrollPosition);
  const requestDraw = useRef<(() => void) | null>(null);
  const transitionFrame = useRef(0);
  const [checkpoints, setCheckpoints] = useState<JourneyCheckpoint[]>([]);
  const [sceneIndex, setSceneIndex] = useState(
    () =>
      Math.floor(startingScrollPosition / zoomDistance) %
      JOURNEY_V2_SCENES.length,
  );

  useEffect(() => {
    const scroller = scrollerRef.current;
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const streakCanvas = streakCanvasRef.current;
    const streakContext = streakCanvas?.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!scroller || !section || !canvas || !context) return;

    const {
      scrollBuffer,
      scrollWindowHeight,
      initialPosition,
      pixelsPerCheckpoint,
    } = JOURNEY_PATHWAY_PREVIEW;
    scroller.style.setProperty(
      "--journey-scroll-window",
      String(scrollWindowHeight) + "px",
    );
    scroller.style.setProperty(
      "--journey-horizon-y",
      String(horizonY * 100) + "%",
    );
    section.style.setProperty("--journey-image-opacity", "1");
    const zoomLimit = zoomReset / 100;
    /** Scroll distance for one zoom cycle; larger values zoom more gradually. */
    const zoomCycle = zoomDistance;
    const horizon = { x: pathX, y: horizonY };
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastCycle: number | undefined;
    let fadeStart = 0;
    let lastDrawnPosition: number | undefined;
    let lastStreakPosition: number | undefined;
    let lastStreakTime: number | undefined;
    let streakPhase = 0;
    let streakSpeed = 0;

    /** Measure zoom on the continuous route so the scene scale reset adds no velocity. */
    function updateStreaks(position: number, now: number, reset: boolean) {
      if (!streakContext) return;
      const elapsed = Math.max(1, now - (lastStreakTime ?? now));
      const distance = position - (lastStreakPosition ?? position);
      lastStreakTime = now;
      lastStreakPosition = position;
      const suppress =
        reset ||
        instantJump.current ||
        reducedMotion.matches ||
        !streakTuning.maxOpacity;
      instantJump.current = false;
      const zoomDelta = (distance * (zoomLimit - 1)) / zoomCycle;
      const target = (zoomDelta * 1000) / Math.min(elapsed, 34);
      const maxSpeed = streakTuning.fullSpeed;
      if (suppress) streakSpeed = 0;
      else if (distance) {
        const speed = Math.max(-maxSpeed, Math.min(maxSpeed, target));
        streakSpeed =
          Math.sign(speed) === Math.sign(streakSpeed)
            ? streakSpeed * 0.35 + speed * 0.65
            : speed;
      } else streakSpeed *= Math.exp(-elapsed / 92);

      streakContext.clearRect(0, 0, width, height);
      const speedRatio = Math.min(1, Math.abs(streakSpeed) / maxSpeed);
      const intensity = Math.sqrt(speedRatio);
      if (intensity < 0.015) return;
      streakPhase =
        (streakPhase +
          ((streakSpeed / maxSpeed) * Math.min(elapsed, 34)) / 800) %
        1;
      drawZoomStreaks(
        streakContext,
        width,
        height,
        horizon,
        intensity,
        streakPhase,
        streakTuning,
      );
      requestRender();
    }

    const getBend = createBendProfile(bends);
    const getRouteOffset = createJourneyRoute(getBend, bends);
    const trailPropImages = new Map<string, HTMLImageElement>();

    const render = () => {
      frame = 0;
      if (!width || !height) return;
      let localPosition = Math.max(0, scroller.scrollTop);
      const windowEnd = scroller.scrollHeight - scroller.clientHeight;
      const absolutePosition = scrollOrigin.current + localPosition;

      if (
        localPosition >= windowEnd - scrollBuffer ||
        (localPosition < scrollBuffer && scrollOrigin.current > 0)
      ) {
        localPosition = Math.min(absolutePosition, Math.floor(windowEnd / 2));
        scrollOrigin.current = absolutePosition - localPosition;
        scroller.scrollTop = localPosition;
      }

      const camera = initialPosition + absolutePosition / pixelsPerCheckpoint;
      /** Only the artwork restarts at the limit; the route and numbering continue. */
      const zoomProgress = (absolutePosition % zoomCycle) / zoomCycle;
      const cycle = Math.floor(absolutePosition / zoomCycle);
      const now = performance.now();
      updateStreaks(absolutePosition, now, cycle !== lastCycle);
      /** Crossing the reset limit in either scroll direction fades the artwork. */
      if (
        lastCycle !== undefined &&
        cycle !== lastCycle &&
        zoomLimit > 1 &&
        zoomFade > 0
      ) {
        fadeStart = now;
      }
      if (cycle !== lastCycle) setSceneIndex(cycle % JOURNEY_V2_SCENES.length);
      lastCycle = cycle;
      let zoomOpacity = 1;
      if (fadeStart) {
        const elapsed = now - fadeStart;
        if (elapsed >= zoomFade) fadeStart = 0;
        else zoomOpacity = elapsed / zoomFade;
      }
      section.style.setProperty(
        "--journey-image-zoom",
        String(1 + (zoomLimit - 1) * zoomProgress),
      );
      section.style.setProperty("--journey-image-opacity", String(zoomOpacity));
      if (fadeStart) requestRender();
      if (lastDrawnPosition === absolutePosition) return;
      lastDrawnPosition = absolutePosition;
      context.clearRect(0, 0, width, height);
      const projectPoint = createPathProjection(
        camera,
        width,
        height,
        horizon,
        getBend,
        getRouteOffset,
        driftRate,
      );
      const visibleCheckpoints = getVisibleCheckpoints(
        height,
        camera,
        horizonY,
        projectPoint,
      );
      drawJourneyTrail(context, camera, pathWidth, trailStyle, projectPoint);
      if (JOURNEY_PATHWAY_PREVIEW.trailPropsEnabled) {
        drawJourneyTrailProps(
          context,
          { width, height },
          camera,
          { cycle, zoomDistance },
          projectPoint,
          trailPropImages,
        );
      }
      setCheckpoints(visibleCheckpoints);
    };

    const requestRender = () => {
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const observer = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      lastDrawnPosition = undefined;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (streakCanvas && streakContext) {
        streakCanvas.width = canvas.width;
        streakCanvas.height = canvas.height;
        streakContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      }
      requestRender();
    });
    if (JOURNEY_PATHWAY_PREVIEW.trailPropsEnabled) {
      for (const { directory, sprites } of JOURNEY_TRAIL_PROP_GROUPS) {
        for (const [file] of sprites) {
          const image = new window.Image();
          image.onload = () => {
            lastDrawnPosition = undefined;
            requestRender();
          };
          trailPropImages.set(file, image);
          image.src = `/images/sections/journey/${directory}/${file}`;
        }
      }
    }
    requestDraw.current = requestRender;
    observer.observe(canvas);
    scroller.addEventListener("scroll", requestRender, { passive: true });
    reducedMotion.addEventListener("change", requestRender);

    return () => {
      requestDraw.current = null;
      observer.disconnect();
      for (const image of trailPropImages.values()) image.onload = null;
      scroller.removeEventListener("scroll", requestRender);
      reducedMotion.removeEventListener("change", requestRender);
      window.cancelAnimationFrame(frame);
      stopCheckpointTransition();
    };
  }, [
    pathX,
    horizonY,
    pathWidth,
    trailStyle,
    driftRate,
    bends,
    zoomReset,
    zoomDistance,
    zoomFade,
    streakTuning,
  ]);

  function stopCheckpointTransition() {
    window.cancelAnimationFrame(transitionFrame.current);
    transitionFrame.current = 0;
  }

  function moveToCheckpoint(number: number, duration = 0) {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    stopCheckpointTransition();
    const destination = journeyCheckpointDistance(number - 1);
    const midpoint = Math.max(
      0,
      Math.floor((scroller.scrollHeight - scroller.clientHeight) / 2),
    );
    const setScrollPosition = (position: number) => {
      const localPosition = Math.min(position, midpoint);
      scrollOrigin.current = position - localPosition;
      scroller.scrollTop = localPosition;
      requestDraw.current?.();
    };
    const origin = scrollOrigin.current + Math.max(0, scroller.scrollTop);

    if (
      !duration ||
      origin === destination ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      instantJump.current = true;
      setScrollPosition(destination);
      return;
    }

    const startTime = window.performance.now();

    function advance(timestamp: number) {
      const progress = Math.min(1, (timestamp - startTime) / duration);
      const eased = progress ** 2 * (3 - 2 * progress);
      setScrollPosition(Math.round(origin + (destination - origin) * eased));
      transitionFrame.current =
        progress < 1 ? window.requestAnimationFrame(advance) : 0;
    }

    transitionFrame.current = window.requestAnimationFrame(advance);
  }

  function returnToStart(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Home") return;
    event.preventDefault();
    moveToCheckpoint(1);
  }

  return {
    sectionRef,
    canvasRef,
    streakCanvasRef,
    scrollerRef,
    checkpoints,
    sceneIndex,
    returnToStart,
    moveToCheckpoint,
    stopCheckpointTransition,
  };
}

/** Render reframed artwork with a fixed crop and zoom origin. */
function JourneySceneArtwork({ artwork }: { artwork: string }) {
  return (
    <Image
      src={dashboardArtworkPath("terrain", artwork)}
      alt=""
      fill
      loading="eager"
      sizes="(min-width: 1280px) 55vw, 100vw"
      className={[
        "pointer-events-none object-cover scale-(--journey-image-zoom) opacity-[var(--journey-image-opacity)]",
        JOURNEY_PATHWAY_PREVIEW.artworkPosition,
      ].join(" ")}
    />
  );
}

/** Find the first checkpoint reached at or after each artwork reset. */
function startsNewScene(checkpoint: number, zoomDistance: number) {
  return (
    checkpoint > 1 &&
    Math.floor(journeyCheckpointDistance(checkpoint - 1) / zoomDistance) >
      Math.floor(journeyCheckpointDistance(checkpoint - 2) / zoomDistance)
  );
}

/** Keep the rail independently scrollable and extend it as more scenes are explored. */
function JourneyCheckpointRail({
  nextCheckpoint,
  foregroundCheckpoint,
  zoomDistance,
  avatarUrl,
  displayName,
  onJump,
  onReturn,
}: {
  nextCheckpoint: number;
  foregroundCheckpoint: number;
  zoomDistance: number;
  avatarUrl: string | null;
  displayName: string;
  onJump: (checkpoint: number, sceneStart: boolean) => void;
  onReturn: () => void;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLButtonElement>(null);
  const [extraScenes, setExtraScenes] = useState(0);
  const [railRevealed, setRailRevealed] = useState(false);
  const currentScene = Math.floor(
    journeyCheckpointDistance(
      Math.max(nextCheckpoint, foregroundCheckpoint) - 1,
    ) / zoomDistance,
  );
  const lastScene = currentScene + JOURNEY_RAIL_SCENE_LOOKAHEAD + extraScenes;
  const lastCheckpoint =
    Math.ceil((lastScene * zoomDistance) / journeyCheckpointDistance(1)) + 1;

  useEffect(() => {
    const rail = railRef.current;
    const marker = cursorRef.current;
    if (!rail || !marker) return;

    const viewport = rail.getBoundingClientRect();
    const markerPosition = marker.getBoundingClientRect();
    if (
      markerPosition.top < viewport.top ||
      markerPosition.bottom > viewport.bottom
    ) {
      rail.scrollTop +=
        markerPosition.top - viewport.top - rail.clientHeight / 2;
    }
  }, [foregroundCheckpoint]);

  return (
    <div
      ref={railRef}
      role="region"
      aria-label="Journey checkpoints"
      data-revealed={railRevealed}
      tabIndex={0}
      onClickCapture={(event) => {
        if (
          railRevealed ||
          event.detail === 0 ||
          !window.matchMedia("(hover: none), (pointer: coarse)").matches
        ) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.focus({ preventScroll: true });
        setRailRevealed(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setRailRevealed(false);
        }
      }}
      onScroll={(event) => {
        const rail = event.currentTarget;
        if (rail.scrollHeight - rail.clientHeight + rail.scrollTop < 32) {
          setExtraScenes((current) => current + JOURNEY_RAIL_SCENE_LOOKAHEAD);
        }
      }}
      className="journey-checkpoint-rail scrollbar-hide absolute bottom-4 left-2 top-14 z-20 flex w-[4.5rem] flex-col-reverse overflow-y-auto overscroll-y-contain rounded-xl border border-violet-300/35 bg-[#241b36]/85 py-2 text-violet-50 opacity-30 transition-opacity duration-150 motion-reduce:transition-none sm:left-4"
    >
      {/* Keep the initial short list scrollable so users can reveal the next batch. */}
      <div className="flex min-h-[calc(100%+1px)] shrink-0 flex-col-reverse">
        {Array.from({ length: lastCheckpoint }, (_, index) => {
          const number = index + 1;
          const sceneStart =
            number === 1 || startsNewScene(number, zoomDistance);
          const current = number === nextCheckpoint;
          const completed = number < nextCheckpoint;
          const inForeground = number === foregroundCheckpoint;
          const showNumber =
            inForeground ||
            current ||
            number % JOURNEY_RAIL_LABEL_INTERVAL === 0;
          return (
            <div
              key={number}
              className="journey-checkpoint-rail-track relative flex h-3 shrink-0 items-center justify-center"
            >
              <button
                ref={inForeground ? cursorRef : undefined}
                type="button"
                aria-current={inForeground ? "location" : undefined}
                aria-label={
                  sceneStart && number > nextCheckpoint
                    ? `Jump to checkpoint ${number} and show skip options`
                    : `Jump to checkpoint ${number}${completed ? ", completed" : ""}`
                }
                onClick={() => onJump(number, sceneStart)}
                className="group relative flex h-full w-full items-center justify-center text-[0.625rem] leading-none font-semibold tabular-nums hover:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
              >
                <span
                  aria-hidden="true"
                  className={[
                    "absolute left-0 rounded-r-full",
                    inForeground
                      ? "h-0.5 w-[22%] bg-violet-300 shadow-[0_0_7px_1px_#c4a7ff]"
                      : sceneStart
                        ? "h-px w-3 bg-amber-300"
                        : "h-px w-2 bg-violet-500",
                  ].join(" ")}
                />
                {showNumber ? (
                  <span
                    className={inForeground ? "text-violet-200" : undefined}
                  >
                    {number}
                  </span>
                ) : completed ? (
                  <Check
                    aria-hidden="true"
                    className="size-2.5 text-violet-200"
                    strokeWidth={3}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="size-1 rounded-full bg-violet-300/75"
                  />
                )}
                {inForeground && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 h-0.5 w-[22%] rounded-l-full bg-violet-300 shadow-[0_0_7px_1px_#c4a7ff]"
                  />
                )}
              </button>
              {current && (
                <button
                  type="button"
                  aria-label={`Return to your current checkpoint, lesson ${number}`}
                  onClick={onReturn}
                  className="journey-checkpoint-rail-avatar absolute left-1 z-20 grid size-6 place-items-center overflow-hidden rounded-full border border-amber-100 bg-amber-200 text-xs leading-none font-bold text-amber-950 focus-visible:outline-2 focus-visible:outline-white"
                >
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt=""
                      width={24}
                      height={24}
                      unoptimized
                      className="size-full object-cover"
                    />
                  ) : (
                    displayName.charAt(0)
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Return to the learner's current checkpoint from farther along the map. */
function JourneyReturnPin({
  checkpoint,
  avatarUrl,
  displayName,
  onReturn,
}: {
  checkpoint: number;
  avatarUrl: string | null;
  displayName: string;
  onReturn: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`Return to your current checkpoint, lesson ${checkpoint}`}
      onClick={onReturn}
      className="journey-return-pin absolute bottom-4 left-1/2 z-20 grid size-[clamp(4.5rem,24vw,8rem)] md:size-36 lg:size-49 -translate-x-1/2 cursor-pointer place-items-center rounded-full text-violet-50 drop-shadow-lg hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <MapPin
        aria-hidden="true"
        className="size-full fill-violet-700"
        strokeWidth={1.25}
      />
      <span className="absolute top-[42%] left-1/2 grid size-[42.857%] -translate-x-1/2 -translate-y-1/2 place-items-center overflow-hidden rounded-full border border-violet-100 bg-violet-800 text-[clamp(1rem,5vw,1.75rem)] font-bold md:text-[2rem] lg:text-[2.625rem]">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt=""
            width={84}
            height={84}
            unoptimized
            className="size-full object-cover"
          />
        ) : (
          displayName.charAt(0)
        )}
      </span>
    </button>
  );
}

/** Show the selected lesson and require a separate Skip action to change progress. */
function JourneyLessonSummary({
  number,
  canBegin,
  completed,
  canSkip,
  onBegin,
  onSkip,
  onClose,
}: {
  number: number;
  canBegin: boolean;
  completed: boolean;
  canSkip: boolean;
  onBegin: () => void;
  onSkip: () => void;
  onClose: () => void;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [number]);

  return (
    <aside
      aria-labelledby="journey-lesson-title"
      className="absolute right-3 top-3 z-30 w-72 max-w-[calc(100%-6rem)] space-y-3 rounded-2xl border border-border bg-card/95 p-4 text-card-foreground shadow-lg sm:right-4 sm:top-4"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Back to Journey pathway"
          onClick={onClose}
          className={cn(STYLING_CLASSES.viewportBackControl, "-my-2 -ml-2")}
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
        </button>
        <h2
          ref={titleRef}
          id="journey-lesson-title"
          tabIndex={-1}
          className="text-lg font-bold"
          aria-live="polite"
        >
          Lesson {number}
        </h2>
      </div>
      {number === JOURNEY_SAMPLE_LESSON.checkpoint && (
        <>
          <p className="text-sm font-semibold">
            Type: {JOURNEY_SAMPLE_LESSON.type}
          </p>
          <p className="text-sm">{JOURNEY_SAMPLE_LESSON.description}</p>
        </>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" disabled={!canBegin} onClick={onBegin}>
          {completed ? "Review" : "Begin"}
        </Button>
        <Button
          type="button"
          variant="amber"
          disabled={!canSkip}
          onClick={onSkip}
        >
          Skip
        </Button>
      </div>
    </aside>
  );
}

/** Return to the parent view even when the learner opened this one directly. */
function TrainingBackLink({
  href,
  label,
  inHeader = false,
  fullScreen = false,
}: {
  href: string;
  label: string;
  inHeader?: boolean;
  fullScreen?: boolean;
}) {
  return (
    <SectionLink
      href={href}
      scroll={false}
      aria-label={label}
      className={cn(
        STYLING_CLASSES.viewportBackControl,
        !fullScreen && "lg:hidden",
        inHeader
          ? "justify-self-start"
          : "absolute left-3 top-3 z-40 sm:left-4 sm:top-4",
      )}
    >
      <ArrowLeft aria-hidden="true" className="size-5" />
    </SectionLink>
  );
}

/** Display the scene artwork with a scrollable route below its horizon. */
function JourneyPathwayPreview({
  active,
}: {
  active: ReturnType<typeof useLearningLanguages>["active"];
}) {
  const courseId = active.code;
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<number | null>(
    null,
  );
  const [trainingCheckpoint, setTrainingCheckpoint] = useState<number | null>(
    null,
  );
  const mouseDragHandlers = useJourneyMouseDrag("pathway");
  const {
    masterUser,
    completeJourneyCheckpoint,
    unlockJourneyWord,
    loseHeart,
  } = useMasterUser();
  const { canPlay } = useGameSystem();
  const course = masterUser.courses.find(({ courseId: id }) => id === courseId);
  const nextCheckpoint = (course?.progress.highestJourneyCheckpoint ?? 0) + 1;
  const canBegin =
    canPlay &&
    Boolean(course) &&
    selectedCheckpoint !== null &&
    selectedCheckpoint <= nextCheckpoint;
  const {
    journeyBackground,
    journeyPathX,
    journeyHorizonY,
    journeyPathWidth,
    journeyTrailStyle,
    journeyCheckpointDriftRate,
    journeyPathBends,
    journeyZoomReset,
    journeyZoomDistance,
    journeyZoomFade,
    journeyZoomStreaks,
    journeySkipTransition,
  } = useDashboardScene();
  const {
    sectionRef,
    canvasRef,
    streakCanvasRef,
    scrollerRef,
    checkpoints,
    sceneIndex,
    returnToStart,
    moveToCheckpoint,
    stopCheckpointTransition,
  } = usePathwayScroll(
    nextCheckpoint,
    journeyPathX / 100,
    journeyHorizonY / 100,
    journeyPathWidth / JOURNEY_PATHWAY_PREVIEW.pathWidth.reference,
    journeyTrailStyle,
    journeyCheckpointDriftRate,
    journeyPathBends,
    journeyZoomReset,
    journeyZoomDistance,
    journeyZoomFade,
    journeyZoomStreaks,
  );
  /** A manually selected Dev preview takes precedence over automatic scenes. */
  const artwork = journeyBackground ?? JOURNEY_V2_SCENES[sceneIndex];
  const foregroundCheckpoint = checkpoints[0]?.number ?? nextCheckpoint;
  const showReturnPin =
    foregroundCheckpoint - nextCheckpoint >= JOURNEY_RETURN_PIN_DISTANCE;

  function selectCheckpoint(number: number) {
    setSelectedCheckpoint((current) => (current === number ? null : number));
  }

  function skipSelectedCheckpoint() {
    if (selectedCheckpoint === null || selectedCheckpoint < nextCheckpoint)
      return;

    if (selectedCheckpoint > nextCheckpoint) {
      if (!startsNewScene(selectedCheckpoint, journeyZoomDistance)) return;
      completeJourneyCheckpoint(
        courseId,
        selectedCheckpoint - 1,
        "scene-shortcut",
      );
      moveToCheckpoint(selectedCheckpoint, journeySkipTransition);
      return;
    }

    completeJourneyCheckpoint(courseId, selectedCheckpoint, "skip");
    moveToCheckpoint(selectedCheckpoint + 1, journeySkipTransition);
    setSelectedCheckpoint(selectedCheckpoint + 1);
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Journey"
      className={STYLING_CLASSES.learningViewport}
    >
      <JourneySceneArtwork artwork={artwork} />
      <canvas
        ref={streakCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full motion-reduce:hidden"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
      <div
        ref={scrollerRef}
        role="region"
        aria-label="Journey pathway preview. Scroll to move along the route."
        tabIndex={0}
        onKeyDown={returnToStart}
        {...mouseDragHandlers}
        onPointerDown={(event) => {
          stopCheckpointTransition();
          mouseDragHandlers.onPointerDown(event);
        }}
        onWheel={stopCheckpointTransition}
        className={[
          "scrollbar-hide absolute inset-x-0 bottom-0 cursor-grab overflow-y-auto overscroll-y-contain select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring data-[dragging]:cursor-grabbing data-[dragging]:[&_button]:cursor-grabbing",
          "top-(--journey-horizon-y)",
        ].join(" ")}
      >
        <div className="pointer-events-none sticky top-0 z-10 h-0">
          {checkpoints.map((checkpoint) => (
            <JourneyCheckpointButton
              key={checkpoint.number}
              checkpoint={checkpoint}
              nextCheckpoint={nextCheckpoint}
              stars={
                course?.progress.journeyCheckpointStars?.[checkpoint.number]
              }
              sceneShortcut={startsNewScene(
                checkpoint.number,
                journeyZoomDistance,
              )}
              onSelect={selectCheckpoint}
            />
          ))}
        </div>
        <div aria-hidden="true" className="h-(--journey-scroll-window)" />
      </div>
      <JourneyCheckpointRail
        nextCheckpoint={nextCheckpoint}
        foregroundCheckpoint={foregroundCheckpoint}
        zoomDistance={journeyZoomDistance}
        avatarUrl={masterUser.clerk.avatarUrl}
        displayName={masterUser.clerk.displayName}
        onJump={(number, sceneStart) => {
          moveToCheckpoint(number);
          setSelectedCheckpoint(sceneStart ? number : null);
        }}
        onReturn={() => moveToCheckpoint(nextCheckpoint)}
      />
      {showReturnPin && (
        <JourneyReturnPin
          checkpoint={nextCheckpoint}
          avatarUrl={masterUser.clerk.avatarUrl}
          displayName={masterUser.clerk.displayName}
          onReturn={() => {
            scrollerRef.current?.focus({ preventScroll: true });
            moveToCheckpoint(nextCheckpoint);
          }}
        />
      )}
      {selectedCheckpoint === null && (
        <TrainingBackLink
          href={TRAIN_REVIEW_PATH}
          label="Back to Train & Review"
        />
      )}
      {selectedCheckpoint !== null && (
        <JourneyLessonSummary
          number={selectedCheckpoint}
          completed={selectedCheckpoint < nextCheckpoint}
          canBegin={canBegin}
          onBegin={() => {
            if (canBegin) setTrainingCheckpoint(selectedCheckpoint);
          }}
          canSkip={
            selectedCheckpoint === nextCheckpoint ||
            (selectedCheckpoint > nextCheckpoint &&
              startsNewScene(selectedCheckpoint, journeyZoomDistance))
          }
          onSkip={skipSelectedCheckpoint}
          onClose={() => setSelectedCheckpoint(null)}
        />
      )}
      {trainingCheckpoint !== null && course && (
        <JourneyCheckpointTraining
          checkpoint={trainingCheckpoint}
          course={active}
          knownWords={course.mainStack.entries}
          lives={masterUser.lives}
          onMistake={loseHeart}
          onKnown={(entry) => unlockJourneyWord(courseId, entry)}
          onComplete={(entries) => {
            for (const entry of entries) unlockJourneyWord(courseId, entry);
            completeJourneyCheckpoint(courseId, trainingCheckpoint);
          }}
          onClose={() => setTrainingCheckpoint(null)}
          onContinue={() => {
            /** Continue advances the pathway to the learner's next checkpoint. */
            setSelectedCheckpoint(nextCheckpoint);
            moveToCheckpoint(nextCheckpoint, journeySkipTransition);
          }}
        />
      )}
    </section>
  );
}

/** Position the artwork so its landmarks stay inside the visible map. */
function getJourneyMapOffset(
  extent: number,
  artworkSize: number,
  firstPin: number,
  lastPin: number,
) {
  const inset = extent * 0.05;
  const minimum = Math.max(0, lastPin - extent + inset);
  const maximum = Math.min(artworkSize - extent, firstPin - inset);

  if (artworkSize <= extent) return (artworkSize - extent) / 2;

  return Math.max(minimum, Math.min(maximum, (artworkSize - extent) / 2));
}

/** Paint moving highlights inside the riverbanks on the main map. */
function JourneyRiverLayer({ id }: { id: string }) {
  const { banks, current, rippleCount, durationSeconds } = JOURNEY_HUB_RIVER;
  const reflection = `${id}-reflection`;
  const channel = `${id}-channel`;
  const duration = `${durationSeconds}s`;

  return (
    <g className="hidden motion-safe:block">
      <defs>
        <clipPath id={channel}>
          <path d={banks} clipRule="evenodd" />
        </clipPath>
        <radialGradient id={reflection}>
          <stop stopColor="#c6f4ff" stopOpacity={0.65} />
          <stop offset="0.5" stopColor="#a4e8ff" stopOpacity={0.26} />
          <stop offset="1" stopColor="#a4e8ff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${channel})`}>
        {Array.from({ length: rippleCount }, (_, index) => {
          const begin = `${(-index * durationSeconds) / rippleCount}s`;
          return (
            <g key={index} opacity={0}>
              <animateMotion
                path={current}
                rotate="auto"
                begin={begin}
                dur={duration}
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0;0.25;0.58;0"
                keyTimes="0;0.21;0.87;1"
                begin={begin}
                dur={duration}
                repeatCount="indefinite"
              />
              <g>
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  from="0.22"
                  to="1.35"
                  begin={begin}
                  dur={duration}
                  repeatCount="indefinite"
                />
                <ellipse rx={24} ry={3} fill={`url(#${reflection})`} />
                <ellipse
                  cx={-8}
                  cy={5}
                  rx={16}
                  ry={2}
                  fill={`url(#${reflection})`}
                />
              </g>
            </g>
          );
        })}
      </g>
    </g>
  );
}

/** Project the artwork, water, pins, and dashed trail through the same viewport. */
function JourneyHubMapLayers({ compact = false }: { compact?: boolean }) {
  const trailRef = useRef<SVGSVGElement>(null);
  const riverId = useId();
  const {
    width: artWidth,
    height: artHeight,
    pins,
  } = JOURNEY_HUB_ARTWORK_FRAME;
  const sizes = compact ? "25vw" : "(min-width: 1280px) 55vw, 100vw";

  useLayoutEffect(() => {
    const mobileLayout = window.matchMedia("(width < 64rem)");
    const trail = trailRef.current;
    const map = trail?.parentElement;
    if (!trail || !map) return;

    const landmarks = Object.entries(pins);
    const left = Math.min(...landmarks.map(([, pin]) => pin.x));
    const right = Math.max(...landmarks.map(([, pin]) => pin.x));
    const top = Math.min(...landmarks.map(([, pin]) => pin.y));
    const bottom = Math.max(...landmarks.map(([, pin]) => pin.y));

    function update(element: HTMLElement, svg: SVGSVGElement) {
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;

      const cover = Math.max(width / artWidth, height / artHeight);
      const scale = compact
        ? cover
        : Math.min(
            cover,
            (width * 0.9) / (right - left),
            (height * 0.9) / (bottom - top),
          );
      const portrait = !compact && mobileLayout.matches && height > width;
      const verticalScale = portrait
        ? Math.max(scale, height / artHeight)
        : scale;
      const imageWidth = artWidth * scale;
      const imageHeight = artHeight * verticalScale;
      const cropX = getJourneyMapOffset(
        width,
        imageWidth,
        left * scale,
        right * scale,
      );
      const cropY = getJourneyMapOffset(
        height,
        imageHeight,
        top * verticalScale,
        bottom * verticalScale,
      );

      element.style.setProperty(
        "--journey-map-backdrop",
        scale < cover && !portrait ? "block" : "none",
      );
      element.style.setProperty("--journey-map-width", `${imageWidth}px`);
      element.style.setProperty("--journey-map-height", `${imageHeight}px`);
      element.style.setProperty("--journey-map-left", `${-cropX}px`);
      element.style.setProperty("--journey-map-top", `${-cropY}px`);

      for (const [id, pin] of landmarks) {
        const x = pin.x * scale - cropX;
        element.style.setProperty(`--${id}-pin-x`, `${(x / width) * 100}%`);
        element.style.setProperty(
          `--${id}-pin-y`,
          `${((pin.y * verticalScale - cropY) / height) * 100}%`,
        );
        const marker = element.querySelector<HTMLElement>(
          `[data-journey-pin="${id}"]`,
        );
        marker?.style.setProperty("--journey-pin-left", `${x}px`);
        marker?.style.setProperty("--journey-pin-right", `${width - x}px`);
      }

      svg.setAttribute(
        "viewBox",
        `${cropX / scale} ${cropY / verticalScale} ${width / scale} ${height / verticalScale}`,
      );
    }

    const resize = () => update(map, trail);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(map);
    mobileLayout.addEventListener("change", resize);
    return () => {
      observer.disconnect();
      mobileLayout.removeEventListener("change", resize);
    };
  }, [artHeight, artWidth, compact, pins]);

  return (
    <>
      <div className="pointer-events-none absolute inset-0 [display:var(--journey-map-backdrop,none)]">
        <Image
          src={JOURNEY_LANDSCAPE}
          alt=""
          fill
          sizes={sizes}
          className="scale-110 object-cover blur-lg"
        />
      </div>
      <div className="pointer-events-none absolute top-[var(--journey-map-top,0px)] left-[var(--journey-map-left,0px)] h-[var(--journey-map-height,100%)] w-[var(--journey-map-width,100%)]">
        <Image
          src={JOURNEY_LANDSCAPE}
          alt=""
          fill
          sizes={sizes}
          className="object-fill"
        />
      </div>
      <svg
        ref={trailRef}
        aria-hidden="true"
        viewBox={`0 0 ${artWidth} ${artHeight}`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full"
      >
        {!compact && <JourneyRiverLayer id={riverId} />}
        <path
          className="drop-shadow-[0_1px_2px_#241b36]"
          d={JOURNEY_HUB_TRAIL}
          fill="none"
          stroke="#fff8e6"
          strokeWidth={compact ? 2 : 4}
          strokeDasharray={compact ? "4 4" : "10 8"}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </>
  );
}

/** Layer the mode cards and dashed route over the Ancient Civilisation artwork. */
function JourneyHub({ activeArea }: { activeArea: JourneyArea | null }) {
  const [openArea, setOpenArea] = useState<JourneyArea | null>(
    activeArea ?? JOURNEY_PATHWAY_VIEW,
  );

  return (
    <section
      aria-label="Train & Review"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpenArea(null);
      }}
      className={`@container ${STYLING_CLASSES.learningViewport}`}
    >
      <TrainingBackLink href={DASHBOARD_PATH} label="Back to Dashboard" />
      <JourneyHubMapLayers />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        onClick={() => setOpenArea(null)}
      />

      {JOURNEY_HUB_DESTINATIONS.map(
        ({ id, label, description, Icon, anchor, card, pointer, href }) => {
          const open = openArea === id;

          return (
            <div
              key={id}
              data-journey-pin={id}
              className={`absolute size-0 ${anchor} ${open ? "z-10" : ""}`}
            >
              <button
                type="button"
                aria-label={`${label}: ${description}`}
                aria-current={activeArea === id ? "location" : undefined}
                aria-expanded={open}
                onClick={() => setOpenArea(id)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setOpenArea(id);
                }}
                className={`absolute grid size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white text-white shadow-md hover:bg-violet-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  open || activeArea === id
                    ? "bg-violet-600 ring-2 ring-violet-200"
                    : "bg-[#291936]"
                }`}
              >
                <Icon aria-hidden="true" className="size-4" />
              </button>
              {!open && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-5 left-0 w-max max-w-[min(9rem,85cqw)] translate-x-[clamp(calc(6px_-_var(--journey-pin-left,6px)),-50%,calc(var(--journey-pin-right,6px)_-_100%_-_6px))] rounded-md bg-[#291936]/95 px-2 py-1 text-center text-[11px] leading-tight font-bold text-white shadow-md sm:text-xs"
                >
                  {label}
                </span>
              )}
              {open && (
                <div
                  className={`absolute w-[min(11rem,42cqw)] rounded-2xl border border-violet-400/80 bg-[#241736]/95 p-3 text-left text-white shadow-xl ${card}`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute size-2.5 rotate-45 rounded-[2px] bg-[#241736] ${pointer}`}
                  />
                  <span className="flex items-center gap-2">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-400/20 text-violet-200">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span className="min-w-0 text-sm leading-tight font-extrabold">
                      {label}
                    </span>
                  </span>
                  <p className="mt-2 text-xs leading-snug text-violet-100">
                    {description}
                  </p>
                  <Link
                    href={href}
                    aria-label={`Explore ${label}`}
                    scroll={false}
                    className="mt-2 flex w-fit items-center gap-1 rounded text-xs font-bold hover:underline focus-visible:outline-2"
                  >
                    Explore
                    <ChevronRight aria-hidden="true" className="size-3" />
                  </Link>
                </div>
              )}
            </div>
          );
        },
      )}
    </section>
  );
}

/** Pin each Numeracy subcategory to the art selected for the available space. */
function JourneyNumeracy() {
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  return (
    <section
      aria-label="Numeracy"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpenCategory(null);
      }}
      className={`journey-numeracy-map ${STYLING_CLASSES.learningViewport}`}
    >
      <TrainingBackLink
        href={TRAIN_REVIEW_PATH}
        label="Back to Train & Review"
      />
      <div className="scrollbar-hide size-full overflow-x-hidden overflow-y-auto">
        <div className="journey-numeracy-art">
          <Image
            src={dashboardArtworkPath("terrain", NUMERACY_ARTWORK.portrait)}
            alt=""
            fill
            sizes="100vw"
            className="journey-numeracy-art__portrait pointer-events-none object-cover"
          />
          <Image
            src={dashboardArtworkPath("terrain", NUMERACY_ARTWORK.wide)}
            alt=""
            fill
            sizes="(min-width: 1280px) 70vw, 100vw"
            className="journey-numeracy-art__wide pointer-events-none object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            onClick={() => setOpenCategory(null)}
          />
          {NUMERACY_SUBCATEGORIES.map(
            ({ id, label, description, Icon, anchor, card, pointer }) => {
              const open = openCategory === id;

              return (
                <div
                  key={id}
                  className={`journey-numeracy-pin absolute size-0 ${anchor} ${open ? "z-10" : ""}`}
                >
                  <button
                    type="button"
                    aria-label={`${label}: ${description}`}
                    aria-expanded={open}
                    onClick={() => setOpenCategory(id)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setOpenCategory(id);
                    }}
                    className="absolute size-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-[5px] border-[#542975] bg-violet-100 shadow-md ring-2 ring-white/80 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-expanded:scale-110"
                  />
                  {open && (
                    <div
                      className={`absolute w-[min(11rem,42cqw)] rounded-2xl border border-violet-400/80 bg-[#241736]/95 p-3 text-left text-white shadow-xl ${card}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute size-2.5 rotate-45 rounded-[2px] bg-[#241736] ${pointer}`}
                      />
                      <span className="flex items-center gap-2">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-400/20 text-violet-200">
                          <Icon aria-hidden="true" className="size-4" />
                        </span>
                        <span className="min-w-0 text-sm leading-tight font-extrabold">
                          {label}
                        </span>
                      </span>
                      <p className="mt-2 text-xs leading-snug text-violet-100">
                        {description}
                      </p>
                      <Link
                        href={`${NUMERACY_PATH}&${NUMERACY_CLASSROOM_PARAM}=${id}`}
                        aria-label={`Explore ${label}`}
                        scroll={false}
                        className="mt-2 flex w-fit items-center gap-1 rounded text-xs font-bold hover:underline focus-visible:outline-2"
                      >
                        Explore
                        <ChevronRight aria-hidden="true" className="size-3" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            },
          )}
        </div>
      </div>
    </section>
  );
}

/** Draw a fixed preview batch from the existing bank until the course curriculum is available. */
function getClassroomPreviewWords(
  course: MapCourse,
  categories: readonly { id: string; lessons: readonly unknown[] }[],
  categoryId: string,
  lesson: number,
) {
  const bank = getLocalWordBank(course.language);
  const categoryIndex = categories.findIndex(({ id }) => id === categoryId);
  const precedingLessons = categories
    .slice(0, categoryIndex)
    .reduce((total, room) => total + room.lessons.length, 0);
  const offset = (precedingLessons + lesson) * CLASSROOM_PREVIEW_LESSON_WORDS;
  return Array.from(
    { length: Math.min(CLASSROOM_PREVIEW_LESSON_WORDS, bank.length) },
    (_, index) => bank[(offset + index) % bank.length],
  );
}

/** Use the same menu for category and lesson selections. */
function SyntaxSelector({
  label,
  options,
  selected,
  completed,
  onSelect,
}: {
  label: string;
  options: readonly string[];
  selected: number;
  completed?: number;
  onSelect: (index: number) => void;
}) {
  return (
    <nav
      aria-label={label}
      className="scrollbar-hide grid min-h-0 gap-1 overflow-y-auto rounded-2xl border border-white/25 bg-slate-900/80 p-1.5 font-serif text-amber-50 sm:p-2"
    >
      {options.map((option, index) => (
        <button
          key={option}
          type="button"
          disabled={completed !== undefined && index > completed}
          aria-label={
            completed !== undefined && index < completed
              ? `${option}, completed`
              : option
          }
          aria-pressed={selected === index}
          onClick={() => onSelect(index)}
          className="flex min-h-10 items-center gap-1 not-disabled:cursor-pointer rounded-xl border border-transparent p-2 text-left text-sm leading-tight font-semibold wrap-anywhere not-disabled:hover:bg-white/10 disabled:bg-slate-800/75 disabled:text-slate-300 focus-visible:outline-2 focus-visible:outline-amber-100 aria-pressed:border-amber-100/70 aria-pressed:bg-[#4f5647]"
        >
          <span className="min-w-0 flex-1">{option}</span>
          {completed !== undefined && index < completed && (
            <Check aria-hidden="true" className="size-3 shrink-0" />
          )}
        </button>
      ))}
    </nav>
  );
}

/** Preview the selected grammar lesson and launch the shared fullscreen training. */
function SyntaxLessonPicker({
  category,
  active,
}: {
  category: SyntaxCategory;
  active: MapCourse;
}) {
  const { masterUser, completeSyntaxLesson, loseHeart } = useMasterUser();
  const { canPlay } = useGameSystem();
  const course = masterUser.courses.find(
    ({ courseId }) => courseId === active.code,
  );
  const completed = course?.progress.syntax?.[category.id] ?? 0;
  const [selected, setSelected] = useState(() =>
    Math.min(completed, category.lessons.length - 1),
  );
  const [running, setRunning] = useState(false);
  const lesson = category.lessons[selected];
  const words = getClassroomPreviewWords(
    active,
    SYNTAX_CATEGORIES,
    category.id,
    selected,
  );
  const canBegin =
    Boolean(course) && canPlay && selected <= completed && words.length > 0;

  return (
    <div className="absolute inset-0 grid grid-rows-[auto_minmax(0,1fr)] p-3 sm:p-4 lg:grid-rows-1">
      <TrainingBackLink href={SYNTAX_PATH} label="Back to Colosseum" inHeader />
      <div className="scrollbar-hide grid min-h-0 grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-start gap-2 overflow-y-auto py-5 sm:gap-4">
        <div className="grid max-h-64 min-h-0 sm:mt-4">
          <SyntaxSelector
            label={`${category.label} lessons`}
            options={category.lessons.map(({ title }) => title)}
            selected={selected}
            completed={completed}
            onSelect={setSelected}
          />
        </div>
        <ClassroomLessonSummary
          lesson={lesson}
          canBegin={canBegin}
          onBegin={() => setRunning(true)}
        />
      </div>
      {running && course && (
        <JourneyCheckpointTraining
          checkpoint={selected + 1}
          course={active}
          knownWords={course.mainStack.entries}
          lives={masterUser.lives}
          fixedLesson={{
            title: lesson.title,
            words,
            background: {
              page: "syntaxGrammar",
              defaultArtwork: category.interiorArtwork,
            },
          }}
          onMistake={loseHeart}
          onComplete={(entries) =>
            completeSyntaxLesson(active.code, category.id, selected, entries)
          }
          onClose={() => setRunning(false)}
          onContinue={() => {
            const next = selected + 1;
            if (next <= completed && next < category.lessons.length)
              setSelected(next);
          }}
        />
      )}
    </div>
  );
}

/** Shared summary and launch action for classroom lessons. */
function ClassroomLessonSummary({
  lesson,
  canBegin,
  onBegin,
}: {
  lesson: { title: string; summary: string };
  canBegin: boolean;
  onBegin: () => void;
}) {
  return (
    <article className="grid min-w-0 gap-4 rounded-2xl border-4 border-double border-amber-200 bg-[#f8e6ca]/75 p-3 font-serif text-[#38251b] shadow-lg backdrop-blur-[2px] sm:p-5">
      <h1 className="border-b border-amber-900/30 pb-2 text-2xl leading-tight font-bold wrap-anywhere sm:text-3xl">
        {lesson.title}
      </h1>
      <p className="text-base leading-snug sm:text-lg">{lesson.summary}</p>
      <Button
        type="button"
        variant="learningAction"
        className="min-h-11 w-full bg-[#604663] text-amber-50 not-disabled:hover:bg-[#715173]"
        disabled={!canBegin}
        onClick={onBegin}
      >
        Begin Lesson
      </Button>
    </article>
  );
}

/** Move a perpendicular band along the arena floor's bottom-left to top-right diagonal. */
function ColosseumLightSweep() {
  const {
    syntaxSweepDelay,
    syntaxSweepInterval,
    syntaxSweepSpeed,
    syntaxSweepOpacity,
  } = useDashboardScene();
  const gradientId = useId();
  const bandRef = useRef<SVGRectElement>(null);
  const { start, end, halfWidth } = SYNTAX_LIGHT_SWEEP;
  const duration = SYNTAX_LIGHT_SWEEP.duration / syntaxSweepSpeed;
  const { width, height } = SYNTAX_ARENA;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const distance = Math.hypot(dx, dy);
  const offsetX = (dx / distance) * halfWidth;
  const offsetY = (dy / distance) * halfWidth;

  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let animation: Animation | undefined;

    function play() {
      if (!band || reducedMotion.matches) return;
      animation = band.animate(
        [
          { opacity: 1, transform: `translate(${-offsetX}px, ${-offsetY}px)` },
          {
            opacity: 1,
            transform: `translate(${dx + offsetX}px, ${dy + offsetY}px)`,
          },
        ],
        { duration, easing: "linear" },
      );
      timer = window.setTimeout(play, Math.max(syntaxSweepInterval, duration));
    }

    function schedule() {
      window.clearTimeout(timer);
      animation?.cancel();
      if (!reducedMotion.matches)
        timer = window.setTimeout(play, syntaxSweepDelay);
    }

    schedule();
    reducedMotion.addEventListener("change", schedule);
    return () => {
      window.clearTimeout(timer);
      animation?.cancel();
      reducedMotion.removeEventListener("change", schedule);
    };
  }, [
    duration,
    dx,
    dy,
    offsetX,
    offsetY,
    syntaxSweepDelay,
    syntaxSweepInterval,
  ]);

  return (
    <g aria-hidden="true" className="pointer-events-none">
      <linearGradient
        id={gradientId}
        gradientUnits="userSpaceOnUse"
        x1={start.x - offsetX}
        y1={start.y - offsetY}
        x2={start.x + offsetX}
        y2={start.y + offsetY}
      >
        <stop offset="0" stopColor="#fff4d6" stopOpacity={0} />
        <stop
          offset="0.3"
          stopColor="#fff4d6"
          stopOpacity={syntaxSweepOpacity * 0.2}
        />
        <stop
          offset="0.5"
          stopColor="#fffdf5"
          stopOpacity={syntaxSweepOpacity}
        />
        <stop
          offset="0.7"
          stopColor="#fff4d6"
          stopOpacity={syntaxSweepOpacity * 0.2}
        />
        <stop offset="1" stopColor="#fff4d6" stopOpacity={0} />
      </linearGradient>
      <rect
        ref={bandRef}
        x={-width}
        y={-height}
        width={width * 3}
        height={height * 3}
        fill={`url(#${gradientId})`}
        className="opacity-0 motion-reduce:hidden"
      />
    </g>
  );
}

/** Keep the arena shell, selected floor and category menu in separate layers. */
function SyntaxColosseum({
  category,
  active,
}: {
  category?: SyntaxCategory;
  active: MapCourse;
}) {
  const [selected, setSelected] = useState(() =>
    category ? SYNTAX_CATEGORIES.indexOf(category) : 0,
  );
  const [sweepCycle, setSweepCycle] = useState(0);
  const wheelTargetRef = useRef<SVGPathElement>(null);
  const activeCategory = category ?? SYNTAX_CATEGORIES[selected];

  useEffect(() => {
    const target = wheelTargetRef.current;
    if (!target) return;

    let lastStepAt = -Infinity;
    const count = SYNTAX_CATEGORIES.length;

    function stepCategory(event: WheelEvent) {
      if (event.ctrlKey || !event.deltaY) return;
      event.preventDefault();

      const now = performance.now();
      if (now - lastStepAt < SYNTAX_ARENA.wheelStepInterval) return;
      lastStepAt = now;

      const direction = Math.sign(event.deltaY);
      setSelected((current) => (current + direction + count) % count);
    }

    target.addEventListener("wheel", stepCategory, { passive: false });
    return () => target.removeEventListener("wheel", stepCategory);
  }, [category]);

  const id = useId();
  const shell = `${id}-shell`;
  const floor = `${id}-floor`;
  const { width, height, opening, shellArtwork } = SYNTAX_ARENA;
  const frame = `M 0 0 H ${width} V ${height} H 0 Z`;
  const centreArtwork = (
    <>
      <image
        href={dashboardArtworkPath("terrain", activeCategory.artwork)}
        width={width}
        height={height}
      />
      <ColosseumLightSweep key={sweepCycle} />
    </>
  );

  return (
    <section
      aria-label={category?.label ?? "Syntax & Grammar"}
      className={STYLING_CLASSES.learningViewport}
    >
      {!category && (
        <TrainingBackLink
          href={TRAIN_REVIEW_PATH}
          label="Back to Train & Review"
        />
      )}
      {category ? (
        <Image
          src={dashboardArtworkPath("terrain", category.interiorArtwork)}
          alt=""
          fill
          sizes="(min-width: 768px) 45vw, 100vw"
          className="pointer-events-none object-cover"
        />
      ) : (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <defs>
            <clipPath id={shell}>
              <path d={`${frame} ${opening}`} clipRule="evenodd" />
            </clipPath>
            <clipPath id={floor}>
              <path d={opening} />
            </clipPath>
          </defs>
          <image
            data-layer="colosseum-shell"
            href={dashboardArtworkPath("terrain", shellArtwork)}
            width={width}
            height={height}
            clipPath={`url(#${shell})`}
          />
          <g data-layer="colosseum-centre">
            <image
              href={dashboardArtworkPath("terrain", shellArtwork)}
              width={width}
              height={height}
              clipPath={`url(#${floor})`}
            />
            <Link
              href={`${SYNTAX_PATH}&${SYNTAX_CATEGORY_PARAM}=${activeCategory.id}`}
              aria-label={`Open ${activeCategory.label} lessons`}
              scroll={false}
              className="group/arena-floor outline-none"
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch")
                  setSweepCycle((cycle) => cycle + 1);
              }}
            >
              <g
                clipPath={`url(#${floor})`}
                className="pointer-events-none motion-safe:transition-transform motion-safe:group-hover/arena-floor:-translate-y-2 motion-safe:group-focus-visible/arena-floor:-translate-y-2"
              >
                {centreArtwork}
                <path
                  d={opening}
                  className="fill-transparent transition-colors group-hover/arena-floor:fill-violet-500/35 group-focus-visible/arena-floor:fill-violet-500/35"
                />
              </g>
              <path
                d={opening}
                ref={wheelTargetRef}
                className="pointer-events-auto cursor-pointer fill-transparent"
              />
            </Link>
          </g>
        </svg>
      )}
      {category ? (
        <SyntaxLessonPicker
          key={`${active.code}:${category.id}`}
          category={category}
          active={active}
        />
      ) : (
        <div
          data-layer="colosseum-controls"
          className="absolute top-14 left-3 grid max-h-[40%] w-[min(15rem,calc(100%_-_1.5rem))] gap-2 sm:top-16 sm:left-4"
        >
          <SyntaxSelector
            label="Syntax & Grammar categories"
            options={SYNTAX_CATEGORIES.map(({ label }) => label)}
            selected={selected}
            onSelect={setSelected}
          />
        </div>
      )}
    </section>
  );
}

/** Layer the lesson picker and summary over the selected classroom painting. */
function NumeracyClassroom({
  category,
  active,
}: {
  category: NumeracyCategory;
  active: MapCourse;
}) {
  const { masterUser, completeNumeracyLesson, loseHeart } = useMasterUser();
  const { canPlay } = useGameSystem();
  const course = masterUser.courses.find(
    ({ courseId }) => courseId === active.code,
  );
  const completed = course?.progress.numeracy?.[category.id] ?? 0;
  const [selected, setSelected] = useState(() =>
    Math.min(completed, category.lessons.length - 1),
  );
  const [running, setRunning] = useState(false);
  const lesson = category.lessons[selected];
  const words = getClassroomPreviewWords(
    active,
    NUMERACY_SUBCATEGORIES,
    category.id,
    selected,
  );
  const canBegin =
    Boolean(course) && canPlay && selected <= completed && words.length > 0;

  return (
    <section
      aria-label={category.label}
      className={`grid grid-rows-[auto_minmax(0,1fr)] p-3 sm:p-4 lg:grid-rows-1 ${STYLING_CLASSES.learningViewport}`}
    >
      <Image
        src={dashboardArtworkPath("terrain", category.classroomArtwork)}
        alt=""
        fill
        sizes="(min-width: 768px) 45vw, 100vw"
        className="pointer-events-none -z-10 object-cover"
      />
      <TrainingBackLink
        href={NUMERACY_PATH}
        label="Back to Numeracy"
        inHeader
      />
      <div className="scrollbar-hide grid min-h-0 grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-start gap-2 overflow-y-auto py-5 sm:gap-4">
        <nav
          aria-label={`${category.label} lessons`}
          className="scrollbar-hide mt-4 grid max-h-64 gap-1 overflow-y-auto rounded-2xl border border-white/25 bg-slate-900/80 p-1.5 font-serif text-amber-50 sm:mt-8 sm:p-2"
        >
          {category.lessons.map(({ title }, index) => (
            <button
              key={title}
              type="button"
              disabled={index > completed}
              aria-pressed={index === selected}
              aria-label={index < completed ? `${title}, completed` : title}
              onClick={() => setSelected(index)}
              className="flex min-h-10 items-center gap-1 rounded-xl border border-transparent p-2 text-left text-xs leading-tight font-semibold wrap-anywhere not-disabled:cursor-pointer not-disabled:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-amber-100 aria-pressed:border-amber-100/70 aria-pressed:bg-[#4f5647] aria-pressed:text-[25px] disabled:bg-slate-800/75 disabled:text-slate-300"
            >
              <span className="min-w-0 flex-1">{title}</span>
              {index < completed && (
                <Check aria-hidden="true" className="size-3 shrink-0" />
              )}
            </button>
          ))}
        </nav>
        <ClassroomLessonSummary
          lesson={lesson}
          canBegin={canBegin}
          onBegin={() => setRunning(true)}
        />
      </div>
      {running && course && (
        <JourneyCheckpointTraining
          checkpoint={selected + 1}
          course={active}
          knownWords={course.mainStack.entries}
          lives={masterUser.lives}
          fixedLesson={{ title: lesson.title, words }}
          onMistake={loseHeart}
          onComplete={(entries) =>
            completeNumeracyLesson(active.code, category.id, selected, entries)
          }
          onClose={() => setRunning(false)}
          onContinue={() => {
            const next = selected + 1;
            if (next <= completed && next < category.lessons.length) {
              setSelected(next);
            }
          }}
        />
      )}
    </section>
  );
}

/** Show the training destinations and the active mode in the Journey feed. */
function JourneyMiniMap({ activeArea }: { activeArea: JourneyArea | null }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const activePinRef = useRef<HTMLAnchorElement>(null);
  const zoomed = activeArea !== null;
  const panHandlers = useJourneyMouseDrag("map", zoomed);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const centreOnArea = () => {
      const pin = activePinRef.current;
      viewport.scrollLeft = pin ? pin.offsetLeft - viewport.clientWidth / 2 : 0;
      viewport.scrollTop = pin ? pin.offsetTop - viewport.clientHeight / 2 : 0;
    };

    centreOnArea();
    const observer = new ResizeObserver(centreOnArea);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [activeArea]);

  return (
    <Card className="gap-3 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-5">
      <h2 className="text-xl font-extrabold">Train & Review map</h2>
      <nav aria-label="Train & Review destinations" className="grid gap-2">
        <div
          ref={viewportRef}
          {...panHandlers}
          className={`relative aspect-[5/4] overflow-hidden rounded-xl border border-border select-none ${zoomed ? "cursor-grab data-[dragging]:cursor-grabbing data-[dragging]:[&_a]:cursor-grabbing" : ""}`}
        >
          <div
            className={`relative isolate ${zoomed ? "h-[270%] w-[270%]" : "size-full"}`}
          >
            <JourneyHubMapLayers compact />
            {JOURNEY_HUB_DESTINATIONS.map(
              ({ id, label, Icon, anchor, href }) => (
                <Link
                  key={id}
                  ref={activeArea === id ? activePinRef : undefined}
                  href={href}
                  scroll={false}
                  draggable={false}
                  aria-label={label}
                  aria-current={activeArea === id ? "location" : undefined}
                  className={`absolute grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white text-white shadow-sm hover:bg-violet-600 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${anchor} ${
                    activeArea === id
                      ? "bg-violet-600 ring-2 ring-violet-200"
                      : "bg-[#291936]"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-3" />
                </Link>
              ),
            )}
          </div>
        </div>
      </nav>

      <Button
        variant="learningAction"
        asChild={zoomed}
        disabled={!zoomed}
        className="w-full gap-2"
      >
        {zoomed ? (
          <Link href={TRAIN_REVIEW_PATH} scroll={false}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            Go back
          </Link>
        ) : (
          <>
            <ArrowLeft aria-hidden="true" className="size-4" />
            Go back
          </>
        )}
      </Button>
    </Card>
  );
}

/** List the three Orthography topics over the cliff artwork. */
function OrthographyCliff() {
  return (
    <section
      aria-label="Orthography"
      className={STYLING_CLASSES.learningViewport}
    >
      <TrainingBackLink
        href={TRAIN_REVIEW_PATH}
        label="Back to Train & Review"
      />
      <Image
        src={ORTHOGRAPHY_CLIFF_ARTWORK}
        alt=""
        fill
        sizes="(min-width: 1280px) 55vw, 100vw"
        className="pointer-events-none object-cover"
      />
      <nav
        aria-label="Orthography topics"
        className="scrollbar-hide absolute top-[11%] right-3 grid max-h-[78%] w-[min(70%,22rem)] gap-4 overflow-y-auto px-1 py-2 sm:right-4 sm:w-[min(42%,22rem)] sm:gap-8"
      >
        {ORTHOGRAPHY_TOPICS.map(({ id, label }) => (
          <Button
            key={id}
            asChild
            variant="learningAction"
            className="h-auto min-h-12 w-full whitespace-normal px-3 text-center leading-tight"
          >
            <Link
              href={`${ORTHOGRAPHY_PATH}&${ORTHOGRAPHY_TOPIC_PARAM}=${id}`}
              scroll={false}
            >
              {label}
            </Link>
          </Button>
        ))}
      </nav>
    </section>
  );
}

/** Keep the feed alongside the training views. */
function TrainReviewLayout({
  activeArea = null,
  classroom,
  syntaxCategory,
}: {
  activeArea?: JourneyArea | null;
  classroom?: NumeracyCategory;
  syntaxCategory?: SyntaxCategory;
}) {
  const { active } = useLearningLanguages();
  const showPathway = activeArea === JOURNEY_PATHWAY_VIEW;
  const showNumeracy = activeArea === "numeracy";
  const showSyntax = activeArea === "syntax-grammar";
  const showOrthography = activeArea === "orthography";

  return (
    <div className="relative mx-auto grid w-full max-w-[105rem] items-start gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)]">
      <SetPageTitle
        title={
          classroom?.label ??
          syntaxCategory?.label ??
          (showPathway
            ? "Journey"
            : showNumeracy
              ? "Numeracy"
              : showSyntax
                ? "Syntax & Grammar"
                : showOrthography
                  ? "Orthography"
                  : "Train & Review")
        }
      />
      {showPathway ? (
        <JourneyPathwayPreview key={active.code} active={active} />
      ) : classroom ? (
        <NumeracyClassroom
          key={`${active.code}:${classroom.id}`}
          category={classroom}
          active={active}
        />
      ) : showSyntax ? (
        <SyntaxColosseum category={syntaxCategory} active={active} />
      ) : showNumeracy ? (
        <JourneyNumeracy />
      ) : showOrthography ? (
        <OrthographyCliff />
      ) : (
        <JourneyHub activeArea={activeArea} />
      )}
      <aside
        data-learning-scroll
        aria-label="Training feedback"
        className="scrollbar-hide hidden max-h-[var(--learning-viewport-height)] min-w-0 overflow-y-auto xl:block"
      >
        <FeedWrapper showStatus showPremiumPromo>
          <div className="grid gap-4">
            <JourneyMiniMap activeArea={activeArea} />
            <DailyQuestsCard />
          </div>
        </FeedWrapper>
      </aside>
    </div>
  );
}

/** Show the topic artwork full-screen until the learner exits. */
function OrthographyReference({
  topic,
}: {
  topic: (typeof ORTHOGRAPHY_TOPICS)[number];
}) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [controlsOpen, setControlsOpen] = useState(false);

  return (
    <Dialog.Root open>
      <Dialog.Portal>
        <Dialog.Content
          ref={setContainer}
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => event.preventDefault()}
          className="learning-app fixed inset-0 z-[120] isolate overflow-hidden bg-background text-foreground"
        >
          <Dialog.Title className="sr-only">{topic.label}</Dialog.Title>
          <DashboardPageBackground fixedArtwork={topic.artwork} />
          <TrainingBackLink
            href={ORTHOGRAPHY_PATH}
            label="Back to Orthography"
            fullScreen
          />
          {container && (
            <GameControls
              open={controlsOpen}
              onOpenChange={setControlsOpen}
              container={container}
              label="Reference controls"
            >
              <Button type="button" variant="ghost" asChild>
                <Link href={ORTHOGRAPHY_PATH} replace>
                  <LogOut aria-hidden="true" className="size-5" />
                  Exit
                </Link>
              </Button>
            </GameControls>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Match the displayed view to the URL so Back returns to the hub. */
function TrainReviewContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get(JOURNEY_VIEW_PARAM);
  const activeArea = JOURNEY_HUB_DESTINATIONS.find(({ id }) => id === view)?.id;
  const pathway = activeArea === JOURNEY_PATHWAY_VIEW;
  const topicId = searchParams.get(ORTHOGRAPHY_TOPIC_PARAM);
  const orthographyTopic =
    activeArea === "orthography"
      ? ORTHOGRAPHY_TOPICS.find(({ id }) => id === topicId)
      : undefined;
  const classroomId = searchParams.get(NUMERACY_CLASSROOM_PARAM);
  const classroom =
    activeArea === "numeracy"
      ? NUMERACY_SUBCATEGORIES.find(({ id }) => id === classroomId)
      : undefined;
  const syntax = activeArea === "syntax-grammar";
  const syntaxCategoryId = searchParams.get(SYNTAX_CATEGORY_PARAM);
  const syntaxCategory = syntax
    ? SYNTAX_CATEGORIES.find(({ id }) => id === syntaxCategoryId)
    : undefined;
  const defaultArtwork = pathway
    ? JOURNEY_V2_ARTWORK.pathwayPage
    : activeArea === "numeracy"
      ? NUMERACY_ARTWORK.wide
      : syntax
        ? SYNTAX_ARENA.backdrop
        : JOURNEY_V2_ARTWORK.page;

  if (orthographyTopic)
    return <OrthographyReference topic={orthographyTopic} />;

  return (
    <>
      <DashboardPageBackground
        page={pathway ? "journeyPathway" : syntax ? "syntaxGrammar" : "journey"}
        defaultArtwork={defaultArtwork}
      />
      <TrainReviewLayout
        activeArea={activeArea}
        classroom={classroom}
        syntaxCategory={syntaxCategory}
      />
    </>
  );
}

export default function TrainReviewPage() {
  return (
    <div className="relative isolate min-h-[var(--learning-content-height)]">
      <Suspense
        fallback={
          <>
            <DashboardPageBackground
              page="journey"
              defaultArtwork={JOURNEY_V2_ARTWORK.page}
            />
            <TrainReviewLayout />
          </>
        }
      >
        <TrainReviewContent />
      </Suspense>
    </div>
  );
}
