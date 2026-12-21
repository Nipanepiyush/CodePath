import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Unlock, ArrowRight } from 'lucide-react';
import { COURSES } from '../data/mockData';
import { useAuth } from '../context/AuthContext';

export default function LearningRoadmap() {
  const { user } = useAuth();
  const [selectedCourseId, setSelectedCourseId] = useState('java');
  const completedLessons = user?.completedLessons || [];

  const course = COURSES.find((c) => c.id === selectedCourseId) || COURSES[0];

  const isChapterDone = (chapter) =>
    chapter.lessons.every((l) => completedLessons.includes(l.id));

  const isChapterUnlocked = (chapter) => {
    if (!chapter.prerequisite) return true;
    const prereq = course.chapters.find((c) => c.id === chapter.prerequisite);
    return prereq ? isChapterDone(prereq) : true;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="welcome-banner" style={{ marginBottom: 0 }}>
        <div>
          <h2>Learning Roadmap</h2>
          <p>Follow a structured, prerequisite-based path from fundamentals to mastery.</p>
        </div>
        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 220 }}
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          aria-label="Select course roadmap"
        >
          {COURSES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title} Roadmap
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {course.chapters.map((chapter, idx) => {
          const done = isChapterDone(chapter);
          const unlocked = isChapterUnlocked(chapter);

          return (
            <section
              key={chapter.id}
              className="card"
              style={{
                borderLeft: `4px solid ${done ? 'var(--success-600)' : unlocked ? 'var(--primary-600)' : 'var(--border-strong)'}`,
                opacity: unlocked ? 1 : 0.8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: done ? 'var(--success-600)' : unlocked ? 'var(--primary-600)' : '#94a3b8',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                    }}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-navy)' }}>
                      {chapter.title}
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {chapter.prerequisite ? 'Requires previous chapter completion' : 'Starting module'}
                    </span>
                  </div>
                </div>

                <span className={`badge ${done ? 'badge-green' : unlocked ? 'badge-blue' : 'badge-amber'}`}>
                  {done ? (
                    <>
                      <CheckCircle2 size={14} /> Completed
                    </>
                  ) : unlocked ? (
                    <>
                      <Unlock size={14} /> Unlocked
                    </>
                  ) : (
                    <>
                      <Lock size={14} /> Prerequisite Pending
                    </>
                  )}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {chapter.lessons.map((lesson) => {
                  const lessonDone = completedLessons.includes(lesson.id);
                  return (
                    <div
                      key={lesson.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.65rem 0.85rem',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--border-color)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <CheckCircle2
                          size={16}
                          color={lessonDone ? 'var(--success-600)' : '#cbd5e1'}
                        />
                        <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{lesson.title}</span>
                      </div>
                      <Link
                        to={`/lessons/${lesson.id}`}
                        className="btn btn-sm btn-ghost"
                      >
                        {lessonDone ? 'Review' : 'Start'} <ArrowRight size={14} />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
