import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { redirect } from "next/navigation";

// import { Promo } from "@/components/promo";
// import { Quests } from "@/components/quests";
// import { FeedWrapper } from "@/components/feed-wrapper";
// import { UserProgress } from "@/components/user-progress";
// import { StickyWrapper } from "@/components/sticky-wrapper";

const JourneyPage = async () => {
  // if (!userProgress || !userProgress.activeCourse) {
  //   redirect("/courses");
  // }

  if (false) {
    redirect("/courses");
  }

  // const isPro = !!userSubscription?.isActive;
  const contentArray = ["ValueW", "ValueX", "ValueY", "ValueZ"];

  return (
    // <div className="h-[calc(100vh-80px)] w-full bg-violet-800">
    //   wag1 wag1
    //   <br />
    //   wag1
    // </div>

    // <div className="bg-teal-200 h-[calc(100vh-120px)] mt-[120px] w-full flex flex-col">
    <div className="bg-teal-200 h-[calc(100vh-80px)] w-full flex flex-col">
      <div className="h-[calc(37.5%-0px)] w-full bg-purple-800 flex flex-col">
        <div className="flex h-3/4  p-4 pb-2">
          <Card className="w-full h-full">
            <CardHeader>
              <CardTitle>Begin your learning journey</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Discover new wor(l)ds. Build your skills. Play your way.</p>
              <Button size="lg" variant="super">
                Play Card Matcher
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="flex h-1/4 p-4 pt-2">
          <Card className="w-full h-full">
            <CardContent>
              <p>Discover new wor(l)ds. Build your skills. Play your way.</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="h-[calc(62.5%-0px)] bg-green-800 flex flex-col gap-4 p-4">
        <h2 className="text-xl font-bold text-white">
          Choose your learning mode
        </h2>
        {/* <div className="h-5/8 min-h-0 bg-green-800">ssss</div>f */}
        <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-4">
          {Array.from({ length: contentArray.length }, (_, index) => (
            <div
              key={index}
              className="flex items-center justify-center rounded-lg bg-white"
            >
              {index + 1}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default JourneyPage;
