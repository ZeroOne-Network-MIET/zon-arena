import pool from "../config/db";

export interface Problem {
  id: number;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  created_at?: Date;
}

export interface ProblemWithStats extends Problem {
  total_submissions?: number;
  accepted_submissions?: number;
  acceptance_rate?: number;
}

export const getAllProblems = async (): Promise<ProblemWithStats[]> => {
  const result = await pool.query(`
    SELECT 
      p.id, 
      p.title, 
      p.description, 
      p.difficulty, 
      p.created_at,
      COUNT(s.id) as total_submissions,
      COUNT(CASE WHEN s.status = 'Accepted' THEN 1 END) as accepted_submissions,
      CASE 
        WHEN COUNT(s.id) > 0 THEN 
          ROUND(CAST((COUNT(CASE WHEN s.status = 'Accepted' THEN 1 END)::float / COUNT(s.id)::float) * 100 AS numeric), 2)
        ELSE 0 
      END as acceptance_rate
    FROM problems p
    LEFT JOIN submissions s ON p.id = s.problem_id
    GROUP BY p.id, p.title, p.description, p.difficulty, p.created_at
    ORDER BY p.id
  `);
  return result.rows;
};

export const getProblemById = async (id: number): Promise<Problem | null> => {
  const result = await pool.query(
    "SELECT id, title, description, difficulty, created_at FROM problems WHERE id = $1",
    [id]
  );
  return result.rows[0] || null;
};

export const createProblem = async (
  title: string,
  description: string,
  difficulty: 'Easy' | 'Medium' | 'Hard'
): Promise<Problem> => {
  const result = await pool.query(
    "INSERT INTO problems (title, description, difficulty) VALUES ($1, $2, $3) RETURNING id, title, description, difficulty, created_at",
    [title, description, difficulty]
  );
  return result.rows[0];
};

export const updateProblem = async (
  id: number,
  title: string,
  description: string,
  difficulty: 'Easy' | 'Medium' | 'Hard'
): Promise<Problem | null> => {
  const result = await pool.query(
    "UPDATE problems SET title = $1, description = $2, difficulty = $3 WHERE id = $4 RETURNING id, title, description, difficulty, created_at",
    [title, description, difficulty, id]
  );
  return result.rows[0] || null;
};

export const deleteProblem = async (id: number): Promise<boolean> => {
  const result = await pool.query("DELETE FROM problems WHERE id = $1", [id]);
  return result.rowCount !== null && result.rowCount > 0;
};

export const getProblemsByDifficulty = async (difficulty: string): Promise<Problem[]> => {
  const result = await pool.query(
    "SELECT id, title, description, difficulty, created_at FROM problems WHERE difficulty = $1 ORDER BY id",
    [difficulty]
  );
  return result.rows;
};
