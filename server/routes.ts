import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertMemorySchema, insertCommentSchema, insertLikeSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Memory routes
  app.get('/api/memories', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;
      const memories = await storage.getPublicMemories(limit, offset);
      res.json(memories);
    } catch (error) {
      console.error("Error fetching memories:", error);
      res.status(500).json({ message: "Failed to fetch memories" });
    }
  });

  app.get('/api/memories/search', async (req, res) => {
    try {
      const query = req.query.q as string || '';
      const emotionIds = req.query.emotions ? (req.query.emotions as string).split(',') : undefined;
      const memories = await storage.searchMemories(query, emotionIds);
      res.json(memories);
    } catch (error) {
      console.error("Error searching memories:", error);
      res.status(500).json({ message: "Failed to search memories" });
    }
  });

  app.get('/api/memories/:id', async (req, res) => {
    try {
      const memory = await storage.getMemoryWithDetails(req.params.id);
      if (!memory) {
        return res.status(404).json({ message: "Memory not found" });
      }
      res.json(memory);
    } catch (error) {
      console.error("Error fetching memory:", error);
      res.status(500).json({ message: "Failed to fetch memory" });
    }
  });

  app.post('/api/memories', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const memoryData = insertMemorySchema.parse({
        ...req.body,
        userId,
      });

      const memory = await storage.createMemory(memoryData);

      // Add emotions if provided
      if (req.body.emotionIds && Array.isArray(req.body.emotionIds)) {
        for (const emotionId of req.body.emotionIds) {
          await storage.addMemoryEmotion({
            memoryId: memory.id,
            emotionId,
          });
        }
      }

      // Award points for creating a memory
      await storage.updateUserPoints(userId, 10);

      // Check for first memory badge
      const userMemories = await storage.getUserMemories(userId);
      if (userMemories.length === 1) {
        // Award "First Memory" badge (you'd need to seed this badge)
        // await storage.awardBadge(userId, "first-memory-badge-id");
      }

      res.status(201).json(memory);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid memory data", errors: error.errors });
      }
      console.error("Error creating memory:", error);
      res.status(500).json({ message: "Failed to create memory" });
    }
  });

  app.get('/api/memories/:id/comments', async (req, res) => {
    try {
      const comments = await storage.getMemoryComments(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post('/api/memories/:id/comments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const commentData = insertCommentSchema.parse({
        ...req.body,
        userId,
        memoryId: req.params.id,
      });

      const comment = await storage.createComment(commentData);
      
      // Award points for commenting
      await storage.updateUserPoints(userId, 5);

      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid comment data", errors: error.errors });
      }
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  app.post('/api/memories/:id/like', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const liked = await storage.toggleLike(userId, req.params.id);
      
      if (liked) {
        // Award points for liking
        await storage.updateUserPoints(userId, 2);
      }

      res.json({ liked });
    } catch (error) {
      console.error("Error toggling like:", error);
      res.status(500).json({ message: "Failed to toggle like" });
    }
  });

  app.get('/api/memories/:id/liked', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const like = await storage.getUserLike(userId, req.params.id);
      res.json({ liked: !!like });
    } catch (error) {
      console.error("Error checking like status:", error);
      res.status(500).json({ message: "Failed to check like status" });
    }
  });

  // User routes
  app.get('/api/user/memories', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const memories = await storage.getUserMemories(userId);
      res.json(memories);
    } catch (error) {
      console.error("Error fetching user memories:", error);
      res.status(500).json({ message: "Failed to fetch user memories" });
    }
  });

  app.get('/api/user/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  app.get('/api/user/badges', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const badges = await storage.getUserBadges(userId);
      res.json(badges);
    } catch (error) {
      console.error("Error fetching user badges:", error);
      res.status(500).json({ message: "Failed to fetch user badges" });
    }
  });

  // Emotion routes
  app.get('/api/emotions', async (req, res) => {
    try {
      const emotions = await storage.getEmotions();
      res.json(emotions);
    } catch (error) {
      console.error("Error fetching emotions:", error);
      res.status(500).json({ message: "Failed to fetch emotions" });
    }
  });

  // Candle routes
  app.get('/api/candles', async (req, res) => {
    try {
      const candles = await storage.getCandles();
      res.json(candles);
    } catch (error) {
      console.error("Error fetching candles:", error);
      res.status(500).json({ message: "Failed to fetch candles" });
    }
  });

  app.get('/api/candles/recommendations', async (req, res) => {
    try {
      const emotionIds = req.query.emotions ? (req.query.emotions as string).split(',') : [];
      const candles = await storage.getCandleRecommendations(emotionIds);
      res.json(candles);
    } catch (error) {
      console.error("Error fetching candle recommendations:", error);
      res.status(500).json({ message: "Failed to fetch candle recommendations" });
    }
  });

  // Challenge routes
  app.get('/api/challenges', async (req, res) => {
    try {
      const challenges = await storage.getActiveChallenges();
      res.json(challenges);
    } catch (error) {
      console.error("Error fetching challenges:", error);
      res.status(500).json({ message: "Failed to fetch challenges" });
    }
  });

  app.get('/api/user/challenges', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const completions = await storage.getUserChallengeCompletions(userId);
      res.json(completions);
    } catch (error) {
      console.error("Error fetching user challenges:", error);
      res.status(500).json({ message: "Failed to fetch user challenges" });
    }
  });

  app.post('/api/challenges/:id/complete', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const challengeId = req.params.id;
      const memoryId = req.body.memoryId;

      await storage.completeChallenge(userId, challengeId, memoryId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error completing challenge:", error);
      res.status(500).json({ message: "Failed to complete challenge" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
