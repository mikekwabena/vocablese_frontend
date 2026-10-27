import { Footer } from "./Footer";
import { Header } from "./Header";
import { MarketBody } from "./MarketBody";
import { MidBand } from "./MidBand";

type Props = {
  children: React.ReactNode;
};

const MarketingLayout = ({ children }: Props) => {
  return (
    <div className="flex flex-col">
      <Header />
      <main className="flex-1 h- flex flex-col items-center justify-center bg-red-600">
        {children}
      </main>
      <MidBand />
      <MarketBody />
      <Footer />
    </div>
  );
};

export default MarketingLayout;
