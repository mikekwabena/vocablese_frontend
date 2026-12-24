import {
  BookOpen,
  CalendarDays,
  CircleHelp,
  MessageCircle,
  Mic,
  Shield,
  Star,
  Users,
} from "lucide-react";

import type {
  CommunityLanguageGroup,
  CommunityLeagueMember,
  CommunityPost,
} from "../types/global.types";

/** Language community shown on the placeholder Community page. */
export const COMMUNITY_LANGUAGE = "Chichewa";

/** Community sections; only the Feed has content, the rest are placeholders. */
export const COMMUNITY_TABS = [
  { id: "feed", label: "Feed", icon: MessageCircle },
  { id: "words", label: "Words & slang", icon: BookOpen },
  { id: "groups", label: "Groups", icon: Users },
  { id: "guilds", label: "Guilds", icon: Shield },
  { id: "events", label: "Events", icon: CalendarDays },
] as const;

/** Quick actions offered beneath the share field. */
export const COMMUNITY_COMPOSER_ACTIONS = [
  { id: "question", label: "Ask a question", icon: CircleHelp },
  { id: "word", label: "Submit a word", icon: BookOpen },
  { id: "pronunciation", label: "Add pronunciation", icon: Mic },
] as const;

/** Placeholder feed posts for the language community. */
export const COMMUNITY_POSTS: readonly CommunityPost[] = [
  {
    id: "post-1",
    kind: "question",
    author: "Madalitso K.",
    initials: "MK",
    badge: "Verified native speaker",
    rep: 780,
    meta: `${COMMUNITY_LANGUAGE} · 8h ago`,
    title: "When should I use “moni” versus “muli bwanji”?",
    body: "I often see both used as greetings. Are they interchangeable, or is there a difference in level of formality or context?",
    tags: ["Question", COMMUNITY_LANGUAGE],
    comments: 12,
    votes: 36,
  },
  {
    id: "post-2",
    kind: "word",
    author: "Thandizo P.",
    initials: "TP",
    rep: 320,
    meta: `${COMMUNITY_LANGUAGE} · 1d ago`,
    title: "Zikomo",
    gloss: "English gloss: Thank you",
    audioDuration: "0:02",
    status: "Under review",
    actionLabel: "Review submission",
    tags: ["Word submission", COMMUNITY_LANGUAGE],
    comments: 6,
    votes: 24,
  },
  {
    id: "post-3",
    kind: "guild",
    author: "Lilongwe Linguists (Guild)",
    initials: "",
    rep: 1240,
    meta: `${COMMUNITY_LANGUAGE} · 2d ago`,
    title: "Join our weekly Chichewa practice challenge",
    body: "Our next practice challenge starts on Monday! This week’s theme is Everyday Conversations. Practice with a partner, learn 10 new phrases, and share your progress with the guild.",
    tags: ["Guild", COMMUNITY_LANGUAGE],
    comments: 18,
    votes: 52,
  },
];

/** Contribution totals shown in the Community sidebar. */
export const COMMUNITY_CONTRIBUTIONS = [
  { label: "Reputation", value: 240, icon: Star },
  { label: "Verified words", value: 12, icon: BookOpen },
  { label: "Audio clips", value: 5, icon: Mic },
] as const;

/** Progress toward the next community reward, currently 240 of 300 rep. */
export const COMMUNITY_REWARD = {
  label: "Next reward: +50 gems",
  current: 240,
  target: 300,
  /** 240 / 300 rep, so the bar sits at four fifths. */
  progressClass: "w-4/5",
} as const;

/** Guild the learner belongs to. */
export const COMMUNITY_GUILD = {
  name: "Lilongwe Linguists",
  members: 42,
  language: COMMUNITY_LANGUAGE,
} as const;

/** Guild league table for the current month. */
export const COMMUNITY_GUILD_LEAGUE: readonly CommunityLeagueMember[] = [
  { rank: 1, name: "Madalitso K.", initials: "MK", rep: 1240 },
  { rank: 2, name: "Thandizo P.", initials: "TP", rep: 980 },
  { rank: 3, name: "Lusekelo N.", initials: "LN", rep: 860 },
];

/** Language groups listed in the Community sidebar. */
export const COMMUNITY_LANGUAGE_GROUPS: readonly CommunityLanguageGroup[] = [
  { id: "nya", name: "Chichewa", members: 3842 },
  { id: "twi", name: "Twi", members: 1276 },
  { id: "swa", name: "Swahili", members: 4091 },
];

/** Next event shown in the Community sidebar. */
export const COMMUNITY_UPCOMING_EVENT = {
  title: "Chichewa Conversation Hour",
  schedule: "Sat, Feb 1 · 17:00 (CAT)",
  action: "Join",
} as const;

/** Copy and action for the exchange-partner card. */
export const COMMUNITY_EXCHANGE = {
  description: `Practice ${COMMUNITY_LANGUAGE} with a language partner.`,
  action: "Message",
} as const;
