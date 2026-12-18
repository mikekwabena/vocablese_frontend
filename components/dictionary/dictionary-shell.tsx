"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { BookOpen, Bookmark, Clock3, LayoutGrid, Globe2, Sparkles, ChevronDown, Menu, X, CircleHelp, ArrowUpRight, Check, type LucideIcon } from "lucide-react";
import { languages } from "@/lib/dictionary-data";
import { useDictionary, type DictionaryView } from "@/app/providers/dictionary-provider";
import styles from "./dictionary.module.css";

const navigation: { id: DictionaryView; label: string; icon: LucideIcon }[] = [
  { id: "explore", label: "Explore Dictionary", icon: BookOpen },
  { id: "saved", label: "Saved Words", icon: Bookmark },
  { id: "recent", label: "Recent Searches", icon: Clock3 },
  { id: "categories", label: "Word Categories", icon: LayoutGrid },
];

export function DictionaryShell({ children }: { children: ReactNode }) {
  const { view, setView, language, setLanguage, savedIds, mobileMenuOpen, setMobileMenuOpen, notice } = useDictionary();
  const [allLanguages, setAllLanguages] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sidebarRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const wideScreen = window.matchMedia("(min-width: 961px)");
    const closeOnWide = () => { if (wideScreen.matches) setMobileMenuOpen(false); };
    wideScreen.addEventListener("change", closeOnWide);
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") { setMobileMenuOpen(false); menuButtonRef.current?.focus(); }
      if (event.key === "Tab") {
        const elements = sidebarRef.current?.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
        if (!elements?.length) return;
        const first = elements[0], last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", handleKey); wideScreen.removeEventListener("change", closeOnWide); };
  }, [mobileMenuOpen, setMobileMenuOpen]);

  useEffect(() => {
    if (!showHelp) return;
    function close(event: MouseEvent) { if (!helpRef.current?.contains(event.target as Node)) setShowHelp(false); }
    function escape(event: KeyboardEvent) { if (event.key === "Escape") setShowHelp(false); }
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", escape); };
  }, [showHelp]);

  function navigate(next: DictionaryView) { setView(next); setMobileMenuOpen(false); if (mobileMenuOpen) menuButtonRef.current?.focus(); }

  return (
    <div className={styles.app}>
      <a className={styles.skipLink} href="#dictionary-main">Skip to dictionary</a>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button ref={menuButtonRef} className={`${styles.iconButton} ${styles.menuButton}`} onClick={() => setMobileMenuOpen(true)} aria-label="Open dictionary menu" aria-expanded={mobileMenuOpen} aria-controls="dictionary-sidebar"><Menu size={22} /></button>
          <Link className={styles.brand} href="/dictionary" aria-label="Vocablese dictionary home"><span className={styles.brandMark}><BookOpen size={25} strokeWidth={2.6} /><Sparkles className={styles.brandSparkle} size={13} /></span><span>Vocablese<span className={styles.brandDot}>.</span></span></Link>
        </div>
        <nav className={styles.topNav} aria-label="Dictionary navigation">
          <button className={view === "explore" || view === "categories" ? styles.topNavActive : ""} onClick={() => navigate("explore")}>Dictionary</button>
          <button className={view === "saved" ? styles.topNavActive : ""} onClick={() => navigate("saved")}>My vocabulary</button>
          <button className={view === "recent" ? styles.topNavActive : ""} onClick={() => navigate("recent")}>Recent searches</button>
        </nav>
        <div className={styles.headerRight}>
          <span className={styles.encouragement}><Sparkles size={15} /> Little words. Big discoveries.</span>
          <div className={styles.helpWrap} ref={helpRef}>
            <button className={styles.iconButton} onClick={() => setShowHelp(!showHelp)} aria-expanded={showHelp} aria-controls="dictionary-help" aria-label="Dictionary help"><CircleHelp size={22} /></button>
            {showHelp && <div className={styles.helpPopover} id="dictionary-help"><strong>A little help on your journey</strong><p>Search a word or its English meaning. Select a result to see an example, then bookmark it to build your vocabulary.</p><p>Pronunciation uses voices available on your device. Saved words stay in this browser.</p><span>24 sample words · 8 languages</span></div>}
          </div>
          <span className={styles.avatar} aria-label="Your learning space">M</span>
        </div>
      </header>

      <div className={styles.body}>
        {mobileMenuOpen && <div className={styles.backdrop} onClick={() => { setMobileMenuOpen(false); menuButtonRef.current?.focus(); }} />}
        <aside ref={sidebarRef} id="dictionary-sidebar" className={`${styles.sidebar} ${mobileMenuOpen ? styles.sidebarOpen : ""}`} aria-label="Dictionary sidebar" role={mobileMenuOpen ? "dialog" : undefined} aria-modal={mobileMenuOpen || undefined}>
          <div className={styles.mobileSidebarTitle}><strong>Your dictionary</strong><button className={styles.iconButton} aria-label="Close dictionary menu" onClick={() => { setMobileMenuOpen(false); menuButtonRef.current?.focus(); }}><X size={20} /></button></div>
          <div className={styles.sidebarArtwork}>
            <Image src="/images/dictionary-cockatoo-banner.png" alt="A cheerful cockatoo perched on a stack of books" fill sizes="230px" className={styles.sidebarBird} priority unoptimized />
            <div><span>Curious words.</span><span>Brighter<br />tomorrows.</span><Sparkles size={18} /></div>
          </div>
          <nav className={styles.sideNav} aria-label="Explore your vocabulary">
            {navigation.map(({ id, label, icon: Icon }) => <button key={id} className={`${styles.sideNavItem} ${view === id ? styles.sideNavActive : ""}`} aria-current={view === id ? "page" : undefined} onClick={() => navigate(id)}><Icon size={20} strokeWidth={1.8} /><span>{label}</span>{id === "saved" && <span className={styles.countBadge}>{savedIds.length}</span>}</button>)}
          </nav>
          <div className={styles.sidebarDivider} />
          <div className={styles.sectionLabel}>YOUR LANGUAGES <span>{languages.length}</span></div>
          <div className={styles.languageNav}>
            <button className={`${styles.languageItem} ${language === "all" ? styles.languageActive : ""}`} onClick={() => { setLanguage("all"); if (view !== "saved") setView("explore"); setMobileMenuOpen(false); }}><Globe2 size={20} /><span>All languages</span>{language === "all" && <Check size={15} />}</button>
            {languages.slice(0, allLanguages ? languages.length : 5).map((item) => <button key={item.id} className={`${styles.languageItem} ${language === item.id ? styles.languageActive : ""}`} onClick={() => { setLanguage(item.id); if (view !== "saved") setView("explore"); setMobileMenuOpen(false); }}><span className={styles.flag} role="img" aria-label={item.name}>{item.flag}</span><span>{item.name}</span>{language === item.id && <Check size={15} />}</button>)}
            <button className={styles.seeMore} aria-expanded={allLanguages} onClick={() => setAllLanguages(!allLanguages)}>{allLanguages ? "Show fewer languages" : "See all 8 languages"}<ChevronDown size={14} style={{ transform: allLanguages ? "rotate(180deg)" : undefined }} /></button>
          </div>
          <div className={styles.sidebarFoot}><span className={styles.tinyIcon}><Sparkles size={16} /></span><p>Every word is<br /><strong>a new beginning.</strong></p><ArrowUpRight size={16} /></div>
        </aside>
        <main id="dictionary-main" className={styles.main} tabIndex={-1}>{children}</main>
      </div>
      <div className={`${styles.toast} ${notice ? styles.toastVisible : ""}`} role="status" aria-live="polite">{notice && <><CircleHelp size={18} /><span>{notice}</span></>}</div>
    </div>
  );
}
