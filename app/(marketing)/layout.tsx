import ComingSoon from "@/components/coming-soon";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MarketBody } from "./MarketBody";
import { MidBand } from "./MidBand";
import { SubFooter } from "./SubFooter";
import MarketingSpotlightSection from "@/components/marketing/marketing-spotlight-section";
import LearningModesSection from "@/components/marketing/learning-modes-section";
import AdventureDoorwaySection from "@/components/marketing/adventure-doorway-section";
import MarketingSpotlightSectionV8 from "@/components/marketing/marketing-spotlight-section-v8";
import JourneyRopeSection from "@/components/marketing/journey-rope-section";

type Props = {
  children: React.ReactNode;
};

const MarketingLayout = ({ children }: Props) => {
  return (
    <div className="flex flex-col">
      <Header />
      {/* <ComingSoon /> */}
      <main className="flex-1 h- flex flex-col items-center justify-center ">
        {children}
      </main>
      <MidBand />
      {/* <LearningModesSection /> */}
      {/* <MarketBody /> */}
      {/* <MarketingSpotlightSection /> */}
      <MarketingSpotlightSectionV8 />

      <Footer />
      <SubFooter />
    </div>
  );
};

export default MarketingLayout;
