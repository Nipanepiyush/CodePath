import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { COURSES } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';

export default function Courses() {
  const { user, toggleEnroll } = useAuth();
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [tab, setTab] = useState('all');

  const filtered = useMemo(() => {
    return COURSES.filter((c) => {
      const matchesTab = tab === 'all' || user?.enrolledCourses?.includes(c.id);
      const matchesDiff = difficulty === 'All' || c.difficulty === difficulty;
      const matchesSearch =
        !search.trim() ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase());
      return matchesTab && matchesDiff && matchesSearch;
    });
  }, [search, difficulty, tab, user]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="welcome-banner" style={{ marginBottom: 0 }}>
        <div>
          <h2>Programming Courses</h2>
          <p>Structured paths from C and Python to Data Structures and MERN Stack.</p>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('all')}
          >
            All Courses ({COURSES.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'enrolled' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('enrolled')}
          >
            My Enrolled ({user?.enrolledCourses?.length || 0})
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-input-wrap" style={{ minWidth: 220 }}>
            <Search size={16} color="#64748b" />
            <input
              type="search"
              placeholder="Filter courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Filter courses"
            />
          </div>

          <select
            className="form-select"
            style={{ width: 'auto', minHeight: 38, padding: '0.35rem 0.75rem' }}
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Filter by difficulty"
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div className="courses-grid">
        {filtered.map((course) => {
          const allLessons = course.chapters.flatMap((ch) => ch.lessons);
          const completedCount = allLessons.filter((l) => user?.completedLessons?.includes(l.id)).length;
          return (
            <CourseCard
              key={course.id}
              course={course}
              isEnrolled={user?.enrolledCourses?.includes(course.id)}
              completedCount={completedCount}
              onToggleEnroll={toggleEnroll}
            />
          );
        })}
      </div>
    </div>
  );
}
