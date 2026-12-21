// Phase 1 Auth Service (local session simulation; connected to Express JWT API in Phase 3)
const USER_KEY = 'codepath_user';
const TOKEN_KEY = 'codepath_token';

const DEFAULT_DEMO_USER = {
  id: 'student-1',
  name: 'Alex Rivera',
  email: 'alex.student@codepath.dev',
  skillLevel: 'Beginner',
  goal: 'Master Java & Full-Stack MERN Development',
  streak: 7,
  learningHours: 15.5,
  enrolledCourses: ['java', 'python', 'javascript'],
  completedLessons: ['java-l-1', 'java-l-2', 'java-l-3', 'py-l-1', 'js-l-1'],
  quizResults: [
    {
      id: 'qr-1',
      language: 'Java',
      topic: 'Introduction & Variables',
      difficulty: 'Beginner',
      score: 85,
      total: 5,
      correct: 4,
      date: '2026-12-19',
    },
    {
      id: 'qr-2',
      language: 'Python',
      topic: 'Python Basics',
      difficulty: 'Beginner',
      score: 90,
      total: 5,
      correct: 5,
      date: '2026-12-20',
    },
  ],
  recentActivities: [
    { id: 'act-1', text: 'Completed "Primitive Data Types & Type Casting"', time: '2 hours ago', type: 'lesson' },
    { id: 'act-2', text: 'Scored 90% on Python Basics Quiz', time: 'Yesterday', type: 'quiz' },
    { id: 'act-3', text: 'Enrolled in JavaScript Course', time: '2 days ago', type: 'course' },
    { id: 'act-4', text: 'Solved "Two Sum Indices" practice problem', time: '3 days ago', type: 'code' },
  ],
};

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStoredUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function loginStudent({ email, password }) {
  if (!email || !password) {
    throw new Error('Email and password are required.');
  }
  const existing = getStoredUser();
  const user =
    existing && existing.email.toLowerCase() === email.toLowerCase()
      ? existing
      : {
          ...DEFAULT_DEMO_USER,
          email,
          name: email === 'alex.student@codepath.dev' ? 'Alex Rivera' : email.split('@')[0],
        };
  localStorage.setItem(TOKEN_KEY, 'phase1-demo-jwt-token');
  saveStoredUser(user);
  return user;
}

export async function registerStudent({ name, email, password, skillLevel }) {
  if (!name || !email || !password) {
    throw new Error('Please fill in all required fields.');
  }
  const newUser = {
    ...DEFAULT_DEMO_USER,
    id: `student-${Date.now()}`,
    name,
    email,
    skillLevel: skillLevel || 'Beginner',
    enrolledCourses: ['java'],
    completedLessons: [],
    quizResults: [],
    recentActivities: [
      { id: `act-${Date.now()}`, text: 'Joined CodePath Learning Platform', time: 'Just now', type: 'course' },
    ],
  };
  localStorage.setItem(TOKEN_KEY, 'phase1-demo-jwt-token');
  saveStoredUser(newUser);
  return newUser;
}

export function logoutStudent() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
