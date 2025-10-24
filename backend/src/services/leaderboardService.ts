import redis from "../config/redis";
import logger from "../config/logger";
import { getUserById } from "../models/userModel";
import { getContestById } from "../models/contestModel";

export interface LeaderboardEntry {
  userId: number;
  username: string;
  score: number;
  rank: number;
  solvedProblems: number;
  totalSubmissions: number;
  lastSubmissionTime?: Date;
  penalty?: number; // For contest scoring
}

export interface ContestScore {
  userId: number;
  problemsSolved: number;
  totalPenalty: number; // Time penalty in minutes
  lastAcceptedTime: Date;
}

class LeaderboardService {
  // Contest leaderboard key format: contest:leaderboard:{contestId}
  private getContestKey(contestId: string): string {
    return `contest:leaderboard:${contestId}`;
  }

  // Global leaderboard key
  private getGlobalKey(): string {
    return "global:leaderboard";
  }

  // Problem-specific leaderboard key
  private getProblemKey(problemId: number): string {
    return `problem:leaderboard:${problemId}`;
  }

  // Update contest leaderboard
  async updateContestScore(
    contestId: string,
    userId: number,
    problemId: number,
    isAccepted: boolean,
    submissionTime: Date,
    penalty: number = 0
  ): Promise<void> {
    try {
      const key = this.getContestKey(contestId);
      const userKey = `user:${userId}`;
      
      if (isAccepted) {
        // Get current user data
        const currentData = await redis.hget(key, userKey);
        let userData: ContestScore;
        
        if (currentData) {
          userData = JSON.parse(currentData);
          // Only update if this problem wasn't solved before
          const solvedProblems = userData.problemsSolved || 0;
          userData.problemsSolved = solvedProblems + 1;
          userData.totalPenalty = (userData.totalPenalty || 0) + penalty;
          userData.lastAcceptedTime = submissionTime;
        } else {
          userData = {
            userId,
            problemsSolved: 1,
            totalPenalty: penalty,
            lastAcceptedTime: submissionTime,
          };
        }

        // Calculate score (problems solved * 100 - penalty)
        const score = userData.problemsSolved * 100 - userData.totalPenalty;
        
        // Update Redis hash and sorted set
        await redis.hset(key, userKey, JSON.stringify(userData));
        await redis.zadd(key + ":scores", score, userId.toString());
        
        logger.info("Contest leaderboard updated", { 
          contestId, 
          userId, 
          problemId, 
          score,
          problemsSolved: userData.problemsSolved
        });
      }
    } catch (error: any) {
      logger.error("Error updating contest leaderboard", { 
        contestId, 
        userId, 
        problemId, 
        error: error.message 
      });
      throw error;
    }
  }

  // Get contest leaderboard
  async getContestLeaderboard(
    contestId: string, 
    limit: number = 100
  ): Promise<LeaderboardEntry[]> {
    try {
      const key = this.getContestKey(contestId);
      const scoresKey = key + ":scores";
      
      // Get top users by score (descending)
      const results = await redis.zrevrange(scoresKey, 0, limit - 1, "WITHSCORES");
      const leaderboard: LeaderboardEntry[] = [];
      
      for (let i = 0; i < results.length; i += 2) {
        const userId = parseInt(results[i]);
        const score = parseFloat(results[i + 1]);
        
        // Get user details
        const user = await getUserById(userId);
        if (!user) continue;
        
        // Get contest-specific data
        const userDataStr = await redis.hget(key, `user:${userId}`);
        const userData: ContestScore = userDataStr ? JSON.parse(userDataStr) : {
          userId,
          problemsSolved: 0,
          totalPenalty: 0,
          lastAcceptedTime: new Date(),
        };
        
        leaderboard.push({
          userId,
          username: user.username,
          score,
          rank: Math.floor(i / 2) + 1,
          solvedProblems: userData.problemsSolved,
          totalSubmissions: 0, // Could be calculated if needed
          lastSubmissionTime: userData.lastAcceptedTime,
          penalty: userData.totalPenalty,
        });
      }
      
      return leaderboard;
    } catch (error: any) {
      logger.error("Error getting contest leaderboard", { 
        contestId, 
        error: error.message 
      });
      throw error;
    }
  }

  // Update global leaderboard (based on total problems solved)
  async updateGlobalScore(userId: number, problemsSolved: number): Promise<void> {
    try {
      const key = this.getGlobalKey();
      await redis.zadd(key, problemsSolved, userId.toString());
      
      logger.info("Global leaderboard updated", { userId, problemsSolved });
    } catch (error: any) {
      logger.error("Error updating global leaderboard", { 
        userId, 
        error: error.message 
      });
      throw error;
    }
  }

  // Get global leaderboard
  async getGlobalLeaderboard(limit: number = 100): Promise<LeaderboardEntry[]> {
    try {
      const key = this.getGlobalKey();
      const results = await redis.zrevrange(key, 0, limit - 1, "WITHSCORES");
      const leaderboard: LeaderboardEntry[] = [];
      
      for (let i = 0; i < results.length; i += 2) {
        const userId = parseInt(results[i]);
        const problemsSolved = parseFloat(results[i + 1]);
        
        const user = await getUserById(userId);
        if (!user) continue;
        
        leaderboard.push({
          userId,
          username: user.username,
          score: problemsSolved,
          rank: Math.floor(i / 2) + 1,
          solvedProblems: problemsSolved,
          totalSubmissions: 0,
        });
      }
      
      return leaderboard;
    } catch (error: any) {
      logger.error("Error getting global leaderboard", { error: error.message });
      throw error;
    }
  }

  // Get user's contest rank
  async getUserContestRank(contestId: string, userId: number): Promise<number | null> {
    try {
      const key = this.getContestKey(contestId) + ":scores";
      const rank = await redis.zrevrank(key, userId.toString());
      return rank !== null ? rank + 1 : null;
    } catch (error: any) {
      logger.error("Error getting user contest rank", { 
        contestId, 
        userId, 
        error: error.message 
      });
      return null;
    }
  }

  // Get user's global rank
  async getUserGlobalRank(userId: number): Promise<number | null> {
    try {
      const key = this.getGlobalKey();
      const rank = await redis.zrevrank(key, userId.toString());
      return rank !== null ? rank + 1 : null;
    } catch (error: any) {
      logger.error("Error getting user global rank", { 
        userId, 
        error: error.message 
      });
      return null;
    }
  }

  // Clear contest leaderboard
  async clearContestLeaderboard(contestId: string): Promise<void> {
    try {
      const key = this.getContestKey(contestId);
      const scoresKey = key + ":scores";
      
      await redis.del(key);
      await redis.del(scoresKey);
      
      logger.info("Contest leaderboard cleared", { contestId });
    } catch (error: any) {
      logger.error("Error clearing contest leaderboard", { 
        contestId, 
        error: error.message 
      });
      throw error;
    }
  }

  // Get leaderboard statistics
  async getLeaderboardStats(contestId?: string): Promise<any> {
    try {
      if (contestId) {
        const key = this.getContestKey(contestId) + ":scores";
        const totalParticipants = await redis.zcard(key);
        const topScore = await redis.zrevrange(key, 0, 0, "WITHSCORES");
        
        return {
          totalParticipants,
          topScore: topScore.length > 0 ? parseFloat(topScore[1]) : 0,
          contestId,
        };
      } else {
        const key = this.getGlobalKey();
        const totalUsers = await redis.zcard(key);
        const topScore = await redis.zrevrange(key, 0, 0, "WITHSCORES");
        
        return {
          totalUsers,
          topScore: topScore.length > 0 ? parseFloat(topScore[1]) : 0,
        };
      }
    } catch (error: any) {
      logger.error("Error getting leaderboard stats", { 
        contestId, 
        error: error.message 
      });
      throw error;
    }
  }
}

export default new LeaderboardService();
