import { Button } from "@/components/ui/button";
import {
  ClerkLoaded,
  ClerkLoading,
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
    <div className="imgContainer2">
      <Image
        className="banner"
        src="/images/vocablese-banner.png"
        fill
        alt="banner"
      />
    </div>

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
