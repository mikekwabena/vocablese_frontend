import { MobileHeader } from "@/components/mobile-header";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";

type Props = {
  children: React.ReactNode;
};

const CardMatcherLayout = ({ children }: Props) => {
  return (
    <>
      <div className="flex flex-col bg-emerald-600">
        <main className="flex-1 flex flex-col items-center justify-center ">
          {children}
        </main>
      </div>
    </>
  );
};

export default CardMatcherLayout;
