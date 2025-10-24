import api from './api';

export interface Contest {
  id: string;
  title: string;
  description: string;
  start_time: string;
  duration: number; // in minutes
  max_participants?: number;
  is_public: boolean;
  created_by: number;
  created_at: string;
  problems?: ContestProblem[];
  participant_count?: number;
  is_registered?: boolean;
}

export interface ContestProblem {
  problem_id: number;
  title: string;
  difficulty: string;
  points: number;
  order_index: number;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  username: string;
  problems_solved: number;
  total_penalty: number;
  last_submission_time?: string;
  score: number;
}

export interface ContestStatus {
  status: 'upcoming' | 'ongoing' | 'ended';
  time_until_start?: number; // seconds
  time_remaining?: number; // seconds
}

class ContestService {
  async getAllContests(): Promise<Contest[]> {
    const response = await api.get<{ success: boolean; data: Contest[] }>('/contests');
    return response.data.data;
  }

  async getContestById(id: string): Promise<Contest> {
    const response = await api.get<{ success: boolean; data: Contest }>(`/contests/${id}`);
    return response.data.data;
  }

  async getContestStatus(id: string): Promise<ContestStatus> {
    const contest = await this.getContestById(id);
    const now = new Date();
    const startTime = new Date(contest.start_time);
    const endTime = new Date(startTime.getTime() + contest.duration * 60000);

    if (now < startTime) {
      return {
        status: 'upcoming',
        time_until_start: Math.floor((startTime.getTime() - now.getTime()) / 1000),
      };
    } else if (now >= startTime && now < endTime) {
      return {
        status: 'ongoing',
        time_remaining: Math.floor((endTime.getTime() - now.getTime()) / 1000),
      };
    } else {
      return {
        status: 'ended',
      };
    }
  }

  async joinContest(contestId: string): Promise<void> {
    await api.post(`/contests/${contestId}/join`);
  }

  async leaveContest(contestId: string): Promise<void> {
    await api.post(`/contests/${contestId}/leave`);
  }

  async getContestLeaderboard(contestId: string): Promise<LeaderboardEntry[]> {
    const response = await api.get<{ success: boolean; data: LeaderboardEntry[] }>(
      `/contests/${contestId}/leaderboard`
    );
    return response.data.data;
  }

  async getContestProblems(contestId: string): Promise<ContestProblem[]> {
    const response = await api.get<{ success: boolean; data: ContestProblem[] }>(
      `/contests/${contestId}/problems`
    );
    return response.data.data;
  }

  async createContest(contest: Omit<Contest, 'id' | 'created_at' | 'created_by'>): Promise<Contest> {
    const response = await api.post<{ success: boolean; data: Contest }>('/contests', contest);
    return response.data.data;
  }

  async updateContest(id: string, contest: Partial<Contest>): Promise<Contest> {
    const response = await api.put<{ success: boolean; data: Contest }>(`/contests/${id}`, contest);
    return response.data.data;
  }

  async deleteContest(id: string): Promise<void> {
    await api.delete(`/contests/${id}`);
  }
}

export default new ContestService();
