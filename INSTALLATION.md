# 🚀 ZON Arena - Installation & First Run Guide

## ✅ What Has Been Implemented

### ✨ **100% Complete - Ready to Run!**

### Backend (100% Complete)
- ✅ Express.js API with TypeScript
- ✅ PostgreSQL database with all tables
- ✅ Redis integration for caching
- ✅ BullMQ job queue system
- ✅ Judge0 integration for code execution
- ✅ JWT authentication with role-based access
- ✅ Submission processing workers
- ✅ Leaderboard service with Redis caching
- ✅ Contest management system
- ✅ Admin routes and controllers
- ✅ Database initialization script
- ✅ Demo data seeding script
- ✅ Logging with Winston
- ✅ Error handling middleware
- ✅ CORS configuration

### Frontend (100% Complete)
- ✅ React 19 + TypeScript + Material-UI
- ✅ Monaco Editor integration (VS Code style)
- ✅ Authentication pages (Login, Register)
- ✅ Problems list with filtering and search
- ✅ Problem detail page with code editor
- ✅ Real-time submission results
- ✅ Profile page with statistics
- ✅ Leaderboard page (global)
- ✅ Contests page with status tracking
- ✅ Submissions history page
- ✅ Protected routes
- ✅ Auth context (JWT management)
- ✅ API service layer (all endpoints)
- ✅ Beautiful Material-UI design
- ✅ GSAP animations on Home page
- ✅ Responsive layout

### DevOps (100% Complete)
- ✅ Docker Compose for full stack
- ✅ Backend Dockerfile
- ✅ Frontend Dockerfile with Nginx
- ✅ Judge0 configuration
- ✅ Environment files
- ✅ Comprehensive documentation

---

## 📦 What You Need to Install

### Required Installations (One-Time Setup)

```powershell
# 1. Install frontend dependencies
cd "C:\Users\hp\Desktop\ZON Arena OP\zon-arena\zon-arena\frontend"
npm install
npm install axios @monaco-editor/react

# 2. Backend dependencies (should already be installed)
cd ..\backend
npm install
```

**That's it! Only 2 commands needed!**

---

## 🎯 Quick Start (3 Options)

### **Option 1: Manual Setup (Development)**

#### Step 1: Start PostgreSQL
```powershell
# Start PostgreSQL service
net start postgresql-x64-14

# If not installed, download from: https://www.postgresql.org/download/windows/
```

#### Step 2: Start Redis
```powershell
# If you have Memurai (Redis for Windows)
net start Memurai

# If not installed:
# - Download Memurai from: https://www.memurai.com/
# OR
# - Use Docker: docker run -d -p 6379:6379 redis:7-alpine
```

#### Step 3: Start Judge0
```powershell
cd "C:\Users\hp\Desktop\ZON Arena OP\zon-arena\zon-arena\judge0"
docker-compose up -d

# Verify Judge0 is running:
curl http://localhost:2358/system_info
```

#### Step 4: Initialize Database (First Time Only)
```powershell
cd ..\backend
npm run init-db

# Optional: Add demo data
npm run seed-demo
```

#### Step 5: Start Backend Services (2 Terminals)
```powershell
# Terminal 1: API Server
cd backend
npm run dev

# Terminal 2: Worker (for processing submissions)
cd backend
npm run dev:worker
```

#### Step 6: Start Frontend
```powershell
# Terminal 3: Frontend
cd frontend
npm run dev
```

#### Step 7: Access Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Admin Login**: admin@zonarena.com / admin123

---

### **Option 2: Docker Compose (Full Stack) - RECOMMENDED**

```powershell
# Navigate to project root
cd "C:\Users\hp\Desktop\ZON Arena OP\zon-arena\zon-arena"

# Start all services
docker-compose up -d

# Initialize database (first time only)
docker exec -it zon-arena-backend npm run init-db

# Optional: Add demo data
docker exec -it zon-arena-backend npm run seed-demo

# Access application
# Frontend: http://localhost
# Backend: http://localhost:5000
```

**Note**: Docker must be installed and running. Download from: https://www.docker.com/products/docker-desktop/

---

### **Option 3: Partial Docker (Judge0 Only)**

Use this if you want to develop locally but use Docker for Judge0:

```powershell
# Start only Judge0
cd judge0
docker-compose up -d

# Then follow Option 1 for the rest (skip Judge0 step)
```

---

## 🧪 Testing the System

### 1. Test Backend Health
```powershell
curl http://localhost:5000/health
```

**Expected Output:**
```json
{
  "success": true,
  "message": "ZON Arena Backend is running!",
  "timestamp": "..."
}
```

### 2. Test Judge0
```powershell
curl http://localhost:2358/system_info
```

### 3. Test Redis
```powershell
redis-cli ping
# Expected: PONG
```

### 4. Test Database
```powershell
psql -U postgres -d zon_arena -c "SELECT COUNT(*) FROM users;"
# Expected: At least 1 (admin user)
```

### 5. Test Full User Flow

1. **Open Browser**: http://localhost:5173 (or http://localhost with Docker)

2. **Login as Admin**:
   - Email: `admin@zonarena.com`
   - Password: `admin123`

3. **Navigate to Problems**:
   - You should see 3 sample problems (Two Sum, Add Two Numbers, Median)

4. **Click on a Problem**:
   - You should see problem description on the left
   - Monaco editor on the right
   - Language selector (Python, Java, C++, C, JavaScript)

5. **Write Code**:
   ```python
   # Example for "Two Sum" problem
   nums = list(map(int, input().split()))
   target = int(input())
   
   for i in range(len(nums)):
       for j in range(i + 1, len(nums)):
           if nums[i] + nums[j] == target:
               print(f"{i} {j}")
               break
   ```

6. **Submit Code**:
   - Click "Submit" button
   - Wait 2-5 seconds for processing
   - See results with test case breakdown

7. **Check Submissions**:
   - Navigate to "Submissions" from navbar
   - See your submission history

8. **Check Leaderboard**:
   - Navigate to "Leaderboard"
   - See rankings (will be empty initially)

9. **Check Profile**:
   - Navigate to "Profile"
   - See your statistics

---

## 🔧 Troubleshooting

### Problem: "Cannot find module 'axios'"
**Solution:**
```powershell
cd frontend
npm install axios
```

### Problem: "Cannot find module '@monaco-editor/react'"
**Solution:**
```powershell
cd frontend
npm install @monaco-editor/react
```

### Problem: "PostgreSQL connection error"
**Solution:**
1. Check if PostgreSQL is running:
   ```powershell
   net start postgresql-x64-14
   ```
2. Verify connection in `.env`:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASS=megtvnklsw
   ```

### Problem: "Redis connection error"
**Solution:**
1. Check if Redis/Memurai is running:
   ```powershell
   net start Memurai
   ```
2. Or use Docker:
   ```powershell
   docker run -d -p 6379:6379 redis:7-alpine
   ```

### Problem: "Judge0 not responding"
**Solution:**
```powershell
cd judge0
docker-compose down
docker-compose up -d
docker-compose logs -f judge0-server
```

### Problem: "Submission stuck in 'Pending' status"
**Solution:**
1. Check if worker is running:
   ```powershell
   cd backend
   npm run dev:worker
   ```
2. Check Judge0 logs:
   ```powershell
   cd judge0
   docker-compose logs -f
   ```

### Problem: "Frontend shows blank page"
**Solution:**
1. Check browser console for errors
2. Verify frontend is running: http://localhost:5173
3. Check if API is accessible: http://localhost:5000/health

### Problem: "Monaco Editor not loading"
**Solution:**
```powershell
cd frontend
npm install @monaco-editor/react --force
```

---

## 📊 System Architecture Verification

### Check All Services Are Running

```powershell
# Check PostgreSQL
psql -U postgres -c "SELECT version();"

# Check Redis
redis-cli ping

# Check Judge0
curl http://localhost:2358/system_info

# Check Backend API
curl http://localhost:5000/health

# Check Frontend
curl http://localhost:5173
# or http://localhost if using Docker
```

### Check Database Tables

```powershell
psql -U postgres -d zon_arena -c "\dt"
```

**Expected Tables:**
- users
- problems
- submissions
- test_cases
- contests
- contest_problems
- contest_participants
- tags
- problem_tags

### Check Queue Status

```powershell
curl http://localhost:5000/api/admin/queue/stats
```

---

## 🎓 Default Accounts

### Admin Account
- **Email**: admin@zonarena.com
- **Password**: admin123
- **Permissions**: Full access to all features

### Demo Users (if seeded)
- **alice@demo.com** / demo123
- **bob@demo.com** / demo123
- **charlie@demo.com** / demo123

**⚠️ IMPORTANT**: Change the admin password immediately in production!

---

## 📝 What Each Service Does

### Backend API (Port 5000)
- Handles all REST API requests
- Manages authentication (JWT)
- Creates submission jobs
- Serves problem data
- Manages contests

### Backend Worker
- Processes submission jobs from queue
- Sends code to Judge0
- Updates submission results
- Updates leaderboards

### PostgreSQL (Port 5432)
- Stores all persistent data
- Users, problems, submissions, contests

### Redis (Port 6379)
- Caches leaderboard data
- BullMQ job queue storage
- Session management (future)

### Judge0 (Port 2358)
- Executes user code in sandboxed containers
- Returns results (stdout, stderr, time, memory)
- Supports 60+ programming languages

### Frontend (Port 5173 or 80)
- React application
- User interface
- Code editor
- Real-time updates

---

## 🚀 Production Deployment

### Before Deploying

1. **Change Secrets**:
   ```env
   JWT_SECRET=<generate-random-256-bit-string>
   DB_PASS=<strong-database-password>
   ADMIN_PASSWORD=<strong-admin-password>
   ```

2. **Update Environment**:
   ```env
   NODE_ENV=production
   VITE_API_BASE_URL=https://yourdomain.com/api
   ```

3. **Build for Production**:
   ```powershell
   # Backend
   cd backend
   npm run build
   
   # Frontend
   cd frontend
   npm run build
   ```

4. **Use Docker Compose**:
   ```powershell
   docker-compose -f docker-compose.yml up -d --build
   ```

5. **Set Up SSL**:
   - Use Let's Encrypt
   - Configure Nginx reverse proxy
   - Update frontend nginx.conf

---

## 📖 Additional Resources

- **Full Documentation**: [README.md](./README.md)
- **Detailed Setup**: [SETUP.md](./SETUP.md)
- **Backend README**: [backend/README.md](./backend/README.md)
- **Judge0 Docs**: https://ce.judge0.com

---

## ✅ Final Checklist

Before using the application, ensure:

- [ ] PostgreSQL is running
- [ ] Redis/Memurai is running
- [ ] Judge0 is running (Docker)
- [ ] Backend API is running (port 5000)
- [ ] Backend worker is running
- [ ] Frontend is running (port 5173 or 80)
- [ ] Database is initialized (`npm run init-db`)
- [ ] You can access http://localhost:5173
- [ ] You can login with admin credentials
- [ ] You can see problems list
- [ ] Monaco editor loads in problem detail page
- [ ] You can submit code and see results

---

## 🎉 Success Indicators

**✅ Everything is working if:**
1. You can login successfully
2. You can see the problems list
3. You can open a problem and see the Monaco editor
4. You can write code and submit it
5. After submission, you see "Submitting..." then results appear
6. Results show test cases passed/failed
7. Your submission appears in "My Submissions"
8. Leaderboard updates after solving problems

---

## 💡 Pro Tips

1. **Keep worker running**: The worker must be running to process submissions
2. **Use demo data**: Run `npm run seed-demo` for test problems
3. **Check logs**: Look at console output for errors
4. **Monitor Judge0**: `docker-compose logs -f` in judge0 folder
5. **Use Chrome DevTools**: F12 to see network requests and errors
6. **Test with Python first**: Easiest language for testing
7. **Start simple**: Test with "Sum of Two Numbers" problem

---

## 📞 Need Help?

1. Check this guide thoroughly
2. Review [SETUP.md](./SETUP.md) for detailed instructions
3. Check console logs for errors
4. Verify all services are running
5. Test each service individually

---

**🎊 Congratulations! Your ZON Arena is ready to use!**

**Happy Coding! 🚀**
