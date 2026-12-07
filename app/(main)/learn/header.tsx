import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type Props = {
  title: string;
};

export const Header = ({ title }: Props) => {
  return (
    <div
      className="sticky top-0 mb-5 flex items-center justify-between border-b-2 border-border bg-card pb-3 text-card-foreground lg:z-50 lg:mt-[-28px] lg:pt-[28px]"
    >
      <Link href="/courses">
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft className="size-5 stroke-2" />
        </Button>
      </Link>
      <h1 className="font-bold text-lg">{title}</h1>
      <div />
    </div>
  );
};
