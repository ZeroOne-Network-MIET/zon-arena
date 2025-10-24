import pool from "../config/db";
import { v4 as uuidv4 } from "uuid";

export interface TestCase {
  id: string;
  problem_id: number;
  input: string;
  expected_output: string;
  is_hidden: boolean;
  is_sample: boolean;
  time_limit?: number;
  memory_limit?: number;
  created_at?: Date;
}

export const getAllTestCases = async (): Promise<TestCase[]> => {
  const result = await pool.query(`
    SELECT * FROM test_cases ORDER BY created_at DESC
  `);
  return result.rows;
};

export const getTestCasesByProblem = async (
  problemId: number,
  includeHidden: boolean = false
): Promise<TestCase[]> => {
  let query = `
    SELECT * FROM test_cases 
    WHERE problem_id = $1
  `;
  
  if (!includeHidden) {
    query += ` AND is_hidden = false`;
  }
  
  query += ` ORDER BY is_sample DESC, created_at ASC`;
  
  const result = await pool.query(query, [problemId]);
  return result.rows;
};

export const getSampleTestCases = async (problemId: number): Promise<TestCase[]> => {
  const result = await pool.query(`
    SELECT * FROM test_cases 
    WHERE problem_id = $1 AND is_sample = true
    ORDER BY created_at ASC
  `, [problemId]);
  return result.rows;
};

export const getHiddenTestCases = async (problemId: number): Promise<TestCase[]> => {
  const result = await pool.query(`
    SELECT * FROM test_cases 
    WHERE problem_id = $1 AND is_hidden = true
    ORDER BY created_at ASC
  `, [problemId]);
  return result.rows;
};

export const getTestCaseById = async (id: string): Promise<TestCase | null> => {
  const result = await pool.query(`
    SELECT * FROM test_cases WHERE id = $1
  `, [id]);
  return result.rows[0] || null;
};

export const createTestCase = async (
  problemId: number,
  input: string,
  expectedOutput: string,
  isHidden: boolean = false,
  isSample: boolean = false,
  timeLimit?: number,
  memoryLimit?: number
): Promise<TestCase> => {
  const id = uuidv4();
  const result = await pool.query(`
    INSERT INTO test_cases (id, problem_id, input, expected_output, is_hidden, is_sample, time_limit, memory_limit)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *
  `, [id, problemId, input, expectedOutput, isHidden, isSample, timeLimit, memoryLimit]);
  return result.rows[0];
};

export const updateTestCase = async (
  id: string,
  input: string,
  expectedOutput: string,
  isHidden: boolean,
  isSample: boolean,
  timeLimit?: number,
  memoryLimit?: number
): Promise<TestCase | null> => {
  const result = await pool.query(`
    UPDATE test_cases 
    SET input = $2, expected_output = $3, is_hidden = $4, is_sample = $5, time_limit = $6, memory_limit = $7
    WHERE id = $1
    RETURNING *
  `, [id, input, expectedOutput, isHidden, isSample, timeLimit, memoryLimit]);
  return result.rows[0] || null;
};

export const deleteTestCase = async (id: string): Promise<boolean> => {
  const result = await pool.query(`
    DELETE FROM test_cases WHERE id = $1
  `, [id]);
  return result.rowCount !== null && result.rowCount > 0;
};

export const deleteTestCasesByProblem = async (problemId: number): Promise<boolean> => {
  const result = await pool.query(`
    DELETE FROM test_cases WHERE problem_id = $1
  `, [problemId]);
  return result.rowCount !== null && result.rowCount > 0;
};
