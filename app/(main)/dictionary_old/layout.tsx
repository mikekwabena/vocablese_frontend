import { MobileHeader } from "@/components/navigation/mobile-header";
import { Sidebar } from "@/components/navigation/sidebar";
import { Topbar } from "@/components/navigation/topbar";

type Props = {
  children: React.ReactNode;
};

const DictionaryLayout = ({ children }: Props) => {
  return (
    <>
      <div className="flex flex-col bg-gradient-to-r from-green-400 to-blue-500 .">
        <main className="flex-1 flex flex-col items-center justify-center ">
          {children}
        </main>
      </div>
    </>
  );
};

export default DictionaryLayout;
