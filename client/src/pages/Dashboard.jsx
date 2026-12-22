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
  Compass,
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
import PageHeader from '../components/PageHeader';
import { ProgressBar } from '../components/ProgressBar';
import EmptyState from '../components/EmptyState';
import { DashboardSkeleton } from '../components/LoadingSkeleton';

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

  if (loading) return <DashboardSkeleton />;

  if (error) {
    return (
      <div className="card" role="alert" style={{ color: 'var(--error)', borderColor: 'var(--error-border)', background: 'var(--error-bg)' }}>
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
      <PageHeader
        title={`Welcome back, ${stats.studentName || 'Student'}!`}
        subtitle="Keep learning, keep practicing, and make progress every day."
        actions={
          <>
            <Link to="/quiz" className="btn btn-primary btn-sm">
              <Sparkles size={15} /> Generate AI Quiz
            </Link>
            <Link to="/ai-mentor" className="btn btn-secondary btn-sm">
              Ask AI Mentor
            </Link>
          </>
        }
      />

      <section className="stats-grid" aria-label="Learning Statistics">
        <StatCard
          title="Enrolled Courses"
          value={stats.coursesEnrolled ?? 0}
          subtitle="Active learning paths"
          icon={BookOpen}
          tone="blue"
        />
        <StatCard
          title="Lessons Completed"
          value={stats.lessonsCompleted ?? 0}
          subtitle="Saved to your profile"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Average Quiz Score"
          value={`${stats.averageQuizScore ?? 0}%`}
          subtitle={`Across ${quizResults.length} quiz(zes)`}
          icon={Award}
          tone="neutral"
        />
        <StatCard
          title="Coding Streak"
          value={`${stats.codingStreak ?? 0} Days`}
          subtitle={`Longest: ${stats.longestStreak ?? 0} Days · ${stats.completedToday ? 'Secured today' : 'Pending today'}`}
          icon={Flame}
          tone="amber"
        />
      </section>

      {/* Daily Streak Status Banner */}
      <section
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.85rem',
          background: stats.completedToday ? 'var(--success-bg)' : 'var(--warning-bg)',
          borderColor: stats.completedToday ? 'var(--success-border)' : 'var(--warning-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Flame size={20} color={stats.completedToday ? 'var(--success)' : '#d97706'} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
              {!stats.completedToday
                ? 'Your streak is waiting! Complete a quiz or solve a coding challenge to continue.'
                : (stats.todayActivitiesCount || 0) > 1
                ? "Awesome! Your learning progress is growing. Today's streak is already secured."
                : 'Great work! Your learning streak is updated. 🔥'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              Current streak: <strong>{stats.codingStreak ?? 0}</strong> day(s) · Longest streak:{' '}
              <strong>{stats.longestStreak ?? 0}</strong> day(s) · Today&apos;s qualifying activities:{' '}
              <strong>{stats.todayActivitiesCount ?? 0}</strong>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to="/quiz" className="btn btn-primary btn-sm">
            Take Quiz
          </Link>
          <Link to="/coding" className="btn btn-secondary btn-sm">
            Coding Puzzles
          </Link>
        </div>
      </section>

      <div className="dashboard-grid">
        {/* Continue Learning & My Courses */}
        <section className="card col-span-6">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.02rem' }}>Continue Learning</h2>
            <Link to="/courses" className="btn btn-ghost btn-sm">
              Explore Courses <ArrowRight size={14} />
            </Link>
          </div>
          {courseProgress.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="No enrolled courses yet"
              description="Enroll in a programming path like Java, Python, or MERN Stack to track your progress here."
              action={
                <Link to="/courses" className="btn btn-primary btn-sm">
                  Browse Courses
                </Link>
              }
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {courseProgress.slice(0, 3).map((cp) => (
                <div
                  key={cp.courseId}
                  style={{
                    padding: '0.9rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-main)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>{cp.title}</span>
                    <Link to={`/courses/${cp.courseSlug || cp.courseId}`} className="btn btn-secondary btn-sm">
                      Resume <ArrowRight size={13} />
                    </Link>
                  </div>
                  <ProgressBar
                    label="Course Progress"
                    sublabel={`${cp.completedLessons} / ${cp.totalLessons} lessons`}
                    value={cp.percentage}
                    size="md"
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recommended Next Steps & Roadmap */}
        <section className="card col-span-6">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.02rem' }}>Recommended Next Steps</h2>
            <Link to="/roadmap" className="btn btn-ghost btn-sm">
              Learning Roadmap <ArrowRight size={14} />
            </Link>
          </div>
          {recommendedNextLessons.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No upcoming lessons queued"
              description="Enroll in a course to unlock your personalized next-lesson recommendations."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {recommendedNextLessons.map((item) => (
                <div
                  key={item.lessonId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.75rem 0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-main)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.courseTitle}</div>
                  </div>
                  <Link to={`/lessons/${item.slug || item.lessonId}`} className="btn btn-primary btn-sm">
                    Start
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Weekly Learning Progress Chart */}
        <section className="card col-span-8">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.02rem' }}>Weekly Learning Progress</h2>
              <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Study hours logged over the past 7 days
              </p>
            </div>
            <Link to="/analytics" className="btn btn-ghost btn-sm">
              Full Analytics <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ width: '100%', height: 230 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} unit="h" />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-md)' }}
                />
                <Bar dataKey="hours" name="Study Hours" fill="#2563eb" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="card col-span-4">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '0.9rem' }}>
            <Clock size={16} color="var(--primary)" />
            <h2 style={{ margin: 0, fontSize: '1.02rem' }}>Recent Activity</h2>
          </div>
          {recentActivities.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: 0 }}>
              No recent activity yet. Start a lesson or quiz to see your timeline!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {recentActivities.slice(0, 5).map((act) => (
                <div
                  key={act.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.6rem 0.75rem',
                    borderRadius: 'var(--radius-xs)',
                    background: 'var(--bg-main)',
                  }}
                >
                  <span style={{ fontSize: '0.82rem', fontWeight: 500 }}>{act.text}</span>
                  <span className="badge badge-neutral" style={{ flexShrink: 0 }}>
                    {new Date(act.date).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quiz Performance */}
        <section className="card col-span-6">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.02rem' }}>Quiz Performance</h2>
            <Link to="/quiz" className="btn btn-ghost btn-sm">
              Take Quiz <ArrowRight size={14} />
            </Link>
          </div>
          {quizResults.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: 0 }}>
              No quizzes completed yet. Test your knowledge to track quiz scores.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {quizResults.slice(0, 4).map((q) => (
                <div
                  key={q._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-xs)',
                    background: 'var(--bg-main)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>
                      {q.language} — {q.topic}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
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

        {/* Strengths & Weaknesses */}
        <section className="card col-span-6">
          <h2 style={{ margin: '0 0 0.9rem', fontSize: '1.02rem' }}>Topic Mastery</h2>
          {strongTopics.length === 0 && weakTopics.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: 0 }}>
              Complete quizzes to see your strong topics and areas that need more practice.
            </p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 600, fontSize: '0.82rem', color: 'var(--success)', marginBottom: '0.45rem' }}>
                  <TrendingUp size={15} /> Strong Topics
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {strongTopics.map((t) => (
                    <div key={t.topic} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '0.42rem 0.6rem', background: 'var(--success-bg)', border: '1px solid var(--success-border)', borderRadius: 6 }}>
                      <span>{t.topic}</span>
                      <strong>{t.score}%</strong>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 600, fontSize: '0.82rem', color: '#b45309', marginBottom: '0.45rem' }}>
                  <AlertCircle size={15} /> Needs Practice
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {weakTopics.map((t) => (
                    <div key={t.topic} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '0.42rem 0.6rem', background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', borderRadius: 6 }}>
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
    </div>
  );
}
