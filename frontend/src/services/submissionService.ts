import api from './api';

export interface SubmitCodeData {
  problem_id: number;
  code: string;
  language: string;
  contest_id?: string;
}

export type SubmissionStatus =
  | 'Pending'
  | 'Running'
  | 'Accepted'
  | 'Wrong Answer'
  | 'Time Limit Exceeded'
  | 'Runtime Error'
  | 'Compilation Error'
  | 'Internal Error';

export interface Submission {
  id: number;
  user_id: number;
  problem_id: number;
  contest_id?: string;
  code: string;
  language: string;
  status: SubmissionStatus;
  runtime?: number;
  memory_used?: number;
  result_details?: {
    testResults?: TestResult[];
    totalTestCases?: number;
    passedTestCases?: number;
    executionTime?: number;
    memoryUsed?: number;
  };
  created_at: string;
}

export interface TestResult {
  testCaseId: string;
  status: string;
  stdout?: string;
  stderr?: string;
  time?: number;
  memory?: number;
  isHidden: boolean;
}

export interface SubmissionStats {
  total: number;
  accepted: number;
  wrongAnswer: number;
  timeLimitExceeded: number;
  runtimeError: number;
  compilationError: number;
}

class SubmissionService {
  async submitCode(data: SubmitCodeData): Promise<Submission> {
    const response = await api.post<{ success: boolean; data: Submission }>('/submissions', data);
    return response.data.data;
  }

  async getSubmissionById(id: number): Promise<Submission> {
    const response = await api.get<{ success: boolean; data: Submission }>(`/submissions/${id}`);
    return response.data.data;
  }

  async getMySubmissions(): Promise<Submission[]> {
    const response = await api.get<{ success: boolean; data: Submission[] }>('/submissions/user/me');
    return response.data.data;
  }

  async getSubmissionsByProblem(problemId: number): Promise<Submission[]> {
    const response = await api.get<{ success: boolean; data: Submission[] }>('/submissions', {
      params: { problemId },
    });
    return response.data.data;
  }

  async getSubmissionStats(): Promise<SubmissionStats> {
    const response = await api.get<{ success: boolean; data: SubmissionStats }>('/submissions/stats');
    return response.data.data;
  }

  // Poll submission status until completion
  async pollSubmissionResult(submissionId: number, maxAttempts: number = 30): Promise<Submission> {
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      const submission = await this.getSubmissionById(submissionId);
      
      if (submission.status !== 'Pending' && submission.status !== 'Running') {
        return submission;
      }
      
      // Wait 1 second before next poll
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;
    }
    
    throw new Error('Submission timeout - taking too long to process');
  }
}

export default new SubmissionService();
