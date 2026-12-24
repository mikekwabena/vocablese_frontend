import { DashboardPageBackground } from "@/components/dashboard/dashboard-page-background";

type Props = {
  children: React.ReactNode;
};

const CardMatcherLayout = ({ children }: Props) => {
  return (
    <div className="relative min-h-[calc(100dvh-var(--app-header-height))] w-full">
      <DashboardPageBackground page="cardMatcher" />
      {children}
    </div>
  );
};

export default CardMatcherLayout;
