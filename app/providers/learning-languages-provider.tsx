"use client";

import { MAP_COURSES } from "@/app/constants/languages-map";
import { useMasterUser } from "@/app/providers/master-user-provider";

/** Expose the existing language controls using the shared user snapshot. */
export function useLearningLanguages() {
  const { masterUser, addCourse, removeCourse, selectCourse } = useMasterUser();
  const active =
    MAP_COURSES.find(
      ({ language }) => language === masterUser.preferences.selectedLanguage,
    ) ?? MAP_COURSES[0];
  const added = MAP_COURSES.filter(({ code }) =>
    masterUser.courses.some(
      ({ courseId, enrolled }) => courseId === code && enrolled,
    ),
  ).map(({ code }) => code);

  return {
    active,
    added,
    add: addCourse,
    remove: removeCourse,
    switchTo: selectCourse,
  };
}
