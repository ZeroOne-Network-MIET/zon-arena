# ZON Arena

**ZON Arena** is a college-level online coding platform built to practice, compete, and collaborate on algorithmic problems. It features a real-time code execution engine, interactive UI with animations, leaderboard tracking, and contest management.

---

## Features

- **User Management**
  - Sign up / Login with JWT authentication
  - Profile management and submission history
  - Track user stats and ranking

- **Problem Management**
  - Browse problems by difficulty or tags
  - View problem statements and sample test cases
  - Admin functionality: add/edit/delete problems

- **Code Submission & Execution**
  - Supports multiple programming languages
  - Dockerized Judge0 server for secure code execution
  - Asynchronous submission queue using BullMQ
  - Displays stdout, stderr, runtime, memory usage, and test case results

- **Contests**
  - Admins can create contests with specific start/end times
  - Users can participate in live contests
  - Real-time leaderboard updates with Redis caching

- **Leaderboard & Stats**
  - Global leaderboard for all users
  - Problem-level statistics
  - Contest-specific leaderboard with live updates

- **Frontend**
  - Built with React + TypeScript
  - Material UI for responsive and professional design
  - GSAP animations for interactive user experience

- **Backend**
  - Node.js + Express + TypeScript REST API
  - PostgreSQL for relational data storage
  - Redis for caching frequently accessed data
  - BullMQ for queueing code execution jobs

- **Security & Reliability**
  - Docker containers isolate code execution
  - Input validation & sanitization
  - JWT-based authentication
  - Rate limiting for API endpoints

---

## Tech Stack

| Layer               | Technology / Tool                      |
|--------------------|---------------------------------------|
| Frontend           | React + TypeScript + Material UI + GSAP |
| Backend            | Node.js + Express + TypeScript          |
| Database           | PostgreSQL                             |
| Code Execution     | Judge0 OSS (Dockerized)                 |
| Queue              | BullMQ                                  |
| Cache              | Redis                                   |
| Dev/Build Tools    | ts-node, nodemon, Docker, npm          |

---

## Project Structure
zon-arena-backend/
├── src/
│ ├── config/ # Database configuration
│ ├── controllers/ # Handle API logic
│ ├── models/ # Database query functions
│ ├── routes/ # REST API routes
│ ├── utils/ # Helpers (auth, validation)
│ ├── app.ts # Express app setup
│ └── server.ts # Entry point
├── package.json
├── tsconfig.json
└── .env # Environment variables
