# ZON Arena Backend

A comprehensive backend API for an online coding platform built with Node.js, Express, TypeScript, and PostgreSQL.

## Features

- **User Management**: Registration, authentication, user profiles, and leaderboards
- **Problem Management**: CRUD operations for coding problems with difficulty levels
- **Submission System**: Code submission, execution simulation, and status tracking
- **Admin Panel**: Admin-only routes for managing problems and users
- **Authentication**: JWT-based authentication with role-based access control
- **Database**: PostgreSQL with proper relationships and constraints

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **CORS**: cors middleware
- **Environment**: dotenv

## Setup Instructions

### 1. Install Dependencies

```bash
npm run install-deps
```

### 2. Database Setup

Make sure PostgreSQL is running and create a database named `zon_arena`:

```sql
CREATE DATABASE zon_arena;
```

### 3. Environment Configuration

Update the `.env` file with your database credentials:

```env
DB_USER=postgres
DB_PASS=your_password
DB_HOST=localhost
DB_NAME=zon_arena
DB_PORT=5432
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
ADMIN_EMAIL=admin@zonarena.com
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### 4. Initialize Database

```bash
npm run init-db
```

This will:
- Create all necessary tables
- Create an admin user
- Add sample problems

### 5. Start Development Server

```bash
npm run dev
```

The server will start at `http://localhost:5000`

## API Endpoints

### Authentication Routes (`/api/auth`)

- `POST /register` - Register new user
- `POST /login` - User login
- `GET /profile` - Get user profile (authenticated)
- `POST /refresh` - Refresh JWT token (authenticated)

### Problem Routes (`/api/problems`)

- `GET /` - Get all problems (with optional difficulty filter)
- `GET /:id` - Get specific problem
- `POST /` - Create problem (admin only)
- `PUT /:id` - Update problem (admin only)
- `DELETE /:id` - Delete problem (admin only)

### Submission Routes (`/api/submissions`)

- `GET /` - Get all submissions (with optional filters)
- `GET /:id` - Get specific submission
- `POST /` - Submit code (authenticated)
- `GET /user/me` - Get user's submissions (authenticated)
- `PATCH /:id/status` - Update submission status (admin only)
- `GET /stats` - Get submission statistics

### User Routes (`/api/users`)

- `GET /` - Get all users
- `GET /leaderboard` - Get leaderboard
- `GET /:id` - Get specific user
- `GET /:id/stats` - Get user statistics
- `GET /username/:username` - Get user by username
- `POST /` - Create user (admin only)

### Health Check

- `GET /health` - Server health check

## Testing with Postman

### 1. Register Admin/User

```http
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

### 2. Login

```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@zonarena.com",
  "password": "admin123"
}
```

Copy the `token` from the response for authenticated requests.

### 3. Get Problems

```http
GET http://localhost:5000/api/problems
```

### 4. Submit Code (Authenticated)

```http
POST http://localhost:5000/api/submissions
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "problem_id": 1,
  "code": "def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i+1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]",
  "language": "python"
}
```

### 5. Create Problem (Admin Only)

```http
POST http://localhost:5000/api/problems
Authorization: Bearer ADMIN_JWT_TOKEN
Content-Type: application/json

{
  "title": "Reverse String",
  "description": "Write a function that reverses a string.",
  "difficulty": "Easy"
}
```

### 6. Get Leaderboard

```http
GET http://localhost:5000/api/users/leaderboard?limit=10
```

## Admin Features

The admin user can:
- Create, update, and delete problems
- View all submissions
- Update submission statuses
- Create new users
- Access all user data

## Database Schema

### Users Table
- `id` (Primary Key)
- `username` (Unique)
- `email` (Unique)
- `password` (Hashed)
- `is_admin` (Boolean)
- `created_at`

### Problems Table
- `id` (Primary Key)
- `title`
- `description`
- `difficulty` (Easy/Medium/Hard)
- `created_at`

### Submissions Table
- `id` (Primary Key)
- `user_id` (Foreign Key)
- `problem_id` (Foreign Key)
- `code`
- `language`
- `status`
- `runtime`
- `created_at`

## Development

### Build for Production

```bash
npm run build
npm start
```

### Project Structure

```
backend/
├── src/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route controllers
│   ├── middlewares/     # Custom middlewares
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── scripts/         # Utility scripts
│   ├── utils/           # Helper utilities
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point
├── .env                 # Environment variables
├── package.json
└── README.md
```

## Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Role-based access control
- Input validation and sanitization
- CORS protection
- SQL injection prevention with parameterized queries

## Error Handling

The API includes comprehensive error handling with:
- Structured error responses
- Request logging
- Validation errors
- Database error handling
- Authentication errors

## Next Steps

1. Implement real code execution engine
2. Add more problem types and test cases
3. Implement contest functionality
4. Add email verification
5. Implement rate limiting
6. Add comprehensive testing suite
