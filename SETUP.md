# ZON Arena - Complete Setup Guide

## 📋 Prerequisites

### Required Software
- **Node.js** 18+ ([Download](https://nodejs.org/))
- **PostgreSQL** 14+ ([Download](https://www.postgresql.org/download/))
- **Redis** 7+ ([Download](https://redis.io/download/))
- **Docker** & **Docker Compose** ([Download](https://www.docker.com/products/docker-desktop/))
- **Git** ([Download](https://git-scm.com/downloads))

### For Windows Users
- Install PostgreSQL using the installer
- Install Redis using [Memurai](https://www.memurai.com/) (Redis for Windows) or WSL2
- Docker Desktop with WSL2 backend

---

## 🚀 Quick Start (Docker - Recommended)

### Option 1: Full Stack with Docker Compose

1. **Clone the repository**
   ```bash
   cd "ZON Arena OP/zon-arena/zon-arena"
   ```

2. **Configure Judge0**
   - Edit `judge0/judge0.conf` and set passwords:
   ```
   REDIS_PASSWORD=yourredispassword
   POSTGRES_PASSWORD=yourpostgrespassword
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Initialize database** (first time only)
   ```bash
   docker exec -it zon-arena-backend npm run init-db
   ```

5. **Access the application**
   - Frontend: http://localhost
   - Backend API: http://localhost:5000
   - Judge0 API: http://localhost:2358

6. **Default Admin Credentials**
   - Email: `admin@zonarena.com`
   - Password: `admin123`

---

## 💻 Manual Setup (Development)

### Step 1: Install Dependencies

#### Frontend
```bash
cd frontend
npm install
npm install axios @monaco-editor/react
```

#### Backend
```bash
cd backend
npm install
```

### Step 2: Start PostgreSQL

**Windows:**
```powershell
# Start PostgreSQL service
net start postgresql-x64-14

# Create database
psql -U postgres
CREATE DATABASE zon_arena;
\q
```

**Linux/Mac:**
```bash
sudo systemctl start postgresql
createdb zon_arena
```

### Step 3: Start Redis

**Windows (Memurai):**
```powershell
# Start Memurai service
net start Memurai
```

**Linux/Mac:**
```bash
sudo systemctl start redis
# or
redis-server
```

### Step 4: Start Judge0

```bash
cd judge0
docker-compose up -d
```

**Verify Judge0 is running:**
```bash
curl http://localhost:2358/system_info
```

### Step 5: Configure Backend

1. Edit `backend/.env` (already configured):
```env
DB_USER=postgres
DB_PASS=megtvnklsw
DB_HOST=localhost
DB_NAME=zon_arena
DB_PORT=5432
PORT=5000
JWT_SECRET=ZON
JWT_EXPIRES_IN=7d
NODE_ENV=development

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

JUDGE0_BASE_URL=http://localhost:2358
JUDGE0_API_KEY=

QUEUE_REDIS_HOST=localhost
QUEUE_REDIS_PORT=6379
QUEUE_REDIS_PASSWORD=
```

2. Initialize database:
```bash
cd backend
npm run init-db
```

### Step 6: Start Backend Services

**Terminal 1 - Backend API:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Backend Worker:**
```bash
cd backend
npm run dev:worker
```

### Step 7: Start Frontend

```bash
cd frontend
npm run dev
```

**Access:** http://localhost:5173

---

## 🔧 Configuration Details

### Backend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_NAME` | Database name | zon_arena |
| `DB_USER` | Database user | postgres |
| `DB_PASS` | Database password | - |
| `REDIS_HOST` | Redis host | localhost |
| `REDIS_PORT` | Redis port | 6379 |
| `JUDGE0_BASE_URL` | Judge0 API URL | http://localhost:2358 |
| `JWT_SECRET` | JWT signing secret | ZON |
| `PORT` | Backend port | 5000 |

### Frontend Environment Variables

Create `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 🎯 Testing the System

### 1. Test Backend Health
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "ZON Arena Backend is running!",
  "timestamp": "2025-10-24T..."
}
```

### 2. Test Judge0
```bash
curl http://localhost:2358/system_info
```

### 3. Test Redis
```bash
redis-cli ping
# Should return: PONG
```

### 4. Test Database
```bash
psql -U postgres -d zon_arena -c "SELECT COUNT(*) FROM users;"
```

### 5. Login to Application
1. Go to http://localhost:5173 (or http://localhost if using Docker)
2. Click "Login"
3. Use admin credentials:
   - Email: `admin@zonarena.com`
   - Password: `admin123`

### 6. Test Code Submission
1. Navigate to "Problems"
2. Click on any problem
3. Write code in the editor
4. Click "Submit"
5. Wait for results

---

## 📝 Creating Test Data

### Add Sample Problems with Test Cases

```bash
cd backend
node -e "
const pool = require('./dist/config/db').default;
const { v4: uuidv4 } = require('uuid');

async function createSampleData() {
  // Create problem
  const problemResult = await pool.query(
    'INSERT INTO problems (title, description, difficulty) VALUES ($1, $2, $3) RETURNING id',
    ['Sum of Two Numbers', 'Write a function that returns the sum of two numbers.', 'Easy']
  );
  
  const problemId = problemResult.rows[0].id;
  
  // Add test cases
  await pool.query(
    'INSERT INTO test_cases (id, problem_id, input, expected_output, is_sample, is_hidden) VALUES ($1, $2, $3, $4, $5, $6)',
    [uuidv4(), problemId, '2\n3', '5', true, false]
  );
  
  await pool.query(
    'INSERT INTO test_cases (id, problem_id, input, expected_output, is_sample, is_hidden) VALUES ($1, $2, $3, $4, $5, $6)',
    [uuidv4(), problemId, '10\n20', '30', false, true]
  );
  
  console.log('Sample data created!');
  process.exit(0);
}

createSampleData().catch(console.error);
"
```

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to PostgreSQL"
**Solution:**
```bash
# Check if PostgreSQL is running
# Windows:
net start postgresql-x64-14

# Linux/Mac:
sudo systemctl status postgresql
```

### Issue: "Cannot connect to Redis"
**Solution:**
```bash
# Windows (Memurai):
net start Memurai

# Linux/Mac:
sudo systemctl start redis
redis-cli ping
```

### Issue: "Judge0 not responding"
**Solution:**
```bash
cd judge0
docker-compose down
docker-compose up -d
docker-compose logs -f
```

### Issue: "BullMQ jobs not processing"
**Solution:**
- Ensure Redis is running
- Check worker is running: `npm run dev:worker`
- Check logs for errors

### Issue: "Monaco Editor not loading"
**Solution:**
```bash
cd frontend
npm install @monaco-editor/react
```

### Issue: "Port 5000 already in use"
**Solution:**
```bash
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac:
lsof -i :5000
kill -9 <PID>
```

---

## 📊 Monitoring

### Check Queue Status
```bash
curl http://localhost:5000/api/admin/queue/stats
```

### Check Submission Stats
```bash
curl http://localhost:5000/api/submissions/stats
```

### View Logs

**Docker:**
```bash
docker logs -f zon-arena-backend
docker logs -f zon-arena-backend-worker
docker logs -f zon-arena-judge0-server
```

**Manual Setup:**
- Backend logs: Console output
- Worker logs: Console output
- Judge0 logs: `docker-compose logs -f` in judge0 folder

---

## 🚢 Production Deployment

### Prerequisites
- Domain name
- SSL certificate (Let's Encrypt recommended)
- Production server (VPS/Cloud)

### Steps

1. **Update environment variables**
   ```bash
   # backend/.env
   NODE_ENV=production
   JWT_SECRET=<generate-strong-secret>
   DB_PASS=<strong-password>
   ```

2. **Build and deploy**
   ```bash
   docker-compose -f docker-compose.yml up -d --build
   ```

3. **Set up reverse proxy (Nginx)**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       return 301 https://$server_name$request_uri;
   }
   
   server {
       listen 443 ssl http2;
       server_name yourdomain.com;
       
       ssl_certificate /path/to/cert.pem;
       ssl_certificate_key /path/to/key.pem;
       
       location / {
           proxy_pass http://localhost:80;
       }
       
       location /api {
           proxy_pass http://localhost:5000;
       }
   }
   ```

4. **Enable firewall**
   ```bash
   # Allow only necessary ports
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw allow 22/tcp
   ufw enable
   ```

---

## 📖 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get user profile (authenticated)

### Problems
- `GET /api/problems` - List all problems
- `GET /api/problems/:id` - Get problem details
- `POST /api/problems` - Create problem (admin)

### Submissions
- `POST /api/submissions` - Submit code (authenticated)
- `GET /api/submissions/:id` - Get submission result
- `GET /api/submissions/user/me` - Get my submissions

### Contests
- `GET /api/contests` - List contests
- `GET /api/contests/:id` - Get contest details
- `POST /api/contests/:id/join` - Join contest
- `GET /api/contests/:id/leaderboard` - Contest leaderboard

### Users
- `GET /api/users/leaderboard` - Global leaderboard
- `GET /api/users/:id/stats` - User statistics

---

## 🎓 Default Credentials

**Admin Account:**
- Email: `admin@zonarena.com`
- Password: `admin123`

**Change these immediately in production!**

---

## 📞 Support

For issues or questions:
1. Check troubleshooting section
2. Review logs
3. Check Docker container status: `docker ps -a`

---

## ✅ Checklist

- [ ] PostgreSQL installed and running
- [ ] Redis installed and running
- [ ] Judge0 running in Docker
- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed (`axios`, `@monaco-editor/react`)
- [ ] Database initialized (`npm run init-db`)
- [ ] Backend API running on port 5000
- [ ] Backend worker running
- [ ] Frontend running on port 5173
- [ ] Can login with admin credentials
- [ ] Can submit code and see results

---

**Happy Coding! 🚀**
