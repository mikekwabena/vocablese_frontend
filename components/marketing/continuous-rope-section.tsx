import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { DASHBOARD_PATH } from "@/app/constants/modes-constants";

import styles from "./continuous-rope-section.module.css";

export type ContinuousRopeSectionProps = {
  startHref?: string;
  startLabel?: string;
  /** Maximum illustration width in pixels; reduce this for a shorter section. */
  artworkMaxWidth?: number;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function ContinuousRopeSection({
  startHref = DASHBOARD_PATH,
  startLabel = "START YOUR JOURNEY",
  artworkMaxWidth = 800,
  priority = false,
  className,
  style,
}: ContinuousRopeSectionProps) {
  return (
    <section
      className={[styles.section, className].filter(Boolean).join(" ")}
      style={style}
    >
      <h2 className={styles.heading}>
        <span className={styles.firstLine}>Your next adventure</span>{" "}
        <span className={styles.secondLine}>
          <span className={styles.before}>begins</span>{" "}
          <span className={styles.with}>with</span>{" "}
          <span className={styles.after}>
            a <span className={styles.word}>word.</span>
          </span>
        </span>
      </h2>

      <div className={styles.scene} style={{ maxWidth: artworkMaxWidth }}>
        <Image
          src="/images/vocablese/continuous-rope/continuous-rope_new.png"
          alt=""
          width={1322}
          height={1190}
          sizes={`(min-width: ${artworkMaxWidth + 64}px) ${artworkMaxWidth}px, 100vw`}
          priority={priority}
          draggable={false}
          className={styles.artwork}
        />
      </div>

      <Link href={startHref} className={styles.start}>
        {startLabel}
      </Link>
    </section>
  );
}

export default ContinuousRopeSection;
