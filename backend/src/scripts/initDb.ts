import pool from "../config/db";
import { createUser } from "../models/userModel";
import { createProblem } from "../models/problemModel";

const initializeDatabase = async () => {
  try {
    console.log("🔄 Initializing database...");

    // Create tables if they don't exist
    // Create users table first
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

    // Add is_admin column if it doesn't exist (for existing tables)
    await pool.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
    `);

    // Create problems table next
    await pool.query(`
      CREATE TABLE IF NOT EXISTS problems (
        id SERIAL PRIMARY KEY,
        title VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        difficulty VARCHAR(20) CHECK (difficulty IN ('Easy','Medium','Hard')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create contests table before submissions (since submissions references contests)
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

    // Now create submissions with the contest_id foreign key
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

    // Create tags table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tags (
        id SERIAL PRIMARY KEY,
        name VARCHAR(50) UNIQUE NOT NULL,
        description TEXT,
        color VARCHAR(7),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create problem_tags junction table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS problem_tags (
        problem_id INT REFERENCES problems(id) ON DELETE CASCADE,
        tag_id INT REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (problem_id, tag_id)
      );
    `);

    // Create test_cases table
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

    // Create contest_problems junction table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS contest_problems (
        contest_id UUID REFERENCES contests(id) ON DELETE CASCADE,
        problem_id INT REFERENCES problems(id) ON DELETE CASCADE,
        points INT DEFAULT 100,
        order_index INT DEFAULT 0,
        PRIMARY KEY (contest_id, problem_id)
      );
    `);

    // Create contest_participants table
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

    console.log("✅ Database tables created successfully!");

    // Create admin user if it doesn't exist
    try {
      const adminUsername = process.env.ADMIN_USERNAME || "admin";
      const adminEmail = process.env.ADMIN_EMAIL || "admin@zonarena.com";
      const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

      await createUser(adminUsername, adminEmail, adminPassword, true);
      console.log("✅ Admin user created successfully!");
    } catch (error: any) {
      if (error.code === "23505") {
        console.log("ℹ️  Admin user already exists");
      } else {
        console.error("❌ Error creating admin user:", error.message);
      }
    }

    // Create sample problems
    const sampleProblems = [
      {
        title: "Two Sum",
        description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

Example:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].`,
        difficulty: "Easy" as const,
      },
      {
        title: "Add Two Numbers",
        description: `You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.

Example:
Input: l1 = [2,4,3], l2 = [5,6,4]
Output: [7,0,8]
Explanation: 342 + 465 = 807.`,
        difficulty: "Medium" as const,
      },
      {
        title: "Median of Two Sorted Arrays",
        description: `Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.

The overall run time complexity should be O(log (m+n)).

Example:
Input: nums1 = [1,3], nums2 = [2]
Output: 2.00000
Explanation: merged array = [1,2,3] and median is 2.`,
        difficulty: "Hard" as const,
      },
    ];

    for (const problem of sampleProblems) {
      try {
        await createProblem(problem.title, problem.description, problem.difficulty);
        console.log(`✅ Created problem: ${problem.title}`);
      } catch (error: any) {
        if (error.code === "23505") {
          console.log(`ℹ️  Problem "${problem.title}" already exists`);
        } else {
          console.error(`❌ Error creating problem "${problem.title}":`, error.message);
        }
      }
    }

    console.log("🎉 Database initialization completed!");
  } catch (error) {
    console.error("❌ Database initialization failed:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

// Run if called directly
if (require.main === module) {
  initializeDatabase();
}

export default initializeDatabase;
