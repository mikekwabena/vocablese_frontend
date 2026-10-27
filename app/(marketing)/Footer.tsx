import { Button } from "@/components/ui/button";
import Image from "next/image";

export const Footer = () => {
  return (
    <footer className="hidden lg:block h-18 w-full border-t-2 boreder-slate-200 p-2">
      <div className="max-w-screen-lg mx-auto flex items-center justify-evenly h-full">
        {/* <Button size="lg" variant="ghost" className="w-full"> */}
        <Button size="lg" variant="ghost">
          <Image
            src="/images/flags/ng.svg"
            alt="Nigeria"
            height={32}
            width={40}
            className="mr-4 rounded-md"
          />
          Yoruba
        </Button>
        <Button size="lg" variant="ghost">
          <Image
            src="/images/flags/mw.svg"
            alt="Chichewa"
            height={32}
            width={40}
            className="mr-4 rounded-md"
          />
          Chichewa
        </Button>
        <Button size="lg" variant="ghost">
          <Image
            src="/images/flags/ke.svg"
            alt="Swahili"
            height={32}
            width={40}
            className="mr-4 rounded-md"
          />
          Swahili
        </Button>
        <Button size="lg" variant="ghost">
          <Image
            src="/images/flags/gh.svg"
            alt="Twi"
            height={32}
            width={40}
            className="mr-4 rounded-md"
          />
          Twi
        </Button>
        <Button size="lg" variant="ghost">
          <Image
            src="/images/flags/es.svg"
            alt="Spanish"
            height={32}
            width={40}
            className="mr-4 rounded-md"
          />
          Spanish
        </Button>
      </div>
    </footer>
  );
};
