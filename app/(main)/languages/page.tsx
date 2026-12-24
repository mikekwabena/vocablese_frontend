"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import {
  MAP_CONTINENT_VIEWS,
  MAP_CONTINENTS,
  MAP_COURSES,
  WORLD_MAP_COUNTRIES,
  type MapContinent,
} from "@/app/constants/languages-map";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { FeedWrapper, LearningViewport } from "@/components/feed-wrapper";
import { Button } from "@/components/ui/button";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import { cn } from "@/lib/utils";

/** Shared map styling for regions that offer courses. */
const selectableRegionClass =
  "cursor-pointer fill-[color:var(--mode-action)] hover:fill-violet-800 focus-visible:fill-violet-800 focus-visible:stroke-foreground dark:hover:fill-violet-200 dark:focus-visible:fill-violet-200";

/** Shared map keyboard activation for selectable regions. */
function activateWithKeyboard(
  event: KeyboardEvent<SVGGElement>,
  select: () => void,
) {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  select();
}

export default function LanguagesPage() {
  const { active, added, add, remove, switchTo } = useLearningLanguages();
  const [continent, setContinent] = useState<MapContinent | "">("");
  const [country, setCountry] = useState("");
  const regionSelect = useRef<HTMLSelectElement>(null);
  const regionalCourses = MAP_COURSES.filter(
    (course) => !continent || course.continent === continent,
  );
  const visibleCourses = regionalCourses.filter(
    (course) => !country || course.code === country,
  );
  const viewBox = continent ? MAP_CONTINENT_VIEWS[continent] : undefined;

  /** Both map shapes and form controls update the same course filter. */
  function selectContinent(value: MapContinent | "") {
    setContinent(value);
    setCountry("");
  }

  function openContinent(value: MapContinent) {
    selectContinent(value);
    regionSelect.current?.focus();
  }

  const courseList = (
    <section
      aria-labelledby="map-course-list"
      className="rounded-2xl border border-border bg-card p-4 shadow-sm"
    >
      <h2 id="map-course-list" className="text-xl font-black">
        {visibleCourses.length === 1 ? "Language course" : "Language courses"}
      </h2>
      <ul className="mt-3 grid gap-2">
        {visibleCourses.map((course) => {
          const isActive = course.code === active.code;
          const isAdded = added.includes(course.code);
          return (
            <li
              key={course.code}
              className="grid items-center gap-2 rounded-xl border border-border p-2 min-[360px]:grid-cols-[minmax(0,1fr)_auto] sm:px-3"
            >
              <span className="font-extrabold">{course.label}</span>
              <div className="grid grid-cols-[minmax(7.5rem,1fr)_auto] items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="gap-2 border border-[color:var(--mode-border)] bg-accent text-foreground hover:bg-background disabled:pointer-events-none disabled:opacity-65"
                  disabled={isActive}
                  aria-label={
                    isActive
                      ? course.label + ", current language"
                      : (isAdded ? "Switch to " : "Add ") + course.label
                  }
                  onClick={() =>
                    isAdded ? switchTo(course.code) : add(course.code)
                  }
                >
                  {isActive ? "Current language" : isAdded ? "Switch" : "Add"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="border border-border bg-card text-muted-foreground hover:bg-accent hover:text-destructive disabled:pointer-events-none disabled:opacity-50"
                  disabled={!isAdded || added.length === 1}
                  aria-label={"Remove " + course.label}
                  aria-describedby={
                    isAdded && added.length === 1
                      ? "last-learning-language"
                      : undefined
                  }
                  onClick={() => remove(course.code)}
                >
                  Remove
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <p id="last-learning-language" className="sr-only">
        Keep at least one learning language.
      </p>
      <p role="status" className="sr-only">
        Current language is {active.label}.
      </p>
    </section>
  );

  return (
    <LearningViewport>
      <SetPageTitle title="Languages" />
      <div className="mx-auto grid min-h-full w-full max-w-6xl grid-cols-1 gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)]">
        <section
          aria-label="Languages map"
          data-learning-scroll
          className="scrollbar-hide min-w-0 overflow-hidden rounded-3xl border border-border bg-card shadow-sm xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
        >
          <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-bold">
              Continent
              <select
                ref={regionSelect}
                value={continent}
                onChange={(event) => {
                  const value = MAP_CONTINENTS.find(
                    (region) => region === event.target.value,
                  );
                  selectContinent(value ?? "");
                }}
                className="h-10 w-full rounded-xl border border-border bg-card px-3 text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">World</option>
                {MAP_CONTINENTS.map((region) => (
                  <option key={region} disabled={!MAP_CONTINENT_VIEWS[region]}>
                    {region}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-bold">
              Country
              <select
                value={country}
                disabled={!continent}
                onChange={(event) => setCountry(event.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-card px-3 text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-65"
              >
                <option value="">
                  {continent
                    ? "All countries with courses"
                    : "Select a continent first"}
                </option>
                {regionalCourses.map((course) => (
                  <option key={course.code} value={course.code}>
                    {course.country}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <svg
            viewBox={viewBox ?? "0 0 900 360"}
            role="group"
            aria-label={
              continent ? continent + " course map" : "World course map"
            }
            className="block aspect-[5/3] w-full overflow-hidden bg-background fill-slate-500 stroke-background sm:aspect-[5/2]"
          >
            {continent
              ? WORLD_MAP_COUNTRIES.map(([code, , path]) => {
                  const course = regionalCourses.find(
                    (item) => item.code === code,
                  );
                  const selected = code === country;
                  return (
                    <g
                      key={code}
                      role={course ? "button" : undefined}
                      tabIndex={course ? 0 : undefined}
                      aria-label={course?.country}
                      aria-pressed={course ? selected : undefined}
                      onClick={course ? () => setCountry(code) : undefined}
                      onKeyDown={
                        course
                          ? (event) =>
                              activateWithKeyboard(event, () =>
                                setCountry(code),
                              )
                          : undefined
                      }
                      className={cn(
                        course && "outline-none",
                        course && selectableRegionClass,
                        selected &&
                          "fill-violet-950 stroke-foreground dark:fill-violet-100",
                      )}
                    >
                      <path
                        d={path}
                        fillRule="evenodd"
                        vectorEffect="non-scaling-stroke"
                        strokeWidth={0.7}
                      />
                    </g>
                  );
                })
              : MAP_CONTINENTS.map((region) => {
                  const enabled = Boolean(MAP_CONTINENT_VIEWS[region]);
                  return (
                    <g
                      key={region}
                      role={enabled ? "button" : undefined}
                      tabIndex={enabled ? 0 : undefined}
                      aria-label={enabled ? region : undefined}
                      onClick={
                        enabled ? () => openContinent(region) : undefined
                      }
                      onKeyDown={
                        enabled
                          ? (event) =>
                              activateWithKeyboard(event, () =>
                                openContinent(region),
                              )
                          : undefined
                      }
                      className={cn(
                        enabled && "outline-none",
                        enabled && selectableRegionClass,
                      )}
                    >
                      {WORLD_MAP_COUNTRIES.filter(
                        ([, group]) => group === region,
                      ).map(([code, , path]) => (
                        <path
                          key={code}
                          d={path}
                          fillRule="evenodd"
                          vectorEffect="non-scaling-stroke"
                          strokeWidth={0.7}
                        />
                      ))}
                    </g>
                  );
                })}
          </svg>
        </section>
        <aside
          aria-label="Languages feedback"
          data-learning-scroll
          className="min-w-0 xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
        >
          <FeedWrapper showStatus>{courseList}</FeedWrapper>
        </aside>
      </div>
    </LearningViewport>
  );
}
