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
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import { COURSES, WEEKLY_ACTIVITY_DATA, TOPIC_MASTERY_DATA } from '../data/mockData';

export default function Analytics() {
  const { user } = useAuth();
  const completedLessons = user?.completedLessons || [];
  const enrolledCourses = COURSES.filter((c) => user?.enrolledCourses?.includes(c.id));
  const totalEnrolledLessons = enrolledCourses.reduce(
    (acc, c) => acc + c.chapters.reduce((a, ch) => a + ch.lessons.length, 0),
    0
  );
  const completionRate = totalEnrolledLessons
    ? Math.round((completedLessons.length / totalEnrolledLessons) * 100)
    : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="welcome-banner" style={{ marginBottom: 0 }}>
        <div>
          <h2>Progress Analytics</h2>
          <p>Track your study hours, quiz accuracy, and topic mastery over time.</p>
        </div>
      </div>

      <section className="stats-grid">
        <StatCard
          title="Total Learning Time"
          value={`${user?.learningHours || 0} hrs`}
          subtitle="This month"
          icon={Clock}
          tone="blue"
        />
        <StatCard
          title="Course Completion"
          value={`${completionRate}%`}
          subtitle={`${enrolledCourses.length} enrolled courses`}
          icon={BookOpen}
          tone="purple"
        />
        <StatCard
          title="Lessons Completed"
          value={completedLessons.length}
          subtitle="Across all roadmaps"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Coding Streak"
          value={`${user?.streak || 1} Days`}
          subtitle="Personal best: 12 days"
          icon={Flame}
          tone="amber"
        />
      </section>

      <div className="dashboard-grid">
        <section className="card col-span-6">
          <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', color: 'var(--text-navy)' }}>
            Weekly Study Activity (Hours)
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_ACTIVITY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="hours" stroke="#2563eb" fill="#dbeafe" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card col-span-6">
          <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', color: 'var(--text-navy)' }}>
            Topic Mastery Breakdown (%)
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={TOPIC_MASTERY_DATA} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={12} />
                <YAxis type="category" dataKey="topic" width={95} stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Bar dataKey="score" fill="#2563eb" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
