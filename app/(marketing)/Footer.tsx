import { Button } from "@/components/ui/button";
import Image from "next/image";

export const Footer = () => {
  return (
    // <footer className="hidden lg:block h-18 w-full border-t-2 boreder-slate-200 p-0 bg-[#200162]">
    // <footer className="hidden lg:block h-100 w-full border-t-0 boreder-slate-200 p-0 bg-gradient-to-t from-[#DCD8FC] to-[#200162] ">
    // <footer className="hidden lg:block h-100 w-full border-t-0 boreder-slate-200 p-0 bg-gradient-to-t from-[#5347a3] to-[#200162] ">
    <footer className="hidden lg:block h-100 w-full border-t-0 boreder-slate-200 p-0 bg-[#200162] ">
      <div className="max-w-screen-lg mx-auto flex pt-10 justify-evenly h-full">
        <div className="flex flex-row w-full ">
          <div className="flex w-1/4  justify-center">
            <div className="flex flex-col gap-y-2">
              <h2 className="text-white pb-2 text-xl font-bold">About us</h2>
              <p className="font-bold text-[#DCD8FC]">Mission</p>
              <p className="font-bold text-[#DCD8FC]">Team</p>
              <p className="font-bold text-[#DCD8FC]">Contact us</p>
            </div>
          </div>
          <div className="flex w-1/4  justify-center">
            <div className="flex flex-col gap-y-2">
              <h2 className="text-white pb-2 text-xl font-bold">Products</h2>
              <p className="font-bold text-[#DCD8FC]">Blog</p>
              <p className="font-bold text-[#DCD8FC]">Podcast</p>
              <p className="font-bold text-[#DCD8FC]">Articles</p>
              <p className="font-bold text-[#DCD8FC]">African Tutors</p>
            </div>
          </div>
          <div className="flex w-1/4  justify-center">
            <div className="flex flex-col gap-y-2">
              <h2 className="text-white pb-2 text-xl font-bold">
                {" "}
                Help and support
              </h2>
              <p className="font-bold text-[#DCD8FC]">Vocablese FAQs</p>
            </div>
          </div>
          <div className="flex w-1/4  justify-center">
            <div className="flex flex-col gap-y-2 ">
              <h2 className="text-white pb-2 text-xl font-bold">
                Privacy and terms
              </h2>
              <p className="font-bold text-[#DCD8FC]">Community guidelines</p>
              <p className="font-bold text-[#DCD8FC]">Terms</p>
              <p className="font-bold text-[#DCD8FC]">Privacy</p>
              <h2 className="pt-2 pb-2 text-white text-xl font-bold">
                Socials
              </h2>
              <p className="font-bold text-[#DCD8FC]">Instagram</p>
              <p className="font-bold text-[#DCD8FC]">TickTok</p>
              <p className="font-bold text-[#DCD8FC]">Twitter</p>
              <p className="font-bold text-[#DCD8FC]">Youtube</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
