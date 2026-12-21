import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Award,
  Flame,
  ArrowRight,
  Clock,
  Sparkles,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../services/api';
import StatCard from '../components/StatCard';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get('/dashboard');
        if (active) setData(res.data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="card">Loading your dashboard...</div>;
  }

  if (error) {
    return (
      <div className="card" role="alert" style={{ color: 'var(--danger-600)' }}>
        {error}
      </div>
    );
  }

  const stats = data || {};
  const weeklyActivity = stats.weeklyActivity || [];
  const recentActivities = stats.recentActivities || [];
  const courseProgress = stats.courseProgress || [];
  const recommendedNextLessons = stats.recommendedNextLessons || [];
  const quizResults = stats.quizResults || [];
  const strongTopics = stats.strongTopics || [];
  const weakTopics = stats.weakTopics || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <section className="welcome-banner">
        <div>
          <h2>Welcome back, {stats.studentName || 'Student'}!</h2>
          <p>Continue your programming journey and achieve your learning goals.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link to="/quiz" className="btn btn-primary btn-sm">
            <Sparkles size={16} /> Generate AI Quiz
          </Link>
          <Link to="/ai-mentor" className="btn btn-secondary btn-sm">
            Ask AI Mentor
          </Link>
        </div>
      </section>

      <section className="stats-grid" aria-label="Learning Statistics">
        <StatCard
          title="Courses Enrolled"
          value={stats.coursesEnrolled ?? 0}
          subtitle="Active enrollments"
          icon={BookOpen}
          tone="blue"
        />
        <StatCard
          title="Lessons Completed"
          value={stats.lessonsCompleted ?? 0}
          subtitle="Saved in your progress"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Average Quiz Score"
          value={`${stats.averageQuizScore ?? 0}%`}
          subtitle={`Across ${quizResults.length} completed quiz(zes)`}
          icon={Award}
          tone="purple"
        />
        <StatCard
          title="Coding Streak"
          value={`${stats.codingStreak ?? 0} Days`}
          subtitle={`${stats.learningHours ?? 0} hrs total study time`}
          icon={Flame}
          tone="amber"
        />
      </section>

      <div className="dashboard-grid">
        <section className="card col-span-8">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-navy)' }}>
                Weekly Learning Progress
              </h3>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Study hours calculated from your completed lessons & quizzes
              </p>
            </div>
            <Link to="/analytics" className="btn btn-ghost btn-sm">
              Full Analytics <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} unit="h" />
                <Tooltip
                  contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-md)' }}
                />
                <Bar dataKey="hours" name="Study Hours" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card col-span-4">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-navy)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={17} color="var(--primary-600)" /> Recent Activities
            </h3>
          </div>
          {recentActivities.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              No activity yet. Enroll in a course or complete your first lesson!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {recentActivities.slice(0, 5).map((act) => (
                <div
                  key={act.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.65rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <span style={{ fontSize: '0.83rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                    {act.text}
                  </span>
                  <span className="badge badge-amber" style={{ flexShrink: 0 }}>
                    {new Date(act.date).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card col-span-6">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-navy)' }}>
              Recommended Next Lessons
            </h3>
            <Link to="/roadmap" className="btn btn-ghost btn-sm">
              View Roadmap <ArrowRight size={14} />
            </Link>
          </div>
          {recommendedNextLessons.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              Enroll in a course to unlock personalized next-lesson recommendations.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {recommendedNextLessons.map((item) => (
                <div
                  key={item.lessonId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.7rem 0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-navy)' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {item.courseTitle}
                    </div>
                  </div>
                  <Link to={`/lessons/${item.slug || item.lessonId}`} className="btn btn-primary btn-sm">
                    Start
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card col-span-6">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-navy)' }}>
              Continue Learning
            </h3>
            <Link to="/courses" className="btn btn-ghost btn-sm">
              Browse Courses <ArrowRight size={14} />
            </Link>
          </div>
          {courseProgress.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              You haven't enrolled in any courses yet. Visit My Courses to get started!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {courseProgress.slice(0, 3).map((cp) => (
                <div
                  key={cp.courseId}
                  style={{
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-navy)' }}>{cp.title}</span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-700)' }}>
                      {cp.percentage}% ({cp.completedLessons}/{cp.totalLessons})
                    </span>
                  </div>
                  <div className="progress-track" style={{ marginBottom: '0.6rem' }}>
                    <div className="progress-fill" style={{ width: `${cp.percentage}%` }} />
                  </div>
                  <Link to={`/courses/${cp.courseSlug || cp.courseId}`} className="btn btn-primary btn-sm">
                    Open Course
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card col-span-6">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-navy)' }}>
              Quiz Performance
            </h3>
            <Link to="/quiz" className="btn btn-ghost btn-sm">
              Take Quiz <ArrowRight size={14} />
            </Link>
          </div>
          {quizResults.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              No quizzes taken yet. Generate or take a quiz to see your score history!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {quizResults.slice(0, 4).map((q) => (
                <div
                  key={q._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-navy)' }}>
                      {q.language} — {q.topic}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {q.difficulty} · {new Date(q.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <span className={`badge ${q.score >= 80 ? 'badge-green' : 'badge-amber'}`}>
                    {q.score}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card col-span-6">
          <h3 style={{ margin: '0 0 0.9rem', fontSize: '1.05rem', color: 'var(--text-navy)' }}>
            Strengths & Weaknesses
          </h3>
          {strongTopics.length === 0 && weakTopics.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Complete quizzes to automatically identify your strong topics and areas to improve.
            </p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.86rem', color: 'var(--success-600)', marginBottom: '0.5rem' }}>
                  <TrendingUp size={16} /> Strong Topics
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {strongTopics.map((t) => (
                    <div key={t.topic} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', padding: '0.45rem 0.65rem', background: 'var(--success-50)', borderRadius: 8 }}>
                      <span>{t.topic}</span>
                      <strong>{t.score}%</strong>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.86rem', color: 'var(--warning-600)', marginBottom: '0.5rem' }}>
                  <AlertCircle size={16} /> Needs Practice
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {weakTopics.map((t) => (
                    <div key={t.topic} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', padding: '0.45rem 0.65rem', background: 'var(--warning-50)', borderRadius: 8 }}>
                      <span>{t.topic}</span>
                      <strong>{t.score}%</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="performance-strip">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>AI Learning Recommendation</div>
            <div style={{ fontSize: '0.88rem', opacity: 0.9, marginTop: 2 }}>
              Ask the CodePath AI Mentor for personalized explanations, debugging help, and next steps.
            </div>
          </div>
          <Link
            to="/ai-mentor"
            className="btn btn-sm"
            style={{ background: '#ffffff', color: 'var(--primary-700)' }}
          >
            Open AI Mentor <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
