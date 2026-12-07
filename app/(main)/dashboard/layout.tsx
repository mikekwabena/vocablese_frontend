// import { Footer } from "./Footer";
// import { Header } from "./Header";
// import { MarketBody } from "./MarketBody";
// import { MidBand } from "./MidBand";

type Props = {
  children: React.ReactNode;
};

const DashboardLayout = ({ children }: Props) => {
  return (
    <div className="flex flex-col">
      <main className="flex-1 flex flex-col items-center justify-center bg-background">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
