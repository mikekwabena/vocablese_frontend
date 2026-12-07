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
