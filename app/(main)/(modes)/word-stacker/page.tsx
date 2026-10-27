import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import Image from "next/image";
import { redirect } from "next/navigation";

const WordStackerPage = async () => {
  // if (!userProgress || !userProgress.activeCourse) {
  //   redirect("/courses");
  // }

  if (false) {
    redirect("/courses");
  }

  // const isPro = !!userSubscription?.isActive;

  return (
    <>
      <SetPageTitle title="Word Stacker" />

      <div className="h-[calc(100vh-80px)] w-full flex flex-col">
        {/* Word Stacker content */}
      </div>
    </>
  );
};

export default WordStackerPage;
