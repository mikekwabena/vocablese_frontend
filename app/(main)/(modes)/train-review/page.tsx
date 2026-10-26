import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import Image from "next/image";
import { redirect } from "next/navigation";

const TrainReviewPage = async () => {
  // if (!userProgress || !userProgress.activeCourse) {
  //   redirect("/courses");
  // }

  if (false) {
    redirect("/courses");
  }

  // const isPro = !!userSubscription?.isActive;

  return (
    // <div className="">Dictionary</div>
    <div className=" h-[calc(100vh-80px)] w-full flex flex-col text-white">
      Train Review
    </div>
  );
};

export default TrainReviewPage;
