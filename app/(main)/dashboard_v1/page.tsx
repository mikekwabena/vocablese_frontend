import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import { redirect } from "next/navigation";

import { ModeItem } from "@/components/dashboard/mode-item";
import { GoalItem } from "@/components/dashboard/goal-item";

// import { Promo } from "@/components/promo";
// import { Quests } from "@/components/quests";
// import { UserProgress } from "@/components/user-progress";
// import { StickyWrapper } from "@/components/sticky-wrapper";
import { Poppins } from "next/font/google";
import { DashboardHero } from "@/components/dashboard/dashboard-hero";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import { GAME_MODES } from "@/app/constants/modes-constants";

import Link from "next/link";
import { DashboardFeed, LearningViewport } from "@/components/feed-wrapper";

const poppins = Poppins({
  subsets: ["latin"],
  weight: "900",
  display: "swap",
});

const DashboardPage = async () => {
  const modes = GAME_MODES;

  // if (!userProgress || !userProgress.activeCourse) {
  //   redirect("/courses");
  // }

  if (false) {
    redirect("/courses");
  }
  // const isPro = !!userSubscription?.isActive;

  return (
    <LearningViewport>
      <SetPageTitle title="Dashboard v1" />
      <div className="mx-auto grid min-h-full w-full max-w-6xl grid-cols-1 gap-4 px-3 pb-4 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)]">
        <div
          data-learning-scroll
          className="scrollbar-hide flex min-h-[calc(100vh-80px)] min-w-0 flex-col xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
        >
          <div className="w-full flex flex-col shrink-0 ">
            <div className="h-[max(330px,calc((100vh-80px)*0.28125))] shrink-0 pt-4 pb-2">
              <Card className="flex h-full w-full flex-col justify-center overflow-x-clip overflow-y-visible bg-[color:var(--dashboard-hero-surface)] bg-[image:var(--dashboard-hero-image)] bg-cover bg-center bg-no-repeat pb-0">
                <div className="flex flex-row h-[calc(99%-0px)] ">
                  <div className="flex flex-col pl-8 justify-center w-[75%]">
                    <span
                      className={`${poppins.className} text-2xl tracking-tight text-foreground lg:text-4xl xl:text-6xl`}
                    >
                      Begin your learning journey
                    </span>
                    <p className="hidden pt-4 text-foreground lg:flex lg:text-xl xl:text-3xl">
                      Discover new wor(l)ds. Build your skills. Play your way.
                    </p>
                    <Button
                      className="w-[250px] mt-6"
                      size="lg"
                      variant="learningAction"
                      asChild
                    >
                      <Link href="/card-matcher">
                        Play Card Matcher
                        <ArrowRight
                          className="size-5 stroke-2"
                          aria-hidden="true"
                        />
                      </Link>
                    </Button>
                  </div>
                  <div className="w-[50%] flex-row flex justify-center ">
                    <DashboardHero />
                  </div>
                </div>
              </Card>
            </div>

            <div className="hidden lg:flex h-[max(100px,calc((100vh-80px)*0.09375))] shrink-0 pt-2 pb-4">
              <Card className="h-full w-full justify-center rounded-xl border border-border p-0">
                <div className="flex w-full flex-row items-center divide-x divide-border [&>div]:justify-center [&>div>div:last-child]:flex-none">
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

          <div className="min-h-[700px] flex flex-1 flex-col gap-4 pt-4">
            <h2 className="text-4xl font-bold ">
              How would you like to learn?
            </h2>
            <div className="grid flex-1 grid-cols-1 lg:grid-cols-2 lg:grid-rows-2 gap-4">
              {modes.map((mode) => (
                <ModeItem key={mode.label} {...mode} />
              ))}
            </div>
          </div>
        </div>
        <DashboardFeed />
      </div>
    </LearningViewport>
  );
};

export default DashboardPage;
