"use client";

import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cloud,
  EllipsisVertical,
  Gem,
  Heart,
  Settings,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import {
  CARD_MATCHER_GAME_MODES,
  JOURNEY_LANDSCAPE,
} from "@/app/constants/game-constants";
import {
  CARD_MATCHER_MARKETING_PREVIEW,
  DASHBOARD_PATH,
  JOURNEY_HUB_ARTWORK_FRAME,
  JOURNEY_HUB_DESTINATIONS,
  JOURNEY_HUB_TRAIL,
  MOBILE_NAVIGATION_PATHS,
  SIDEBAR_NAVIGATION_ITEMS,
  TRAIN_REVIEW_PATH,
} from "@/app/constants/modes-constants";

import styles from "./continuous-rope-section.module.css";

/** Port the WordPress waitlist phone frame for both marketing previews. */
function MarketingPhone({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.scene}>
      <figure className={styles.phone} role="img" aria-label={label}>
        <div
          className={styles.phoneScreen}
          aria-hidden="true"
        >
          <div className={styles.phoneStatus}>
            <span>9:41</span>
            <span className={styles.phoneCamera} />
            <span className={styles.phoneBattery} />
          </div>
          {children}
        </div>
      </figure>
    </div>
  );
}

/** Frame the overview map with the route and landmarks used in the app. */
function TrainReviewMap() {
  const { width, height, pins } = JOURNEY_HUB_ARTWORK_FRAME;

  return (
    <div className={styles.mapStage}>
      <Image src={JOURNEY_LANDSCAPE} alt="" fill sizes="300px" />
      <div className={styles.mapPanel}>
        <ArrowLeft className={styles.mapBack} />
        <svg
          viewBox={`520 0 754 ${height}`}
          preserveAspectRatio="none"
          className={styles.map}
        >
          <image href={JOURNEY_LANDSCAPE} width={width} height={height} />
          <path
            className={styles.trail}
            d={JOURNEY_HUB_TRAIL}
            fill="none"
            strokeWidth={2.6}
            strokeDasharray="7 5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          {JOURNEY_HUB_DESTINATIONS.map(({ id, label, Icon }) => {
            const { x, y } = pins[id];
            const labelWidth = label.length * 12 + 25;
            const labelLeft = Math.max(
              532,
              Math.min(x - labelWidth / 2, 1262 - labelWidth),
            );

            return (
              <g key={id}>
                <rect
                  className={styles.pinLabelBackground}
                  x={labelLeft}
                  y={y - 68}
                  width={labelWidth}
                  height={33}
                  rx={13}
                />
                <text
                  className={styles.pinLabel}
                  x={labelLeft + labelWidth / 2}
                  y={y - 45}
                  textAnchor="middle"
                >
                  {label}
                </text>
                <g transform={`translate(${x} ${y})`}>
                  <ellipse className={styles.pin} rx={28} ry={21} />
                  <Icon x={-15} y={-14} width={30} height={28} />
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

/** Show the same mobile navigation order as the Train & Review screen. */
function TrainReviewPhone() {
  return (
    <MarketingPhone
      label="Train & Review mobile preview showing Orthography, Syntax & Grammar, Numeracy and Journey Mode"
    >
      <div className={styles.mapHeader}>
        <span>
          <Image src="/images/flags/es.svg" alt="" width={16} height={11} />
          SPA
          <ChevronDown />
        </span>
        <span>
          <Heart className={styles.livesIcon} />
          5
        </span>
        <span>
          <Gem className={styles.gemsIcon} />
          1,240
        </span>
      </div>
      <TrainReviewMap />
      <div className={styles.mobileNav}>
        {MOBILE_NAVIGATION_PATHS.map((href) => {
          const item = SIDEBAR_NAVIGATION_ITEMS.find((entry) => entry.href === href);

          return (
            <span
              key={href}
              className={href === TRAIN_REVIEW_PATH ? styles.currentTab : undefined}
            >
              {item && <Image src={item.iconSrc} alt="" width={26} height={26} />}
            </span>
          );
        })}
        <span>
          <EllipsisVertical />
        </span>
      </div>
    </MarketingPhone>
  );
}

/** Render a lightweight preview of each game board. */
function MatcherBoardPreview({
  mode,
}: {
  mode: (typeof CARD_MATCHER_GAME_MODES)[number]["id"];
}) {
  const { rows, cloudClue, rapidPair } = CARD_MATCHER_MARKETING_PREVIEW;

  if (mode === "cloud-matcher") {
    return (
      <div className={styles.cloudBoard}>
        <div className={styles.clueCloud}>
          <Cloud />
          <span>{cloudClue}</span>
        </div>
        {rows.map(([, word]) => (
          <div className={styles.answerCloud} key={word}>
            <Cloud />
            <span lang="es">{word}</span>
          </div>
        ))}
      </div>
    );
  }

  if (mode === "rapid-matcher") {
    return (
      <div className={styles.rapidBoard}>
        <div className={styles.rapidPair}>
          <span>{rapidPair.english}</span>
          <span lang="es">{rapidPair.spanish}</span>
        </div>
        <div className={styles.rapidChoices}>
          <span>
            <X />
            No
          </span>
          <span>
            <Check />
            Yes
          </span>
        </div>
      </div>
    );
  }


  return (
    <div className={styles.matcherBoard}>
      {rows.map(([english, spanish]) => (
        <div className={styles.matcherRow} key={english}>
          <span>{english}</span>
          <span lang="es">{spanish}</span>
        </div>
      ))}
    </div>
  );
}

/** Cycle through the existing game modes in a shared phone frame. */
function MatcherPreviewCarousel() {
  const [selected, setSelected] = useState(0);
  const modes = CARD_MATCHER_GAME_MODES;
  const mode = modes[selected];

  function slideBy(step: number) {
    setSelected((current) => (current + step + modes.length) % modes.length);
  }

  return (
    <div
      className={styles.matcherCarousel}
      role="group"
      aria-roledescription="carousel"
      aria-label="Card Matcher game previews"
    >
      <button
        type="button"
        className={styles.carouselArrow}
        aria-label="Previous game preview"
        onClick={() => slideBy(-1)}
      >
        <ChevronLeft aria-hidden="true" />
      </button>

<MarketingPhone label={`${mode.label} mobile game preview`}>
        <div className={styles.matcherPreview}>
          <div className={styles.matcherHeader}>
            <ArrowLeft className={styles.matcherBack} />
            <div className={styles.matcherProgress}>
              {CARD_MATCHER_MARKETING_PREVIEW.checkpoints.map((checkpoint) => (
                <span key={checkpoint}>{checkpoint}</span>
              ))}
            </div>
            <span className={styles.matcherLives}>
              <Heart className={styles.livesIcon} />
              {CARD_MATCHER_MARKETING_PREVIEW.lives}
            </span>
          </div>
          <MatcherBoardPreview mode={mode.id} />
          <span className={styles.matcherSettings}>
            <Settings />
          </span>
        </div>
      </MarketingPhone>
      <button
        type="button"
        className={styles.carouselArrow}
        aria-label="Next game preview"
        onClick={() => slideBy(1)}
      >
        <ChevronRight aria-hidden="true" />
      </button>
      <span className="sr-only" role="status">
        {mode.label}, {selected + 1} of {modes.length}
      </span>
    </div>
  );
}


export function CardMatcherSpotlight() {
  return (
    <section className={styles.matcherBackdrop}>
      <div className={`${styles.section} ${styles.matcherSection}`}>
        <div className={styles.copy}>
          <h2 className={styles.heading}>
            At your own pace, anytime, <span>anywhere.</span>
          </h2>
          <p>Practise with Card Matcher, Word Stacker and Train &amp; Review.</p>
        </div>
        <MatcherPreviewCarousel />
      </div>
    </section>
  );
}

export default function TrainReviewSpotlight() {
  return (
    <section className={`${styles.section} ${styles.trainSection}`}>
      <div className={styles.copy}>
        <h2 className={styles.heading}>
          Your next adventure begins with <span>a word.</span>
        </h2>
        <p>Explore the map and choose what to practise.</p>
      </div>
      <TrainReviewPhone />
      <Link href={DASHBOARD_PATH} className={styles.start}>
        Start your journey
      </Link>
    </section>
  );
}
