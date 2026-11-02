import Image from "next/image";
import { useId } from "react";
import styles from "./learning-modes-section.module.css";

export type LearningModeId =
  | "dictionary"
  | "card-matcher"
  | "word-stacker"
  | "practice-review";

export type LearningModesSectionProps = {
  title?: string;
  subtitle?: string;
  /** Set each card's destination to your actual app route. */
  links?: Partial<Record<LearningModeId, string>>;
  className?: string;
};

const modes: {
  id: LearningModeId;
  title: string;
  description: string;
  image: string;
}[] = [
  {
    id: "dictionary",
    title: "Explore Dictionary",
    description: "Look up words, hear pronunciations and save your favourites.",
    image: "explore-dictionary.svg",
  },
  {
    id: "card-matcher",
    title: "Card Matcher",
    description: "Match words and meanings with interactive games.",
    image: "card-matcher.svg",
  },
  {
    id: "word-stacker",
    title: "Word Stacker",
    description: "Build sentences and vocabulary step by step.",
    image: "word-stacker.svg",
  },
  {
    id: "practice-review",
    title: "Practice & Review",
    description:
      "Reinforce what you’ve learnt with fun, personalized practice.",
    image: "practice-review.svg",
  },
];

export function LearningModesSection({
  title = "Discover your way to learn",
  // subtitle = "A little curiosity. A little practice. A world of possibilities.",
  subtitle = "",
  links = {},
  className = "text-red",
}: LearningModesSectionProps) {
  const headingId = useId();

  return (
    <div>
      <section
        className={`flex item-center ${styles.section} ${className}`}
        aria-labelledby={headingId}
      >
        <div className={`my-auto  ${styles.container}`}>
          <header className={styles.header}>
            <h2 id={headingId} className={styles.heading}>
              {title}
            </h2>
            <p className={styles.subtitle}>{subtitle}</p>
          </header>

          <ul className={styles.grid}>
            {modes.map((mode) => {
              const href = links[mode.id];
              const content = (
                <>
                  <div className={styles.artwork}>
                    <Image
                      src={`/images/vocablese/learning-modes/${mode.image}`}
                      alt=""
                      width={160}
                      height={112}
                      sizes="160px"
                      className={styles.image}
                    />
                  </div>
                  <h3 className={styles.cardTitle}>{mode.title}</h3>
                  <p className={styles.description}>{mode.description}</p>
                </>
              );

              return (
                <li className={styles.item} key={mode.id}>
                  {href ? (
                    <a href={href} className={styles.card}>
                      {content}
                    </a>
                  ) : (
                    <article className={styles.card}>{content}</article>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default LearningModesSection;
