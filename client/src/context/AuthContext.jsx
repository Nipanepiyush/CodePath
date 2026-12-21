import { createContext, useContext, useState } from 'react';
import {
  getStoredUser,
  saveStoredUser,
  loginStudent,
  registerStudent,
  logoutStudent,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());

  const updateUserState = (updater) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      saveStoredUser(next);
      return next;
    });
  };

  const login = async (credentials) => {
    const loggedInUser = await loginStudent(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (payload) => {
    const createdUser = await registerStudent(payload);
    setUser(createdUser);
    return createdUser;
  };

  const logout = () => {
    logoutStudent();
    setUser(null);
  };

  const toggleEnroll = (courseId, courseTitle) => {
    updateUserState((prev) => {
      const exists = prev.enrolledCourses.includes(courseId);
      const enrolledCourses = exists
        ? prev.enrolledCourses.filter((id) => id !== courseId)
        : [...prev.enrolledCourses, courseId];
      const activity = {
        id: `act-${Date.now()}`,
        text: exists ? `Unenrolled from ${courseTitle}` : `Enrolled in ${courseTitle}`,
        time: 'Just now',
        type: 'course',
      };
      return {
        ...prev,
        enrolledCourses,
        recentActivities: [activity, ...(prev.recentActivities || [])].slice(0, 8),
      };
    });
  };

  const toggleLessonComplete = (lessonId, lessonTitle) => {
    updateUserState((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      const completedLessons = exists
        ? prev.completedLessons.filter((id) => id !== lessonId)
        : [...prev.completedLessons, lessonId];
      const activity = {
        id: `act-${Date.now()}`,
        text: exists ? `Marked "${lessonTitle}" incomplete` : `Completed "${lessonTitle}"`,
        time: 'Just now',
        type: 'lesson',
      };
      return {
        ...prev,
        completedLessons,
        learningHours: exists ? prev.learningHours : Number((prev.learningHours + 0.5).toFixed(1)),
        recentActivities: [activity, ...(prev.recentActivities || [])].slice(0, 8),
      };
    });
  };

  const addQuizResult = (result) => {
    updateUserState((prev) => {
      const activity = {
        id: `act-${Date.now()}`,
        text: `Scored ${result.score}% on ${result.language} (${result.topic}) Quiz`,
        time: 'Just now',
        type: 'quiz',
      };
      return {
        ...prev,
        quizResults: [result, ...(prev.quizResults || [])],
        recentActivities: [activity, ...(prev.recentActivities || [])].slice(0, 8),
      };
    });
  };

  const recordActivity = (text, type = 'code') => {
    updateUserState((prev) => ({
      ...prev,
      recentActivities: [{ id: `act-${Date.now()}`, text, time: 'Just now', type }, ...(prev.recentActivities || [])].slice(0, 8),
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateUserState,
        toggleEnroll,
        toggleLessonComplete,
        addQuizResult,
        recordActivity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
