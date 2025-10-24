import pool from "../config/db";
import { v4 as uuidv4 } from "uuid";
import { createUser } from "../models/userModel";
import { createProblem } from "../models/problemModel";

const seedDemoData = async () => {
  try {
    console.log("🌱 Seeding demo data...\n");

    // Create demo users
    console.log("Creating demo users...");
    const demoUsers = [
      { username: "alice_coder", email: "alice@demo.com", password: "demo123" },
      { username: "bob_dev", email: "bob@demo.com", password: "demo123" },
      { username: "charlie_prog", email: "charlie@demo.com", password: "demo123" },
    ];

    for (const user of demoUsers) {
      try {
        await createUser(user.username, user.email, user.password, false);
        console.log(`✅ Created user: ${user.username}`);
      } catch (error: any) {
        if (error.code === "23505") {
          console.log(`ℹ️  User ${user.username} already exists`);
        }
      }
    }

    // Create problems with test cases
    console.log("\nCreating problems...");

    // Problem 1
    const p1 = await createProblem("Sum of Two Numbers", "Read two integers and output their sum.", "Easy");
    await pool.query(`INSERT INTO test_cases (id, problem_id, input, expected_output, is_sample, is_hidden) VALUES ($1, $2, $3, $4, $5, $6)`,
      [uuidv4(), p1.id, "5 3", "8", true, false]);
    await pool.query(`INSERT INTO test_cases (id, problem_id, input, expected_output, is_sample, is_hidden) VALUES ($1, $2, $3, $4, $5, $6)`,
      [uuidv4(), p1.id, "10 20", "30", false, true]);
    console.log("✅ Sum of Two Numbers");

    // Problem 2
    const p2 = await createProblem("Factorial", "Calculate factorial of n.", "Easy");
    await pool.query(`INSERT INTO test_cases (id, problem_id, input, expected_output, is_sample, is_hidden) VALUES ($1, $2, $3, $4, $5, $6)`,
      [uuidv4(), p2.id, "5", "120", true, false]);
    await pool.query(`INSERT INTO test_cases (id, problem_id, input, expected_output, is_sample, is_hidden) VALUES ($1, $2, $3, $4, $5, $6)`,
      [uuidv4(), p2.id, "0", "1", false, true]);
    console.log("✅ Factorial");

    // Problem 3
    const p3 = await createProblem("Find Maximum", "Find max in array.", "Medium");
    await pool.query(`INSERT INTO test_cases (id, problem_id, input, expected_output, is_sample, is_hidden) VALUES ($1, $2, $3, $4, $5, $6)`,
      [uuidv4(), p3.id, "5\n3 7 2 9 1", "9", true, false]);
    console.log("✅ Find Maximum");

    console.log("\n🎉 Demo data seeded!");
  } catch (error) {
    console.error("❌ Error seeding data:", error);
  } finally {
    await pool.end();
  }
};

if (require.main === module) {
  seedDemoData();
}

export default seedDemoData;
