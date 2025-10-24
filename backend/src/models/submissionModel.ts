import pool from "../config/db";

export type SubmissionStatus = 
  | "Pending" 
  | "Running"
  | "Accepted" 
  | "Wrong Answer" 
  | "Time Limit Exceeded" 
  | "Runtime Error" 
  | "Compilation Error"
  | "Internal Error";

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
  result_details?: any;
  created_at?: Date;
}

export interface SubmissionWithDetails extends Submission {
  username?: string;
  problem_title?: string;
}

export const getAllSubmissions = async (): Promise<SubmissionWithDetails[]> => {
  const result = await pool.query(`
    SELECT 
      s.id, 
      s.user_id, 
      s.problem_id, 
      s.contest_id,
      s.code, 
      s.language, 
      s.status, 
      s.runtime,
      s.memory_used,
      s.result_details,
      s.created_at,
      u.username,
      p.title as problem_title
    FROM submissions s
    JOIN users u ON s.user_id = u.id
    JOIN problems p ON s.problem_id = p.id
    ORDER BY s.created_at DESC
  `);
  return result.rows;
};

export const getSubmissionById = async (id: number): Promise<SubmissionWithDetails | null> => {
  const result = await pool.query(`
    SELECT 
      s.id, 
      s.user_id, 
      s.problem_id, 
      s.code, 
      s.language, 
      s.status, 
      s.runtime, 
      s.created_at,
      u.username,
      p.title as problem_title
    FROM submissions s
    JOIN users u ON s.user_id = u.id
    JOIN problems p ON s.problem_id = p.id
    WHERE s.id = $1
  `, [id]);
  return result.rows[0] || null;
};

export const getSubmissionsByUser = async (userId: number): Promise<SubmissionWithDetails[]> => {
  const result = await pool.query(`
    SELECT 
      s.id, 
      s.user_id, 
      s.problem_id, 
      s.code, 
      s.language, 
      s.status, 
      s.runtime, 
      s.created_at,
      u.username,
      p.title as problem_title
    FROM submissions s
    JOIN users u ON s.user_id = u.id
    JOIN problems p ON s.problem_id = p.id
    WHERE s.user_id = $1
    ORDER BY s.created_at DESC
  `, [userId]);
  return result.rows;
};

export const getSubmissionsByProblem = async (problemId: number): Promise<SubmissionWithDetails[]> => {
  const result = await pool.query(`
    SELECT 
      s.id, 
      s.user_id, 
      s.problem_id, 
      s.code, 
      s.language, 
      s.status, 
      s.runtime, 
      s.created_at,
      u.username,
      p.title as problem_title
    FROM submissions s
    JOIN users u ON s.user_id = u.id
    JOIN problems p ON s.problem_id = p.id
    WHERE s.problem_id = $1
    ORDER BY s.created_at DESC
  `, [problemId]);
  return result.rows;
};

export const createSubmission = async (
  userId: number,
  problemId: number,
  code: string,
  language: string,
  contestId?: string
): Promise<Submission> => {
  const result = await pool.query(
    "INSERT INTO submissions (user_id, problem_id, contest_id, code, language, status) VALUES ($1, $2, $3, $4, $5, 'Pending') RETURNING *",
    [userId, problemId, contestId, code, language]
  );
  return result.rows[0];
};

export const updateSubmissionStatus = async (
  id: number,
  status: SubmissionStatus,
  runtime?: number,
  memoryUsed?: number,
  resultDetails?: any
): Promise<Submission | null> => {
  const result = await pool.query(
    "UPDATE submissions SET status = $1, runtime = $2, memory_used = $3, result_details = $4 WHERE id = $5 RETURNING *",
    [status, runtime, memoryUsed, JSON.stringify(resultDetails), id]
  );
  return result.rows[0] || null;
};

export const getSubmissionStats = async () => {
  const result = await pool.query(`
    SELECT 
      COUNT(*) as total_submissions,
      COUNT(CASE WHEN status = 'Accepted' THEN 1 END) as accepted_submissions,
      COUNT(CASE WHEN status = 'Wrong Answer' THEN 1 END) as wrong_answer,
      COUNT(CASE WHEN status = 'Time Limit Exceeded' THEN 1 END) as time_limit_exceeded,
      COUNT(CASE WHEN status = 'Runtime Error' THEN 1 END) as runtime_error,
      COUNT(CASE WHEN status = 'Compilation Error' THEN 1 END) as compilation_error,
      COUNT(CASE WHEN status = 'Pending' THEN 1 END) as pending
    FROM submissions
  `);
  return result.rows[0];
};