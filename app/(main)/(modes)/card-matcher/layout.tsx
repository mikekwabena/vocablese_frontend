import { DashboardPageBackground } from "@/components/dashboard/dashboard-page-background";

type Props = {
  children: React.ReactNode;
};

const CardMatcherLayout = ({ children }: Props) => {
  return (
    <div className="relative min-h-[var(--learning-content-height)] w-full">
      <DashboardPageBackground page="cardMatcher" />
      {children}
    </div>
  );
};

export default CardMatcherLayout;
