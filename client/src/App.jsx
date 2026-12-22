import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import LearningRoadmap from './pages/LearningRoadmap';
import LessonDetails from './pages/LessonDetails';
import QuizPractice from './pages/QuizPractice';
import QuizResult from './pages/QuizResult';
import CodingPractice from './pages/CodingPractice';
import AIMentor from './pages/AIMentor';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import MCQPractice from './pages/MCQPractice';
import Bookmarks from './pages/Bookmarks';
import Revision from './pages/Revision';
import MasteryDashboard from './pages/MasteryDashboard';
import TopicDetails from './pages/TopicDetails';
import BookLibrary from './pages/BookLibrary';
import AdminReferences from './pages/AdminReferences';

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/my-learning" element={<Courses defaultTab="enrolled" />} />
                <Route path="/courses" element={<Courses defaultTab="all" />} />
                <Route path="/courses/:id" element={<CourseDetails />} />
                <Route path="/roadmap" element={<LearningRoadmap />} />
                <Route path="/lessons/:id" element={<LessonDetails />} />
                <Route path="/quiz" element={<QuizPractice />} />
                <Route path="/quiz/result" element={<QuizResult />} />
                <Route path="/coding" element={<CodingPractice />} />
                <Route path="/ai-mentor" element={<AIMentor />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/mcq-practice" element={<MCQPractice />} />
                <Route path="/bookmarks" element={<Bookmarks />} />
                <Route path="/revision" element={<Revision />} />
                <Route path="/mastery" element={<MasteryDashboard />} />
                <Route path="/topics/:slug" element={<TopicDetails />} />
                <Route path="/books" element={<BookLibrary />} />
                <Route path="/admin/references" element={<AdminReferences />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}
