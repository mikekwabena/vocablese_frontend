import { Footer } from "./Footer";
import { Header } from "./Header";
import { MarketBody } from "./MarketBody";
import { MidBand } from "./MidBand";

type Props = {
  children: React.ReactNode;
};

const MarketingLayout = ({ children }: Props) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center">
        {children}
      </main>
      {/* <MidBand /> */}
      {/* <MarketBody /> */}
      <Footer />
    </div>
  );
};

export default MarketingLayout;
