import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import { DASHBOARD_PATH } from "@/app/constants/modes-constants";
import styles from "./adventure-doorway-section.module.css";

export type AdventureDoorwaySectionProps = {
  /** Where the Start button takes the learner. */
  startHref?: string;
  className?: string;
  /** White matches option 4; override if your page background is light. */
  headingColor?: string;
  imageSrc?: string;
};

/** Option 4: the adventure doorway, with a transparent outer background. */
export function AdventureDoorwaySection({
  startHref = DASHBOARD_PATH,
  className = "",
  headingColor = "#ffffff",
  imageSrc = "/images/vocablese/adventure/adventure-doorway-transparent.png",
}: AdventureDoorwaySectionProps) {
  const headingId = useId();

  return (
    <section
      className={`${styles.section} ${className}`}
      aria-labelledby={headingId}
    >
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className="mb-6 text-[clamp(46px,8.5vw,59px)] leading-[1.04] font-black tracking-[-2.7px] md:text-[clamp(60px,6.5vw,88px)] md:tracking-[-4px]">
            Your next adventure
            <br />
            <p className=" text-[#8250DB]">
              begins with a <span className="text-[#ffe789]">word.</span>
            </p>
          </h1>
          {/* <h2
            id={headingId}
            className={styles.heading}
            style={{ color: headingColor }}
          >
            <span>Your next adventure</span>
            <span>
              begins with a <span className={styles.highlight}>word.</span>
            </span>
          </h2> */}
        </header>

        <div className={styles.scene}>
          <Image
            src={imageSrc}
            alt="A winding golden path leads to the first step of an adventure, through a glowing purple doorway at sunrise."
            width={1857}
            height={847}
            sizes="(min-width: 1600px) 1600px, 100vw"
            className={styles.artwork}
          />
          <Link
            href={startHref}
            className={`cursor-pointer ${styles.startButton}`}
          >
            Start
          </Link>
        </div>
      </div>
    </section>
  );
}

export default AdventureDoorwaySection;
