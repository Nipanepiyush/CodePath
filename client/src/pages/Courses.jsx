import { useState, useEffect, useMemo } from 'react';
import { Search } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';

export default function Courses() {
  const { enrollInCourse } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledMap, setEnrolledMap] = useState(new Map());
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [coursesRes, enrolledRes] = await Promise.all([
        api.get('/courses'),
        api.get('/courses/enrolled/me'),
      ]);
      setCourses(coursesRes.data.courses || []);
      const map = new Map();
      for (const item of enrolledRes.data.enrolledCourses || []) {
        map.set(String(item.course._id), item);
      }
      setEnrolledMap(map);
    } catch (err) {
      setError(err.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEnroll = async (courseIdentifier) => {
    try {
      await enrollInCourse(courseIdentifier);
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not enroll in course.');
    }
  };

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      const isEnrolled = enrolledMap.has(String(c._id));
      const matchesTab = tab === 'all' || isEnrolled;
      const matchesDiff = difficulty === 'All' || c.difficulty === difficulty;
      const matchesSearch =
        !search.trim() ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase());
      return matchesTab && matchesDiff && matchesSearch;
    });
  }, [courses, enrolledMap, search, difficulty, tab]);

  if (loading) return <div className="card">Loading courses from database...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="welcome-banner" style={{ marginBottom: 0 }}>
        <div>
          <h2>Programming Courses</h2>
          <p>Structured paths from C and Python to Data Structures and MERN Stack.</p>
        </div>
      </div>

      {error && (
        <div role="alert" className="card" style={{ color: 'var(--danger-600)' }}>
          {error}
        </div>
      )}

      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('all')}
          >
            All Courses ({courses.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'enrolled' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('enrolled')}
          >
            My Enrolled ({enrolledMap.size})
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
          const enInfo = enrolledMap.get(String(course._id));
          return (
            <CourseCard
              key={course._id}
              course={course}
              isEnrolled={Boolean(enInfo)}
              completedCount={enInfo?.completedLessons || 0}
              onEnroll={handleEnroll}
            />
          );
        })}
      </div>
    </div>
  );
}
