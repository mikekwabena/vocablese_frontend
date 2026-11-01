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
      <SetPageTitle
        title="Explore Dictionary"
        actions={
          <>
            <div className="gap-x-2">
              <Button variant="ghost" className="mr-10" asChild>
                <Link href="/courses">Home</Link>
              </Button>

              <Button variant="ghost" className="mr-10" asChild>
                <Link href="/review">Learn</Link>
              </Button>

              <Button variant="ghost" className="mr-10" asChild>
                <Link href="/review">Dictionary</Link>
              </Button>

              <Button variant="ghost" className="mr-10" asChild>
                <Link href="/review">Practice</Link>
              </Button>

              <Button variant="ghost" className="mr-10" asChild>
                <Link href="/review">Progress</Link>
              </Button>
            </div>
          </>
        }
      />

      <div className="h-[calc(100vh-80px)] w-full flex flex-col">
        {/* Dictionary content */}
      </div>
    </>
  );
};

export default DictionaryPage;
