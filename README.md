# ZON Arena

**ZON Arena** is a college-level online coding platform built to practice, compete, and collaborate on algorithmic problems. It features a real-time code execution engine, interactive UI with animations, leaderboard tracking, and contest management.

---

## Features

* **User Management**

  * Sign up / Login with JWT authentication
  * Profile management and submission history
  * Track user stats and ranking

* **Problem Management**

  * Browse problems by difficulty or tags
  * View problem statements and sample test cases
  * Admin functionality: add/edit/delete problems

* **Code Submission & Execution**

  * Supports multiple programming languages
  * Dockerized Judge0 server for secure code execution
  * Asynchronous submission queue using BullMQ
  * Displays stdout, stderr, runtime, memory usage, and test case results

* **Contests**

  * Admins can create contests with specific start/end times
  * Users can participate in live contests
  * Real-time leaderboard updates with Redis caching

* **Leaderboard & Stats**

  * Global leaderboard for all users
  * Problem-level statistics
  * Contest-specific leaderboard with live updates

* **Frontend**

  * Built with React + TypeScript
  * Material UI for responsive and professional design
  * GSAP animations for interactive user experience

* **Backend**

  * Node.js + Express + TypeScript REST API
  * PostgreSQL for relational data storage
  * Redis for caching frequently accessed data
  * BullMQ for queueing code execution jobs

* **Security & Reliability**

  * Docker containers isolate code execution
  * Input validation & sanitization
  * JWT-based authentication
  * Rate limiting for API endpoints

---

## Tech Stack

| Layer           | Technology / Tool                       |
| --------------- | --------------------------------------- |
| Frontend        | React + TypeScript + Material UI + GSAP |
| Backend         | Node.js + Express + TypeScript          |
| Database        | PostgreSQL                              |
| Code Execution  | Judge0 OSS (Dockerized)                 |
| Queue           | BullMQ                                  |
| Cache           | Redis                                   |
| Dev/Build Tools | ts-node, nodemon, Docker, npm           |

---

## Project Structure

```
zon-arena-backend/
├── src/
│   ├── config/          # Database configuration
│   ├── controllers/     # Handle API logic
│   ├── models/          # Database query functions
│   ├── routes/          # REST API routes
│   ├── utils/           # Helpers (auth, validation)
│   ├── app.ts           # Express app setup
│   └── server.ts        # Entry point
├── package.json
├── tsconfig.json
└── .env                 # Environment variables
```

---

## Installation

### Backend

1. Clone the repo:

```bash
git clone https://github.com/your-username/zon-arena.git
cd zon-arena/zon-arena-backend
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env` file:

```env
DB_USER=postgres
DB_PASS=yourpassword
DB_HOST=localhost
DB_NAME=zon_arena
DB_PORT=5432
JWT_SECRET=yourjwtsecret
```

4. Start the backend:

```bash
npm run dev
```

5. Access APIs at `http://localhost:5000/api/...`

---

### Database Setup (PostgreSQL)

```sql
CREATE DATABASE zon_arena;

-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Problems Table
CREATE TABLE problems (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) CHECK (difficulty IN ('Easy','Medium','Hard')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Submissions Table
CREATE TABLE submissions (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    problem_id INT REFERENCES problems(id) ON DELETE CASCADE,
    code TEXT NOT NULL,
    language VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending',
    runtime FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### Judge0 OSS (Dockerized) Setup

1. Install Docker & Docker Compose
2. Clone Judge0 OSS repo:

```bash
git clone https://github.com/judge0/judge0.git
cd judge0
```

3. Start Judge0 server:

```bash
docker-compose up -d
```

4. Connect backend `/api/submissions` route to Judge0 API.

---

## Future Enhancements

* Real-time WebSocket leaderboard updates
* Multi-language support with hidden test cases
* Achievement system & points badges
* Dark/Light UI theme toggle



MIT License © 2025 ZON Arena Team
