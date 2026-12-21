import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Clock, BookOpen, CheckCircle2, Flame } from 'lucide-react';
import api from '../services/api';
import StatCard from '../components/StatCard';
import PageHeader from '../components/PageHeader';
import { DashboardSkeleton } from '../components/LoadingSkeleton';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const stats = data || {};
  const courseProgress = stats.courseProgress || [];
  const overallCompletion =
    courseProgress.length > 0
      ? Math.round(courseProgress.reduce((s, c) => s + c.percentage, 0) / courseProgress.length)
      : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <PageHeader
        title="Learning Analytics"
        subtitle="Track your study hours, course completion, quiz accuracy, and topic mastery."
      />

      <section className="stats-grid">
        <StatCard
          title="Total Learning Time"
          value={`${stats.learningHours ?? 0} hrs`}
          subtitle="Logged across lessons"
          icon={Clock}
          tone="blue"
        />
        <StatCard
          title="Course Completion"
          value={`${overallCompletion}%`}
          subtitle={`${stats.coursesEnrolled ?? 0} enrolled courses`}
          icon={BookOpen}
          tone="neutral"
        />
        <StatCard
          title="Lessons Completed"
          value={stats.lessonsCompleted ?? 0}
          subtitle="Across all roadmaps"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Coding Streak"
          value={`${stats.codingStreak ?? 0} Days`}
          subtitle="Active daily streak"
          icon={Flame}
          tone="amber"
        />
      </section>

      <div className="dashboard-grid">
        <section className="card col-span-6">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.02rem' }}>
            Weekly Study Activity (Hours)
          </h2>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.weeklyActivity || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="hours" stroke="#2563eb" fill="#eff6ff" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card col-span-6">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.02rem' }}>
            Topic Mastery Breakdown (%)
          </h2>
          {(stats.topicMastery || []).length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Complete quizzes to populate your topic mastery chart.
            </p>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.topicMastery} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={12} />
                  <YAxis type="category" dataKey="topic" width={120} stroke="#64748b" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#2563eb" radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
