import pool from "../config/db";

const initializeDatabase = async () => {
  try {
    console.log("🔄 Initializing database (tables only)...");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        is_admin BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS problems (
        id SERIAL PRIMARY KEY,
        title VARCHAR(100) UNIQUE NOT NULL,
        description TEXT NOT NULL,
        difficulty VARCHAR(20) CHECK (difficulty IN ('Easy','Medium','Hard')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS contests (
        id UUID PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        start_time TIMESTAMP NOT NULL,
        duration INT NOT NULL,
        max_participants INT,
        is_public BOOLEAN DEFAULT TRUE,
        created_by INT REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS submissions (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        problem_id INT REFERENCES problems(id) ON DELETE CASCADE,
        contest_id UUID REFERENCES contests(id) ON DELETE SET NULL,
        code TEXT NOT NULL,
        language VARCHAR(50) NOT NULL,
        status VARCHAR(20) DEFAULT 'Pending',
        runtime FLOAT,
        memory_used INT,
        result_details JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS tags (
        id SERIAL PRIMARY KEY,
        name VARCHAR(50) UNIQUE NOT NULL,
        description TEXT,
        color VARCHAR(7),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS problem_tags (
        problem_id INT REFERENCES problems(id) ON DELETE CASCADE,
        tag_id INT REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (problem_id, tag_id)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS test_cases (
        id UUID PRIMARY KEY,
        problem_id INT REFERENCES problems(id) ON DELETE CASCADE,
        input TEXT NOT NULL,
        expected_output TEXT NOT NULL,
        is_hidden BOOLEAN DEFAULT FALSE,
        is_sample BOOLEAN DEFAULT FALSE,
        time_limit INT DEFAULT 2000,
        memory_limit INT DEFAULT 128000,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS contest_problems (
        contest_id UUID REFERENCES contests(id) ON DELETE CASCADE,
        problem_id INT REFERENCES problems(id) ON DELETE CASCADE,
        points INT DEFAULT 100,
        order_index INT DEFAULT 0,
        PRIMARY KEY (contest_id, problem_id)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS contest_participants (
        contest_id UUID REFERENCES contests(id) ON DELETE CASCADE,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        final_score INT DEFAULT 0,
        final_rank INT,
        PRIMARY KEY (contest_id, user_id)
      );
    `);

    console.log("✅ All tables ready.");
  } catch (error) {
    console.error("❌ Database initialization failed:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

if (require.main === module) {
  initializeDatabase();
}

export default initializeDatabase;
