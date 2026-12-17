import type { ENGLISH_VOCABULARY_BY_LANGUAGE } from "../constants/languages-constants";
import type { ReactNode } from "react";

export type TopBarProps = {
  className?: string;
  title: string;
  actions?: ReactNode;
};

export type ModeItemProps = {
  label: string;
  description: string;
  imageSrc: string;
  buttonLabel: string;
  href: string;
  tone: "sky" | "amber" | "teal" | "violet";
  MainGame?: boolean;
};

/** Local practice stack and vocabulary selected from the word bank. */
export type WordStackEntry = {
  wordId: string;
  meaningIds: readonly string[];
};

export type WordStack = {
  id: string;
  learnerId: string;
  name: string;
  stackSize: number;
  languages: readonly [keyof typeof ENGLISH_VOCABULARY_BY_LANGUAGE, "en"];
  entries: readonly WordStackEntry[];
};