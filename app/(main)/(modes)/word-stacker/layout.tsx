import { DashboardPageBackground } from "@/components/dashboard/dashboard-page-background";
import { LearningViewport } from "@/components/feed-wrapper";

type Props = {
  children: React.ReactNode;
};

const WordStackerLayout = ({ children }: Props) => {
  return (
    <LearningViewport>
      <DashboardPageBackground page="wordStacker" />
      {children}
    </LearningViewport>
  );
};

export default WordStackerLayout;
