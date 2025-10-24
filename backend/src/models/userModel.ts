import pool from "../config/db";
import bcrypt from "bcryptjs";

export interface User {
  id: number;
  username: string;
  email: string;
  password?: string;
  is_admin?: boolean;
  created_at?: Date;
}

export interface UserStats {
  id: number;
  username: string;
  email: string;
  total_submissions: number;
  solved_problems: number;
  created_at: Date;
}

export const getAllUsers = async (): Promise<UserStats[]> => {
  const result = await pool.query(`
    SELECT 
      u.id, 
      u.username, 
      u.email, 
      u.created_at,
      COUNT(s.id) as total_submissions,
      COUNT(DISTINCT CASE WHEN s.status = 'Accepted' THEN s.problem_id END) as solved_problems
    FROM users u
    LEFT JOIN submissions s ON u.id = s.user_id
    GROUP BY u.id, u.username, u.email, u.created_at
    ORDER BY solved_problems DESC, total_submissions DESC
  `);
  return result.rows;
};

export const getUserById = async (id: number): Promise<User | null> => {
  const result = await pool.query(
    "SELECT id, username, email, is_admin, created_at FROM users WHERE id = $1",
    [id]
  );
  return result.rows[0] || null;
};

export const getUserByUsername = async (username: string): Promise<User | null> => {
  const result = await pool.query(
    "SELECT id, username, email, is_admin, created_at FROM users WHERE username = $1",
    [username]
  );
  return result.rows[0] || null;
};

export const getUserByEmail = async (email: string): Promise<User | null> => {
  const result = await pool.query(
    "SELECT id, username, email, is_admin, created_at FROM users WHERE email = $1",
    [email]
  );
  return result.rows[0] || null;
};

export const getUserForAuth = async (email: string): Promise<User | null> => {
  const result = await pool.query(
    "SELECT id, username, email, password, is_admin, created_at FROM users WHERE email = $1",
    [email]
  );
  return result.rows[0] || null;
};

export const createUser = async (
  username: string,
  email: string,
  password: string,
  isAdmin: boolean = false
): Promise<User> => {
  const hashedPassword = await bcrypt.hash(password, 12);
  const result = await pool.query(
    "INSERT INTO users (username, email, password, is_admin) VALUES ($1, $2, $3, $4) RETURNING id, username, email, is_admin, created_at",
    [username, email, hashedPassword, isAdmin]
  );
  return result.rows[0];
};

export const getUserStats = async (userId: number): Promise<UserStats | null> => {
  const result = await pool.query(`
    SELECT 
      u.id, 
      u.username, 
      u.email, 
      u.created_at,
      COUNT(s.id) as total_submissions,
      COUNT(DISTINCT CASE WHEN s.status = 'Accepted' THEN s.problem_id END) as solved_problems
    FROM users u
    LEFT JOIN submissions s ON u.id = s.user_id
    WHERE u.id = $1
    GROUP BY u.id, u.username, u.email, u.created_at
  `, [userId]);
  return result.rows[0] || null;
};

export const getLeaderboard = async (limit: number = 100): Promise<UserStats[]> => {
  const result = await pool.query(`
    SELECT 
      u.id, 
      u.username, 
      u.email, 
      u.created_at,
      COUNT(s.id) as total_submissions,
      COUNT(DISTINCT CASE WHEN s.status = 'Accepted' THEN s.problem_id END) as solved_problems,
      RANK() OVER (ORDER BY COUNT(DISTINCT CASE WHEN s.status = 'Accepted' THEN s.problem_id END) DESC, COUNT(s.id) DESC) as rank
    FROM users u
    LEFT JOIN submissions s ON u.id = s.user_id
    GROUP BY u.id, u.username, u.email, u.created_at
    ORDER BY solved_problems DESC, total_submissions DESC
    LIMIT $1
  `, [limit]);
  return result.rows;
};

export const validatePassword = async (plainPassword: string, hashedPassword: string): Promise<boolean> => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};
