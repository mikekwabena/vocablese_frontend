import { MobileHeader } from "@/components/mobile-header";
import { Sidebar } from "@/components/sidebar";
import { Header } from "../(marketing)/Header";
import { Topbar } from "@/components/topbar";

type Props = {
  children: React.ReactNode;
};

const DictionaryLayout = ({ children }: Props) => {
  return (
    <>
      <MobileHeader />
      <Topbar className="hidden lg:flex " />
      <Sidebar className="hidden lg:flex " />
      <main className="max-lg:pt-12  lg:pt-20 h-full flex justify-end  ">
        <div className="w-full lg:pl-[288px]">{children}</div>
      </main>
    </>
  );
};

export default DictionaryLayout;
