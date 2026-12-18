"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { Search, X, Globe2, LayoutGrid, BarChart3, Tag, ChevronDown, Bookmark, Volume2, Check, Sparkles, BookOpen, Quote, Lightbulb, ArrowRight, ChevronLeft, ChevronRight, SlidersHorizontal, Clock3, Heart, Compass, Leaf, Coffee, type LucideIcon } from "lucide-react";
import { categories, getLanguage, languages, normalizeSearch, type DictionaryEntry, type LanguageId } from "@/lib/dictionary-data";
import { useDictionary } from "@/app/providers/dictionary-provider";
import styles from "./dictionary.module.css";

const PAGE_SIZE = 6;
const categoryIcons: LucideIcon[] = [Sparkles, Coffee, Heart, Compass, Leaf];

function Filter({ label, value, options, icon: Icon, onChange }: { label: string; value: string; options: { value: string; label: string }[]; icon: LucideIcon; onChange: (value: string) => void }) {
  return <label className={styles.filter}><Icon size={21} strokeWidth={1.8} /><span className={styles.filterContent}><span className={styles.filterLabel}>{label}</span><select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></span><ChevronDown className={styles.filterChevron} size={15} /></label>;
}

function usePronunciation() {
  const { announce } = useDictionary();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const update = () => setVoices(window.speechSynthesis.getVoices());
    update();
    window.speechSynthesis.addEventListener("voiceschanged", update);
    return () => { window.speechSynthesis.removeEventListener("voiceschanged", update); window.speechSynthesis.cancel(); };
  }, []);
  return (entry: DictionaryEntry, example = false) => {
    const language = getLanguage(entry.language);
    if (!("speechSynthesis" in window)) { announce("Pronunciation is not supported in this browser."); return; }
    const available = voices.length ? voices : window.speechSynthesis.getVoices();
    const voice = available.find((item) => item.lang.toLowerCase() === language.speechTag.toLowerCase()) ?? available.find((item) => item.lang.toLowerCase().split(/[-_]/)[0] === entry.language);
    if (!voice) { announce(`No ${language.name} voice is installed on this device. Try adding one in your device’s speech settings.`); return; }
    const utterance = new SpeechSynthesisUtterance(example ? entry.example : entry.word);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.8;
    utterance.onerror = (event) => { if (event.error !== "canceled" && event.error !== "interrupted") announce("Pronunciation could not play. Please try again."); };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };
}

function WordDetails({ entry, onPlay, mobile = false, onClose }: { entry: DictionaryEntry; onPlay: (entry: DictionaryEntry, example?: boolean) => void; mobile?: boolean; onClose?: () => void }) {
  const { savedIds, toggleSaved } = useDictionary();
  const language = getLanguage(entry.language);
  const saved = savedIds.includes(entry.id);
  return <>
    <div className={styles.detailEyebrow}><span><span className={styles.greenDot} /> WORD EXPLORER</span>{mobile ? <button className={styles.iconButton} aria-label="Close word details" onClick={onClose}><X size={20} /></button> : <BookOpen size={17} />}</div>
    <div className={styles.detailHeading}><span className={styles.detailFlag} role="img" aria-label={language.name}>{language.flag}</span><h2 id={mobile ? "mobile-word-heading" : "word-heading"} lang={entry.language}>{entry.word}</h2><button className={styles.audioButton} aria-label={`Pronounce ${entry.word}`} onClick={() => onPlay(entry)}><Volume2 size={22} /></button></div>
    <div className={styles.pronunciationLine}><span>{entry.pronunciation ?? entry.translation}</span><button className={`${styles.smallSave} ${saved ? styles.smallSaveActive : ""}`} aria-label={`${saved ? "Unsave" : "Save"} ${entry.word}`} aria-pressed={saved} onClick={() => toggleSaved(entry.id)}><Bookmark size={16} fill={saved ? "currentColor" : "none"} />{saved ? "Saved" : "Save"}{saved && <Check size={13} />}</button></div>
    <div className={styles.tags}><span className={styles.partTag}>{entry.partOfSpeech}</span><span className={styles.levelTag}>{entry.level}</span><span className={styles.languageTag}>{language.name}</span></div>
    <div className={styles.detailSection}><h3>Meaning</h3><span className={styles.translation}>{entry.translation}</span><p>{entry.definition}</p></div>
    <div className={styles.exampleBox}><Quote size={23} fill="currentColor" strokeWidth={0} /><div><div className={styles.exampleLabel}>In a sentence <button className={styles.audioButton} aria-label={`Listen to example for ${entry.word}`} onClick={() => onPlay(entry, true)}><Volume2 size={16} /></button></div><p lang={entry.language}>{entry.example}</p><span>{entry.exampleTranslation}</span></div></div>
    <div className={styles.detailSection}><h3>Related words & phrases</h3><div className={styles.relatedWords}>{entry.related.map((word) => <span key={word} lang={entry.language}>{word}</span>)}</div></div>
    {entry.note && <div className={styles.languageNote}><Lightbulb size={19} /><div><strong>A little language insight</strong><p>{entry.note}</p></div></div>}
    <div className={styles.saveCard}><span className={styles.saveCardIcon}><BookOpen size={26} /></span><div><h3>Make this word yours</h3><p>Save it now. Come back to it.<br />Let your vocabulary grow.</p></div><button className={styles.primaryButton} aria-pressed={saved} onClick={() => toggleSaved(entry.id)}>{saved ? <Check size={17} /> : <Bookmark size={17} />}{saved ? "Saved to your words" : "Add to my vocabulary"}</button></div>
    <div className={styles.detailFooter}><Heart size={13} /> A new word, a brighter you.</div>
  </>;
}

export function DictionaryWorkspace({ entries }: { entries: DictionaryEntry[] }) {
  const { view, setView, language, setLanguage, savedIds, toggleSaved, recentSearches, addRecentSearch, clearRecentSearches } = useDictionary();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");
  const [part, setPart] = useState("all");
  const [sort, setSort] = useState("recommended");
  const [selectedId, setSelectedId] = useState(entries[0]?.id ?? "");
  const [page, setPage] = useState(1);
  const [detailOpen, setDetailOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const onPlay = usePronunciation();

  useEffect(() => { setPage(1); setDetailOpen(false); }, [query, category, level, part, language, view]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (detailOpen && !dialog.open) dialog.showModal();
    else if (!detailOpen && dialog.open) dialog.close();
    if (!detailOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const media = window.matchMedia("(min-width: 1101px)");
    const closeOnWide = () => { if (media.matches) setDetailOpen(false); };
    media.addEventListener("change", closeOnWide);
    return () => { document.body.style.overflow = previous; media.removeEventListener("change", closeOnWide); };
  }, [detailOpen]);

  const filtered = useMemo(() => {
    const search = normalizeSearch(query);
    const matches = entries.filter((entry) =>
      (view !== "saved" || savedIds.includes(entry.id)) &&
      (language === "all" || entry.language === language) &&
      (category === "all" || entry.category === category) &&
      (level === "all" || entry.level === level) &&
      (part === "all" || entry.partOfSpeech === part) &&
      (!search || normalizeSearch(`${entry.word} ${entry.translation} ${entry.definition} ${getLanguage(entry.language).name}`).includes(search))
    );
    if (sort === "az") matches.sort((a, b) => a.word.localeCompare(b.word));
    if (sort === "za") matches.sort((a, b) => b.word.localeCompare(a.word));
    return matches;
  }, [entries, view, savedIds, language, category, level, part, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageEntries = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const selected = pageEntries.find((entry) => entry.id === selectedId) ?? pageEntries[0];
  const hasFilters = language !== "all" || category !== "all" || level !== "all" || part !== "all" || query.trim() !== "";
  const title = view === "saved" ? "Your words, your world." : view === "recent" ? "Pick up where you left off." : view === "categories" ? "A world of words awaits." : "Explore Dictionary";

  function resetFilters() { setQuery(""); setLanguage("all"); setCategory("all"); setLevel("all"); setPart("all"); setPage(1); }
  function submitSearch(event: FormEvent<HTMLFormElement>) { event.preventDefault(); addRecentSearch(query); if (view === "recent" || view === "categories") setView("explore"); setPage(1); searchRef.current?.blur(); }
  function repeatSearch(term: string) { resetFilters(); setQuery(term); addRecentSearch(term); setView("explore"); }
  function selectEntry(entry: DictionaryEntry) { setSelectedId(entry.id); if (window.matchMedia("(max-width: 1100px)").matches) setDetailOpen(true); }

  return <>
    <section className={styles.hero} aria-label="Discover your next word">
      <Image src="/images/dictionary-cockatoo-banner.png" alt="" fill className={styles.heroImage} sizes="(max-width: 760px) 100vw, 80vw" priority unoptimized />
      <div className={styles.heroContent}>
        <span className={styles.eyebrow}><Sparkles size={14} /> EVERY WORD IS A NEW ADVENTURE</span>
        <h1>{title}</h1>
        <p>Discover new words, deepen your understanding,<br className={styles.desktopBreak} /> and make the world a little more familiar.</p>
        <form className={styles.searchForm} role="search" onSubmit={submitSearch}>
          <div className={styles.searchInputWrap}><Search size={22} /><input ref={searchRef} aria-label="Search for a word or English meaning" placeholder="What word will you discover today?" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={100} autoComplete="off" />{query && <button type="button" className={styles.clearSearch} aria-label="Clear search" onClick={() => { setQuery(""); searchRef.current?.focus(); }}><X size={16} /></button>}</div>
          <button className={styles.searchButton} type="submit"><span>Search</span><ArrowRight size={18} /></button>
        </form>
      </div>
      <div className={styles.heroCaption}>A new word,<br /><span>a brighter you.</span><Sparkles size={20} /></div>
    </section>

    {view === "recent" ? <section className={styles.collectionPanel}><div className={styles.collectionHeading}><div><span className={styles.eyebrow}>YOUR DISCOVERIES</span><h2>Recent searches</h2><p>A little trail of your latest curiosities.</p></div>{recentSearches.length > 0 && <button className={styles.textButton} onClick={clearRecentSearches}>Clear history</button>}</div>{recentSearches.length ? <div className={styles.recentList}>{recentSearches.map((term) => <button key={term} onClick={() => repeatSearch(term)}><span><Clock3 size={20} />{term}</span><ArrowRight size={18} /></button>)}</div> : <div className={styles.empty}><Clock3 size={34} /><h3>Your next discovery starts here</h3><p>Search for a word and press Search to keep it in your history.</p><button className={styles.primaryButton} onClick={() => { setView("explore"); searchRef.current?.focus(); }}>Explore words <ArrowRight size={17} /></button></div>}</section>
    : view === "categories" ? <section className={styles.collectionPanel}><div className={styles.collectionHeading}><div><span className={styles.eyebrow}>FOLLOW YOUR CURIOSITY</span><h2>Explore by category</h2><p>Find the words for the things that matter to you.</p></div><LayoutGrid size={26} /></div><div className={styles.categoryGrid}>{categories.map((name, index) => { const Icon = categoryIcons[index]; const count = entries.filter((entry) => entry.category === name && (language === "all" || entry.language === language)).length; return <button className={styles.categoryCard} key={name} onClick={() => { setQuery(""); setLevel("all"); setPart("all"); setCategory(name); setView("explore"); }}><span className={styles.categoryIcon}><Icon size={27} /></span><h3>{name}</h3><span>{count} {count === 1 ? "word" : "words"} to discover</span><ArrowUpRightIcon /></button>; })}</div></section>
    : <div className={styles.workspace}>
      <section className={styles.resultsColumn} aria-label="Dictionary results">
        <div className={styles.filters}>
          <Filter label="Language" icon={Globe2} value={language} onChange={(value) => setLanguage(value as LanguageId | "all")} options={[{ value: "all", label: "All languages" }, ...languages.map((item) => ({ value: item.id, label: item.name }))]} />
          <Filter label="Category" icon={LayoutGrid} value={category} onChange={setCategory} options={[{ value: "all", label: "All categories" }, ...categories.map((name) => ({ value: name, label: name }))]} />
          <Filter label="Level" icon={BarChart3} value={level} onChange={setLevel} options={[{ value: "all", label: "All levels" }, { value: "Beginner", label: "Beginner" }, { value: "Intermediate", label: "Intermediate" }]} />
          <Filter label="Part of speech" icon={Tag} value={part} onChange={setPart} options={[{ value: "all", label: "All types" }, ...["Noun", "Verb", "Expression"].map((value) => ({ value, label: value }))]} />
        </div>

        <div className={styles.resultsPanel}>
          <div className={styles.resultsToolbar}><p role="status" aria-live="polite"><strong>{filtered.length}</strong> {view === "saved" ? "saved " : ""}{filtered.length === 1 ? "word" : "words"} {view === "saved" ? "in your collection" : "to discover"}</p><label className={styles.sortLabel}><SlidersHorizontal size={15} /><span className={styles.sortPrefix}>Sort by:</span><select aria-label="Sort words" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}><option value="recommended">Recommended</option><option value="az">A to Z</option><option value="za">Z to A</option></select><ChevronDown size={14} /></label></div>
          {hasFilters && <div className={styles.activeFilters}><span><SlidersHorizontal size={13} /> Filters applied</span><button onClick={resetFilters}>Clear all <X size={13} /></button></div>}
          <div className={styles.wordList}>
            {pageEntries.map((entry) => { const lang = getLanguage(entry.language); const saved = savedIds.includes(entry.id); const active = selected?.id === entry.id; return <article className={`${styles.wordRow} ${active ? styles.wordRowActive : ""}`} key={entry.id}>
              <button className={styles.wordSelect} onClick={() => selectEntry(entry)} aria-label={`View ${entry.word}, ${lang.name}`} aria-pressed={active}><span className={styles.flag} role="img" aria-label={lang.name}>{lang.flag}</span><span className={styles.wordIdentity}><strong lang={entry.language}>{entry.word}</strong><span>{entry.pronunciation ?? lang.name}</span></span><span className={styles.partTag}>{entry.partOfSpeech}</span><span className={styles.wordSummary}>{entry.translation}<span>{entry.definition}</span></span></button>
              <div className={styles.rowActions}><button className={styles.rowAudio} aria-label={`Pronounce ${entry.word} in results`} onClick={() => onPlay(entry)}><Volume2 size={16} /></button><button className={`${styles.bookmarkButton} ${saved ? styles.bookmarked : ""}`} aria-label={`${saved ? "Unsave" : "Save"} ${entry.word} in results`} aria-pressed={saved} onClick={() => toggleSaved(entry.id)}><Bookmark size={18} fill={saved ? "currentColor" : "none"} /></button></div>
            </article>; })}
            {!filtered.length && <div className={styles.empty}><span className={styles.emptyIcon}>{view === "saved" ? <Bookmark size={32} /> : <Search size={32} />}</span><h3>{view === "saved" && !hasFilters ? "Your collection starts with a word" : "No words found just yet"}</h3><p>{view === "saved" && !hasFilters ? "Tap the bookmark beside a word to make it part of your vocabulary." : "Try another word or adjust your filters. There is always something new to discover."}</p><button className={styles.primaryButton} onClick={() => { resetFilters(); setView("explore"); }}>{view === "saved" ? "Discover words" : "Reset filters"}<ArrowRight size={16} /></button></div>}
          </div>
          {filtered.length > 0 && <nav className={styles.pagination} aria-label="Results pages"><span>Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}</span><div><button className={styles.pageArrow} disabled={currentPage === 1} aria-label="Previous page" onClick={() => setPage(currentPage - 1)}><ChevronLeft size={16} /></button>{Array.from({ length: pageCount }, (_, index) => <button key={index} aria-label={`Page ${index + 1}`} aria-current={currentPage === index + 1 ? "page" : undefined} className={`${styles.pageButton} ${currentPage === index + 1 ? styles.currentPage : ""}`} onClick={() => setPage(index + 1)}>{index + 1}</button>)}<button className={styles.pageArrow} disabled={currentPage === pageCount} aria-label="Next page" onClick={() => setPage(currentPage + 1)}><ChevronRight size={16} /></button></div></nav>}
        </div>
        <div className={styles.resultsFoot}><Sparkles size={14} /><span>Small discoveries. A world of possibilities.</span><span className={styles.sampleLabel}>Sample dictionary · English definitions</span></div>
      </section>
      <aside className={styles.detailsPanel} aria-label="Word details" aria-labelledby={selected ? "word-heading" : undefined}>{selected ? <WordDetails entry={selected} onPlay={onPlay} /> : <div className={styles.detailPlaceholder}><BookOpen size={40} /><h2>A word worth discovering</h2><p>Select a word to explore its meaning, examples, and little language insights.</p></div>}</aside>
    </div>}
    <dialog ref={dialogRef} className={styles.mobileDetails} aria-labelledby="mobile-word-heading" onClose={() => setDetailOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setDetailOpen(false); }}>{selected && <div className={styles.mobileDetailsInner}><WordDetails entry={selected} onPlay={onPlay} mobile onClose={() => setDetailOpen(false)} /></div>}</dialog>
  </>;
}

function ArrowUpRightIcon() { return <span className={styles.categoryArrow}><ArrowRight size={18} style={{ transform: "rotate(-35deg)" }} /></span>; }
