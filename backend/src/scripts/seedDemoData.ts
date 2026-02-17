import pool from "../config/db";
import { v4 as uuidv4 } from "uuid";
import { createUser } from "../models/userModel";
import { createProblem } from "../models/problemModel";

const seedDemoData = async () => {
  try {
    console.log("🌱 Seeding clean demo data...\n");

    // ---------------------------
    // ADMIN USER
    // ---------------------------
    try {
      await createUser("admin", "admin@zonarena.com", "admin123", true);
      console.log("✅ Admin created");
    } catch (error: any) {
      if (error.code === "23505") {
        console.log("ℹ️ Admin already exists");
      }
    }

    // ---------------------------
    // DEMO USERS
    // ---------------------------
    const demoUsers = [
      { username: "alice", email: "alice@demo.com", password: "demo123" },
      { username: "bob", email: "bob@demo.com", password: "demo123" }
    ];

    for (const user of demoUsers) {
      try {
        await createUser(user.username, user.email, user.password, false);
        console.log(`✅ Created user: ${user.username}`);
      } catch (error: any) {
        if (error.code === "23505") {
          console.log(`ℹ️ User ${user.username} already exists`);
        }
      }
    }

    // ---------------------------
    // PROBLEMS + TEST CASES
    // ---------------------------

    const problems = [
      {
        title: "Two Sum",
        description: "Return indices of two numbers that add to target.",
        difficulty: "Easy"
      },
      {
        title: "Factorial",
        description: "Return factorial of n.",
        difficulty: "Easy"
      },
      {
        title: "Find Maximum",
        description: "Find maximum in array.",
        difficulty: "Medium"
      }
    ];

    for (const p of problems) {
      let createdProblem;

      try {
        createdProblem = await createProblem(
          p.title,
          p.description,
          p.difficulty as "Easy" | "Medium" | "Hard"
        );
        console.log(`✅ Created problem: ${p.title}`);
      } catch (error: any) {
        if (error.code === "23505") {
          const res = await pool.query(
            "SELECT id FROM problems WHERE title = $1",
            [p.title]
          );
          createdProblem = { id: res.rows[0].id };
          console.log(`ℹ️ Problem ${p.title} already exists`);
        }
      }

      if (!createdProblem) {
        console.error(`❌ Skipping test cases for "${p.title}" — problem creation failed.`);
        continue;
      }

      const problemId = createdProblem.id;

      // Attach test cases
      await pool.query(
        `INSERT INTO test_cases 
        (id, problem_id, input, expected_output, is_sample, is_hidden)
        VALUES ($1,$2,$3,$4,$5,$6)
        ON CONFLICT DO NOTHING`,
        [uuidv4(), problemId, "5 3", "8", true, false]
      );

      await pool.query(
        `INSERT INTO test_cases 
        (id, problem_id, input, expected_output, is_sample, is_hidden)
        VALUES ($1,$2,$3,$4,$5,$6)
        ON CONFLICT DO NOTHING`,
        [uuidv4(), problemId, "10 20", "30", false, true]
      );
    }

    console.log("\n🎉 Seeding complete!");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
  } finally {
    await pool.end();
  }
};

if (require.main === module) {
  seedDemoData();
}

export default seedDemoData;
