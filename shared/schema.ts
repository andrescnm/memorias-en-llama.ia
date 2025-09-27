import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  alias: varchar("alias").unique(),
  points: integer("points").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Emotions for tagging memories
export const emotions = pgTable("emotions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 50 }).notNull(),
  icon: varchar("icon", { length: 50 }).notNull(),
  color: varchar("color", { length: 7 }).notNull(),
  description: text("description"),
});

// Memory posts
export const memories = pgTable("memories", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar("title", { length: 200 }).notNull(),
  content: text("content").notNull(),
  location: varchar("location"),
  memoryDate: timestamp("memory_date"),
  visibility: varchar("visibility", { length: 20 }).notNull().default('private'), // private, family, public
  mediaUrls: text("media_urls").array().default([]),
  mediaTypes: text("media_types").array().default([]), // photo, audio, video
  likes: integer("likes").default(0),
  commentsCount: integer("comments_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Memory emotions (many-to-many)
export const memoryEmotions = pgTable("memory_emotions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  memoryId: uuid("memory_id").notNull().references(() => memories.id, { onDelete: 'cascade' }),
  emotionId: uuid("emotion_id").notNull().references(() => emotions.id, { onDelete: 'cascade' }),
});

// Comments on memories
export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  memoryId: uuid("memory_id").notNull().references(() => memories.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Likes on memories
export const likes = pgTable("likes", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  memoryId: uuid("memory_id").notNull().references(() => memories.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Badges/Achievements
export const badges = pgTable("badges", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 50 }).notNull(),
  criteria: jsonb("criteria").notNull(), // JSON describing how to earn this badge
  pointsReward: integer("points_reward").default(0),
});

// User badges (many-to-many)
export const userBadges = pgTable("user_badges", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  badgeId: uuid("badge_id").notNull().references(() => badges.id, { onDelete: 'cascade' }),
  earnedAt: timestamp("earned_at").defaultNow(),
});

// Candles
export const candles = pgTable("candles", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  price: integer("price").notNull(), // price in cents
  imageUrl: varchar("image_url"),
  scents: text("scents").array().default([]),
  emotionIds: text("emotion_ids").array().default([]), // Associated emotions
  rating: integer("rating").default(0), // 1-5 stars * 100 for precision
  reviewCount: integer("review_count").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Memory challenges/missions
export const challenges = pgTable("challenges", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  prompt: text("prompt").notNull(),
  pointsReward: integer("points_reward").default(0),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").default(true),
  emotionId: uuid("emotion_id").references(() => emotions.id),
});

// User challenge completions
export const challengeCompletions = pgTable("challenge_completions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  challengeId: uuid("challenge_id").notNull().references(() => challenges.id, { onDelete: 'cascade' }),
  memoryId: uuid("memory_id").references(() => memories.id, { onDelete: 'cascade' }),
  completedAt: timestamp("completed_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  memories: many(memories),
  comments: many(comments),
  likes: many(likes),
  userBadges: many(userBadges),
  challengeCompletions: many(challengeCompletions),
}));

export const memoriesRelations = relations(memories, ({ one, many }) => ({
  user: one(users, {
    fields: [memories.userId],
    references: [users.id],
  }),
  memoryEmotions: many(memoryEmotions),
  comments: many(comments),
  likes: many(likes),
  challengeCompletions: many(challengeCompletions),
}));

export const emotionsRelations = relations(emotions, ({ many }) => ({
  memoryEmotions: many(memoryEmotions),
  challenges: many(challenges),
}));

export const memoryEmotionsRelations = relations(memoryEmotions, ({ one }) => ({
  memory: one(memories, {
    fields: [memoryEmotions.memoryId],
    references: [memories.id],
  }),
  emotion: one(emotions, {
    fields: [memoryEmotions.emotionId],
    references: [emotions.id],
  }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  memory: one(memories, {
    fields: [comments.memoryId],
    references: [memories.id],
  }),
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
}));

export const likesRelations = relations(likes, ({ one }) => ({
  memory: one(memories, {
    fields: [likes.memoryId],
    references: [memories.id],
  }),
  user: one(users, {
    fields: [likes.userId],
    references: [users.id],
  }),
}));

export const badgesRelations = relations(badges, ({ many }) => ({
  userBadges: many(userBadges),
}));

export const userBadgesRelations = relations(userBadges, ({ one }) => ({
  user: one(users, {
    fields: [userBadges.userId],
    references: [users.id],
  }),
  badge: one(badges, {
    fields: [userBadges.badgeId],
    references: [badges.id],
  }),
}));

export const challengesRelations = relations(challenges, ({ one, many }) => ({
  emotion: one(emotions, {
    fields: [challenges.emotionId],
    references: [emotions.id],
  }),
  challengeCompletions: many(challengeCompletions),
}));

export const challengeCompletionsRelations = relations(challengeCompletions, ({ one }) => ({
  user: one(users, {
    fields: [challengeCompletions.userId],
    references: [users.id],
  }),
  challenge: one(challenges, {
    fields: [challengeCompletions.challengeId],
    references: [challenges.id],
  }),
  memory: one(memories, {
    fields: [challengeCompletions.memoryId],
    references: [memories.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMemorySchema = createInsertSchema(memories).omit({ id: true, createdAt: true, updatedAt: true, likes: true, commentsCount: true });
export const insertCommentSchema = createInsertSchema(comments).omit({ id: true, createdAt: true });
export const insertLikeSchema = createInsertSchema(likes).omit({ id: true, createdAt: true });
export const insertEmotionSchema = createInsertSchema(emotions).omit({ id: true });
export const insertMemoryEmotionSchema = createInsertSchema(memoryEmotions).omit({ id: true });
export const insertCandleSchema = createInsertSchema(candles).omit({ id: true, createdAt: true });
export const insertChallengeSchema = createInsertSchema(challenges).omit({ id: true });
export const insertBadgeSchema = createInsertSchema(badges).omit({ id: true });

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertMemory = z.infer<typeof insertMemorySchema>;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type InsertLike = z.infer<typeof insertLikeSchema>;
export type InsertEmotion = z.infer<typeof insertEmotionSchema>;
export type InsertMemoryEmotion = z.infer<typeof insertMemoryEmotionSchema>;
export type InsertCandle = z.infer<typeof insertCandleSchema>;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type InsertBadge = z.infer<typeof insertBadgeSchema>;

export type Memory = typeof memories.$inferSelect;
export type Comment = typeof comments.$inferSelect;
export type Like = typeof likes.$inferSelect;
export type Emotion = typeof emotions.$inferSelect;
export type MemoryEmotion = typeof memoryEmotions.$inferSelect;
export type Candle = typeof candles.$inferSelect;
export type Challenge = typeof challenges.$inferSelect;
export type Badge = typeof badges.$inferSelect;
export type UserBadge = typeof userBadges.$inferSelect;
export type ChallengeCompletion = typeof challengeCompletions.$inferSelect;
