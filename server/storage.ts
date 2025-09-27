import {
  users,
  memories,
  emotions,
  memoryEmotions,
  comments,
  likes,
  badges,
  userBadges,
  candles,
  challenges,
  challengeCompletions,
  type User,
  type UpsertUser,
  type Memory,
  type InsertMemory,
  type Comment,
  type InsertComment,
  type Like,
  type InsertLike,
  type Emotion,
  type InsertEmotion,
  type InsertMemoryEmotion,
  type Candle,
  type Challenge,
  type Badge,
  type UserBadge,
  type ChallengeCompletion,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, or, like, count, sql, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserPoints(userId: string, points: number): Promise<void>;

  // Memory operations
  createMemory(memory: InsertMemory): Promise<Memory>;
  getMemory(id: string): Promise<Memory | undefined>;
  getMemoryWithDetails(id: string): Promise<any>;
  getPublicMemories(limit?: number, offset?: number): Promise<any[]>;
  getUserMemories(userId: string): Promise<Memory[]>;
  searchMemories(query: string, emotionIds?: string[]): Promise<any[]>;
  updateMemoryStats(memoryId: string): Promise<void>;

  // Emotion operations
  getEmotions(): Promise<Emotion[]>;
  addMemoryEmotion(memoryEmotion: InsertMemoryEmotion): Promise<void>;
  getMemoryEmotions(memoryId: string): Promise<Emotion[]>;

  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  getMemoryComments(memoryId: string): Promise<any[]>;

  // Like operations
  toggleLike(userId: string, memoryId: string): Promise<boolean>;
  getUserLike(userId: string, memoryId: string): Promise<Like | undefined>;

  // Candle operations
  getCandles(): Promise<Candle[]>;
  getCandleRecommendations(emotionIds: string[]): Promise<Candle[]>;

  // Badge operations
  getBadges(): Promise<Badge[]>;
  getUserBadges(userId: string): Promise<UserBadge[]>;
  awardBadge(userId: string, badgeId: string): Promise<void>;

  // Challenge operations
  getActiveChallenges(): Promise<Challenge[]>;
  getUserChallengeCompletions(userId: string): Promise<ChallengeCompletion[]>;
  completeChallenge(userId: string, challengeId: string, memoryId?: string): Promise<void>;

  // Stats operations
  getUserStats(userId: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserPoints(userId: string, points: number): Promise<void> {
    await db
      .update(users)
      .set({ points: sql`${users.points} + ${points}` })
      .where(eq(users.id, userId));
  }

  async createMemory(memory: InsertMemory): Promise<Memory> {
    const [newMemory] = await db.insert(memories).values(memory).returning();
    return newMemory;
  }

  async getMemory(id: string): Promise<Memory | undefined> {
    const [memory] = await db.select().from(memories).where(eq(memories.id, id));
    return memory;
  }

  async getMemoryWithDetails(id: string): Promise<any> {
    const [memory] = await db
      .select({
        id: memories.id,
        userId: memories.userId,
        title: memories.title,
        content: memories.content,
        location: memories.location,
        memoryDate: memories.memoryDate,
        visibility: memories.visibility,
        mediaUrls: memories.mediaUrls,
        mediaTypes: memories.mediaTypes,
        likes: memories.likes,
        commentsCount: memories.commentsCount,
        createdAt: memories.createdAt,
        updatedAt: memories.updatedAt,
        userName: sql`${users.firstName} || ' ' || ${users.lastName}`,
        userAlias: users.alias,
        userProfileImage: users.profileImageUrl,
      })
      .from(memories)
      .leftJoin(users, eq(memories.userId, users.id))
      .where(eq(memories.id, id));

    if (!memory) return undefined;

    // Get emotions for this memory
    const memoryEmotionsData = await db
      .select({
        id: emotions.id,
        name: emotions.name,
        icon: emotions.icon,
        color: emotions.color,
      })
      .from(memoryEmotions)
      .leftJoin(emotions, eq(memoryEmotions.emotionId, emotions.id))
      .where(eq(memoryEmotions.memoryId, id));

    return {
      ...memory,
      emotions: memoryEmotionsData,
    };
  }

  async getPublicMemories(limit = 10, offset = 0): Promise<any[]> {
    const memoriesData = await db
      .select({
        id: memories.id,
        userId: memories.userId,
        title: memories.title,
        content: memories.content,
        location: memories.location,
        memoryDate: memories.memoryDate,
        visibility: memories.visibility,
        mediaUrls: memories.mediaUrls,
        mediaTypes: memories.mediaTypes,
        likes: memories.likes,
        commentsCount: memories.commentsCount,
        createdAt: memories.createdAt,
        userName: sql`${users.firstName} || ' ' || ${users.lastName}`,
        userAlias: users.alias,
        userProfileImage: users.profileImageUrl,
      })
      .from(memories)
      .leftJoin(users, eq(memories.userId, users.id))
      .where(eq(memories.visibility, 'public'))
      .orderBy(desc(memories.createdAt))
      .limit(limit)
      .offset(offset);

    // Get emotions for each memory
    const memoryIds = memoriesData.map(m => m.id);
    const emotionsData = await db
      .select({
        memoryId: memoryEmotions.memoryId,
        emotionId: emotions.id,
        name: emotions.name,
        icon: emotions.icon,
        color: emotions.color,
      })
      .from(memoryEmotions)
      .leftJoin(emotions, eq(memoryEmotions.emotionId, emotions.id))
      .where(inArray(memoryEmotions.memoryId, memoryIds));

    return memoriesData.map(memory => ({
      ...memory,
      emotions: emotionsData.filter(e => e.memoryId === memory.id),
    }));
  }

  async getUserMemories(userId: string): Promise<Memory[]> {
    return await db
      .select()
      .from(memories)
      .where(eq(memories.userId, userId))
      .orderBy(desc(memories.createdAt));
  }

  async searchMemories(query: string, emotionIds?: string[]): Promise<any[]> {
    let whereCondition = and(
      eq(memories.visibility, 'public'),
      or(
        like(memories.title, `%${query}%`),
        like(memories.content, `%${query}%`),
        like(memories.location, `%${query}%`)
      )
    );

    if (emotionIds && emotionIds.length > 0) {
      const memoryIdsWithEmotions = await db
        .select({ memoryId: memoryEmotions.memoryId })
        .from(memoryEmotions)
        .where(inArray(memoryEmotions.emotionId, emotionIds));

      const memoryIds = memoryIdsWithEmotions.map(m => m.memoryId);
      whereCondition = and(whereCondition, inArray(memories.id, memoryIds));
    }

    const memoriesData = await db
      .select({
        id: memories.id,
        userId: memories.userId,
        title: memories.title,
        content: memories.content,
        location: memories.location,
        memoryDate: memories.memoryDate,
        visibility: memories.visibility,
        mediaUrls: memories.mediaUrls,
        mediaTypes: memories.mediaTypes,
        likes: memories.likes,
        commentsCount: memories.commentsCount,
        createdAt: memories.createdAt,
        userName: sql`${users.firstName} || ' ' || ${users.lastName}`,
        userAlias: users.alias,
        userProfileImage: users.profileImageUrl,
      })
      .from(memories)
      .leftJoin(users, eq(memories.userId, users.id))
      .where(whereCondition)
      .orderBy(desc(memories.createdAt));

    const memoryIds = memoriesData.map(m => m.id);
    const emotionsData = await db
      .select({
        memoryId: memoryEmotions.memoryId,
        emotionId: emotions.id,
        name: emotions.name,
        icon: emotions.icon,
        color: emotions.color,
      })
      .from(memoryEmotions)
      .leftJoin(emotions, eq(memoryEmotions.emotionId, emotions.id))
      .where(inArray(memoryEmotions.memoryId, memoryIds));

    return memoriesData.map(memory => ({
      ...memory,
      emotions: emotionsData.filter(e => e.memoryId === memory.id),
    }));
  }

  async updateMemoryStats(memoryId: string): Promise<void> {
    const [likesCount] = await db
      .select({ count: count() })
      .from(likes)
      .where(eq(likes.memoryId, memoryId));

    const [commentsCount] = await db
      .select({ count: count() })
      .from(comments)
      .where(eq(comments.memoryId, memoryId));

    await db
      .update(memories)
      .set({
        likes: likesCount.count,
        commentsCount: commentsCount.count,
      })
      .where(eq(memories.id, memoryId));
  }

  async getEmotions(): Promise<Emotion[]> {
    return await db.select().from(emotions).orderBy(asc(emotions.name));
  }

  async addMemoryEmotion(memoryEmotion: InsertMemoryEmotion): Promise<void> {
    await db.insert(memoryEmotions).values(memoryEmotion);
  }

  async getMemoryEmotions(memoryId: string): Promise<Emotion[]> {
    const results = await db
      .select({
        id: emotions.id,
        name: emotions.name,
        icon: emotions.icon,
        color: emotions.color,
        description: emotions.description,
      })
      .from(memoryEmotions)
      .leftJoin(emotions, eq(memoryEmotions.emotionId, emotions.id))
      .where(eq(memoryEmotions.memoryId, memoryId));
    
    return results.filter(r => r.id !== null) as Emotion[];
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    await this.updateMemoryStats(comment.memoryId);
    return newComment;
  }

  async getMemoryComments(memoryId: string): Promise<any[]> {
    return await db
      .select({
        id: comments.id,
        content: comments.content,
        createdAt: comments.createdAt,
        userName: sql`${users.firstName} || ' ' || ${users.lastName}`,
        userAlias: users.alias,
        userProfileImage: users.profileImageUrl,
      })
      .from(comments)
      .leftJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.memoryId, memoryId))
      .orderBy(asc(comments.createdAt));
  }

  async toggleLike(userId: string, memoryId: string): Promise<boolean> {
    const existingLike = await this.getUserLike(userId, memoryId);

    if (existingLike) {
      await db.delete(likes).where(and(eq(likes.userId, userId), eq(likes.memoryId, memoryId)));
      await this.updateMemoryStats(memoryId);
      return false;
    } else {
      await db.insert(likes).values({ userId, memoryId });
      await this.updateMemoryStats(memoryId);
      return true;
    }
  }

  async getUserLike(userId: string, memoryId: string): Promise<Like | undefined> {
    const [like] = await db
      .select()
      .from(likes)
      .where(and(eq(likes.userId, userId), eq(likes.memoryId, memoryId)));
    return like;
  }

  async getCandles(): Promise<Candle[]> {
    return await db
      .select()
      .from(candles)
      .where(eq(candles.isActive, true))
      .orderBy(desc(candles.rating));
  }

  async getCandleRecommendations(emotionIds: string[]): Promise<Candle[]> {
    return await db
      .select()
      .from(candles)
      .where(
        and(
          eq(candles.isActive, true),
          sql`${candles.emotionIds} && ${emotionIds}`
        )
      )
      .orderBy(desc(candles.rating))
      .limit(6);
  }

  async getBadges(): Promise<Badge[]> {
    return await db.select().from(badges);
  }

  async getUserBadges(userId: string): Promise<UserBadge[]> {
    return await db
      .select({
        id: userBadges.id,
        userId: userBadges.userId,
        badgeId: userBadges.badgeId,
        earnedAt: userBadges.earnedAt,
        badgeName: badges.name,
        badgeDescription: badges.description,
        badgeIcon: badges.icon,
      })
      .from(userBadges)
      .leftJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(userBadges.userId, userId))
      .orderBy(desc(userBadges.earnedAt));
  }

  async awardBadge(userId: string, badgeId: string): Promise<void> {
    // Check if user already has this badge
    const existingBadge = await db
      .select()
      .from(userBadges)
      .where(and(eq(userBadges.userId, userId), eq(userBadges.badgeId, badgeId)));

    if (existingBadge.length === 0) {
      await db.insert(userBadges).values({ userId, badgeId });
      
      // Award points for the badge
      const [badge] = await db.select().from(badges).where(eq(badges.id, badgeId));
      if (badge?.pointsReward) {
        await this.updateUserPoints(userId, badge.pointsReward);
      }
    }
  }

  async getActiveChallenges(): Promise<Challenge[]> {
    const now = new Date();
    return await db
      .select()
      .from(challenges)
      .where(
        and(
          eq(challenges.isActive, true),
          sql`${challenges.startDate} <= ${now}`,
          sql`${challenges.endDate} >= ${now}`
        )
      )
      .orderBy(desc(challenges.startDate));
  }

  async getUserChallengeCompletions(userId: string): Promise<ChallengeCompletion[]> {
    return await db
      .select()
      .from(challengeCompletions)
      .where(eq(challengeCompletions.userId, userId))
      .orderBy(desc(challengeCompletions.completedAt));
  }

  async completeChallenge(userId: string, challengeId: string, memoryId?: string): Promise<void> {
    // Check if user has already completed this challenge
    const existing = await db
      .select()
      .from(challengeCompletions)
      .where(
        and(
          eq(challengeCompletions.userId, userId),
          eq(challengeCompletions.challengeId, challengeId)
        )
      );

    if (existing.length === 0) {
      await db.insert(challengeCompletions).values({
        userId,
        challengeId,
        memoryId,
      });

      // Award points for completing the challenge
      const [challenge] = await db.select().from(challenges).where(eq(challenges.id, challengeId));
      if (challenge?.pointsReward) {
        await this.updateUserPoints(userId, challenge.pointsReward);
      }
    }
  }

  async getUserStats(userId: string): Promise<any> {
    const [memoriesCount] = await db
      .select({ count: count() })
      .from(memories)
      .where(eq(memories.userId, userId));

    const [likesReceived] = await db
      .select({ count: count() })
      .from(likes)
      .leftJoin(memories, eq(likes.memoryId, memories.id))
      .where(eq(memories.userId, userId));

    const [badgesCount] = await db
      .select({ count: count() })
      .from(userBadges)
      .where(eq(userBadges.userId, userId));

    const [user] = await db
      .select({ points: users.points })
      .from(users)
      .where(eq(users.id, userId));

    return {
      totalPoints: user?.points || 0,
      memoriesCreated: memoriesCount.count,
      likesReceived: likesReceived.count,
      badgesEarned: badgesCount.count,
    };
  }
}

export const storage = new DatabaseStorage();
