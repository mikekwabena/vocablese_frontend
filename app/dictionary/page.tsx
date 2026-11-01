import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import Image from "next/image";
import { redirect } from "next/navigation";

import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import Link from "next/link";
import { BackButton } from "@/components/back-button";

const DictionaryPage = async () => {
  // Keep any server-side data fetching and redirects here.
  // if (!userProgress || !userProgress.activeCourse) {
  //   redirect("/courses");
  // }

  if (false) {
    redirect("/courses");
  }

  // const isPro = !!userSubscription?.isActive;

  return (
    <>
      <div className="h-[calc(100vh-80px)] w-full flex flex-col">
        {/* Dictionary content */}
      </div>
    </>
  );
};

export default DictionaryPage;
