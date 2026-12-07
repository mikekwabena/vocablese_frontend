type Props = {
  children: React.ReactNode;
};

const CardMatcherLayout = ({ children }: Props) => {
  return (
    <div className="min-h-[calc(100dvh-3rem)] w-full bg-accent/35 lg:min-h-[calc(100dvh-5rem)]">
      {children}
    </div>
  );
};

export default CardMatcherLayout;
