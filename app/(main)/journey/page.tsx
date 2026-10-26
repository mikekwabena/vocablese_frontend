import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { redirect } from "next/navigation";

import { ModeItem, type ModeItemProps } from "@/components/journey/mode-item";
import { GoalItem } from "@/components/journey/goal-item";

// import { Promo } from "@/components/promo";
// import { Quests } from "@/components/quests";
// import { FeedWrapper } from "@/components/feed-wrapper";
// import { UserProgress } from "@/components/user-progress";
// import { StickyWrapper } from "@/components/sticky-wrapper";
import { Poppins } from "next/font/google";
import { JourneyHero } from "@/components/journey/journey-hero";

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

  const modes = [
    {
      label: "Explore Dictionary",
      description: "Discover meanings and save new words.",
      imageSrc: "/images/explore-dictionary.png",
      buttonLabel: "Explore words",
      buttonVariant: "primary" as const,
      href: "/dictionary",
      bgColor: "#EDF7FD",
      borderColor: "#CBE5FC",
    },
    {
      label: "Word Stacker",
      description: "Build your vocabulary, one word at a time.",
      imageSrc: "/images/word-stacker.png",
      buttonLabel: "Start stacking",
      buttonVariant: "amber" as const,
      href: "/word-stacker",
      bgColor: "#FEF7F1",
      borderColor: "#FDE9D2",
    },
    {
      label: "Train & Review",
      description: "Strengthen your memory with focused practice.",
      imageSrc: "/images/train-review.png",
      buttonLabel: "Start practice",
      buttonVariant: "secondary" as const,
      href: "/train-review",
      bgColor: "#EDFAF8",
      borderColor: "#CDF0EA",
    },
    {
      label: "Card Matcher",
      description: "Match words and menaings. Make them stick.",
      imageSrc: "/images/card-matcher.png",
      buttonLabel: "Play now",
      buttonVariant: "super" as const,
      href: "/card-matcher",
      bgColor: "#F3EAFE",
      borderColor: "#AC6EF4",
      badgeColor: "#6B2AD2",
      MainGame: true,
    },
  ] satisfies ModeItemProps[];

  return (
    // <div className="bg-teal-200 h-[calc(100vh-120px)] mt-[120px] w-full flex flex-col">
    <div className=" h-[calc(100vh-80px)] w-full flex flex-col">
      {/* <div className="h-[calc(37.5%-0px)] w-full bg-purple-800 flex flex-col "> */}
      <div className="h-[calc(37.5%-0px)] w-full flex flex-col ">
        <div className="h-3/4 p-4 pb-2 ">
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
                <Button className="w-[250px] mt-6" size="lg" variant="super">
                  Play Card Matcher
                  <ArrowRight className="h-5 w-5 stroke-2 text-white-900" />
                </Button>
              </div>
              <div className="w-[50%] flex-row flex justify-center ">
                {/* <div
                  className="relative h-[305px] [clip-path:inset(-100vmax_-100vmax_0_-100vmax)] "
                  ref={divRef}
                >
                  <Image
                    // className="relative -top-30 h-auto w-full"
                    className="relative -top-30 h-[500px] w-full"
                    src="/images/journey_cockatoo_banner.png"
                    width={400}
                    height={400}
                    alt="Mascot"
                  />
                </div> */}
                <JourneyHero />
              </div>
            </div>
          </Card>
        </div>

        {/* <div className="flex h-1/4 p-4 pt-2">
          <Card className="w-full h-full p-0">          
            <div className="flex flex-row h-[calc(100%-0px)] ">
              <div className="flex flex-col justify-center w-[33%] bg-cyan-700"></div>
              <div className="flex flex-col justify-center w-[34%] bg-orange-500"></div>
              <div className="flex flex-col justify-center w-[33%] bg-indigo-700"></div>
            </div>
          </Card>
        </div> */}
        <div className="flex h-1/4 p-4 pt-2">
          <Card className="h-full w-full justify-center rounded-xl border-[1px] border-violet-200 p-0">
            <div className="flex w-full flex-row items-center divide-x divide-violet-100 [&>div]:justify-center [&>div>div:last-child]:flex-none">
              <GoalItem
                imageSrc="/images/goal-target.png"
                header="Your first goal"
                body="Learn 5 words"
              />

              <GoalItem
                imageSrc="/images/words-learned.png"
                header="Words learned"
                body="0"
              />

              <GoalItem
                imageSrc="/images/daily-streak.png"
                header="Daily streak"
                body="Start today"
              />
            </div>
          </Card>
        </div>
      </div>

      {/* <div className="h-[calc(62.5%-0px)] bg-green-800 flex flex-col gap-4 p-4"> */}
      <div className="h-[calc(62.5%-0px)]  flex flex-col gap-4 p-4">
        {/* <h2 className="text-4xl font-bold text-white"> */}
        <h2 className="text-4xl font-bold ">How would you like to learn?</h2>
        <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-4">
          {/* {modes.map((mode) => (
            <ModeItem
              key={mode.label}
              label={mode.label}
              description={mode.description}
              imageSrc={mode.imageSrc}
              buttonLabel={mode.buttonLabel}
              buttonVariant={mode.buttonVariant}
              href={mode.href}
              bgColor={mode.bgColor}
              borderColor={mode.borderColor}
              badgeColor={mode.badgeColor}
              MainGame={mode.MainGame}
            />
          ))} */}

          {modes.map((mode) => (
            <ModeItem key={mode.label} {...mode} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default JourneyPage;
