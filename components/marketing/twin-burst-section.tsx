import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

import styles from "./twin-burst-section.module.css";

export type TwinBurstSectionProps = {
  /** Optional content for the clear space between the two bursts. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Enable only when this artwork appears above the fold. */
  priority?: boolean;
  /** Use an empty string if the artwork is purely decorative. */
  artworkAlt?: string;
};

export function TwinBurstSection({
  children,
  className,
  style,
  priority = false,
  artworkAlt = "Vocablese app screens with floating language tiles, stars and hearts arranged in two bursts.",
}: TwinBurstSectionProps) {
  return (
    <section
      className={[styles.section, className].filter(Boolean).join(" ")}
      style={style}
    >
      <div className={styles.stage}>
        <Image
          src="/images/vocablese/twin-bursts/twin-bursts.png"
          alt={artworkAlt}
          width={1774}
          height={600}
          sizes="100vw"
          priority={priority}
          draggable={false}
          className={styles.artwork}
        />

        {children != null && <div className={styles.content}>{children}</div>}
      </div>
    </section>
  );
}

export default TwinBurstSection;
