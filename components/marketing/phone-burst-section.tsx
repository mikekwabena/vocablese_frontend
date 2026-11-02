import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

import styles from "./phone-burst-section.module.css";

export type PhoneBurstSectionProps = {
  /** Optional content in the open space above the centre phone. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Set to true if the section is above the fold. */
  priority?: boolean;
  /** Use an empty string when the illustration is purely decorative. */
  artworkAlt?: string;
};

export function PhoneBurstSection({
  children,
  className,
  style,
  priority = false,
  artworkAlt = "Five lavender Vocablese phones showing language-learning activities, surrounded by floating letter tiles, stars and hearts.",
}: PhoneBurstSectionProps) {
  return (
    <section
      className={[styles.section, className].filter(Boolean).join(" ")}
      style={style}
    >
      <div className={`${styles.stage}`}>
        <h1 className="flex justify-center  mb-6 text-[clamp(46px,8.5vw,59px)] leading-[1.04] font-black tracking-[-2.7px] md:text-[clamp(60px,6.5vw,88px)] md:tracking-[-4px]">
          Your next adventure
          <br />
          <p className="flex justify-center  text-[#8250DB]">
            begins with a <span className="text-[#ffe789]">word.</span>
          </p>
        </h1>
        <Image
          src="/images/vocablese/phone-burst/phone-burst.png"
          alt={artworkAlt}
          width={1774}
          height={887}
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

export default PhoneBurstSection;
