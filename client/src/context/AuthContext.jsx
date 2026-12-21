import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import {
  loginStudent,
  registerStudent,
  logoutStudent,
  fetchCurrentUser,
  updateStudentProfile,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completedLessonIds, setCompletedLessonIds] = useState([]);
  const [completedLessonSlugs, setCompletedLessonSlugs] = useState([]);

  const refreshProgress = useCallback(async () => {
    try {
      const { data } = await api.get('/progress/me');
      setCompletedLessonIds(data.completedLessonIds || []);
      setCompletedLessonSlugs(data.completedLessonSlugs || []);
    } catch {
      setCompletedLessonIds([]);
      setCompletedLessonSlugs([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await fetchCurrentUser();
        if (active) {
          setUser(me);
          await refreshProgress();
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshProgress]);

  const login = async (credentials) => {
    const loggedInUser = await loginStudent(credentials);
    setUser(loggedInUser);
    await refreshProgress();
    return loggedInUser;
  };

  const register = async (payload) => {
    const createdUser = await registerStudent(payload);
    setUser(createdUser);
    await refreshProgress();
    return createdUser;
  };

  const logout = async () => {
    try {
      await logoutStudent();
    } finally {
      setUser(null);
      setCompletedLessonIds([]);
      setCompletedLessonSlugs([]);
    }
  };

  const updateProfile = async (updates) => {
    const updated = await updateStudentProfile(updates);
    setUser(updated);
    return updated;
  };

  const refreshUser = async () => {
    const me = await fetchCurrentUser();
    setUser(me);
    return me;
  };

  const enrollInCourse = async (courseId) => {
    const { data } = await api.post(`/courses/${courseId}/enroll`);
    const me = await fetchCurrentUser();
    setUser(me);
    return data;
  };

  const completeLesson = async (lessonId) => {
    const { data } = await api.post(`/lessons/${lessonId}/complete`);
    await refreshProgress();
    const me = await fetchCurrentUser();
    setUser(me);
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        completedLessonIds,
        completedLessonSlugs,
        login,
        register,
        logout,
        updateProfile,
        refreshUser,
        enrollInCourse,
        completeLesson,
        refreshProgress,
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
