import api from './api';

export interface Problem {
  id: number;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  created_at: string;
  tags?: Tag[];
}

export interface Tag {
  id: number;
  name: string;
  color: string;
}

export interface TestCase {
  id: string;
  problem_id?: number;
  input: string;
  expected_output: string;
  is_hidden: boolean;
  is_sample: boolean;
  time_limit?: number;
  memory_limit?: number;
}

class ProblemService {
  async getAllProblems(difficulty?: string): Promise<Problem[]> {
    const params = difficulty ? { difficulty } : {};
    const response = await api.get<{ success: boolean; data: Problem[] }>('/problems', { params });
    return response.data.data;
  }

  async getProblemById(id: number): Promise<Problem> {
    const response = await api.get<{ success: boolean; data: Problem }>(`/problems/${id}`);
    return response.data.data;
  }

  async getTestCases(problemId: number, includeHidden: boolean = false): Promise<TestCase[]> {
    const response = await api.get<{ success: boolean; data: TestCase[] }>(
      `/problems/${problemId}/test-cases`,
      { params: { includeHidden } }
    );
    return response.data.data;
  }

  async createProblem(problem: Omit<Problem, 'id' | 'created_at'>): Promise<Problem> {
    const response = await api.post<{ success: boolean; data: Problem }>('/problems', problem);
    return response.data.data;
  }

  async updateProblem(id: number, problem: Partial<Problem>): Promise<Problem> {
    const response = await api.put<{ success: boolean; data: Problem }>(`/problems/${id}`, problem);
    return response.data.data;
  }

  async deleteProblem(id: number): Promise<void> {
    await api.delete(`/problems/${id}`);
  }
}

export default new ProblemService();
