"use client";

import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bookmark,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  MessageCircle,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  Shield,
  Star,
  Volume2,
} from "lucide-react";
import { useState } from "react";

import {
  COMMUNITY_COMPOSER_ACTIONS,
  COMMUNITY_CONTRIBUTIONS,
  COMMUNITY_EXCHANGE,
  COMMUNITY_GUILD,
  COMMUNITY_GUILD_LEAGUE,
  COMMUNITY_LANGUAGE,
  COMMUNITY_LANGUAGE_GROUPS,
  COMMUNITY_POSTS,
  COMMUNITY_REWARD,
  COMMUNITY_TABS,
  COMMUNITY_UPCOMING_EVENT,
} from "@/app/constants/community-constants";
import { STYLING_CLASSES } from "@/app/constants/styling-constants";
import type { CommunityPost } from "@/app/types/global.types";
import { LearningStatus, LearningViewport } from "@/components/feed-wrapper";
import { Button } from "@/components/ui/button";
import { SetPageTitle } from "@/components/ui/set-page-top-bar";
import { cn } from "@/lib/utils";

const numberFormat = new Intl.NumberFormat("en-GB");

/** Shared card, row and control classes matching the other learning sections. */
const panelClass =
  "rounded-2xl border border-[color:var(--mode-border)] bg-card shadow-sm";
const cardHeadingClass = "text-base font-extrabold";
const railLinkClass =
  "cursor-pointer text-xs font-extrabold text-[color:var(--mode-action)] hover:underline focus-visible:outline-2 focus-visible:outline-ring";

/** Share field and quick post actions above the community feed. */
function CommunityComposer() {
  const [draft, setDraft] = useState("");

  return (
    <section
      aria-label="Share with the community"
      className={cn(panelClass, "grid gap-3 p-4 sm:p-5")}
    >
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-base font-black text-[color:var(--mode-action)]">
          N
        </span>
        <input
          aria-label="Share a post with the community"
          placeholder={`Share with the ${COMMUNITY_LANGUAGE} community...`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-[color:var(--mode-border)] bg-background px-3.5 py-2.5 text-sm font-bold outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {COMMUNITY_COMPOSER_ACTIONS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[color:var(--mode-border)] bg-background px-3 py-2.5 text-xs font-extrabold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Icon
              className="size-4 shrink-0 text-[color:var(--mode-action)]"
              aria-hidden="true"
            />
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
/** One feed post with voting, saving and the optional word submission player. */
function CommunityPostCard({ post }: { post: CommunityPost }) {
  const [vote, setVote] = useState<0 | 1 | -1>(0);
  const [saved, setSaved] = useState(false);
  const votes = post.votes + vote;
  const isGuild = post.kind === "guild";

  return (
    <article
      className={cn(
        panelClass,
        "grid grid-cols-[auto_minmax(0,1fr)] gap-3 p-4 sm:gap-4 sm:p-5",
      )}
    >
      <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          aria-label={`Upvote: ${post.title}`}
          aria-pressed={vote === 1}
          onClick={() => setVote((current) => (current === 1 ? 0 : 1))}
          className={cn(
            "grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
            vote === 1 && "bg-accent text-[color:var(--mode-action)]",
          )}
        >
          <ChevronUp className="size-5" aria-hidden="true" />
        </button>
        <span className="text-sm font-black tabular-nums">{votes}</span>
        <button
          type="button"
          aria-label={`Downvote: ${post.title}`}
          aria-pressed={vote === -1}
          onClick={() => setVote((current) => (current === -1 ? 0 : -1))}
          className={cn(
            "grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
            vote === -1 && "bg-accent text-[color:var(--mode-action)]",
          )}
        >
          <ChevronDown className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid min-w-0 gap-2.5">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center text-sm font-black",
                isGuild
                  ? "rounded-xl bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)]"
                  : "rounded-full bg-accent text-[color:var(--mode-action)]",
              )}
              aria-hidden="true"
            >
              {isGuild ? (
                <Shield className="size-5" />
              ) : (
                post.initials
              )}
            </span>
            <div className="grid min-w-0 gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold">{post.author}</span>
                {post.badge && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[0.625rem] font-extrabold text-[color:var(--mode-action)]">
                    <BadgeCheck className="size-3.5" aria-hidden="true" />
                    {post.badge}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-muted-foreground">
                <span>{post.meta}</span>
                <span className="inline-flex items-center gap-1">
                  <BarChart3 className="size-3.5" aria-hidden="true" />
                  Rep {numberFormat.format(post.rep)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {post.status && (
              <span className="rounded-full border border-amber-400/70 bg-amber-100 px-2.5 py-1 text-[0.6875rem] font-extrabold text-amber-800 dark:border-amber-300/40 dark:bg-amber-400/15 dark:text-amber-200">
                {post.status}
              </span>
            )}
            <button
              type="button"
              aria-label={`More options for ${post.title}`}
              className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <MoreHorizontal className="size-5" aria-hidden="true" />
            </button>
          </div>
        </header>
        <h3 className="text-lg leading-snug font-black">{post.title}</h3>
        {post.body && (
          <p className="text-sm leading-6 font-semibold text-muted-foreground">
            {post.body}
          </p>
        )}
        {post.gloss && (
          <p className="text-sm font-semibold text-muted-foreground">
            {post.gloss}
          </p>
        )}
        {post.audioDuration && (
          <div
            className={cn(panelClass, "flex items-center gap-2.5 px-3 py-2 sm:max-w-md")}
          >
            <button
              type="button"
              aria-label={`Play pronunciation of ${post.title}`}
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)] focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Play className="size-4" fill="currentColor" aria-hidden="true" />
            </button>
            <span className="shrink-0 text-xs font-bold text-muted-foreground tabular-nums">
              0:00 / {post.audioDuration}
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-[color:var(--mode-surface)]"
            >
              <span className="block h-full w-1/3 rounded-full bg-[color:var(--mode-action)]" />
            </span>
            <Volume2
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-accent px-2.5 py-1 text-[0.6875rem] font-extrabold text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--mode-border)] pt-2.5">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              {post.comments} comments
            </button>
            <button
              type="button"
              aria-pressed={saved}
              onClick={() => setSaved((current) => !current)}
              className={cn(
                "flex cursor-pointer items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                saved && "text-[color:var(--mode-action)]",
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
          {post.actionLabel && (
            <Button
              type="button"
              variant="learningAction"
              size="sm"
              className="h-auto min-h-9 shrink-0"
            >
              {post.actionLabel}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          )}
        </footer>
      </div>
    </article>
  );
}
/** Learning status, contributions, guild, groups, events and exchange cards. */
function CommunityRail() {
  return (
    <aside
      aria-label="Community sidebar"
      data-learning-scroll
      className="scrollbar-hide flex min-w-0 flex-col gap-4 xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
    >
      <div className={cn(panelClass, "p-3")}>
        <LearningStatus />
      </div>

      <section
        aria-labelledby="community-contributions"
        className={cn(panelClass, "grid gap-3 p-4")}
      >
        <h2 id="community-contributions" className={cardHeadingClass}>
          Your contributions
        </h2>
        <dl className="grid grid-cols-3 gap-2">
          {COMMUNITY_CONTRIBUTIONS.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="grid gap-1 rounded-xl border border-[color:var(--mode-border)] bg-background p-2.5 text-center"
            >
              <Icon
                className="mx-auto size-5 text-[color:var(--mode-action)]"
                aria-hidden="true"
              />
              <dt className="text-[0.625rem] font-bold text-muted-foreground">
                {label}
              </dt>
              <dd className="text-lg font-black tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
            <span className="text-muted-foreground">
              {COMMUNITY_REWARD.label}
            </span>
            <span className="tabular-nums">
              {COMMUNITY_REWARD.current} / {COMMUNITY_REWARD.target} rep
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[color:var(--mode-surface)]">
            <div
              className={cn(
                "h-full rounded-full bg-[color:var(--mode-action)]",
                COMMUNITY_REWARD.progressClass,
              )}
            />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="community-guild"
        className={cn(panelClass, "grid gap-3 p-4")}
      >
        <h2 id="community-guild" className={cardHeadingClass}>
          My guild
        </h2>
        <button
          type="button"
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-[color:var(--mode-border)] bg-background p-3 text-left transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)]">
            <Shield className="size-6" aria-hidden="true" />
          </span>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <strong className="text-sm font-extrabold">
              {COMMUNITY_GUILD.name}
            </strong>
            <span className="text-xs font-bold text-muted-foreground">
              {COMMUNITY_GUILD.members} members · {COMMUNITY_GUILD.language}
            </span>
          </span>
          <ChevronRight
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </button>
        <div className="grid gap-1.5">
          <h3 className="text-xs font-extrabold text-muted-foreground">
            Guild league (this month)
          </h3>
          <ol className="grid gap-1">
            {COMMUNITY_GUILD_LEAGUE.map(({ rank, name, initials, rep }) => (
              <li
                key={rank}
                className="flex items-center gap-2.5 rounded-lg bg-background px-2 py-1.5 text-xs font-bold"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-[0.6875rem] font-black text-[color:var(--mode-action)]">
                  {rank}
                </span>
                <span
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-[color:var(--mode-surface)] text-[0.625rem] font-extrabold"
                  aria-hidden="true"
                >
                  {initials}
                </span>
                <span className="min-w-0 flex-1 truncate">{name}</span>
                <span className="tabular-nums">{numberFormat.format(rep)}</span>
                <Star
                  className="size-3.5 shrink-0 fill-amber-400 text-amber-400"
                  aria-hidden="true"
                />
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section
        aria-labelledby="community-groups"
        className={cn(panelClass, "grid gap-2 p-4")}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="community-groups" className={cardHeadingClass}>
            Language groups
          </h2>
          <button type="button" className={railLinkClass}>
            See all
          </button>
        </div>
        <ul className="grid gap-1">
          {COMMUNITY_LANGUAGE_GROUPS.map(({ id, name, members }) => (
            <li key={id}>
              <button
                type="button"
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-left text-sm font-extrabold transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                <MessageCircle
                  className="size-4 shrink-0 text-[color:var(--mode-action)]"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate">{name}</span>
                <span className="text-xs font-bold text-muted-foreground tabular-nums">
                  {numberFormat.format(members)} members
                </span>
                <ChevronRight
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="community-events"
        className={cn(panelClass, "grid gap-3 p-4")}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="community-events" className={cardHeadingClass}>
            Upcoming events
          </h2>
          <button type="button" className={railLinkClass}>
            See calendar
          </button>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-[color:var(--mode-border)] bg-background p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-[color:var(--mode-action)]">
            <CalendarDays className="size-5" aria-hidden="true" />
          </span>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <strong className="text-sm font-extrabold">
              {COMMUNITY_UPCOMING_EVENT.title}
            </strong>
            <span className="text-xs font-bold text-muted-foreground">
              {COMMUNITY_UPCOMING_EVENT.schedule}
            </span>
          </span>
          <Button
            type="button"
            variant="learningAction"
            size="sm"
            className="h-auto min-h-9 shrink-0"
          >
            {COMMUNITY_UPCOMING_EVENT.action}
          </Button>
        </div>
      </section>

      <section
        aria-labelledby="community-exchange"
        className={cn(panelClass, "grid gap-3 p-4")}
      >
        <h2 id="community-exchange" className={cardHeadingClass}>
          Find exchange partners
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <p className="min-w-0 flex-1 text-xs leading-5 font-semibold text-muted-foreground">
            {COMMUNITY_EXCHANGE.description}
          </p>
          <Button
            type="button"
            variant="learningAction"
            size="sm"
            className="h-auto min-h-9 shrink-0"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            {COMMUNITY_EXCHANGE.action}
          </Button>
        </div>
      </section>
    </aside>
  );
}
/** Community page: feed, composer and the contribution sidebar. */
export function CommunityFeed() {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const posts = search
    ? COMMUNITY_POSTS.filter((post) =>
        [
          post.title,
          post.body ?? "",
          post.gloss ?? "",
          post.author,
          post.tags.join(" "),
        ]
          .join(" ")
          .toLowerCase()
          .includes(search),
      )
    : COMMUNITY_POSTS;

  return (
    <LearningViewport>
      <SetPageTitle title="Community" />
      <div className="mx-auto grid min-h-full w-full max-w-6xl grid-cols-1 gap-4 px-3 py-4 sm:px-6 lg:px-8 xl:h-full xl:max-w-[105rem] xl:grid-cols-[minmax(0,7fr)_minmax(18rem,3fr)] xl:grid-rows-[minmax(0,1fr)]">
        <section
          aria-label="Community feed"
          data-learning-scroll
          className="scrollbar-hide grid min-w-0 content-start gap-4 xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain"
        >
          <header className={cn(panelClass, "grid gap-4 p-4 sm:p-6")}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="grid gap-1">
                <h1 className={STYLING_CLASSES.h1}>Community</h1>
                <p className="text-sm font-bold text-muted-foreground">
                  {COMMUNITY_LANGUAGE} community
                </p>
              </div>
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2">
                <label className="flex min-w-52 flex-1 items-center gap-2 rounded-xl border border-[color:var(--mode-border)] bg-background px-3 py-2.5 focus-within:ring-2 focus-within:ring-ring sm:max-w-sm">
                  <Search
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    aria-label="Search the community"
                    placeholder="Search the community..."
                    className="w-full min-w-0 bg-transparent text-sm font-bold outline-none placeholder:text-muted-foreground"
                  />
                </label>
                <Button
                  type="button"
                  variant="learningAction"
                  size="sm"
                  className="h-auto min-h-10 shrink-0"
                >
                  <Plus className="size-4 shrink-0" aria-hidden="true" />
                  Create post
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {COMMUNITY_TABS.map(({ id, label, icon: Icon }, index) => (
                <button
                  key={id}
                  type="button"
                  aria-current={index === 0 ? "page" : undefined}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    index === 0
                      ? "border-[color:var(--mode-action)] bg-[color:var(--mode-action)] text-[color:var(--mode-action-foreground)]"
                      : "border-[color:var(--mode-border)] bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </header>

          <CommunityComposer />

          {posts.length ? (
            posts.map((post) => (
              <CommunityPostCard key={post.id} post={post} />
            ))
          ) : (
            <div
              className={cn(
                panelClass,
                "grid justify-items-center gap-2 p-8 text-center",
              )}
            >
              <Search
                className="size-7 text-muted-foreground"
                aria-hidden="true"
              />
              <h2 className="text-lg font-black">
                No posts match “{query.trim()}”
              </h2>
              <p className="max-w-sm text-sm font-semibold text-muted-foreground">
                Try another word or clear the search to see the community feed
                again.
              </p>
              <Button
                type="button"
                variant="learningAction"
                size="sm"
                className="mt-2 h-auto min-h-10"
                onClick={() => setQuery("")}
              >
                Clear search
              </Button>
            </div>
          )}
        </section>

        <CommunityRail />
      </div>
    </LearningViewport>
  );
}





