import pool from "../config/db";

export interface Tag {
  id: number;
  name: string;
  description?: string;
  color?: string;
  created_at?: Date;
}

export interface ProblemTag {
  problem_id: number;
  tag_id: number;
}

export const getAllTags = async (): Promise<Tag[]> => {
  const result = await pool.query(`
    SELECT * FROM tags ORDER BY name ASC
  `);
  return result.rows;
};

export const getTagById = async (id: number): Promise<Tag | null> => {
  const result = await pool.query(`
    SELECT * FROM tags WHERE id = $1
  `, [id]);
  return result.rows[0] || null;
};

export const getTagByName = async (name: string): Promise<Tag | null> => {
  const result = await pool.query(`
    SELECT * FROM tags WHERE LOWER(name) = LOWER($1)
  `, [name]);
  return result.rows[0] || null;
};

export const createTag = async (
  name: string,
  description?: string,
  color?: string
): Promise<Tag> => {
  const result = await pool.query(`
    INSERT INTO tags (name, description, color)
    VALUES ($1, $2, $3)
    RETURNING *
  `, [name, description, color]);
  return result.rows[0];
};

export const updateTag = async (
  id: number,
  name: string,
  description?: string,
  color?: string
): Promise<Tag | null> => {
  const result = await pool.query(`
    UPDATE tags 
    SET name = $2, description = $3, color = $4
    WHERE id = $1
    RETURNING *
  `, [id, name, description, color]);
  return result.rows[0] || null;
};

export const deleteTag = async (id: number): Promise<boolean> => {
  const result = await pool.query(`
    DELETE FROM tags WHERE id = $1
  `, [id]);
  return result.rowCount !== null && result.rowCount > 0;
};

// Problem-Tag relationships
export const getTagsByProblem = async (problemId: number): Promise<Tag[]> => {
  const result = await pool.query(`
    SELECT t.* FROM tags t
    JOIN problem_tags pt ON t.id = pt.tag_id
    WHERE pt.problem_id = $1
    ORDER BY t.name ASC
  `, [problemId]);
  return result.rows;
};

export const getProblemsByTag = async (tagId: number): Promise<number[]> => {
  const result = await pool.query(`
    SELECT problem_id FROM problem_tags WHERE tag_id = $1
  `, [tagId]);
  return result.rows.map(row => row.problem_id);
};

export const addTagToProblem = async (problemId: number, tagId: number): Promise<void> => {
  await pool.query(`
    INSERT INTO problem_tags (problem_id, tag_id)
    VALUES ($1, $2)
    ON CONFLICT (problem_id, tag_id) DO NOTHING
  `, [problemId, tagId]);
};

export const removeTagFromProblem = async (problemId: number, tagId: number): Promise<boolean> => {
  const result = await pool.query(`
    DELETE FROM problem_tags WHERE problem_id = $1 AND tag_id = $2
  `, [problemId, tagId]);
  return result.rowCount !== null && result.rowCount > 0;
};

export const removeAllTagsFromProblem = async (problemId: number): Promise<boolean> => {
  const result = await pool.query(`
    DELETE FROM problem_tags WHERE problem_id = $1
  `, [problemId]);
  return result.rowCount !== null && result.rowCount > 0;
};
