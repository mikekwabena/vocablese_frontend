import {
  ClerkLoaded,
  ClerkLoading,
  Show,
  SignInButton,
  UserButton,
} from "@clerk/nextjs";
import Image from "next/image";
import { Loader } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Header = () => {
  return (
    <header className="h-20 w-full border-b-2 border-slate-200 px-4">
      <div className="lg:max-w-screen-lg mx-auto flex items-center justify-between h-full">
        <div className="pt-8 pl-4 pb-7 flex items-center gap-x-3">
          {/* src="/images/voca-head-prp.svg" */}
          <button>
            <Image
              src="/images/vocablese-logo2.svg"
              width={250}
              height={60}
              alt="Mascot"
            />
          </button>
          {/* <h1 className="text-2xl font-extrabold text-green-600 tracking-wide">
            Vocablese
          </h1> */}
        </div>
        <ClerkLoading>
          <Loader className="h-5 w-5 text-muted-foreground animate-spin" />
        </ClerkLoading>
        <ClerkLoaded>
          <UserButton />
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button size="lg" variant="ghost">
                Login
              </Button>
            </SignInButton>
          </Show>
        </ClerkLoaded>
      </div>
    </header>
  );
};
