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
  private getContestKey(contestId: string): string {
    return `contest:leaderboard:${contestId}`;
  }

  private getGlobalKey(): string {
    return "global:leaderboard";
  }

  private getProblemKey(problemId: number): string {
    return `problem:leaderboard:${problemId}`;
  }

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
        const currentData = await redis.hget(key, userKey);
        let userData: ContestScore = {
          userId,
          problemsSolved: 0,
          totalPenalty: 0,
          lastAcceptedTime: new Date(0),
        };

        if (currentData) {
          try {
            userData = { ...userData, ...JSON.parse(currentData) };
          } catch (error) {
            logger.error(`Error parsing user data for user ${userId}:`, error);
          }
        }

        if (currentData) {
          userData = JSON.parse(currentData);
          userData.problemsSolved = (userData.problemsSolved || 0) + 1;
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

        const score = userData.problemsSolved * 100 - userData.totalPenalty;

        await redis.hset(key, userKey, JSON.stringify(userData));
        await redis.zadd(key + ":scores", score, userId.toString());

        logger.info("Contest leaderboard updated", {
          contestId,
          userId,
          problemId,
          score,
          problemsSolved: userData.problemsSolved,
        });
      }
    } catch (error: any) {
      logger.error("Error updating contest leaderboard", {
        contestId,
        userId,
        problemId,
        error: error.message,
      });
      throw error;
    }
  }

  async getContestLeaderboard(
    contestId: string,
    limit: number = 100
  ): Promise<LeaderboardEntry[]> {
    try {
      const key = this.getContestKey(contestId);
      const scoresKey = key + ":scores";

      const results = await redis.zrevrange(scoresKey, 0, limit - 1, "WITHSCORES");
      const leaderboard: LeaderboardEntry[] = [];

      for (let i = 0; i < results.length; i += 2) {
        const member = results[i];
        const scoreStr = results[i + 1];
        if (!member || !scoreStr) continue; // ✅ skip undefined

        const userId = parseInt(member);
        const score = parseFloat(scoreStr);

        const user = await getUserById(userId);
        if (!user) continue;

        const userDataStr = await redis.hget(key, `user:${userId}`);
        const userData: ContestScore = userDataStr
          ? JSON.parse(userDataStr)
          : {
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
          totalSubmissions: 0,
          lastSubmissionTime: userData.lastAcceptedTime,
          penalty: userData.totalPenalty,
        });
      }

      return leaderboard;
    } catch (error: any) {
      logger.error("Error getting contest leaderboard", {
        contestId,
        error: error.message,
      });
      throw error;
    }
  }

  async updateGlobalScore(userId: number, problemsSolved: number): Promise<void> {
    try {
      const key = this.getGlobalKey();
      await redis.zadd(key, problemsSolved, userId.toString());

      logger.info("Global leaderboard updated", { userId, problemsSolved });
    } catch (error: any) {
      logger.error("Error updating global leaderboard", {
        userId,
        error: error.message,
      });
      throw error;
    }
  }

  async getGlobalLeaderboard(limit: number = 100): Promise<LeaderboardEntry[]> {
    try {
      const key = this.getGlobalKey();
      const results = await redis.zrevrange(key, 0, limit - 1, "WITHSCORES");
      const leaderboard: LeaderboardEntry[] = [];

      for (let i = 0; i < results.length; i += 2) {
        const member = results[i];
        const scoreStr = results[i + 1];
        if (!member || !scoreStr) continue; // ✅ skip undefined

        const userId = parseInt(member);
        const problemsSolved = parseFloat(scoreStr);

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

  async getUserContestRank(contestId: string, userId: number): Promise<number | null> {
    try {
      const key = this.getContestKey(contestId) + ":scores";
      const rank = await redis.zrevrank(key, userId.toString());
      return rank !== null ? rank + 1 : null;
    } catch (error: any) {
      logger.error("Error getting user contest rank", {
        contestId,
        userId,
        error: error.message,
      });
      return null;
    }
  }

  async getUserGlobalRank(userId: number): Promise<number | null> {
    try {
      const key = this.getGlobalKey();
      const rank = await redis.zrevrank(key, userId.toString());
      return rank !== null ? rank + 1 : null;
    } catch (error: any) {
      logger.error("Error getting user global rank", { userId, error: error.message });
      return null;
    }
  }

  async clearContestLeaderboard(contestId: string): Promise<void> {
    try {
      const key = this.getContestKey(contestId);
      const scoresKey = key + ":scores";

      await redis.del(key);
      await redis.del(scoresKey);

      logger.info("Contest leaderboard cleared", { contestId });
    } catch (error: any) {
      logger.error("Error clearing contest leaderboard", { contestId, error: error.message });
      throw error;
    }
  }

  async getLeaderboardStats(contestId?: string): Promise<any> {
    try {
      if (contestId) {
        const key = this.getContestKey(contestId) + ":scores";
        const totalParticipants = await redis.zcard(key);
        const topScoreArr = await redis.zrevrange(key, 0, 0, "WITHSCORES");
        const topScore = topScoreArr[1] ? parseFloat(topScoreArr[1]) : 0;

        return { totalParticipants, topScore, contestId };
      } else {
        const key = this.getGlobalKey();
        const totalUsers = await redis.zcard(key);
        const topScoreArr = await redis.zrevrange(key, 0, 0, "WITHSCORES");
        const topScore = topScoreArr[1] ? parseFloat(topScoreArr[1]) : 0;

        return { totalUsers, topScore };
      }
    } catch (error: any) {
      logger.error("Error getting leaderboard stats", { contestId, error: error.message });
      throw error;
    }
  }
}

export default new LeaderboardService();
