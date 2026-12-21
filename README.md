# CodePath — AI-Powered Programming Learning Platform

**Tagline:** *Learn smarter. Code better. Progress further.*

CodePath is a full-stack MERN programming learning platform designed for students and beginner programmers to learn C, C++, Java, Python, HTML & CSS, JavaScript, React.js, Data Structures & Algorithms, and MERN Stack Development through structured roadmaps, interactive lessons, AI-powered quizzes, coding practice, and real-time analytics.

---

## Project Structure

```
CodePath/
  client/          # React + Vite frontend
  server/          # Node.js + Express + Mongoose backend
  README.md
  .gitignore
```

---

## Environment Variables

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and configure:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
AI_API_KEY=your_ai_api_key
AI_MODEL=your_configured_model
AI_BASE_URL=https://api.openai.com/v1
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running Locally

### 1. Start the Backend
```bash
cd server
npm install
cp .env.example .env
npm run dev
```

### 2. Start the Frontend
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

---

## Key API Endpoints

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **User**: `PUT /api/users/profile`
- **Courses**: `GET /api/courses`, `GET /api/courses/:id`, `POST /api/courses/:id/enroll`, `GET /api/courses/enrolled/me`
- **Lessons & Progress**: `GET /api/courses/:courseId/lessons`, `GET /api/lessons/:id`, `POST /api/lessons/:id/complete`, `GET /api/progress/me`
- **Quizzes**: `POST /api/quizzes/generate`, `GET /api/quizzes`, `GET /api/quizzes/:id`, `POST /api/quizzes/:id/submit`, `GET /api/quizzes/results/me`
- **Dashboard**: `GET /api/dashboard`
- **AI Mentor**: `GET /api/ai/status`, `POST /api/ai/chat`
- **Coding Practice**: `GET /api/coding/problems`, `GET /api/coding/problems/:id`, `POST /api/coding/problems/:id/submit`, `GET /api/coding/submissions/me`
