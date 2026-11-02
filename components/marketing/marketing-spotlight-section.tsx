import Image from "next/image";
import { useId } from "react";
import type { ReactNode } from "react";
import styles from "./marketing-spotlight-section.module.css";

export type MarketingSpotlightSectionProps = {
  className?: string;
  appStoreHref?: string;
  googlePlayHref?: string;
  appStoreBadgeSrc?: string;
  googlePlayBadgeSrc?: string;
  /** Replace these individually with transparent device mockups if desired. */
  wordStackerImageSrc?: string;
  cardMatcherImageSrc?: string;
  learningModesImageSrc?: string;
};

const assetRoot = "/images/vocablese/spotlight";

function StoreBadge({
  store,
  href,
  badgeSrc,
}: {
  store: "apple" | "google";
  href?: string;
  badgeSrc?: string;
}) {
  const name = store === "apple" ? "App Store" : "Google Play";
  const label = href
    ? `Get Vocablese on ${name}`
    : `Vocablese on ${name}, coming soon`;
  const content = badgeSrc ? (
    <Image
      src={badgeSrc}
      width={168}
      height={52}
      alt=""
      className={styles.badgeImage}
    />
  ) : (
    <>
      {store === "apple" ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={styles.storeLogo}
          fill="currentColor"
        >
          <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.06 7.31c1.35.07 2.29.76 3.08.82 1.17-.24 2.29-.94 3.54-.85 1.5.12 2.63.71 3.38 1.79-3.1 1.86-2.36 5.95.48 7.1-.57 1.5-1.31 2.98-2.5 4.12l.01-.01ZM12.03 7.25C11.88 5.02 13.69 3.19 15.77 3c.29 2.57-2.33 4.5-3.74 4.25Z" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 28 30"
          className={styles.storeLogo}
        >
          <path fill="#48c9fa" d="M2 1.5 16.2 15 2 28.5Z" />
          <path fill="#5ee697" d="M2 1.5 20.2 11.1 16.2 15Z" />
          <path
            fill="#ffcc55"
            d="m20.2 11.1 5.5 2.9q1.7 1 0 2l-5.5 2.9-4-3.9Z"
          />
          <path fill="#ff687d" d="M2 28.5 16.2 15l4 3.9Z" />
        </svg>
      )}
      <span className={styles.storeText}>
        <span className={styles.storeEyebrow}>
          {href
            ? store === "apple"
              ? "Download on the"
              : "GET IT ON"
            : "Coming soon on"}
        </span>
        <span className={styles.storeName}>{name}</span>
      </span>
    </>
  );

  return href ? (
    <a className={styles.storeBadge} href={href} aria-label={label}>
      {content}
    </a>
  ) : (
    <span className={styles.storeBadge} aria-label={label}>
      {content}
    </span>
  );
}

function ModeArtwork({ mode }: { mode: "match" | "stack" | "review" }) {
  if (mode === "match")
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        className={styles.featureArtwork}
      >
        <g transform="rotate(-13 24 32)">
          <rect x="6" y="12" width="34" height="43" rx="8" fill="#b9ffc9" />
          <rect
            x="9"
            y="9"
            width="32"
            height="42"
            rx="7"
            fill="white"
            stroke="#76dda3"
            strokeWidth="2"
          />
          <path
            d="M22 23c-9-4-12 8-6 14 3 4 5 1 7 2 7 3 13-13 5-16-2-1-4-1-6 0Z"
            fill="#ff577a"
          />
          <path d="M23 22q-1-9 7-9-1 8-7 9" fill="#32c892" />
        </g>
        <g transform="rotate(12 44 36)">
          <rect
            x="30"
            y="17"
            width="29"
            height="39"
            rx="7"
            fill="#fff"
            stroke="#bca0ff"
            strokeWidth="2"
          />
          <path
            d="m44 26 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"
            fill="#ffd85b"
          />
        </g>
      </svg>
    );
  if (mode === "stack")
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        className={styles.featureArtwork}
      >
        <rect
          x="9"
          y="13"
          width="38"
          height="43"
          rx="8"
          transform="rotate(-14 28 35)"
          fill="#b09aff"
        />
        <rect
          x="19"
          y="8"
          width="35"
          height="44"
          rx="8"
          transform="rotate(8 36 30)"
          fill="#fff"
        />
        <path
          d="m27 25 4 4 7-8m-9 17 4 4 7-8"
          fill="none"
          stroke="#8252e7"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="m46 8 2-6 3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4Z" fill="#ffe173" />
      </svg>
    );
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className={styles.featureArtwork}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M49 25A18 18 0 0 0 18 17l-5 6"
        stroke="#66dcff"
        strokeWidth="8"
      />
      <path d="m12 12 1 12 12-1" stroke="#66dcff" strokeWidth="7" />
      <path d="M15 39a18 18 0 0 0 31 8l5-6" stroke="#a591ff" strokeWidth="8" />
      <path d="m52 52-1-12-12 1" stroke="#a591ff" strokeWidth="7" />
    </svg>
  );
}

function FeatureCard({
  mode,
  title,
  children,
  className,
}: {
  mode: "match" | "stack" | "review";
  title: string;
  children: ReactNode;
  className: string;
}) {
  return (
    <li className={`${styles.feature} ${className}`}>
      <ModeArtwork mode={mode} />
      <div>
        <h3>{title}</h3>
        <p>{children}</p>
      </div>
    </li>
  );
}

/** Option 4 — standalone responsive section. Inherits your site's Nunito font. */
export function MarketingSpotlightSection({
  className = "",
  appStoreHref,
  googlePlayHref,
  appStoreBadgeSrc,
  googlePlayBadgeSrc,
  wordStackerImageSrc = `${assetRoot}/word-stacker-phone.svg`,
  cardMatcherImageSrc = `${assetRoot}/card-matcher-phone.svg`,
  learningModesImageSrc = `${assetRoot}/learning-modes-phone.svg`,
}: MarketingSpotlightSectionProps) {
  const orbitId = useId();
  return (
    <section
      className={`${styles.section} ${className}`}
      aria-label="Learn with Vocablese on the go"
    >
      <div className={styles.ambient} aria-hidden="true" />
      <div className={styles.bottomGlow} aria-hidden="true" />
      <div className={styles.layout}>
        <div className={styles.copy}>
          {/* <p className={styles.eyebrow}><span /> YOUR WORDS. YOUR WORLD.</p> */}
          <h2 className={styles.heading}>
            <span>At your own pace</span>
            <span className={styles.highlight}>anytime, anywhere.</span>
          </h2>
          {/* <p className={styles.description}>
            A little practice. A world of possibilities.
            
            Take your next word with you.
          </p> */}
          <br />
          <div className={styles.downloads}>
            <StoreBadge
              store="google"
              href={googlePlayHref}
              badgeSrc={googlePlayBadgeSrc}
            />
            <StoreBadge
              store="apple"
              href={appStoreHref}
              badgeSrc={appStoreBadgeSrc}
            />
          </div>
        </div>

        <div className={styles.showcase}>
          <div aria-hidden="true" className={styles.halo} />
          <svg
            aria-hidden="true"
            className={styles.orbits}
            viewBox="0 0 740 680"
            fill="none"
          >
            <defs>
              <linearGradient
                id={orbitId}
                x1="20"
                y1="100"
                x2="650"
                y2="620"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#bc8aff" stopOpacity=".15" />
                <stop offset=".5" stopColor="#c59aff" />
                <stop offset="1" stopColor="#a56eff" stopOpacity=".15" />
              </linearGradient>
            </defs>
            <ellipse
              cx="370"
              cy="340"
              rx="345"
              ry="160"
              transform="rotate(-20 370 340)"
              stroke={`url(#${orbitId})`}
              strokeWidth="2"
            />
            <path
              d="M80 470C-80 640 380 706 657 560"
              stroke={`url(#${orbitId})`}
              strokeWidth="2.5"
            />
            <circle cx="41" cy="408" r="6" fill="#cfb2ff" />
            <circle cx="657" cy="560" r="4" fill="#ffdf85" />
          </svg>
          <div
            className={`${styles.orb} ${styles.orbOne}`}
            aria-hidden="true"
          />
          <div
            className={`${styles.orb} ${styles.orbTwo}`}
            aria-hidden="true"
          />
          <span
            className={`${styles.sparkle} ${styles.sparkleOne}`}
            aria-hidden="true"
          />
          <span
            className={`${styles.sparkle} ${styles.sparkleTwo}`}
            aria-hidden="true"
          />
          <span
            className={`${styles.sparkle} ${styles.sparkleThree}`}
            aria-hidden="true"
          />
          <div className={styles.phones}>
            <div className={`${styles.phone} ${styles.phoneLeft}`}>
              <Image
                src={wordStackerImageSrc}
                width={280}
                height={560}
                alt="Word Stacker: learn hola, the Spanish word for hello"
                sizes="(min-width: 1100px) 210px, 30vw"
              />
            </div>
            <div className={`${styles.phone} ${styles.phoneRight}`}>
              <Image
                src={learningModesImageSrc}
                width={280}
                height={560}
                alt="Choose Card Matcher, Word Stacker or Train & Review"
                sizes="(min-width: 1100px) 210px, 30vw"
              />
            </div>
            <div className={`${styles.phone} ${styles.phoneCenter}`}>
              <Image
                src={cardMatcherImageSrc}
                width={280}
                height={560}
                alt="Card Matcher: match English words with Spanish translations"
                sizes="(min-width: 1100px) 245px, 36vw"
              />
            </div>
          </div>
          <ul className={styles.features}>
            <FeatureCard
              mode="match"
              title="Card Matcher"
              className={styles.featureMatch}
            >
              Match words &amp; meanings in a fun way.
            </FeatureCard>
            <FeatureCard
              mode="stack"
              title="Word Stacker"
              className={styles.featureStack}
            >
              Build your vocabulary, one card at a time.
            </FeatureCard>
            <FeatureCard
              mode="review"
              title="Train & Review"
              className={styles.featureReview}
            >
              Reinforce what you learn and make it stick.
            </FeatureCard>
          </ul>
        </div>
      </div>
    </section>
  );
}

export default MarketingSpotlightSection;
