import { Button } from "@/components/ui/button";
import { ReactNode } from "react";

export type TopBarProps = {
  className?: string;
  title: string;
  actions?: ReactNode;
};

export type ModeItemProps = {
  label: string;
  description: string;
  imageSrc: string;
  imageBkgrnd?: string;
  buttonLabel: string;
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  href: string;
  bgColor: string;
  borderColor: string;
  badgeColor?: string;
  MainGame?: boolean;
};
