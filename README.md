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
# 🏆 ZON Arena - Competitive Programming Platform

<div align="center">

![ZON Arena](https://img.shields.io/badge/ZON-Arena-blue?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

**A full-featured competitive programming platform with real-time code execution, contests, and leaderboards**

[Features](#-features) • [Quick Start](#-quick-start) • [Architecture](#-architecture) • [Setup](#-setup) • [API Docs](#-api-documentation)

</div>

---

## 🌟 Features

### For Users
- 🔐 **Authentication** - Secure JWT-based authentication with role-based access control
- 💻 **Code Editor** - Monaco Editor (VS Code) with syntax highlighting for 6+ languages
- 🎯 **Problem Solving** - Browse and solve coding problems with multiple difficulty levels
- ⚡ **Real-time Execution** - Instant code execution using Judge0 in isolated containers
- 📊 **Detailed Results** - Test case results, runtime, memory usage, and error messages
- 🏅 **Contests** - Participate in timed programming contests
- 📈 **Leaderboard** - Global and contest-specific leaderboards with real-time updates
- 👤 **Profile** - Track your progress, submissions, and statistics
- 🎨 **Beautiful UI** - Modern Material-UI design with smooth GSAP animations

### For Admins
- 🔧 **Problem Management** - Create, edit, and delete problems
- 📝 **Test Case Management** - Add sample and hidden test cases
- 🏆 **Contest Management** - Create and manage contests
- 👥 **User Management** - View all users and their statistics
- 📊 **System Monitoring** - Queue statistics and system health

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      FRONTEND                           │
│  React + TypeScript + Material-UI + Monaco Editor      │
│                    (Port 80/5173)                       │
└──────────────────┬──────────────────────────────────────┘
                   │ REST API
┌──────────────────▼──────────────────────────────────────┐
│                   BACKEND API                           │
│         Node.js + Express + TypeScript                  │
│                  (Port 5000)                            │
└─────┬────────────┬────────────┬────────────┬───────────┘
      │            │            │            │
      │            │            │            └──────────┐
      │            │            │                       │
┌─────▼─────┐ ┌───▼────┐ ┌─────▼──────┐ ┌──────────▼──────┐
│PostgreSQL │ │ Redis  │ │  BullMQ    │ │  Judge0 OSS     │
│ Database  │ │ Cache  │ │  Worker    │ │  Code Executor  │
│           │ │        │ │            │ │  (Docker)       │
└───────────┘ └────────┘ └────────────┘ └─────────────────┘
```

### Tech Stack

**Frontend:**
- React 19 + TypeScript
- Material-UI (MUI) v7
- Monaco Editor (@monaco-editor/react)
- GSAP for animations
- React Router v7
- Axios for API calls

**Backend:**
- Node.js 18+ with TypeScript
- Express.js v5
- PostgreSQL 16 (Database)
- Redis 7 (Caching & Queue)
- BullMQ (Job Queue)
- JWT Authentication
- Winston (Logging)

**Code Execution:**
- Judge0 OSS (Dockerized)
- Supports: Python, JavaScript, Java, C++, C, and more

**DevOps:**
- Docker & Docker Compose
- Nginx (Production)
- GitHub Actions ready

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 7+
- Docker & Docker Compose

### Option 1: Docker (Recommended)

```bash
# Clone repository
git clone <repo-url>
cd zon-arena

# Start all services
docker-compose up -d

# Initialize database (first time only)
docker exec -it zon-arena-backend npm run init-db

# Access application
# Frontend: http://localhost
# Backend: http://localhost:5000
# Default Admin: admin@zonarena.com / admin123
```

### Option 2: Manual Setup

```bash
# 1. Install frontend dependencies
cd frontend
npm install
npm install axios @monaco-editor/react

# 2. Install backend dependencies
cd ../backend
npm install

# 3. Start PostgreSQL and Redis
# Windows: net start postgresql-x64-14 && net start Memurai
# Linux/Mac: sudo systemctl start postgresql redis

# 4. Start Judge0
cd ../judge0
docker-compose up -d

# 5. Initialize database
cd ../backend
npm run init-db

# 6. Start backend (2 terminals)
npm run dev           # Terminal 1: API Server
npm run dev:worker    # Terminal 2: Job Worker

# 7. Start frontend
cd ../frontend
npm run dev

# Access: http://localhost:5173
```

**📖 [Detailed Setup Guide](./SETUP.md)**

---

## 📂 Project Structure

```
zon-arena/
├── backend/                 # Node.js Backend
│   ├── src/
│   │   ├── config/         # Database, Redis, Logger config
│   │   ├── controllers/    # Route controllers
│   │   ├── middlewares/    # Auth, CORS, Error handling
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Judge0, Queue, Leaderboard
│   │   ├── workers/        # BullMQ workers
│   │   ├── utils/          # Helper functions
│   │   └── scripts/        # DB initialization
│   ├── .env               # Environment variables
│   ├── package.json
│   └── Dockerfile
│
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── contexts/      # React contexts (Auth)
│   │   ├── types/         # TypeScript types
│   │   └── App.tsx        # Main app component
│   ├── .env              # Frontend config
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf        # Production nginx config
│
├── judge0/                # Judge0 Code Executor
│   ├── docker-compose.yml
│   └── judge0.conf       # Judge0 configuration
│
├── docker-compose.yml     # Full stack orchestration
├── README.md             # This file
└── SETUP.md              # Detailed setup guide
```

---

## 🎯 Core Features Implementation

### 1. Authentication & Authorization
- **JWT-based authentication** with secure token storage
- **Role-based access control** (Admin vs User)
- **Protected routes** on both frontend and backend
- **Password hashing** with bcryptjs

### 2. Problem Management
- **CRUD operations** for problems (Admin only)
- **Difficulty levels**: Easy, Medium, Hard
- **Tag system** for categorization
- **Test cases**: Sample (visible) and Hidden
- **Search and filtering**

### 3. Code Execution System
- **Judge0 integration** for secure code execution
- **BullMQ job queue** for async processing
- **Multiple languages** supported (Python, Java, C++, C, JavaScript)
- **Test case validation** with detailed results
- **Time and memory limits** per test case
- **Real-time status updates** via polling

### 4. Submission System
- **Monaco Editor** integration (VS Code experience)
- **Language selection** dropdown
- **Real-time execution** feedback
- **Detailed results** with test case breakdown
- **Submission history** tracking

### 5. Contest System
- **Timed contests** with start/end times
- **Contest registration**
- **Real-time leaderboards** (Redis-cached)
- **Contest problems** with custom scoring
- **Participant tracking**

### 6. Leaderboard System
- **Global leaderboard** based on problems solved
- **Contest leaderboards** with penalty calculation
- **Redis caching** for performance
- **Real-time updates** during contests
- **User search and filtering**

### 7. User Profile
- **Statistics dashboard**
  - Total submissions
  - Accepted submissions
  - Problems solved
  - Acceptance rate
- **Submission history**
- **Contest participation** tracking
- **Global rank** display

---

## 📡 API Documentation

### Authentication Endpoints

```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepass123"
}

Response: { "success": true, "data": { "token": "...", "user": {...} } }
```

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepass123"
}
```

```http
GET /api/auth/profile
Authorization: Bearer <token>

Response: { "success": true, "data": {...} }
```

### Problem Endpoints

```http
GET /api/problems?difficulty=Easy

GET /api/problems/:id

POST /api/problems (Admin only)
Authorization: Bearer <admin-token>
{
  "title": "Two Sum",
  "description": "Find two numbers that add up to target",
  "difficulty": "Easy"
}
```

### Submission Endpoints

```http
POST /api/submissions
Authorization: Bearer <token>
{
  "problem_id": 1,
  "code": "def solve(nums, target):\n    ...",
  "language": "python"
}

GET /api/submissions/:id

GET /api/submissions/user/me
```

### Contest Endpoints

```http
GET /api/contests

GET /api/contests/:id

POST /api/contests/:id/join
Authorization: Bearer <token>

GET /api/contests/:id/leaderboard
```

### Leaderboard Endpoints

```http
GET /api/users/leaderboard?limit=100

GET /api/users/:id/stats
```

**[View Full API Documentation](./backend/README.md)**

---

## 🔒 Security Features

- ✅ JWT token authentication with expiration
- ✅ Password hashing with bcryptjs
- ✅ SQL injection prevention (parameterized queries)
- ✅ CORS protection
- ✅ Rate limiting ready
- ✅ Input validation
- ✅ Role-based access control
- ✅ Sandboxed code execution (Judge0)
- ✅ Environment variable protection

---

## 🎨 Frontend Features

- ✅ Responsive design (Mobile, Tablet, Desktop)
- ✅ Material-UI components
- ✅ Monaco Editor integration
- ✅ GSAP animations
- ✅ Loading states
- ✅ Error handling
- ✅ Protected routes
- ✅ Real-time updates
- ✅ Toast notifications ready

---

## 🔄 System Flow

### Code Submission Flow

```
1. User writes code in Monaco Editor
2. Frontend sends code to Backend API
3. Backend creates submission record (Status: Pending)
4. Backend adds job to BullMQ queue
5. Worker picks up job
6. Worker sends code to Judge0
7. Judge0 executes code in isolated Docker container
8. Judge0 returns results (stdout, stderr, time, memory)
9. Worker updates submission with results
10. Worker updates leaderboards (if accepted)
11. Frontend polls for results
12. User sees results with test case breakdown
```

### Contest Leaderboard Update Flow

```
1. User submits solution during contest
2. Submission processed normally
3. If accepted, leaderboard job added to queue
4. Leaderboard worker updates Redis cache
5. Frontend fetches updated leaderboard
6. Real-time ranking displayed
```

---

## 📊 Database Schema

### Core Tables
- **users** - User accounts with authentication
- **problems** - Coding problems
- **submissions** - Code submissions with results
- **test_cases** - Problem test cases
- **contests** - Contest metadata
- **contest_problems** - Contest-problem mapping
- **contest_participants** - Contest participation
- **tags** - Problem tags
- **problem_tags** - Problem-tag mapping

**[View Complete Schema](./backend/src/scripts/initDb.ts)**

---

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

### Manual Testing Checklist
- [ ] User registration
- [ ] User login
- [ ] Browse problems
- [ ] Submit code solution
- [ ] View submission results
- [ ] Check leaderboard
- [ ] Join contest
- [ ] Admin problem creation
- [ ] Admin test case addition

---

## 🚀 Deployment

### Production Checklist
- [ ] Update JWT_SECRET to strong random string
- [ ] Change default admin password
- [ ] Set NODE_ENV=production
- [ ] Configure SSL certificates
- [ ] Set up reverse proxy (Nginx)
- [ ] Enable firewall
- [ ] Set up database backups
- [ ] Configure monitoring
- [ ] Set up logging
- [ ] Configure rate limiting

### Deploy with Docker
```bash
docker-compose -f docker-compose.yml up -d --build
```

### Environment Variables (Production)
```env
NODE_ENV=production
JWT_SECRET=<generate-256-bit-secret>
DB_PASS=<strong-password>
REDIS_PASSWORD=<strong-password>
```

**[Deployment Guide](./SETUP.md#-production-deployment)**

---

## 🐛 Known Issues & Limitations

1. **Monaco Editor**: Requires `@monaco-editor/react` npm package
2. **Judge0**: Requires Docker (cannot run natively on Windows without WSL2)
3. **Redis**: Windows users need Memurai or WSL2
4. **Contest Real-time Updates**: Currently uses polling (WebSocket upgrade planned)

---

## 🛠️ Development

### Prerequisites
```bash
# Install dependencies
cd frontend && npm install
cd ../backend && npm install
```

### Run Development Servers
```bash
# Terminal 1: Backend API
cd backend
npm run dev

# Terminal 2: Backend Worker
cd backend
npm run dev:worker

# Terminal 3: Frontend
cd frontend
npm run dev
```

### Code Style
- TypeScript strict mode enabled
- ESLint configuration
- Prettier formatting

---

## 📈 Performance

- **BullMQ**: Async job processing (5 concurrent workers)
- **Redis Caching**: Fast leaderboard queries
- **Connection Pooling**: PostgreSQL connection pool
- **Code Splitting**: React lazy loading ready
- **Gzip Compression**: Nginx compression enabled

---

## 🤝 Contributing

Contributions welcome! Please follow these guidelines:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to your branch
5. Create a Pull Request

---

## 📄 License

MIT License - See [LICENSE](./LICENSE) file

---

## 👥 Team

Built with ❤️ by ZeroOne Network MIET

---

## 📞 Support & Contact

- **Documentation**: [SETUP.md](./SETUP.md)
- **Issues**: GitHub Issues
- **Email**: support@zonarena.com

---

## ⭐ Acknowledgments

- [Judge0](https://judge0.com/) - Code execution engine
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) - Code editor
- [Material-UI](https://mui.com/) - UI components
- [BullMQ](https://docs.bullmq.io/) - Job queue
- [PostgreSQL](https://www.postgresql.org/) - Database
- [Redis](https://redis.io/) - Caching

---

<div align="center">

**[⬆ Back to Top](#-zon-arena---competitive-programming-platform)**

Made with ❤️ using React, Node.js, PostgreSQL, Redis & Judge0

</div>
