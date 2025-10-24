import api from './api';

export interface UserStats {
  totalSubmissions: number;
  acceptedSubmissions: number;
  problemsSolved: number;
  contestsParticipated: number;
  rank?: number;
}

export interface LeaderboardUser {
  rank: number;
  id: number;
  username: string;
  email: string;
  problems_solved: number;
  total_submissions: number;
  acceptance_rate?: number;
}

class UserService {
  async getUserStats(userId: number): Promise<UserStats> {
    const response = await api.get<{ success: boolean; data: UserStats }>(`/users/${userId}/stats`);
    return response.data.data;
  }

  async getLeaderboard(limit: number = 100): Promise<LeaderboardUser[]> {
    const response = await api.get<{ success: boolean; data: LeaderboardUser[] }>('/users/leaderboard', {
      params: { limit },
    });
    return response.data.data;
  }

  async getUserByUsername(username: string) {
    const response = await api.get(`/users/username/${username}`);
    return response.data.data;
  }
}

export default new UserService();
