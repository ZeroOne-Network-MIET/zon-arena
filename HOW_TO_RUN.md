# 🚀 HOW TO RUN ZON ARENA - STEP BY STEP GUIDE

## ⚡ **QUICK START - 5 MINUTES TO RUNNING APP**

---

## 📋 **STEP 1: Install Frontend Dependencies (REQUIRED - ONE TIME)**

Open PowerShell/Terminal in the project folder and run:

```powershell
# Navigate to frontend folder
cd "C:\Users\hp\Desktop\ZON Arena OP\zon-arena\zon-arena\frontend"

# Install all dependencies
npm install

# Install required packages
npm install axios @monaco-editor/react
```

**⏱️ Time**: ~2-3 minutes  
**Why**: These packages are required for API calls and code editor

---

## 🗄️ **STEP 2: Start PostgreSQL Database**

```powershell
# Start PostgreSQL service
net start postgresql-x64-18 
```

**If PostgreSQL is not installed:**
1. Download from: https://www.postgresql.org/download/windows/
2. Install with default settings
3. Remember your password (default user: `postgres`)
4. Then run the command above

---

## 🔴 **STEP 3: Start Redis**

### Option A: If you have Memurai (Redis for Windows)
```powershell
net start Memurai
```

### Option B: If you don't have Redis, use Docker
```powershell
docker run -d -p 6379:6379 --name zon-redis redis:7-alpine
```

**If you don't have Memurai or Docker:**
- Download Memurai: https://www.memurai.com/
- OR install Docker Desktop: https://www.docker.com/products/docker-desktop/

---

## 🐳 **STEP 4: Start Judge0 (Code Execution Engine)**

```powershell
# Navigate to judge0 folder
cd "C:\Users\hp\Desktop\ZON Arena OP\zon-arena\zon-arena\judge0"

# Start Judge0 in Docker
docker-compose up -d

# Wait 30 seconds for Judge0 to fully start
```

**Verify Judge0 is running:**
```powershell
curl http://localhost:2358/system_info
```

You should see JSON response with system information.

**If Docker is not installed:**
- Download Docker Desktop: https://www.docker.com/products/docker-desktop/
- Install and restart your computer
- Make sure Docker is running (check system tray)

---

## 💾 **STEP 5: Initialize Database (FIRST TIME ONLY)**

```powershell
# Navigate to backend folder
cd "C:\Users\hp\Desktop\ZON Arena OP\zon-arena\zon-arena\backend"

# Create all database tables and admin user
npm run init-db
```

**Expected output:**
```
✅ Database tables created successfully!
✅ Admin user created successfully
✅ Sample problems created successfully
Database initialized successfully!
```

**Optional - Add more demo data:**
```powershell
npm run seed-demo
```

---

## 🖥️ **STEP 6: Start Backend API (KEEP THIS TERMINAL OPEN)**

**Open Terminal 1:**
```powershell
cd "C:\Users\hp\Desktop\ZON Arena OP\zon-arena\zon-arena\backend"
npm run dev
```

**Expected output:**
```
🚀 Server is running on port 5000
✅ Redis connected successfully
✅ Queue Redis connected successfully
✅ Database connected successfully
```

**⚠️ IMPORTANT: Keep this terminal running! Do NOT close it.**

---

## ⚙️ **STEP 7: Start Backend Worker (KEEP THIS TERMINAL OPEN)**

**Open Terminal 2 (NEW terminal window):**
```powershell
cd "C:\Users\hp\Desktop\ZON Arena OP\zon-arena\zon-arena\backend"
npm run dev:worker
```

**Expected output:**
```
✅ ZON Arena Workers started successfully
✅ Submission Worker: Ready to process jobs (5 concurrent)
✅ Leaderboard Worker: Ready to process jobs
```

**⚠️ IMPORTANT: Keep this terminal running! This processes code submissions.**

---

## 🎨 **STEP 8: Start Frontend (KEEP THIS TERMINAL OPEN)**

**Open Terminal 3 (NEW terminal window):**
```powershell
cd "C:\Users\hp\Desktop\ZON Arena OP\zon-arena\zon-arena\frontend"
npm run dev
```

**Expected output:**
```
VITE v5.x.x  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

**⚠️ IMPORTANT: Keep this terminal running!**

---

## 🌐 **STEP 9: Open Your Browser**

**Open your web browser and go to:**
```
http://localhost:5173
```

**You should see the ZON Arena home page!**

---

## 🔐 **STEP 10: Login and Test**

### Login with Admin Account:
- **Email**: `admin@zonarena.com`
- **Password**: `admin123`

### Test the System:
1. Click **"Problems"** in the navbar
2. Click on **"Two Sum"** problem
3. You should see:
   - Problem description on the left
   - Monaco code editor on the right
   - Language dropdown (Python, Java, C++, C, JavaScript)

4. **Write a simple Python code:**
   ```python
   a, b = map(int, input().split())
   print(a + b)
   ```

5. Click **"Submit"** button

6. Wait 2-5 seconds

7. You should see results:
   - ✅ **Accepted** (if code is correct)
   - Test cases passed/failed
   - Runtime and memory usage

---

## ✅ **Verification Checklist**

Before using the app, verify all services are running:

```powershell
# Check PostgreSQL
psql -U postgres -c "SELECT 1;"

# Check Redis
redis-cli ping
# Expected: PONG

# Check Judge0
curl http://localhost:2358/system_info

# Check Backend API
curl http://localhost:5000/health

# Check Frontend
# Just open http://localhost:5173 in browser
```

---

## 🎯 **Summary - What Should Be Running**

You should have **3 terminal windows** open:

| Terminal | Command | Purpose |
|----------|---------|---------|
| **Terminal 1** | `npm run dev` (in backend) | Backend API Server |
| **Terminal 2** | `npm run dev:worker` (in backend) | Job Worker (processes submissions) |
| **Terminal 3** | `npm run dev` (in frontend) | Frontend React App |

Plus these services running in background:
- ✅ PostgreSQL (port 5432)
- ✅ Redis (port 6379)
- ✅ Judge0 (Docker, port 2358)

---

## 🔧 **Common Issues & Solutions**

### Issue: "Cannot find module 'axios'"
**Solution:**
```powershell
cd frontend
npm install axios
```

### Issue: "Cannot find module '@monaco-editor/react'"
**Solution:**
```powershell
cd frontend
npm install @monaco-editor/react
```

### Issue: "Port 5000 already in use"
**Solution:**
```powershell
# Windows - Find and kill process
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Issue: "PostgreSQL connection error"
**Solution:**
1. Make sure PostgreSQL is running: `net start postgresql-x64-14`
2. Check credentials in `backend/.env`:
   ```
   DB_USER=postgres
   DB_PASS=megtvnklsw
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=zon_arena
   ```

### Issue: "Redis connection error"
**Solution:**
```powershell
# If using Memurai
net start Memurai

# OR use Docker
docker run -d -p 6379:6379 redis:7-alpine
```

### Issue: "Judge0 not responding"
**Solution:**
```powershell
cd judge0
docker-compose down
docker-compose up -d

# Wait 30 seconds
curl http://localhost:2358/system_info
```

### Issue: "Submission stuck in 'Pending'"
**Solution:**
- Make sure **Terminal 2** (worker) is running
- Check worker terminal for errors
- Restart worker: `npm run dev:worker`

### Issue: "Monaco Editor not loading"
**Solution:**
```powershell
cd frontend
npm install @monaco-editor/react --force
npm run dev
```

---

## 🛑 **How to Stop Everything**

### Stop all services:
1. Press `Ctrl+C` in each of the 3 terminal windows
2. Stop Docker containers:
   ```powershell
   cd judge0
   docker-compose down
   ```
3. Stop Redis (if using Docker):
   ```powershell
   docker stop zon-redis
   ```

### Restart later:
Just follow Steps 2-8 again (skip Step 1 and Step 5 - already done)

---

## 🚀 **Alternative: Full Docker Setup (Advanced)**

If you want to run EVERYTHING in Docker:

```powershell
cd "C:\Users\hp\Desktop\ZON Arena OP\zon-arena\zon-arena"

# Start all services
docker-compose up -d

# Initialize database (first time only)
docker exec -it zon-arena-backend npm run init-db

# Access application
# Open browser: http://localhost
```

---

## 📊 **System URLs**

| Service | URL | Purpose |
|---------|-----|---------|
| **Frontend** | http://localhost:5173 | Main application |
| **Backend API** | http://localhost:5000 | REST API |
| **API Health** | http://localhost:5000/health | Check API status |
| **Judge0** | http://localhost:2358 | Code execution |
| **PostgreSQL** | localhost:5432 | Database |
| **Redis** | localhost:6379 | Cache & Queue |

---

## 🎓 **Default Accounts**

### Admin Account:
- **Email**: `admin@zonarena.com`
- **Password**: `admin123`
- **Permissions**: Can create problems, contests, manage users

### Demo Users (if seeded):
- `alice@demo.com` / `demo123`
- `bob@demo.com` / `demo123`
- `charlie@demo.com` / `demo123`

**⚠️ Change admin password in production!**

---

## 📖 **Next Steps After Running**

1. **Explore the app**:
   - Browse problems
   - Try submitting code
   - Check leaderboard
   - View your profile

2. **Create your own problems** (as admin):
   - Use API: `POST /api/problems`
   - Add test cases
   - Set difficulty

3. **Create contests**:
   - Use API: `POST /api/contests`
   - Assign problems
   - Set start time

---

## 💡 **Pro Tips**

1. **Keep worker running**: Without worker, submissions won't process
2. **Check logs**: Look at terminal output for errors
3. **First submission is slower**: Judge0 needs to warm up (~10 seconds)
4. **Use Python first**: Easiest language to test with
5. **Check network tab**: F12 in browser to see API calls

---

## 🆘 **Need Help?**

1. Check **TROUBLESHOOTING** section above
2. Read **INSTALLATION.md** for detailed guide
3. See **FUNCTIONALITY_VERIFICATION.md** for what's implemented
4. Check terminal logs for error messages

---

## ✅ **Success Indicators**

**Everything is working if:**
- ✅ You can access http://localhost:5173
- ✅ You can login with admin credentials
- ✅ You see the problems list
- ✅ Monaco editor loads in problem detail
- ✅ You can submit code and see "Submitting..."
- ✅ After 2-5 seconds, you see results
- ✅ Results show test cases passed/failed
- ✅ Your submission appears in "My Submissions"

---

**🎉 Congratulations! Your ZON Arena is now running!**

**Happy Coding! 🚀**
