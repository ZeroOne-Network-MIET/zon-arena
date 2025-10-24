export interface User {
  id: number;
  username: string;
  email: string;
  is_admin: boolean;
  created_at: string;
}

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
  description?: string;
}

export interface TestCase {
  id: string;
  problem_id: number;
  input: string;
  expected_output: string;
  is_hidden: boolean;
  is_sample: boolean;
  time_limit?: number;
  memory_limit?: number;
}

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
  result_details?: SubmissionResultDetails;
  created_at: string;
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

export interface SubmissionResultDetails {
  testResults?: TestResult[];
  totalTestCases?: number;
  passedTestCases?: number;
  executionTime?: number;
  memoryUsed?: number;
  error?: string;
}

export interface TestResult {
  testCaseId: string;
  status: string;
  stdout?: string;
  stderr?: string;
  time?: number;
  memory?: number;
  isHidden: boolean;
  error?: string;
}

export interface Contest {
  id: string;
  title: string;
  description: string;
  start_time: string;
  duration: number;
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
  total_penalty?: number;
  last_submission_time?: string;
  score: number;
}

export const LANGUAGE_OPTIONS = [
  { value: 'python', label: 'Python 3', monaco: 'python' },
  { value: 'javascript', label: 'JavaScript', monaco: 'javascript' },
  { value: 'java', label: 'Java', monaco: 'java' },
  { value: 'cpp', label: 'C++', monaco: 'cpp' },
  { value: 'c', label: 'C', monaco: 'c' },
  { value: 'python3', label: 'Python 3', monaco: 'python' },
] as const;

export const DEFAULT_CODE_TEMPLATES: Record<string, string> = {
  python: '# Write your solution here\ndef solve():\n    pass\n',
  python3: '# Write your solution here\ndef solve():\n    pass\n',
  javascript: '// Write your solution here\nfunction solve() {\n    \n}\n',
  java: 'public class Solution {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}\n',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n',
  c: '#include <stdio.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n',
};
