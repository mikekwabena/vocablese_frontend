"use client";

import {
  DEFAULT_LEARNING_COURSE,
  MAP_COURSES,
} from "@/app/constants/languages-map";
import { LEARNED_WORDS_TO_UNLOCK_MODES } from "@/app/constants/modes-constants";
import { useMasterUser } from "@/app/providers/master-user-provider";

/** Expose the existing language controls using the shared user snapshot. */
export function useLearningLanguages() {
  const { masterUser, devControls, addCourse, removeCourse, selectCourse } =
    useMasterUser();
  const active =
    MAP_COURSES.find(
      ({ language }) => language === masterUser.preferences.selectedLanguage,
    ) ??
    MAP_COURSES.find(({ code }) => code === DEFAULT_LEARNING_COURSE) ??
    MAP_COURSES[0];
  const added = MAP_COURSES.filter(({ code }) =>
    masterUser.courses.some(
      ({ courseId, enrolled }) => courseId === code && enrolled,
    ),
  ).map(({ code }) => code);

  /** Count unique learned words from the active language?s main stack. */
  const entries = masterUser.courses.find(
    ({ courseId }) => courseId === active.code,
  )?.mainStack.entries;
  const hasModeVocabulary =
    new Set(entries?.map(({ wordId }) => wordId)).size >=
    LEARNED_WORDS_TO_UNLOCK_MODES;

  return {
    active,
    vocabularyModesAvailable:
      hasModeVocabulary || Boolean(devControls?.dashboardModesUnlocked),
    added,
    add: addCourse,
    remove: removeCourse,
    switchTo: selectCourse,
  };
}
