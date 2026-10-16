import { defineRelations } from "drizzle-orm";
import {
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  imageSrc: text("image_src").notNull(),
});

export const units = pgTable("units", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  courseId: integer("course_id")
    .references(() => courses.id, { onDelete: "cascade" })
    .notNull(),
  order: integer("order").notNull(),
});

export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  unitId: integer("unit_id")
    .references(() => units.id, { onDelete: "cascade" })
    .notNull(),
  order: integer("order").notNull(),
});

export const challengesEnum = pgEnum("type", ["SELECT", "ASSIST"]);

export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id")
    .references(() => lessons.id, { onDelete: "cascade" })
    .notNull(),
  type: challengesEnum("type").notNull(),
  question: text("question").notNull(),
  order: integer("order").notNull(),
});

export const challengeOptions = pgTable("challenge_options", {
  id: serial("id").primaryKey(),
  challengeId: integer("challenge_id")
    .references(() => challenges.id, { onDelete: "cascade" })
    .notNull(),
  text: text("text").notNull(),
  correct: boolean("correct").notNull(),
  imageSrc: text("image_src"),
  audioSrc: text("audio_src"),
});

export const challengeProgress = pgTable("challenge_progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  challengeId: integer("challenge_id")
    .references(() => challenges.id, { onDelete: "cascade" })
    .notNull(),
  completed: boolean("completed").notNull().default(false),
});

export const userProgress = pgTable("user_progress", {
  userId: text("user_id").primaryKey(),
  userName: text("user_name").notNull().default("User"),
  userImageSrc: text("user_image_src").notNull().default("/mascot.svg"),
  activeCourseId: integer("active_course_id").references(() => courses.id, {
    onDelete: "cascade",
  }),
  hearts: integer("hearts").notNull().default(5),
  points: integer("points").notNull().default(0),
});

export const userSubscription = pgTable("user_subscription", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  stripeCustomerId: text("stripe_customer_id").notNull().unique(),
  stripeSubscriptionId: text("stripe_subscription_id").notNull().unique(),
  stripePriceId: text("stripe_price_id").notNull(),
  stripeCurrentPeriodEnd: timestamp("stripe_current_period_end").notNull(),
});

// Define all relationships together, after the tables.
export const relations = defineRelations(
  {
    courses,
    units,
    lessons,
    challenges,
    challengeOptions,
    challengeProgress,
    userProgress,
    userSubscription,
  },
  (r) => ({
    courses: {
      userProgress: r.many.userProgress({
        from: r.courses.id,
        to: r.userProgress.activeCourseId,
      }),
      units: r.many.units({
        from: r.courses.id,
        to: r.units.courseId,
      }),
    },

    units: {
      course: r.one.courses({
        from: r.units.courseId,
        to: r.courses.id,
        optional: false,
      }),
      lessons: r.many.lessons({
        from: r.units.id,
        to: r.lessons.unitId,
      }),
    },

    lessons: {
      unit: r.one.units({
        from: r.lessons.unitId,
        to: r.units.id,
        optional: false,
      }),
      challenges: r.many.challenges({
        from: r.lessons.id,
        to: r.challenges.lessonId,
      }),
    },

    challenges: {
      lesson: r.one.lessons({
        from: r.challenges.lessonId,
        to: r.lessons.id,
        optional: false,
      }),
      challengeOptions: r.many.challengeOptions({
        from: r.challenges.id,
        to: r.challengeOptions.challengeId,
      }),
      challengeProgress: r.many.challengeProgress({
        from: r.challenges.id,
        to: r.challengeProgress.challengeId,
      }),
    },

    challengeOptions: {
      challenge: r.one.challenges({
        from: r.challengeOptions.challengeId,
        to: r.challenges.id,
        optional: false,
      }),
    },

    challengeProgress: {
      challenge: r.one.challenges({
        from: r.challengeProgress.challengeId,
        to: r.challenges.id,
        optional: false,
      }),
    },

    userProgress: {
      activeCourse: r.one.courses({
        from: r.userProgress.activeCourseId,
        to: r.courses.id,
      }),
    },
  }),
);
