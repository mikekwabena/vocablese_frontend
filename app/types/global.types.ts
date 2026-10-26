import { Button } from "@/components/ui/button";

export type TopBarProps = {
  className?: string;
  title: string;
};

export type ModeItemProps = {
  label: string;
  description: string;
  imageSrc: string;
  buttonLabel: string;
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  href: string;
  bgColor: string;
  borderColor: string;
  badgeColor?: string;
  MainGame?: boolean;
};
