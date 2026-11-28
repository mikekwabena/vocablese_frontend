import { MobileHeader } from "@/components/navigation/mobile-header";
import { Sidebar } from "@/components/navigation/sidebar";
import { Topbar } from "@/components/navigation/topbar";
import { Header } from "../(marketing)/Header";

type Props = {
  children: React.ReactNode;
};

const DictionaryLayout = ({ children }: Props) => {
  return (
    <>
      <div className="flex flex-col bg-gradient-to-r from-green-400 to-blue-500 .">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center ">
          {children}
        </main>
      </div>
    </>
  );
};

export default DictionaryLayout;
