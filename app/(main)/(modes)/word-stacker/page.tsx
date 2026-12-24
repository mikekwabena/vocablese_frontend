"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { ChevronRight, Crown, ImageIcon, Trash2 } from "lucide-react";

import { getLocalWordBank } from "@/app/constants/game-constants";
import {
  WORD_STACKER_GROUPS,
  WORD_STACKER_LEVELS,
  type WordStackerGroup,
} from "@/app/constants/languages-constants";
import type { MapCourse } from "@/app/constants/languages-map";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import type {
  MasterUserCourse,
  WordStack,
  WordStackEntry,
} from "@/app/types/global.types";
import { useMasterUser } from "@/app/providers/master-user-provider";
import { useLearningLanguages } from "@/app/providers/learning-languages-provider";
import { DashboardPageBackground } from "@/components/dashboard/dashboard-page-background";
import { FeedWrapper } from "@/components/feed-wrapper";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import { cn } from "@/lib/utils";

/** Views, vocabulary paths, and stack entries used by the preliminary builder. */
type View = "builder" | "stacks" | "viewer";
type Level = (typeof WORD_STACKER_LEVELS)[number]["name"];
type Bank = ReturnType<typeof getLocalWordBank>;
type StackWord = {
  entry: WordStackEntry;
  en: string;
  translation: string;
  Groups: Bank[number]["Groups"];
};
type VocabularyPath = {
  level?: Level;
  group?: WordStackerGroup;
  subgroup?: WordStackerGroup;
};

const panelClass =
  "min-w-0 rounded-2xl border border-border p-4 shadow-sm ring-0";
const scrollPanelClass = "scrollbar-hide xl:min-h-0 xl:overflow-y-auto";
const tileClass =
  "relative flex min-w-0 flex-col items-center justify-center gap-2 rounded-xl border border-[color:var(--mode-border)] bg-card p-3 text-center font-extrabold hover:bg-accent enabled:hover:shadow-dashboard-card-hover motion-safe:transition-shadow motion-safe:duration-150 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:bg-muted disabled:text-muted-foreground disabled:opacity-65";

/** Resolve display words in stack order without duplicating word-bank text. */
function getStackWords(stack: WordStack | undefined, bank: Bank): StackWord[] {
  const bankById = new Map<string, Bank[number]>(
    bank.map((word) => [word.wordId, word]),
  );

  return (stack?.entries ?? []).flatMap((entry) => {
    const word = bankById.get(entry.wordId);
    const meaning = word?.meanings.find(({ id }) =>
      entry.meaningIds.includes(id),
    );
    return word && meaning
      ? [
          {
            entry,
            en: meaning.en,
            translation: meaning.translation,
            Groups: word.Groups,
          },
        ]
      : [];
  });
}

/** Include a group's own tags and its accessible descendants in the word list. */
function getVisibleGroupIds(
  group: WordStackerGroup,
  hasPremium: boolean,
): string[] {
  const children = group.subgroups ?? [];
  return [
    group.id,
    ...children
      .filter(({ premium }) => hasPremium || !premium)
      .flatMap((child) => getVisibleGroupIds(child, hasPremium)),
  ];
}

function getGroupWords(
  group: WordStackerGroup,
  words: readonly StackWord[],
  hasPremium: boolean,
): StackWord[] {
  const groupIds = new Set(getVisibleGroupIds(group, hasPremium));
  return words.filter(({ Groups }) => Groups.some((id) => groupIds.has(id)));
}

/** Keep individual vocabulary entries in a plain bilingual list. */
function WordList({
  words,
  targetLanguage,
  checked,
  loaded,
  onCheck,
  onRemove,
}: {
  words: readonly StackWord[];
  targetLanguage: WordStack["languages"][0];
  checked?: ReadonlySet<string>;
  loaded?: ReadonlySet<string>;
  onCheck?: (id: string) => void;
  onRemove?: (id: string) => void;
}) {
  if (words.length === 0) {
    return <p className="text-sm text-muted-foreground">No words yet</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {words.map(({ entry, en, translation }) => (
        <li
          key={entry.wordId}
          className="flex min-w-0 items-center justify-between gap-2 py-2"
        >
          <div className="grid min-w-0 flex-1 gap-1 wrap-anywhere sm:grid-cols-2 sm:items-baseline">
            <span lang="en" className="font-extrabold">
              {en}
            </span>
            <span lang={targetLanguage} className="text-muted-foreground">
              {translation}
            </span>
          </div>
          {onCheck && (
            <input
              type="checkbox"
              aria-label={`Select ${en}`}
              checked={Boolean(
                loaded?.has(entry.wordId) || checked?.has(entry.wordId),
              )}
              disabled={loaded?.has(entry.wordId)}
              onChange={() => onCheck(entry.wordId)}
              className="size-4 shrink-0 cursor-pointer accent-(--mode-action)"
            />
          )}
          {onRemove && (
            <button
              type="button"
              aria-label={`Remove ${en}`}
              onClick={() => onRemove(entry.wordId)}
              className="inline-grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-destructive hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Trash2 aria-hidden="true" className="size-4" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Browse the optional group levels and return directly via the breadcrumb. */
function VocabularyGrid({
  path,
  groups,
  words,
  hasPremium,
  onNavigate,
  wordsPanel,
}: {
  path: VocabularyPath;
  groups: readonly WordStackerGroup[];
  words: readonly StackWord[];
  hasPremium: boolean;
  onNavigate: (path: VocabularyPath) => void;
  wordsPanel: ReactNode;
}) {
  const { level, group, subgroup } = path;
  const showTiles = !subgroup && (!group || Boolean(group.subgroups?.length));
  const trail = [
    { label: "Levels", path: {} },
    ...(level ? [{ label: level, path: { level } }] : []),
    ...(group ? [{ label: group.name, path: { level, group } }] : []),
    ...(subgroup ? [{ label: subgroup.name, path }] : []),
  ];

  return (
    <Card className={cn(panelClass, "xl:min-h-0 xl:flex-1")}>
      <nav aria-label="Vocabulary path">
        <ol className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
          {trail.map(({ label, path: destination }, index) => (
            <li key={label} className="flex items-center gap-2">
              {index > 0 && (
                <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
              )}
              {index === trail.length - 1 ? (
                <h1 aria-current="location" className={STYLING_CLASSES.h1}>
                  {label}
                </h1>
              ) : (
                <button
                  type="button"
                  className="cursor-pointer hover:underline"
                  onClick={() => onNavigate(destination)}
                >
                  {label}
                </button>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <div
        className={cn(
          "grid min-w-0 gap-3 xl:min-h-0 xl:flex-1",
          level && showTiles && "lg:grid-cols-2",
        )}
      >
        {showTiles && (
          <div data-learning-scroll className={cn("min-w-0", scrollPanelClass)}>
            {level ? (
              <ul className="grid grid-cols-2 gap-2 sm:gap-3">
                {(group?.subgroups ?? groups).map((item) => {
                  const wordCount = getGroupWords(
                    item,
                    words,
                    hasPremium,
                  ).length;
                  const label = [
                    item.name,
                    item.premium && "Premium",
                    wordCount > 0 &&
                      `${wordCount} ${wordCount === 1 ? "word" : "words"}`,
                  ]
                    .filter(Boolean)
                    .join(", ");

                  return (
                    <li key={item.id} className="min-w-0">
                      <button
                        type="button"
                        className={cn(
                          tileClass,
                          "min-h-24 w-full pb-8 wrap-anywhere",
                        )}
                        disabled={
                          wordCount === 0 || (item.premium && !hasPremium)
                        }
                        aria-label={label}
                        onClick={() =>
                          onNavigate(
                            group
                              ? { level, group, subgroup: item }
                              : { level, group: item },
                          )
                        }
                      >
                        {item.premium && (
                          <Crown
                            aria-hidden="true"
                            className="absolute top-2 right-2 size-4"
                          />
                        )}
                        <ImageIcon
                          aria-hidden="true"
                          className="size-8 text-muted-foreground"
                        />
                        {item.name}
                        {wordCount > 0 && (
                          <span
                            aria-hidden="true"
                            className="absolute right-2 bottom-2 min-w-5 rounded-md bg-accent px-1.5 py-0.5 text-xs font-bold text-foreground tabular-nums"
                          >
                            {wordCount}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="grid grid-cols-2 gap-2 sm:gap-3">
                {WORD_STACKER_LEVELS.map(({ name, image }) => (
                  <li key={name} className="min-w-0">
                    <button
                      type="button"
                      className={cn(tileClass, "w-full")}
                      onClick={() => onNavigate({ level: name })}
                    >
                      <Image
                        src={`${image}-light.png`}
                        alt=""
                        width={128}
                        height={128}
                        sizes="(min-width: 640px) 96px, 80px"
                        className="w-20 sm:w-24 dark:hidden"
                      />
                      <Image
                        src={`${image}-dark.png`}
                        alt=""
                        width={128}
                        height={128}
                        sizes="(min-width: 640px) 96px, 80px"
                        className="hidden w-20 sm:w-24 dark:block"
                      />
                      {name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {level && wordsPanel}
      </div>
    </Card>
  );
}

export default function WordStackerPage() {
  const { active } = useLearningLanguages();
  const { masterUser } = useMasterUser();
  const courseData = masterUser.courses.find(
    ({ courseId }) => courseId === active.code,
  );
  if (!courseData) return null;
  return (
    <WordStackerSession
      key={active.code}
      course={active}
      courseData={courseData}
    />
  );
}

function WordStackerSession({
  course,
  courseData,
}: {
  course: MapCourse;
  courseData: MasterUserCourse;
}) {
  const { masterUser, createStack, updateStack, deleteStack } = useMasterUser();
  const [view, setView] = useState<View>("builder");
  const [path, setPath] = useState<VocabularyPath>({});
  const [stackId, setStackId] = useState<string>();
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());

  /** Starter vocabulary stands in for learned-word progress in this version. */
  const bank = getLocalWordBank(course.language);
  const { mainStack, customStacks: languageStacks } = courseData;
  const hasPremium = masterUser.isPremium;
  const learnedWords = getStackWords(mainStack, bank);
  const groups = WORD_STACKER_GROUPS.filter(
    ({ language }) => !language || language === course.language,
  );
  const levelWords = path.level === "Basic" ? learnedWords : [];
  const selectedGroup = path.subgroup ?? path.group;
  const visibleWords = selectedGroup
    ? getGroupWords(selectedGroup, levelWords, hasPremium)
    : levelWords;

  /** Resolve the active stack from the current language's saved choices. */
  const customStack = languageStacks.find(({ id }) => id === stackId);
  const selectedStack = stackId === mainStack.id ? mainStack : customStack;
  const savedWords = getStackWords(customStack, bank);
  const savedIds = new Set(savedWords.map(({ entry }) => entry.wordId));
  const pendingWords = learnedWords.filter(
    ({ entry }) => checked.has(entry.wordId) && !savedIds.has(entry.wordId),
  );
  const visibleStacks = [mainStack, ...languageStacks];

  /** Selections stay checked while browsing and are saved only on Load. */
  function toggleWord(id: string) {
    setChecked((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function loadWords() {
    if (!customStack || pendingWords.length === 0) return;
    updateStack(customStack.id, (stack) => {
      const existingIds = new Set(stack.entries.map(({ wordId }) => wordId));
      const additions = pendingWords
        .map(({ entry }) => entry)
        .filter(({ wordId }) => !existingIds.has(wordId));
      return { name: stack.name, entries: [...stack.entries, ...additions] };
    });
    setChecked(new Set());
  }

  function openStack(id: string) {
    setStackId(id);
    setView("viewer");
  }

  function removeSelectedStack() {
    if (!customStack) return;
    deleteStack(customStack.id);
    setStackId(undefined);
    setView("stacks");
  }

  return (
    <>
      <SetPageTitle title="Word Stacker" />
      <DashboardPageBackground page="wordStacker" />
      <div className="relative mx-auto grid min-h-full w-full max-w-6xl min-w-0 items-start gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)] xl:items-stretch">
        <aside
          data-learning-scroll
          aria-label="Word Stacker controls"
          className={cn(
            "min-w-0 xl:col-start-2 xl:row-start-1",
            scrollPanelClass,
          )}
        >
          <FeedWrapper showStatus showPremiumPromo>
            <Card className={panelClass}>
              <div
                className="grid grid-cols-2 gap-2"
                role="group"
                aria-label="Word Stacker view"
              >
                <Button
                  type="button"
                  size="sm"
                  variant={view === "builder" ? "learningAction" : "ghost"}
                  aria-pressed={view === "builder"}
                  onClick={() => setView("builder")}
                  className={cn(
                    view !== "builder" &&
                      "border border-border text-foreground hover:bg-accent",
                  )}
                >
                  Builder
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={view !== "builder" ? "learningAction" : "ghost"}
                  aria-pressed={view !== "builder"}
                  onClick={() => setView("stacks")}
                  className={cn(
                    view === "builder" &&
                      "border border-border text-foreground hover:bg-accent",
                  )}
                >
                  Stacks
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="border border-border text-foreground hover:bg-accent"
                  onClick={() => openStack(createStack(course.language))}
                >
                  New Stack
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="border border-border text-destructive hover:bg-destructive/10 disabled:pointer-events-none disabled:opacity-50"
                  disabled={!customStack}
                  onClick={removeSelectedStack}
                >
                  Delete Stack
                </Button>
              </div>
              {view === "builder" && (
                <>
                  <section
                    data-learning-scroll
                    aria-labelledby="word-stacker-current-stack"
                    className="scrollbar-hide grid max-h-48 gap-2 overflow-y-auto border-t border-border pt-3"
                  >
                    <h2
                      id="word-stacker-current-stack"
                      className="text-xl font-extrabold"
                    >
                      Your stack
                    </h2>
                    {customStack && (
                      <p className="font-bold">{customStack.name}</p>
                    )}
                    <WordList
                      words={[...savedWords, ...pendingWords]}
                      targetLanguage={course.language}
                    />
                  </section>
                </>
              )}
            </Card>
          </FeedWrapper>
        </aside>

        <div className="min-w-0 xl:col-start-1 xl:row-start-1 xl:flex xl:min-h-0 xl:flex-col">
          {view === "builder" && (
            <VocabularyGrid
              path={path}
              groups={groups}
              words={levelWords}
              hasPremium={hasPremium}
              onNavigate={setPath}
              wordsPanel={
                <Card
                  data-learning-scroll
                  className={cn(panelClass, scrollPanelClass)}
                >
                  <h2 className="text-xl font-extrabold">Words</h2>
                  <WordList
                    words={visibleWords}
                    targetLanguage={course.language}
                    checked={checked}
                    loaded={savedIds}
                    onCheck={toggleWord}
                  />
                  <Button
                    type="button"
                    variant="learningAction"
                    size="sm"
                    disabled={!customStack || pendingWords.length === 0}
                    onClick={loadWords}
                    className="self-start disabled:pointer-events-none disabled:opacity-50"
                  >
                    Load
                  </Button>
                </Card>
              }
            />
          )}

          {view === "stacks" && (
            <Card
              data-learning-scroll
              className={cn(panelClass, scrollPanelClass, "xl:flex-1")}
            >
              <h1 className={STYLING_CLASSES.h1}>Stacks</h1>
              <ul className="grid grid-cols-2 gap-3">
                {visibleStacks.map((stack) => (
                  <li key={stack.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => openStack(stack.id)}
                      className={cn(tileClass, "w-full wrap-anywhere")}
                    >
                      {stack.name.trim() || "Custom stack"}
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {view === "viewer" && selectedStack && (
            <Card
              data-learning-scroll
              className={cn(panelClass, scrollPanelClass, "xl:flex-1")}
            >
              <h1 className={STYLING_CLASSES.h1}>Stack Viewer</h1>
              {customStack ? (
                <label className="grid gap-1 font-bold">
                  Stack name
                  <input
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 focus-visible:outline-2 focus-visible:outline-ring"
                    value={customStack.name}
                    onChange={(event) => {
                      const name = event.target.value;
                      updateStack(customStack.id, (stack) => ({
                        name,
                        entries: stack.entries,
                      }));
                    }}
                  />
                </label>
              ) : (
                <p className="font-extrabold">Main</p>
              )}
              <WordList
                words={getStackWords(selectedStack, bank)}
                targetLanguage={course.language}
                onRemove={
                  customStack
                    ? (id) =>
                        updateStack(customStack.id, (stack) => ({
                          name: stack.name,
                          entries: stack.entries.filter(
                            ({ wordId }) => wordId !== id,
                          ),
                        }))
                    : undefined
                }
              />
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
