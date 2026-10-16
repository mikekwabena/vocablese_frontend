import { Button } from "@/components/ui/button";
import {
  ClerkLoaded,
  ClerkLoading,
  Show,
  SignInButton,
  SignUpButton,
} from "@clerk/nextjs";
import { Loader } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import "./marketing.scss";

export default function Home() {
  return (
    // <div className="bg-red-400 imgContainer2">TREstser</div>
    <div className="mainPage">
      {/* <Image
        className="banner"
        src="/images/vocablese-bnnr-no_btns-lght_prp.svg"
        fill
        alt="banner"
      /> */}
      <div className="flex flex-row justify-center items-center h-screen ">
        {/* <div className="flex flex-row justify-center items-center "> */}
        {/* <div className=" flex flex-col items-center justify-left bg-amber-200 buttons-container"> */}
        <ClerkLoading>
          <Loader className="h-5 w-5 text-muted-foreground animate-spin" />
        </ClerkLoading>
        <ClerkLoaded>
          <div className=" flex flex-col items-start justify-left buttons-container">
            <h1 className="text-xl lg:text-4xl font-bold text-neutral-600 max-w-[480px] text-left">
              Effortless Language Learning App
            </h1>
            <p className=" pr-4 pt-4 pb-4">
              Welcome to our innovative language learning app! With interactive
              lessons, native speaker practice, and personalized pathways,
              fluency is within reach.
            </p>
            {/* <div className="w-75">
            <Button size="lg" variant="super" className="w-full">
              Start Learning
            </Button>
          </div>
          <div className="pt-2 w-75">
            <Button size="lg" variant="ghost" className="w-full">
              Already have an account
            </Button>
          </div> */}
            <Show when="signed-out">
              <SignUpButton mode="modal">
                <div className="w-75">
                  <Button size="lg" variant="super" className="w-full">
                    Start Learning
                  </Button>
                </div>
              </SignUpButton>
              <SignInButton mode="modal">
                <div className="pt-2 w-75">
                  <Button size="lg" variant="ghost" className="w-full">
                    I already have an account
                  </Button>
                </div>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              <div className="w-75">
                <Button size="lg" variant="super" className="w-full" asChild>
                  <Link href="/journey">Continue Learning</Link>
                </Button>
              </div>
            </Show>
          </div>
          <div className="py-12 buttons-container2">
            {/* <div className=" buttons-container2"> */}
            <Image
              src="/images/mobile preview.svg"
              height={1080}
              width={1080}
              alt="banner"
            />
          </div>
        </ClerkLoaded>
        {/* <div className="py-8 bg-amber-800">03</div> mobile preview.svg */}
      </div>
    </div>

    //  <div className="flex flex-row items-center">
    //   <div className="bg-amber-200">ssfsfs</div>
    //   <div></div>
    // </div>

    // <div className="imgContainer">
    //   <Image
    //     className="marketing-banner"
    //     src="/images/vocablese-banner.png"
    //     fill
    //     alt="banner"
    //   />
    // </div>
  );
}
