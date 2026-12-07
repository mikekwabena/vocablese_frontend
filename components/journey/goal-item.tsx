import Image from "next/image";

type GoalItemProps = {
  imageSrc: string;
  header: string;
  body: string;
};

export const GoalItem = ({ imageSrc, header, body }: GoalItemProps) => {
  return (
    <div className="flex min-w-0 flex-1 flex-row items-center gap-4 px-6 py-3">
      <div className="relative aspect-square w-16 shrink-0">
        <Image
          src={imageSrc}
          alt=""
          fill
          sizes="64px"
          className="object-contain"
        />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-medium text-muted-foreground">{header}</h3>
        <p className="mt-1 text-xl font-bold text-card-foreground">{body}</p>
      </div>
    </div>
  );
};
