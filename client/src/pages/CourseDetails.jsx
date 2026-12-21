import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, BookOpen, Clock, Target } from 'lucide-react';
import { COURSES } from '../data/mockData';
import { useAuth } from '../context/AuthContext';

export default function CourseDetails() {
  const { id } = useParams();
  const { user, toggleEnroll } = useAuth();
  const course = COURSES.find((c) => c.id === id);

  if (!course) {
    return (
      <div className="card">
        <h3>Course not found</h3>
        <Link to="/courses" className="btn btn-primary btn-sm">
          Back to Courses
        </Link>
      </div>
    );
  }

  const isEnrolled = user?.enrolledCourses?.includes(course.id);
  const completedLessons = user?.completedLessons || [];
  const totalLessons = course.chapters.reduce((acc, ch) => acc + ch.lessons.length, 0);
  const completedCount = course.chapters
    .flatMap((ch) => ch.lessons)
    .filter((l) => completedLessons.includes(l.id)).length;
  const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <Link to="/courses" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <ArrowLeft size={16} /> Back to Courses
      </Link>

      <section className="card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center' }}>
        <div style={{ maxWidth: 720 }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
            <span className="badge badge-blue">{course.category}</span>
            <span className="badge badge-green">{course.difficulty}</span>
            <span className="badge badge-purple">{course.duration}</span>
          </div>
          <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.6rem', color: 'var(--text-navy)' }}>
            {course.title}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{course.description}</p>
        </div>

        <div style={{ minWidth: 220, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600 }}>
            <span>Course Progress</span>
            <span>{pct}% ({completedCount}/{totalLessons})</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <button
            type="button"
            className={`btn ${isEnrolled ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => toggleEnroll(course.id, course.title)}
          >
            {isEnrolled ? 'Enrolled (Click to Unenroll)' : 'Enroll in Course'}
          </button>
        </div>
      </section>

      <section className="card">
        <h3 style={{ margin: '0 0 0.85rem', fontSize: '1.05rem', color: 'var(--text-navy)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Target size={18} color="var(--primary-600)" /> Learning Objectives
        </h3>
        <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'grid', gap: '0.45rem', color: 'var(--text-secondary)' }}>
          {course.objectives.map((obj, idx) => (
            <li key={idx}>{obj}</li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', color: 'var(--text-navy)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <BookOpen size={18} color="var(--primary-600)" /> Chapters & Lessons
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {course.chapters.map((ch, idx) => (
            <div
              key={ch.id}
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
              }}
            >
              <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem 1rem', fontWeight: 700, color: 'var(--text-navy)', borderBottom: '1px solid var(--border-color)' }}>
                Chapter {idx + 1}: {ch.title}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {ch.lessons.map((lesson) => {
                  const done = completedLessons.includes(lesson.id);
                  return (
                    <Link
                      key={lesson.id}
                      to={`/lessons/${lesson.id}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.75rem 1rem',
                        borderBottom: '1px solid var(--border-color)',
                        background: '#ffffff',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        {done ? (
                          <CheckCircle2 size={18} color="var(--success-600)" />
                        ) : (
                          <Circle size={18} color="var(--text-muted)" />
                        )}
                        <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{lesson.title}</span>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={14} /> {lesson.duration}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
