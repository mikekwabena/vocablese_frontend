import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { DASHBOARD_PATH } from "@/app/constants/modes-constants";

import styles from "./dashboard-rope-section.module.css";
import { SignUpButton } from "@clerk/nextjs";

export type DashboardRopeSectionProps = {
  startHref?: string;
  startLabel?: string;
  /** Maximum illustration width in pixels; reduce this for a shorter section. */
  artworkMaxWidth?: number;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function DashboardRopeSection({
  startHref = DASHBOARD_PATH,
  startLabel = "START YOUR JOURNEY",
  artworkMaxWidth = 800,
  priority = false,
  className,
  style,
}: DashboardRopeSectionProps) {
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
          src="/images/vocablese/dashboard-rope/dashboard-rope.png"
          alt=""
          width={1310}
          height={1200}
          sizes={`(min-width: ${artworkMaxWidth + 64}px) ${artworkMaxWidth}px, 100vw`}
          priority={priority}
          draggable={false}
          className={styles.artwork}
        />
      </div>

      {/* <Link href={startHref} className={styles.start}>
        {startLabel}
      </Link> */}

      <SignUpButton mode="modal">
        <button
          type="button"
          className="inline-flex cursor-pointer justify-center items-center gap-6 rounded-[14px] bg-[#ffe78e] px-6 py-4 text-[15px] font-black text-[#38216f] shadow-[0_5px_0_#cba94f] transition hover:-translate-y-0.5 hover:bg-[#ffedaa] focus-visible:outline-3 focus-visible:outline-offset-6 focus-visible:outline-[#ffe77b] active:translate-y-[3px] active:shadow-[0_2px_0_#cba94f] motion-reduce:transform-none motion-reduce:transition-none"
        >
          Start Learning
          <span aria-hidden="true">↗</span>
        </button>
      </SignUpButton>
    </section>
  );
}

export default DashboardRopeSection;
