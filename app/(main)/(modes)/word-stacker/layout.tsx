import { LearningViewport } from "@/components/feed-wrapper";

type Props = {
  children: React.ReactNode;
};

const WordStackerLayout = ({ children }: Props) => {
  return <LearningViewport>{children}</LearningViewport>;
};

export default WordStackerLayout;
