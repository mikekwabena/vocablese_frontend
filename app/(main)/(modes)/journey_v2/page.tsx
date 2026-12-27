"use client";

import { ArrowLeft, Check, ChevronRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

import { dashboardArtworkPath } from "@/app/constants/dashboard-constants";
import {
  journeyCheckpointDistance,
  JOURNEY_LANDSCAPE,
  JOURNEY_PATHWAY_PREVIEW,
  JOURNEY_PATH_BEND_DEFAULTS,
  JOURNEY_RAIL_LABEL_INTERVAL,
  JOURNEY_RAIL_SCENE_LOOKAHEAD,
  JOURNEY_RETURN_PIN_DISTANCE,
  JOURNEY_SAMPLE_LESSON,
  JOURNEY_V2_ARTWORK,
  JOURNEY_V2_SCENES,
} from "@/app/constants/game-constants";
import {
  JOURNEY_HUB_DESTINATIONS,
  JOURNEY_HUB_TRAIL,
  JOURNEY_PATHWAY_VIEW,
  JOURNEY_V2_PATH,
  JOURNEY_VIEW_PARAM,
} from "@/app/constants/modes-constants";
import { useDashboardScene } from "@/app/providers/dashboard-scene-provider";
import { useGameSystem } from "@/app/providers/game-system-provider";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { DashboardPageBackground } from "@/components/dashboard/dashboard-page-background";
import { DailyQuestsCard, FeedWrapper } from "@/components/feed-wrapper";
import { JourneyCheckpointTraining } from "@/components/journey/checkpoint-training";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";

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
  const getTransitions = (position: number) =>
    [
      sampleTransition(position, 1 / 3, span),
      sampleTransition(position, 2 / 3, span),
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
    const blendSetting = (setting: "amplitude" | "growth" | "opacity") =>
      distance[setting] +
      (middle[setting] - distance[setting]) * first.weight +
      (foreground[setting] - middle[setting]) * second.weight;
    return {
      amplitude: blendSetting("amplitude") / 100,
      phase:
        foregroundPhase -
        frequencyArea(position, first.integral, second.integral),
      /** Checkpoint size growth rate for the visible depth third. */
      growth: blendSetting("growth") / 100,
      opacity: blendSetting("opacity"),
    };
  };
}

/** Share one projection for both the ribbon and the checkpoint positions. */
function createPathProjection(
  camera: number,
  width: number,
  height: number,
  horizon: PathHorizon,
  bends: JourneyPathBends,
) {
  const {
    perspective,
    bendLength,
    bendPhase,
    bendAmplitude,
    bendAmplitudeFalloff,
  } = JOURNEY_PATHWAY_PREVIEW;
  const scrollPhase = (camera - bendPhase) / bendLength;
  const maxAmplitude = Math.min(width, height) * bendAmplitude;
  const getBend = createBendProfile(bends);

  return (position: number) => {
    const scale = perspective / (perspective + position - camera);
    const bend = getBend(scale);
    const xOffset =
      maxAmplitude *
      scale ** bendAmplitudeFalloff *
      bend.amplitude *
      Math.sin((scrollPhase + bend.phase) * Math.PI);
    return {
      x: width * horizon.x + xOffset,
      y: height * (horizon.y + (1 - horizon.y) * scale),
      scale,
      growth: bend.growth,
      opacity: bend.opacity,
    };
  };
}

/** Space soft gold lights by distance along the projected curve. */
function drawGuidingLights(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  camera: number,
  pathWidth: number,
  projectPoint: ReturnType<typeof createPathProjection>,
) {
  const {
    foregroundDepth,
    distantDepth,
    perspective,
    pathSamples,
    guidingLights,
  } = JOURNEY_PATHWAY_PREVIEW;
  const start = Math.max(0, camera + foregroundDepth);
  const nearScale = projectPoint(start).scale;
  const farScale = projectPoint(camera + distantDepth).scale;
  const size = Math.min(width, height);
  let previous = projectPoint(start);
  let totalSteps = 0;
  let nextLight = 0;

  context.save();
  for (let index = 1; index <= pathSamples; index++) {
    const scale = nearScale + (farScale - nearScale) * (index / pathSamples);
    const point = projectPoint(camera + perspective * (1 / scale - 1));
    const dx = point.x - previous.x;
    const dy = point.y - previous.y;
    const averageScale = (scale + previous.scale) / 2;
    const spacing = Math.max(
      4,
      size * guidingLights.spacingRatio * averageScale ** 1.15,
    );
    const segmentSteps = Math.hypot(dx, dy) / spacing;
    const endSteps = totalSteps + segmentSteps;

    while (nextLight < endSteps) {
      const fraction = (nextLight - totalSteps) / segmentSteps;
      const x = previous.x + dx * fraction;
      const y = previous.y + dy * fraction;
      const depthScale = previous.scale + (scale - previous.scale) * fraction;
      const opacity =
        previous.opacity + (point.opacity - previous.opacity) * fraction;
      const radius = Math.max(
        0.6,
        size * guidingLights.radiusRatio * depthScale * pathWidth,
      );
      const glowRadius = radius * guidingLights.glowRadiusMultiplier;
      if (
        opacity > 0 &&
        y - glowRadius <= height &&
        x + glowRadius >= 0 &&
        x - glowRadius <= width
      ) {
        const glow = context.createRadialGradient(x, y, 0, x, y, glowRadius);
        glow.addColorStop(0, guidingLights.coreColour);
        glow.addColorStop(0.19, guidingLights.coreColour);
        glow.addColorStop(0.28, guidingLights.coreEdgeColour);
        glow.addColorStop(0.38, guidingLights.glowColour);
        glow.addColorStop(0.64, guidingLights.fadeColour);
        glow.addColorStop(1, "transparent");

        context.globalAlpha = opacity;
        context.fillStyle = glow;
        context.fillRect(
          x - glowRadius,
          y - glowRadius,
          glowRadius * 2,
          glowRadius * 2,
        );
      }
      nextLight++;
    }

    totalSteps = endSteps;
    previous = point;
  }
  context.restore();
}

/** Keep checkpoint numbers and button placement tied to the route projection. */
function getVisibleCheckpoints(
  width: number,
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
  const foregroundWidth = Math.max(38, Math.min(width, height) * 0.094);
  const horizon = height * horizonY;

  return Array.from(
    { length: Math.max(0, furthest - nearest + 1) },
    (_, offset) => {
      const index = nearest + offset;
      const { x, y, scale, growth, opacity } = projectPoint(
        firstCheckpointPosition + index * checkpointSpacing,
      );
      const size = scale * growth;
      return {
        number: index + 1,
        x,
        y: y - horizon,
        width: foregroundWidth * size,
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
  onSelect,
}: {
  checkpoint: JourneyCheckpoint;
  nextCheckpoint: number;
  sceneShortcut: boolean;
  onSelect: (checkpoint: number) => void;
}) {
  const locked = checkpoint.number > nextCheckpoint;
  const canSkipHere = locked && sceneShortcut;
  return (
    <span
      className="journey-checkpoint-base"
      hidden={checkpoint.opacity === 0}
      data-locked={locked ? "" : undefined}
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
            : `Checkpoint ${checkpoint.number}`
        }
      >
        {canSkipHere ? "Skip here" : locked ? null : checkpoint.number}
      </button>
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

/** Recenter the native scroll window without changing the position on the route. */
function usePathwayScroll(
  startingCheckpoint: number,
  pathX: number,
  horizonY: number,
  pathWidth: number,
  bends: JourneyPathBends,
  zoomReset: number,
  zoomDistance: number,
  zoomFade: number,
) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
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
        bends,
      );
      const visibleCheckpoints = getVisibleCheckpoints(
        width,
        height,
        camera,
        horizonY,
        projectPoint,
      );
      drawGuidingLights(
        context,
        width,
        height,
        camera,
        pathWidth,
        projectPoint,
      );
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
      requestRender();
    });
    requestDraw.current = requestRender;
    observer.observe(canvas);
    scroller.addEventListener("scroll", requestRender, { passive: true });

    return () => {
      requestDraw.current = null;
      observer.disconnect();
      scroller.removeEventListener("scroll", requestRender);
      window.cancelAnimationFrame(frame);
      stopCheckpointTransition();
    };
  }, [pathX, horizonY, pathWidth, bends, zoomReset, zoomDistance, zoomFade]);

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
      tabIndex={0}
      onScroll={(event) => {
        const rail = event.currentTarget;
        if (rail.scrollHeight - rail.clientHeight + rail.scrollTop < 32) {
          setExtraScenes((current) => current + JOURNEY_RAIL_SCENE_LOOKAHEAD);
        }
      }}
      className="scrollbar-hide absolute inset-y-4 left-2 z-20 flex w-[4.5rem] flex-col-reverse overflow-y-auto overscroll-y-contain rounded-xl border border-violet-300/35 bg-[#241b36]/85 py-2 text-violet-50 opacity-30 transition-opacity duration-150 hover:opacity-100 focus-within:opacity-100 active:opacity-100 motion-reduce:transition-none sm:left-4"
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
              className="relative flex h-3 shrink-0 items-center justify-center"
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
                  className="absolute left-1 z-20 grid size-6 place-items-center overflow-hidden rounded-full border border-amber-100 bg-amber-200 text-xs leading-none font-bold text-amber-950 focus-visible:outline-2 focus-visible:outline-white"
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
      className="journey-return-pin absolute bottom-4 left-1/2 z-20 grid size-49 -translate-x-1/2 cursor-pointer place-items-center rounded-full text-violet-50 drop-shadow-lg hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <MapPin
        aria-hidden="true"
        className="size-full fill-violet-700"
        strokeWidth={1.25}
      />
      <span className="absolute top-[42%] left-1/2 grid size-21 -translate-x-1/2 -translate-y-1/2 place-items-center overflow-hidden rounded-full border border-violet-100 bg-violet-800 text-[2.625rem] font-bold">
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
  canSkip,
  onBegin,
  onSkip,
}: {
  number: number;
  canBegin: boolean;
  canSkip: boolean;
  onBegin: () => void;
  onSkip: () => void;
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
      <h2
        ref={titleRef}
        id="journey-lesson-title"
        tabIndex={-1}
        className="text-lg font-bold"
        aria-live="polite"
      >
        Lesson {number}
      </h2>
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
          Begin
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
    journeyPathBends,
    journeyZoomReset,
    journeyZoomDistance,
    journeyZoomFade,
    journeySkipTransition,
  } = useDashboardScene();
  const {
    sectionRef,
    canvasRef,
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
    journeyPathWidth / 100,
    journeyPathBends,
    journeyZoomReset,
    journeyZoomDistance,
    journeyZoomFade,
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

    completeJourneyCheckpoint(courseId, selectedCheckpoint);
    moveToCheckpoint(selectedCheckpoint + 1, journeySkipTransition);
    setSelectedCheckpoint(selectedCheckpoint + 1);
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Journey"
      className="relative h-[calc(100dvh-var(--app-header-height)-2rem)] min-w-0 overflow-hidden rounded-2xl border border-border bg-card"
    >
      <JourneySceneArtwork artwork={artwork} />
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
      {selectedCheckpoint !== null && (
        <JourneyLessonSummary
          number={selectedCheckpoint}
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
        />
      )}
    </section>
  );
}

/** Use the same artwork and connecting trail in both maps. */
function JourneyHubMapLayers({ compact = false }: { compact?: boolean }) {
  return (
    <>
      <Image
        src={JOURNEY_LANDSCAPE}
        alt=""
        fill
        sizes={compact ? "25vw" : "(min-width: 1280px) 55vw, 100vw"}
        className="pointer-events-none object-cover"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full drop-shadow-[0_1px_2px_#241b36]"
      >
        <path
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
  const cardClass =
    "flex w-full items-center gap-1.5 rounded-xl border-2 border-violet-300 bg-[#291936]/95 p-2 text-left text-white shadow-lg @sm:gap-3 @sm:p-3";

  return (
    <section
      aria-label="Journey Dashboard"
      className="@container relative isolate h-[calc(100dvh-var(--app-header-height)-2rem)] min-h-[27rem] min-w-0 overflow-hidden rounded-2xl border border-border bg-card"
    >
      <JourneyHubMapLayers />

      {JOURNEY_HUB_DESTINATIONS.map(
        ({
          id,
          label,
          description,
          Icon,
          anchor,
          position,
          pinPosition,
          href,
        }) => {
          const content = (
            <>
              <span className="hidden shrink-0 rounded-lg bg-violet-400/20 p-1.5 text-violet-200 @sm:block">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs leading-tight font-bold @sm:text-base">
                  {label}
                </span>
                <span className="mt-0.5 block text-[0.625rem] leading-tight text-violet-100 @sm:text-xs">
                  {description}
                </span>
              </span>
              <ChevronRight
                aria-hidden="true"
                className="size-3 shrink-0 @sm:size-4"
              />
            </>
          );

          return (
            <Link
              key={id}
              href={href}
              scroll={false}
              aria-current={activeArea === id ? "location" : undefined}
              className={`group absolute w-[min(18rem,44cqw)] -translate-y-full rounded-xl pb-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${anchor} ${position}`}
            >
              <div
                className={`${cardClass} transition-colors group-hover:bg-violet-950 ${activeArea === id ? "ring-2 ring-white" : ""}`}
              >
                {content}
              </div>
              <MapPin
                aria-hidden="true"
                className={`absolute -bottom-0.5 size-7 -translate-x-1/2 fill-[#542975] text-white ${pinPosition}`}
              />
            </Link>
          );
        },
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

  const destinationClass =
    "flex min-w-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold";

  return (
    <Card className="gap-3 rounded-2xl border border-border p-4 shadow-sm ring-0 sm:p-5">
      <h2 className="text-xl font-extrabold">Journey map</h2>
      <nav aria-label="Journey destinations" className="grid gap-2">
        <div
          ref={viewportRef}
          {...panHandlers}
          className={`relative aspect-[2/1] overflow-hidden rounded-xl border border-border select-none ${zoomed ? "cursor-grab data-[dragging]:cursor-grabbing data-[dragging]:[&_a]:cursor-grabbing" : ""}`}
        >
          <div
            className={`relative isolate ${zoomed ? "h-[180%] w-[180%]" : "size-full"}`}
          >
            <JourneyHubMapLayers compact />
            {JOURNEY_HUB_DESTINATIONS.map(
              ({ id, label, Icon, anchor, href }) => (
                <Link
                  key={id}
                  ref={activeArea === id ? activePinRef : undefined}
                  href={href}
                  scroll={false}
                  tabIndex={-1}
                  draggable={false}
                  aria-label={label}
                  aria-current={activeArea === id ? "location" : undefined}
                  className={`absolute grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white text-white shadow-sm hover:bg-violet-600 ${anchor} ${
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

        <ul className="grid grid-cols-2 gap-1">
          {JOURNEY_HUB_DESTINATIONS.map(({ id, label, Icon, href }) => {
            const current = activeArea === id;
            const content = (
              <>
                <Icon aria-hidden="true" className="size-3.5 shrink-0" />
                {label}
              </>
            );

            return (
              <li key={label}>
                {!current ? (
                  <Link
                    href={href}
                    scroll={false}
                    className={`${destinationClass} hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring`}
                  >
                    {content}
                  </Link>
                ) : (
                  <span
                    aria-current={current ? "location" : undefined}
                    className={`${destinationClass} ${current ? "bg-accent text-accent-foreground" : "text-muted-foreground"}`}
                  >
                    {content}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <Button
        variant="learningAction"
        asChild={zoomed}
        disabled={!zoomed}
        className="w-full gap-2"
      >
        {zoomed ? (
          <Link href={JOURNEY_V2_PATH} scroll={false}>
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

/** Keep the feed alongside the hub and first-person pathway. */
function JourneyV2Layout({
  activeArea = null,
}: {
  activeArea?: JourneyArea | null;
}) {
  const { active } = useLearningLanguages();
  const showPathway = activeArea === JOURNEY_PATHWAY_VIEW;

  return (
    <div className="relative mx-auto grid w-full max-w-[105rem] items-start gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)]">
      <SetPageTitle title={showPathway ? "Journey" : "Journey Dashboard"} />
      {showPathway ? (
        <JourneyPathwayPreview key={active.code} active={active} />
      ) : (
        <JourneyHub activeArea={activeArea} />
      )}
      <aside
        data-learning-scroll
        aria-label="Training feedback"
        className="scrollbar-hide hidden max-h-[calc(100dvh-var(--app-header-height)-2rem)] min-w-0 overflow-y-auto xl:block"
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

/** Match the displayed view to the URL so Back returns to the hub. */
function JourneyV2Content() {
  const searchParams = useSearchParams();
  const view = searchParams.get(JOURNEY_VIEW_PARAM);
  const activeArea = JOURNEY_HUB_DESTINATIONS.find(({ id }) => id === view)?.id;

  return <JourneyV2Layout activeArea={activeArea} />;
}

export default function JourneyV2Page() {
  return (
    <div className="relative isolate min-h-[calc(100dvh-var(--app-header-height))]">
      <DashboardPageBackground
        page="journey"
        defaultArtwork={JOURNEY_V2_ARTWORK.page}
      />
      <Suspense fallback={<JourneyV2Layout />}>
        <JourneyV2Content />
      </Suspense>
    </div>
  );
}
