import { MobileHeader } from "@/components/mobile-header";
import { Sidebar } from "@/components/sidebar";
import { Header } from "../(marketing)/Header";
import { Topbar } from "@/components/topbar";

type Props = {
  children: React.ReactNode;
};

const MainLayout = ({ children }: Props) => {
  const title = "Your Learning Path";
  return (
    <>
      <MobileHeader />
      <Topbar title={title} className="hidden lg:flex " />
      <Sidebar className="hidden lg:flex " />
      {/* <main className=" lg:pl-[256px] lg:pt-20 h-full  bg-orange-300"> */}
      {/* <main className="max-lg:pt-12  lg:pt-20 h-full flex justify-end  bg-orange-300"> */}
      <main className="max-lg:pt-12  lg:pt-20 h-full flex justify-end  ">
        {/* <div className="w-full lg:pl-[256px]">{children}</div> */}
        <div className="w-full lg:pl-[288px]">{children}</div>
      </main>
    </>
  );
};

export default MainLayout;
