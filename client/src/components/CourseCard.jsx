import { Link } from 'react-router-dom';
import { BookOpen, Clock, CheckCircle2, ArrowRight } from 'lucide-react';

export default function CourseCard({ course, isEnrolled, completedCount = 0, onEnroll }) {
  const courseIdentifier = course.slug || course._id || course.id;
  const totalLessons = course.lessonCount ?? (course.chapters?.length || 0);
  const progress = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const difficultyBadge =
    course.difficulty === 'Beginner'
      ? 'badge-green'
      : course.difficulty === 'Intermediate'
      ? 'badge-blue'
      : 'badge-purple';

  return (
    <article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
          <span className={`badge ${difficultyBadge}`}>{course.difficulty}</span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={14} /> {course.duration}
          </span>
        </div>

        <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.12rem', fontWeight: 700, color: 'var(--text-navy)' }}>
          {course.title}
        </h3>
        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          {course.description}
        </p>
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <BookOpen size={14} /> {course.chapters?.length || 0} chapters · {totalLessons} lessons
          </span>
          {isEnrolled && <span style={{ fontWeight: 600, color: 'var(--primary-700)' }}>{progress}%</span>}
        </div>

        {isEnrolled && (
          <div className="progress-track" style={{ marginBottom: '0.85rem' }}>
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.5rem' }}>
          <Link to={`/courses/${courseIdentifier}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
            {isEnrolled ? 'Continue' : 'View Course'} <ArrowRight size={15} />
          </Link>
          {onEnroll && (
            <button
              type="button"
              className={`btn btn-sm ${isEnrolled ? 'btn-secondary' : 'btn-ghost'}`}
              disabled={isEnrolled}
              onClick={() => onEnroll(courseIdentifier)}
            >
              {isEnrolled ? (
                <>
                  <CheckCircle2 size={15} color="var(--success-600)" /> Enrolled
                </>
              ) : (
                'Enroll'
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
