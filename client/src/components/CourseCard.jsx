import { Link } from 'react-router-dom';
import { BookOpen, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { ProgressBar } from './ProgressBar';

export default function CourseCard({ course, isEnrolled, completedCount = 0, onEnroll }) {
  const courseIdentifier = course.slug || course._id || course.id;
  const totalLessons = course.lessonCount ?? (course.chapters?.length || 0);
  const progress = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const difficultyBadge =
    course.difficulty === 'Beginner'
      ? 'badge-green'
      : course.difficulty === 'Intermediate'
      ? 'badge-blue'
      : 'badge-amber';

  return (
    <article
      className="card card-interactive"
      style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem', height: '100%' }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', gap: '0.5rem' }}>
          <span className={`badge ${difficultyBadge}`}>{course.difficulty}</span>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={13} /> {course.duration}
          </span>
        </div>

        <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.08rem', fontWeight: 700 }}>
          {course.title}
        </h3>
        <div style={{ fontSize: '0.76rem', color: 'var(--primary)', fontWeight: 600, marginBottom: '0.45rem' }}>
          {course.category}
        </div>
        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          {course.description}
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <BookOpen size={14} /> {course.chapters?.length || 0} chapters · {totalLessons} lessons
        </div>

        {isEnrolled && (
          <ProgressBar
            label="Progress"
            sublabel={`${completedCount}/${totalLessons}`}
            value={progress}
            size="sm"
          />
        )}

        <div style={{ display: 'flex', gap: '0.55rem' }}>
          <Link to={`/courses/${courseIdentifier}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
            {isEnrolled ? 'Continue Learning' : 'View Course'} <ArrowRight size={14} />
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
                  <CheckCircle2 size={14} color="var(--success)" /> Enrolled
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
