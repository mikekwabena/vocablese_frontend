"use client";

import { useUser } from "@clerk/nextjs";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Coffee,
  Compass,
  Globe2,
  Heart,
  LayoutGrid,
  Leaf,
  Lightbulb,
  Quote,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Volume2,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import type { DictionaryView } from "@/app/providers/dictionary-provider";
import { useDictionary } from "@/app/providers/dictionary-provider";
import { LearningStatus, LearningViewport } from "@/components/feed-wrapper";
import { Button } from "@/components/ui/button";
import {
  categories,
  getLanguage,
  languages,
  normalizeSearch,
  type DictionaryEntry,
  type LanguageId,
} from "@/lib/dictionary-data";
import { cn } from "@/lib/utils";
import styles from "./dictionary.module.css";

const PAGE_SIZE = 6;
const categoryIcons: LucideIcon[] = [Sparkles, Coffee, Heart, Compass, Leaf];

/** Dictionary views shared by the top tabs and the right-hand navigation. */
const DICTIONARY_NAVIGATION: readonly {
  id: DictionaryView;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: "explore", label: "Explore Dictionary", icon: BookOpen },
  { id: "saved", label: "Saved Words", icon: Bookmark },
  { id: "recent", label: "Recent Searches", icon: Clock3 },
  { id: "categories", label: "Word Categories", icon: LayoutGrid },
];

/** Shared card, row and control classes that match the other learning sections. */
const panelClass =
  "rounded-2xl border border-[color:var(--mode-border)] bg-card shadow-sm";
const navItemClass =
  "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";
const navItemActiveClass = "bg-accent text-[color:var(--mode-action)]";
const iconButtonClass =
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[color:var(--mode-action)] transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring";

function Filter({
  label,
  value,
  options,
  icon: Icon,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  icon: LucideIcon;
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative flex min-w-0 items-center gap-2.5 rounded-xl border border-[color:var(--mode-border)] bg-card px-3 py-2.5 text-[color:var(--mode-action)] focus-within:ring-2 focus-within:ring-ring">
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="text-[0.625rem] font-bold text-muted-foreground">
          {label}
        </span>
        <select
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full cursor-pointer appearance-none truncate bg-transparent text-xs font-bold text-foreground outline-none"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </span>
      <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </label>
  );
}

function usePronunciation() {
  const { announce } = useDictionary();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const update = () => setVoices(window.speechSynthesis.getVoices());
    update();
    window.speechSynthesis.addEventListener("voiceschanged", update);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", update);
      window.speechSynthesis.cancel();
    };
  }, []);
  return (entry: DictionaryEntry, example = false) => {
    const language = getLanguage(entry.language);
    if (!("speechSynthesis" in window)) {
      announce("Pronunciation is not supported in this browser.");
      return;
    }
    const available = voices.length ? voices : window.speechSynthesis.getVoices();
    const voice =
      available.find(
        (item) => item.lang.toLowerCase() === language.speechTag.toLowerCase(),
      ) ??
      available.find(
        (item) => item.lang.toLowerCase().split(/[-_]/)[0] === entry.language,
      );
    if (!voice) {
      announce(
        `No ${language.name} voice is installed on this device. Try adding one in your device’s speech settings.`,
      );
      return;
    }
    const utterance = new SpeechSynthesisUtterance(
      example ? entry.example : entry.word,
    );
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.8;
    utterance.onerror = (event) => {
      if (event.error !== "canceled" && event.error !== "interrupted")
        announce("Pronunciation could not play. Please try again.");
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };
}
/** Full word entry shown in the right-hand column and the mobile dialog. */
function WordDetails({
  entry,
  onPlay,
  mobile = false,
  onClose,
}: {
  entry: DictionaryEntry;
  onPlay: (entry: DictionaryEntry, example?: boolean) => void;
  mobile?: boolean;
  onClose?: () => void;
}) {
  const { savedIds, toggleSaved } = useDictionary();
  const language = getLanguage(entry.language);
  const saved = savedIds.includes(entry.id);

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between text-[0.625rem] font-extrabold tracking-[0.16em] text-muted-foreground uppercase">
        <span className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-[color:var(--mode-action)]" />
          Word explorer
        </span>
        {mobile ? (
          <button
            type="button"
            className={iconButtonClass}
            aria-label="Close word details"
            onClick={onClose}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        ) : (
          <BookOpen className="size-4" aria-hidden="true" />
        )}
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`${styles.flag} text-3xl`}
          role="img"
          aria-label={language.name}
        >
          {language.flag}
        </span>
        <h2
          id={mobile ? "mobile-word-heading" : "word-heading"}
          lang={entry.language}
          className="wrap-anywhere min-w-0 text-3xl leading-tight font-black tracking-tight"
        >
          {entry.word}
        </h2>
        <button
          type="button"
          className={iconButtonClass}
          aria-label={`Pronounce ${entry.word}`}
          onClick={() => onPlay(entry)}
        >
          <Volume2 className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="pl-10 text-sm font-bold text-muted-foreground">
          {entry.pronunciation ?? entry.translation}
        </span>
        <button
          type="button"
          aria-label={`${saved ? "Unsave" : "Save"} ${entry.word}`}
          aria-pressed={saved}
          onClick={() => toggleSaved(entry.id)}
          className={cn(
            "flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[color:var(--mode-border)] px-2.5 py-1.5 text-xs font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
            saved &&
              "border-[color:var(--mode-action)] text-[color:var(--mode-action)]",
          )}
        >
          <Bookmark
            className="size-4"
            fill={saved ? "currentColor" : "none"}
            aria-hidden="true"
          />
          {saved ? "Saved" : "Save"}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[0.6875rem] font-extrabold">
        <span className="rounded-full bg-accent px-2.5 py-1 text-[color:var(--mode-action)]">
          {entry.partOfSpeech}
        </span>
        <span className="rounded-full bg-[color:var(--mode-surface)] px-2.5 py-1 text-muted-foreground">
          {entry.level}
        </span>
        <span className="rounded-full border border-[color:var(--mode-border)] px-2.5 py-1 text-muted-foreground">
          {language.name}
        </span>
      </div>

      <section className="grid gap-1">
        <h3 className="text-sm font-extrabold">Meaning</h3>
        <span className="text-sm font-bold text-[color:var(--mode-action)]">
          {entry.translation}
        </span>
        <p className="text-sm leading-7 font-semibold text-muted-foreground">
          {entry.definition}
        </p>
      </section>
      <div className="flex gap-2.5 rounded-xl bg-[color:var(--mode-surface)] p-3 text-[color:var(--mode-action)]">
        <Quote
          className="mt-0.5 size-5 shrink-0"
          fill="currentColor"
          strokeWidth={0}
          aria-hidden="true"
        />
        <div className="grid min-w-0 flex-1 gap-1">
          <div className="flex items-center justify-between text-[0.6875rem] font-extrabold text-muted-foreground">
            In a sentence
            <button
              type="button"
              className={cn(iconButtonClass, "size-6")}
              aria-label={`Listen to example for ${entry.word}`}
              onClick={() => onPlay(entry, true)}
            >
              <Volume2 className="size-4" aria-hidden="true" />
            </button>
          </div>
          <p lang={entry.language} className="text-sm font-extrabold">
            {entry.example}
          </p>
          <span className="text-xs font-semibold text-muted-foreground">
            {entry.exampleTranslation}
          </span>
        </div>
      </div>

      <section className="grid gap-2">
        <h3 className="text-sm font-extrabold">Related words &amp; phrases</h3>
        <div className="flex flex-wrap gap-1.5">
          {entry.related.map((word) => (
            <span
              key={word}
              lang={entry.language}
              className="rounded-full border border-[color:var(--mode-border)] bg-background px-2.5 py-1 text-xs font-bold text-muted-foreground"
            >
              {word}
            </span>
          ))}
        </div>
      </section>

      {entry.note && (
        <div className="flex gap-2 border-t border-dashed border-[color:var(--mode-border)] pt-3 text-amber-600 dark:text-amber-300">
          <Lightbulb className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div className="grid gap-1">
            <strong className="text-xs font-extrabold text-foreground">
              A little language insight
            </strong>
            <p className="text-xs leading-6 font-semibold text-muted-foreground">
              {entry.note}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-2.5 rounded-2xl bg-[color:var(--mode-surface)] p-4">
        <span className="flex items-center gap-2 text-[color:var(--mode-action)]">
          <BookOpen className="size-6 shrink-0" aria-hidden="true" />
          <span className="grid gap-0.5">
            <strong className="text-sm font-extrabold text-foreground">
              Make this word yours
            </strong>
            <span className="text-xs font-semibold text-muted-foreground">
              Save it now. Come back to it. Let your vocabulary grow.
            </span>
          </span>
        </span>
        <Button
          type="button"
          variant="learningAction"
          size="sm"
          className="h-auto min-h-10 w-full"
          aria-pressed={saved}
          onClick={() => toggleSaved(entry.id)}
        >
          {saved ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <Bookmark className="size-4" aria-hidden="true" />
          )}
          {saved ? "Saved to your words" : "Add to my vocabulary"}
        </Button>
      </div>

      <p className="flex items-center justify-center gap-1.5 text-[0.625rem] font-bold text-muted-foreground">
        <Heart className="size-3.5 fill-current" aria-hidden="true" />
        A new word, a brighter you.
      </p>
    </div>
  );
}
/** Public dictionary workspace in the shared learning layout. */
export function DictionaryWorkspace({ entries }: { entries: DictionaryEntry[] }) {
  const { isLoaded, isSignedIn } = useUser();
  const {
    view,
    setView,
    language,
    setLanguage,
    savedIds,
    toggleSaved,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
  } = useDictionary();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");
  const [part, setPart] = useState("all");
  const [sort, setSort] = useState("recommended");
  const [selectedId, setSelectedId] = useState(entries[0]?.id ?? "");
  const [page, setPage] = useState(1);
  const [detailOpen, setDetailOpen] = useState(false);
  const [languagesOpen, setLanguagesOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const onPlay = usePronunciation();
  /** Learning status needs the signed-in master user snapshot. */
  const signedIn = Boolean(isLoaded && isSignedIn);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (detailOpen && !dialog.open) dialog.showModal();
    else if (!detailOpen && dialog.open) dialog.close();
  }, [detailOpen]);

  const filtered = useMemo(() => {
    const search = normalizeSearch(query);
    const matches = entries.filter(
      (entry) =>
        (view !== "saved" || savedIds.includes(entry.id)) &&
        (language === "all" || entry.language === language) &&
        (category === "all" || entry.category === category) &&
        (level === "all" || entry.level === level) &&
        (part === "all" || entry.partOfSpeech === part) &&
        (!search ||
          normalizeSearch(
            `${entry.word} ${entry.translation} ${entry.definition} ${getLanguage(entry.language).name}`,
          ).includes(search)),
    );
    if (sort === "az") matches.sort((a, b) => a.word.localeCompare(b.word));
    if (sort === "za") matches.sort((a, b) => b.word.localeCompare(a.word));
    return matches;
  }, [
    entries,
    view,
    savedIds,
    language,
    category,
    level,
    part,
    query,
    sort,
  ]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageEntries = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const selected =
    pageEntries.find((entry) => entry.id === selectedId) ?? pageEntries[0];
  const hasFilters =
    language !== "all" ||
    category !== "all" ||
    level !== "all" ||
    part !== "all" ||
    query.trim() !== "";
  const title =
    view === "saved"
      ? "Your words, your world."
      : view === "recent"
        ? "Pick up where you left off."
        : view === "categories"
          ? "A world of words awaits."
          : "Explore Dictionary";

  function changeView(next: DictionaryView) {
    setView(next);
    setPage(1);
  }

  function changeLanguage(next: LanguageId | "all") {
    setLanguage(next);
    setPage(1);
    if (view === "recent" || view === "categories") setView("explore");
  }

  function resetFilters() {
    setQuery("");
    setLanguage("all");
    setCategory("all");
    setLevel("all");
    setPart("all");
    setPage(1);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    addRecentSearch(query);
    if (view === "recent" || view === "categories") setView("explore");
    setPage(1);
    searchRef.current?.blur();
  }

  function repeatSearch(term: string) {
    resetFilters();
    setQuery(term);
    addRecentSearch(term);
    setView("explore");
  }

  function selectEntry(entry: DictionaryEntry) {
    setSelectedId(entry.id);
    if (window.matchMedia("(max-width: 1279px)").matches) setDetailOpen(true);
  }
  const tabs: { id: DictionaryView; label: string; active: boolean }[] = [
    {
      id: "explore",
      label: "Dictionary",
      active: view === "explore" || view === "categories",
    },
    { id: "saved", label: "My vocabulary", active: view === "saved" },
    { id: "recent", label: "Recent searches", active: view === "recent" },
  ];

  return (
    <>
      <LearningViewport>
        <div className="mx-auto grid min-h-full w-full max-w-6xl grid-cols-1 gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)]">
          <div
            data-learning-scroll
            className="scrollbar-hide order-last flex min-w-0 flex-col gap-4 xl:order-none xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
          >
            <nav
              aria-label="Dictionary navigation"
              className={cn(panelClass, "flex flex-wrap items-center gap-1 p-1.5")}
            >
              {tabs.map(({ id, label, active }) => (
                <button
                  key={id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => changeView(id)}
                  className={cn(
                    "cursor-pointer rounded-xl px-3.5 py-2 text-sm font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                    active && "bg-accent text-[color:var(--mode-action)]",
                  )}
                >
                  {label}
                </button>
              ))}
            </nav>

            <section
              aria-label="Discover your next word"
              className="flex flex-wrap items-end justify-between gap-4"
            >
              <div className="grid min-w-0 flex-1 gap-2">
                <span className="flex items-center gap-1.5 text-[0.625rem] font-extrabold tracking-[0.16em] text-[color:var(--mode-action)] uppercase">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Every word is a new adventure
                </span>
                <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                  {title}
                </h1>
                <p className="max-w-xl text-sm leading-6 font-semibold text-muted-foreground">
                  Discover new words, deepen your understanding, and make the
                  world a little more familiar.
                </p>
                <form
                  role="search"
                  onSubmit={submitSearch}
                  className="flex w-full max-w-2xl gap-2 pt-1"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-[color:var(--mode-border)] bg-card px-3.5 focus-within:ring-2 focus-within:ring-ring">
                    <Search
                      className="size-5 shrink-0 text-[color:var(--mode-action)]"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchRef}
                      aria-label="Search for a word or English meaning"
                      placeholder="What word will you discover today?"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      maxLength={100}
                      autoComplete="off"
                      className="min-w-0 flex-1 bg-transparent py-2.5 text-sm font-bold outline-none placeholder:text-muted-foreground"
                    />
                    {query && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          setQuery("");
                          searchRef.current?.focus();
                        }}
                        className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full bg-accent text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <Button
                    type="submit"
                    variant="learningAction"
                    size="sm"
                    className="h-auto min-h-11 shrink-0 px-5"
                  >
                    Search
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </form>
              </div>
              <p className="hidden shrink-0 -rotate-6 text-center text-base leading-6 font-bold text-muted-foreground italic lg:block">
                A new word,
                <br />
                a brighter you.
                <Sparkles
                  className="ml-1 inline size-5 text-amber-500"
                  aria-hidden="true"
                />
              </p>
            </section>
            {view === "recent" ? (
              <section className={cn(panelClass, "grid gap-4 p-4 sm:p-6")}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="grid gap-1">
                    <span className="text-[0.625rem] font-extrabold tracking-[0.16em] text-muted-foreground uppercase">
                      Your discoveries
                    </span>
                    <h2 className="text-xl font-black sm:text-2xl">
                      Recent searches
                    </h2>
                    <p className="text-sm font-semibold text-muted-foreground">
                      A little trail of your latest curiosities.
                    </p>
                  </div>
                  {recentSearches.length > 0 && (
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="cursor-pointer text-sm font-bold text-[color:var(--mode-action)] hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      Clear history
                    </button>
                  )}
                </div>
                {recentSearches.length ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => repeatSearch(term)}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[color:var(--mode-border)] bg-background px-4 py-3 text-left text-sm font-extrabold transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Clock3
                            className="size-4 shrink-0 text-[color:var(--mode-action)]"
                            aria-hidden="true"
                          />
                          <span className="wrap-anywhere">{term}</span>
                        </span>
                        <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="grid justify-items-center gap-2 py-10 text-center">
                    <Clock3 className="size-8 text-muted-foreground" aria-hidden="true" />
                    <h3 className="text-lg font-black">
                      Your next discovery starts here
                    </h3>
                    <p className="max-w-sm text-sm font-semibold text-muted-foreground">
                      Search for a word and press Search to keep it in your history.
                    </p>
                    <Button
                      type="button"
                      variant="learningAction"
                      size="sm"
                      className="mt-2 h-auto min-h-10"
                      onClick={() => {
                        setView("explore");
                        searchRef.current?.focus();
                      }}
                    >
                      Explore words
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                )}
              </section>
            ) : view === "categories" ? (
              <section className={cn(panelClass, "grid gap-4 p-4 sm:p-6")}>
                <div className="grid gap-1">
                  <span className="text-[0.625rem] font-extrabold tracking-[0.16em] text-muted-foreground uppercase">
                    Follow your curiosity
                  </span>
                  <h2 className="text-xl font-black sm:text-2xl">
                    Explore by category
                  </h2>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Find the words for the things that matter to you.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {categories.map((name, index) => {
                    const Icon = categoryIcons[index];
                    const count = entries.filter(
                      (entry) =>
                        entry.category === name &&
                        (language === "all" || entry.language === language),
                    ).length;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => {
                          setQuery("");
                          setLevel("all");
                          setPart("all");
                          setCategory(name);
                          changeView("explore");
                        }}
                        className="grid cursor-pointer justify-items-start gap-1.5 rounded-2xl border border-[color:var(--mode-border)] bg-background p-4 text-left transition-colors hover:border-[color:var(--mode-action)] hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <span className="grid size-11 place-items-center rounded-xl bg-accent text-[color:var(--mode-action)]">
                          <Icon className="size-6" aria-hidden="true" />
                        </span>
                        <h3 className="pt-1 text-base font-extrabold">{name}</h3>
                        <span className="text-xs font-bold text-muted-foreground">
                          {count} {count === 1 ? "word" : "words"} to discover
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : (
              <>
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                  <Filter
                    label="Language"
                    icon={Globe2}
                    value={language}
                    onChange={(value) =>
                      changeLanguage(value as LanguageId | "all")
                    }
                    options={[
                      { value: "all", label: "All languages" },
                      ...languages.map((item) => ({
                        value: item.id,
                        label: item.name,
                      })),
                    ]}
                  />
                  <Filter
                    label="Category"
                    icon={LayoutGrid}
                    value={category}
                    onChange={(value) => {
                      setCategory(value);
                      setPage(1);
                    }}
                    options={[
                      { value: "all", label: "All categories" },
                      ...categories.map((name) => ({ value: name, label: name })),
                    ]}
                  />
                  <Filter
                    label="Level"
                    icon={BarChart3}
                    value={level}
                    onChange={(value) => {
                      setLevel(value);
                      setPage(1);
                    }}
                    options={[
                      { value: "all", label: "All levels" },
                      { value: "Beginner", label: "Beginner" },
                      { value: "Intermediate", label: "Intermediate" },
                    ]}
                  />
                  <Filter
                    label="Part of speech"
                    icon={Tag}
                    value={part}
                    onChange={(value) => {
                      setPart(value);
                      setPage(1);
                    }}
                    options={[
                      { value: "all", label: "All types" },
                      ...["Noun", "Verb", "Expression"].map((value) => ({
                        value,
                        label: value,
                      })),
                    ]}
                  />
                </div>
                <div className={cn(panelClass, "grid gap-1 p-3")}>
                  <div className="flex flex-wrap items-center justify-between gap-3 px-1 py-1">
                    <p
                      role="status"
                      aria-live="polite"
                      className="text-sm font-bold text-muted-foreground"
                    >
                      <strong className="font-extrabold text-foreground">
                        {filtered.length}
                      </strong>{" "}
                      {view === "saved" ? "saved " : ""}
                      {filtered.length === 1 ? "word" : "words"}{" "}
                      {view === "saved" ? "in your collection" : "to discover"}
                    </p>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                      <SlidersHorizontal className="size-4" aria-hidden="true" />
                      <span className="hidden sm:inline">Sort by:</span>
                      <select
                        aria-label="Sort words"
                        value={sort}
                        onChange={(event) => {
                          setSort(event.target.value);
                          setPage(1);
                        }}
                        className="cursor-pointer rounded-lg border border-[color:var(--mode-border)] bg-card px-2 py-1.5 text-xs font-bold text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <option value="recommended">Recommended</option>
                        <option value="az">A to Z</option>
                        <option value="za">Z to A</option>
                      </select>
                    </label>
                  </div>
                  {hasFilters && (
                    <div className="flex items-center justify-between gap-3 px-1 text-xs font-bold text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                        Filters applied
                      </span>
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="flex cursor-pointer items-center gap-1 text-[color:var(--mode-action)] hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        Clear all
                        <X className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                  <div className="grid gap-2 pt-1">
                    {pageEntries.map((entry) => {
                      const lang = getLanguage(entry.language);
                      const saved = savedIds.includes(entry.id);
                      const active = selected?.id === entry.id;
                      return (
                        <article
                          key={entry.id}
                          className={cn(
                            "flex items-stretch overflow-hidden rounded-xl border transition-colors",
                            active
                              ? "border-[color:var(--mode-action)] bg-accent"
                              : "border-[color:var(--mode-border)] bg-card hover:border-[color:var(--mode-action)]",
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => selectEntry(entry)}
                            aria-label={`View ${entry.word}, ${lang.name}`}
                            aria-pressed={active}
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 py-3 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ring"
                          >
                            <span
                              className={`${styles.flag} text-2xl`}
                              role="img"
                              aria-label={lang.name}
                            >
                              {lang.flag}
                            </span>
                            <span className="grid w-24 shrink-0 gap-0.5 sm:w-36">
                              <strong
                                lang={entry.language}
                                className="wrap-anywhere text-base leading-tight font-black tracking-tight sm:text-lg"
                              >
                                {entry.word}
                              </strong>
                              <span className="wrap-anywhere text-xs font-bold text-muted-foreground">
                                {entry.pronunciation ?? lang.name}
                              </span>
                            </span>
                            <span className="hidden shrink-0 rounded-full bg-accent px-2.5 py-1 text-[0.625rem] font-extrabold text-[color:var(--mode-action)] sm:inline-flex">
                              {entry.partOfSpeech}
                            </span>
                            <span className="min-w-0 flex-1 text-sm font-bold text-muted-foreground">
                              {entry.translation}
                              <span className="line-clamp-2 block text-xs font-semibold">
                                {entry.definition}
                              </span>
                            </span>
                          </button>
                          <div className="flex items-center gap-1 px-2">
                            <button
                              type="button"
                              className={cn(iconButtonClass, "size-7")}
                              aria-label={`Pronounce ${entry.word} in results`}
                              onClick={() => onPlay(entry)}
                            >
                              <Volume2 className="size-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`${saved ? "Unsave" : "Save"} ${entry.word} in results`}
                              aria-pressed={saved}
                              onClick={() => toggleSaved(entry.id)}
                              className={cn(
                                "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                                saved
                                  ? "border-[color:var(--mode-action)] bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)]"
                                  : "border-[color:var(--mode-border)] text-muted-foreground hover:bg-accent hover:text-foreground",
                              )}
                            >
                              <Bookmark
                                className="size-4"
                                fill={saved ? "currentColor" : "none"}
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                    {!filtered.length && (
                      <div className="grid justify-items-center gap-2 px-4 py-12 text-center">
                        <span className="grid size-14 place-items-center rounded-2xl bg-accent text-[color:var(--mode-action)]">
                          {view === "saved" ? (
                            <Bookmark className="size-7" aria-hidden="true" />
                          ) : (
                            <Search className="size-7" aria-hidden="true" />
                          )}
                        </span>
                        <h3 className="text-lg font-black">
                          {view === "saved" && !hasFilters
                            ? "Your collection starts with a word"
                            : "No words found just yet"}
                        </h3>
                        <p className="max-w-sm text-sm font-semibold text-muted-foreground">
                          {view === "saved" && !hasFilters
                            ? "Tap the bookmark beside a word to make it part of your vocabulary."
                            : "Try another word or adjust your filters. There is always something new to discover."}
                        </p>
                        <Button
                          type="button"
                          variant="learningAction"
                          size="sm"
                          className="mt-2 h-auto min-h-10"
                          onClick={() => {
                            resetFilters();
                            changeView("explore");
                          }}
                        >
                          {view === "saved" ? "Discover words" : "Reset filters"}
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Button>
                      </div>
                    )}
                  </div>
                  {filtered.length > 0 && (
                    <nav
                      aria-label="Results pages"
                      className="flex flex-wrap items-center justify-between gap-3 px-1 py-2 text-xs font-bold text-muted-foreground"
                    >
                      <span>
                        Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                        {Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
                        {filtered.length}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="Previous page"
                          disabled={currentPage === 1}
                          onClick={() => setPage(currentPage - 1)}
                          className="grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-40"
                        >
                          <ChevronLeft className="size-4" aria-hidden="true" />
                        </button>
                        {Array.from({ length: pageCount }, (_, index) => (
                          <button
                            key={index}
                            type="button"
                            aria-label={`Page ${index + 1}`}
                            aria-current={
                              currentPage === index + 1 ? "page" : undefined
                            }
                            onClick={() => setPage(index + 1)}
                            className={cn(
                              "grid size-7 cursor-pointer place-items-center rounded-lg text-xs font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                              currentPage === index + 1 &&
                                "bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)] hover:bg-[color:var(--mode-action)] hover:text-[color:var(--mode-action-foreground)]",
                            )}
                          >
                            {index + 1}
                          </button>
                        ))}
                        <button
                          type="button"
                          aria-label="Next page"
                          disabled={currentPage === pageCount}
                          onClick={() => setPage(currentPage + 1)}
                          className="grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-40"
                        >
                          <ChevronRight className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </nav>
                  )}
                </div>
                <p className="flex flex-wrap items-center gap-2 px-1 text-xs font-bold text-muted-foreground">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Small discoveries. A world of possibilities.
                  <span className="ml-auto">
                    Sample dictionary · English definitions
                  </span>
                </p>
              </>
            )}
          </div>
          <aside
            data-learning-scroll
            aria-label="Dictionary sidebar"
            className="scrollbar-hide flex min-w-0 flex-col gap-4 xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
          >
            {signedIn && (
              <div className={cn(panelClass, "p-3")}>
                <LearningStatus />
              </div>
            )}
            <nav
              aria-label="Explore your vocabulary"
              className={cn(panelClass, "grid gap-1 p-3")}
            >
              {DICTIONARY_NAVIGATION.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-current={view === id ? "page" : undefined}
                  onClick={() => changeView(id)}
                  className={cn(
                    navItemClass,
                    view === id && navItemActiveClass,
                  )}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1">{label}</span>
                  {id === "saved" && (
                    <span className="min-w-5 rounded-md bg-accent px-1 text-center text-xs font-extrabold">
                      {savedIds.length}
                    </span>
                  )}
                </button>
              ))}
              <div className="my-1.5 h-px bg-border" />
              <button
                type="button"
                aria-expanded={languagesOpen}
                onClick={() => setLanguagesOpen((open) => !open)}
                className={navItemClass}
              >
                <Globe2 className="size-5 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">Languages</span>
                <ChevronDown
                  className={cn(
                    "size-4 shrink-0 transition-transform",
                    languagesOpen && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>
              {languagesOpen && (
                <div className="grid gap-0.5 pb-1">
                  <button
                    type="button"
                    onClick={() => changeLanguage("all")}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                      language === "all" && navItemActiveClass,
                    )}
                  >
                    <Globe2 className="size-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 flex-1">All languages</span>
                    {language === "all" && (
                      <Check className="size-4 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {languages.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => changeLanguage(item.id)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                        language === item.id && navItemActiveClass,
                      )}
                    >
                      <span
                        className={`${styles.flag} text-lg`}
                        role="img"
                        aria-label={item.name}
                      >
                        {item.flag}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {item.name}
                      </span>
                      {language === item.id && (
                        <Check className="size-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                aria-expanded={helpOpen}
                aria-controls="dictionary-help"
                onClick={() => setHelpOpen((open) => !open)}
                className={navItemClass}
              >
                <CircleHelp className="size-5 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">Help</span>
                <ChevronDown
                  className={cn(
                    "size-4 shrink-0 transition-transform",
                    helpOpen && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>
              {helpOpen && (
                <div
                  id="dictionary-help"
                  className="grid gap-1.5 rounded-xl bg-[color:var(--mode-surface)] p-3 text-xs leading-6 font-semibold text-muted-foreground"
                >
                  <strong className="text-sm font-extrabold text-foreground">
                    A little help on your journey
                  </strong>
                  <p>
                    Search a word or its English meaning. Select a result to
                    see an example, then bookmark it to build your vocabulary.
                  </p>
                  <p>
                    Pronunciation uses voices available on your device. Saved
                    words stay in this browser.
                  </p>
                  <span className="font-bold text-[color:var(--mode-action)]">
                    24 sample words · 8 languages
                  </span>
                </div>
              )}
            </nav>
            <section
              aria-label="Word details"
              aria-labelledby={selected ? "word-heading" : undefined}
              className={cn(panelClass, "hidden p-4 xl:block")}
            >
              {selected ? (
                <WordDetails entry={selected} onPlay={onPlay} />
              ) : (
                <div className="grid justify-items-center gap-2 py-16 text-center">
                  <BookOpen
                    className="size-10 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <h2 className="text-lg font-black">
                    A word worth discovering
                  </h2>
                  <p className="max-w-xs text-sm font-semibold text-muted-foreground">
                    Select a word to explore its meaning, examples, and little
                    language insights.
                  </p>
                </div>
              )}
            </section>
          </aside>
        </div>
      </LearningViewport>
      <dialog
        ref={dialogRef}
        aria-labelledby="mobile-word-heading"
        className={cn(
          styles.mobileDetails,
          "learning-app m-auto w-[min(28rem,calc(100%-1.5rem))] rounded-2xl border border-[color:var(--mode-border)] bg-card p-0 text-foreground",
        )}
        onClose={() => setDetailOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setDetailOpen(false);
        }}
      >
        {selected && (
          <div className="p-5">
            <WordDetails
              entry={selected}
              onPlay={onPlay}
              mobile
              onClose={() => setDetailOpen(false)}
            />
          </div>
        )}
      </dialog>
    </>
  );
}











