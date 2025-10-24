import pool from "../config/db";
import { v4 as uuidv4 } from "uuid";

export interface Contest {
  id: string;
  title: string;
  description: string;
  start_time: Date;
  duration: number; // in minutes
  max_participants?: number;
  is_public: boolean;
  created_by: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface ContestProblem {
  contest_id: string;
  problem_id: number;
  points: number;
  order_index: number;
}

export interface ContestParticipant {
  contest_id: string;
  user_id: number;
  joined_at: Date;
  final_score?: number;
  final_rank?: number;
}

export const getAllContests = async (): Promise<Contest[]> => {
  const result = await pool.query(`
    SELECT c.*, u.username as created_by_username
    FROM contests c
    JOIN users u ON c.created_by = u.id
    ORDER BY c.start_time DESC
  `);
  return result.rows;
};

export const getContestById = async (id: string): Promise<Contest | null> => {
  const result = await pool.query(`
    SELECT c.*, u.username as created_by_username
    FROM contests c
    JOIN users u ON c.created_by = u.id
    WHERE c.id = $1
  `, [id]);
  return result.rows[0] || null;
};

export const getUpcomingContests = async (): Promise<Contest[]> => {
  const result = await pool.query(`
    SELECT c.*, u.username as created_by_username
    FROM contests c
    JOIN users u ON c.created_by = u.id
    WHERE c.start_time > NOW()
    ORDER BY c.start_time ASC
  `);
  return result.rows;
};

export const getOngoingContests = async (): Promise<Contest[]> => {
  const result = await pool.query(`
    SELECT c.*, u.username as created_by_username
    FROM contests c
    JOIN users u ON c.created_by = u.id
    WHERE c.start_time <= NOW() 
    AND (c.start_time + INTERVAL '1 minute' * c.duration) > NOW()
    ORDER BY c.start_time ASC
  `);
  return result.rows;
};

export const getPastContests = async (): Promise<Contest[]> => {
  const result = await pool.query(`
    SELECT c.*, u.username as created_by_username
    FROM contests c
    JOIN users u ON c.created_by = u.id
    WHERE (c.start_time + INTERVAL '1 minute' * c.duration) <= NOW()
    ORDER BY c.start_time DESC
  `);
  return result.rows;
};

export const createContest = async (
  title: string,
  description: string,
  startTime: Date,
  duration: number,
  createdBy: number,
  maxParticipants?: number,
  isPublic: boolean = true
): Promise<Contest> => {
  const id = uuidv4();
  const result = await pool.query(`
    INSERT INTO contests (id, title, description, start_time, duration, max_participants, is_public, created_by)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *
  `, [id, title, description, startTime, duration, maxParticipants, isPublic, createdBy]);
  return result.rows[0];
};

export const updateContest = async (
  id: string,
  title: string,
  description: string,
  startTime: Date,
  duration: number,
  maxParticipants?: number,
  isPublic: boolean = true
): Promise<Contest | null> => {
  const result = await pool.query(`
    UPDATE contests 
    SET title = $2, description = $3, start_time = $4, duration = $5, 
        max_participants = $6, is_public = $7, updated_at = NOW()
    WHERE id = $1
    RETURNING *
  `, [id, title, description, startTime, duration, maxParticipants, isPublic]);
  return result.rows[0] || null;
};

export const deleteContest = async (id: string): Promise<boolean> => {
  const result = await pool.query(`
    DELETE FROM contests WHERE id = $1
  `, [id]);
  return result.rowCount !== null && result.rowCount > 0;
};

// Contest Problems
export const getContestProblems = async (contestId: string): Promise<any[]> => {
  const result = await pool.query(`
    SELECT cp.*, p.title, p.difficulty, p.description
    FROM contest_problems cp
    JOIN problems p ON cp.problem_id = p.id
    WHERE cp.contest_id = $1
    ORDER BY cp.order_index ASC
  `, [contestId]);
  return result.rows;
};

export const addProblemToContest = async (
  contestId: string,
  problemId: number,
  points: number,
  orderIndex: number
): Promise<void> => {
  await pool.query(`
    INSERT INTO contest_problems (contest_id, problem_id, points, order_index)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (contest_id, problem_id) DO UPDATE SET
    points = $3, order_index = $4
  `, [contestId, problemId, points, orderIndex]);
};

export const removeProblemFromContest = async (
  contestId: string,
  problemId: number
): Promise<boolean> => {
  const result = await pool.query(`
    DELETE FROM contest_problems WHERE contest_id = $1 AND problem_id = $2
  `, [contestId, problemId]);
  return result.rowCount !== null && result.rowCount > 0;
};

// Contest Participants
export const getContestParticipants = async (contestId: string): Promise<any[]> => {
  const result = await pool.query(`
    SELECT cp.*, u.username, u.email
    FROM contest_participants cp
    JOIN users u ON cp.user_id = u.id
    WHERE cp.contest_id = $1
    ORDER BY cp.joined_at ASC
  `, [contestId]);
  return result.rows;
};

export const joinContest = async (contestId: string, userId: number): Promise<void> => {
  await pool.query(`
    INSERT INTO contest_participants (contest_id, user_id, joined_at)
    VALUES ($1, $2, NOW())
    ON CONFLICT (contest_id, user_id) DO NOTHING
  `, [contestId, userId]);
};

export const leaveContest = async (contestId: string, userId: number): Promise<boolean> => {
  const result = await pool.query(`
    DELETE FROM contest_participants WHERE contest_id = $1 AND user_id = $2
  `, [contestId, userId]);
  return result.rowCount !== null && result.rowCount > 0;
};

export const isUserParticipant = async (contestId: string, userId: number): Promise<boolean> => {
  const result = await pool.query(`
    SELECT 1 FROM contest_participants WHERE contest_id = $1 AND user_id = $2
  `, [contestId, userId]);
  return result.rows.length > 0;
};

export const getContestStats = async (contestId: string): Promise<any> => {
  const result = await pool.query(`
    SELECT 
      COUNT(DISTINCT cp.user_id) as total_participants,
      COUNT(DISTINCT s.user_id) as active_participants,
      COUNT(s.id) as total_submissions,
      COUNT(CASE WHEN s.status = 'Accepted' THEN 1 END) as accepted_submissions
    FROM contest_participants cp
    LEFT JOIN submissions s ON cp.user_id = s.user_id AND s.contest_id = $1
    WHERE cp.contest_id = $1
  `, [contestId]);
  return result.rows[0];
};
