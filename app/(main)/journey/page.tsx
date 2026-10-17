import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { redirect } from "next/navigation";

// import { Promo } from "@/components/promo";
// import { Quests } from "@/components/quests";
// import { FeedWrapper } from "@/components/feed-wrapper";
// import { UserProgress } from "@/components/user-progress";
// import { StickyWrapper } from "@/components/sticky-wrapper";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: "900",
  display: "swap",
});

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
      <div className="h-[calc(37.5%-0px)] w-full bg-purple-800 flex flex-col ">
        <div className="h-3/4  p-4 pb-2 ">
          <Card
            className="overflow-y-visible overflow-x-clip flex flex-col justify-center w-full h-full bg-cover bg-center bg-no-repeat pb-0"
            style={{ backgroundImage: "url('/images/journery_banner_v1.png')" }}
          >
            <div className="flex flex-row h-[calc(99%-0px)] ">
              {/* <div className="flex flex-col justify-center w-[50%] bg-blue-700"> */}
              <div className="flex flex-col pl-8 justify-center w-[75%]">
                {/* <span className="text-8xl font-extrabold">
                  Begin your learning journey
                </span> */}
                <span
                  className={`${poppins.className} text-6xl tracking-tight`}
                >
                  Begin your learning journey
                </span>
                <p className="text-3xl pt-4">
                  Discover new wor(l)ds. Build your skills. Play your way.
                </p>
                <Button className="w-[20%] mt-6" size="lg" variant="super">
                  Play Card Matcher{" "}
                  <ArrowRight className="h-5 w-5 stroke-2 text-white-900" />
                </Button>
              </div>
              <div className="w-[50%] flex-row flex justify-center ">
                {/* <div className="w-[50%] bg-emerald-500"> */}
                <div className="relative h-[305px]  [clip-path:inset(-100vmax_-100vmax_0_-100vmax)]">
                  <Image
                    // className="relative -top-30 h-auto w-full"
                    className="relative -top-30 h-[500px] w-full"
                    src="/images/journey_cockatoo_banner.png"
                    width={400}
                    height={400}
                    alt="Mascot"
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex h-1/4 p-4 pt-2">
          <Card className="w-full h-full p-0">
            <div className="flex flex-row h-[calc(100%-0px)] bg-amber-900 ">
              <div className="flex flex-col justify-center w-[33%] bg-cyan-700"></div>
              <div className="flex flex-col justify-center w-[34%] bg-orange-500"></div>
              <div className="flex flex-col justify-center w-[33%] bg-indigo-700"></div>
            </div>
          </Card>
        </div>
      </div>

      <div className="h-[calc(62.5%-0px)] bg-green-800 flex flex-col gap-4 p-4">
        <h2 className="text-4xl font-bold text-white">
          How would you like to learn?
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
