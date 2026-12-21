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
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import { COURSES, WEEKLY_ACTIVITY_DATA, TOPIC_MASTERY_DATA } from '../data/mockData';

export default function Dashboard() {
  const { user } = useAuth();

  const enrolledList = COURSES.filter((c) => user?.enrolledCourses?.includes(c.id));
  const completedLessons = user?.completedLessons || [];
  const quizResults = user?.quizResults || [];

  const avgQuizScore =
    quizResults.length > 0
      ? Math.round(quizResults.reduce((acc, q) => acc + q.score, 0) / quizResults.length)
      : 0;

  const javaCourse = COURSES.find((c) => c.id === 'java');
  const roadmapPreview = javaCourse ? javaCourse.chapters.slice(0, 4) : [];

  const strongTopics = TOPIC_MASTERY_DATA.filter((t) => t.score >= 80);
  const weakTopics = TOPIC_MASTERY_DATA.filter((t) => t.score < 75);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Welcome Banner */}
      <section className="welcome-banner">
        <div>
          <h2>Welcome back, Student!</h2>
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

      {/* 4 Statistics Cards */}
      <section className="stats-grid" aria-label="Learning Statistics">
        <StatCard
          title="Courses Enrolled"
          value={enrolledList.length}
          subtitle={`${COURSES.length} total courses available`}
          icon={BookOpen}
          tone="blue"
        />
        <StatCard
          title="Lessons Completed"
          value={completedLessons.length}
          subtitle="Keep building momentum"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Average Quiz Score"
          value={`${avgQuizScore}%`}
          subtitle={`Across ${quizResults.length} completed quizzes`}
          icon={Award}
          tone="purple"
        />
        <StatCard
          title="Coding Streak"
          value={`${user?.streak || 1} Days`}
          subtitle={`${user?.learningHours || 0} hrs total study time`}
          icon={Flame}
          tone="amber"
        />
      </section>

      {/* Main Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Weekly Learning Progress Chart */}
        <section className="card col-span-8">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-navy)' }}>
                Weekly Learning Progress
              </h3>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Study hours logged over the past 7 days
              </p>
            </div>
            <Link to="/analytics" className="btn btn-ghost btn-sm">
              Full Analytics <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_ACTIVITY_DATA}>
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

        {/* Recent Activities */}
        <section className="card col-span-4">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-navy)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={17} color="var(--primary-600)" /> Recent Activities
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {(user?.recentActivities || []).slice(0, 5).map((act) => (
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
                  {act.time}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* My Learning Roadmap */}
        <section className="card col-span-6">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-navy)' }}>
              My Learning Roadmap (Java)
            </h3>
            <Link to="/roadmap" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {roadmapPreview.map((ch, index) => {
              const chDone = ch.lessons.every((l) => completedLessons.includes(l.id));
              return (
                <div
                  key={ch.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.7rem 0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    background: chDone ? 'var(--primary-50)' : '#ffffff',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                    <span
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: chDone ? 'var(--success-600)' : 'var(--primary-600)',
                        color: '#fff',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-navy)' }}>
                        {ch.title}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {ch.lessons.length} lesson{ch.lessons.length > 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                  <span className={`badge ${chDone ? 'badge-green' : 'badge-blue'}`}>
                    {chDone ? 'Completed' : 'In Progress'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Continue Learning */}
        <section className="card col-span-6">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-navy)' }}>
              Continue Learning
            </h3>
            <Link to="/courses" className="btn btn-ghost btn-sm">
              Browse Courses <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {enrolledList.slice(0, 3).map((course) => {
              const allLessons = course.chapters.flatMap((ch) => ch.lessons);
              const done = allLessons.filter((l) => completedLessons.includes(l.id)).length;
              const pct = allLessons.length ? Math.round((done / allLessons.length) * 100) : 0;
              const nextLesson = allLessons.find((l) => !completedLessons.includes(l.id)) || allLessons[0];
              return (
                <div
                  key={course.id}
                  style={{
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-navy)' }}>{course.title}</span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-700)' }}>{pct}%</span>
                  </div>
                  <div className="progress-track" style={{ marginBottom: '0.6rem' }}>
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Next: {nextLesson?.title}
                    </span>
                    <Link to={`/lessons/${nextLesson?.id}`} className="btn btn-primary btn-sm">
                      Resume
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quiz Performance */}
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
              No quizzes taken yet. Generate an AI quiz to test your skills!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {quizResults.slice(0, 4).map((q) => (
                <div
                  key={q.id}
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
                      {q.difficulty} · {q.date}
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

        {/* Strengths and Weaknesses */}
        <section className="card col-span-6">
          <h3 style={{ margin: '0 0 0.9rem', fontSize: '1.05rem', color: 'var(--text-navy)' }}>
            Strengths & Weaknesses
          </h3>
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
        </section>
      </div>

      {/* Blue Performance Summary Strip (inspired by reference dashboard) */}
      <section className="performance-strip">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>AI Learning Recommendation</div>
            <div style={{ fontSize: '0.88rem', opacity: 0.9, marginTop: 2 }}>
              Focus on <strong>DSA Trees</strong> and <strong>C Pointers</strong> next to boost your interview readiness.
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
