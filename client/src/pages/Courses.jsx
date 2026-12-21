import { useState, useEffect, useMemo } from 'react';
import { Search, Compass } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function Courses({ defaultTab = 'all' }) {
  const { enrollInCourse } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledMap, setEnrolledMap] = useState(new Map());
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [tab, setTab] = useState(defaultTab);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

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

  const categories = useMemo(() => {
    const set = new Set(courses.map((c) => c.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [courses]);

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
      const matchesCat = category === 'All' || c.category === category;
      const matchesDiff = difficulty === 'All' || c.difficulty === difficulty;
      const matchesSearch =
        !search.trim() ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase());
      return matchesTab && matchesCat && matchesDiff && matchesSearch;
    });
  }, [courses, enrolledMap, search, category, difficulty, tab]);

  if (loading) return <LoadingSkeleton rows={4} height={110} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <PageHeader
        title={tab === 'enrolled' ? 'My Learning' : 'Explore Courses'}
        subtitle="Structured programming paths from fundamentals to full-stack engineering."
      />

      {error && (
        <div role="alert" className="card" style={{ color: 'var(--error)', background: 'var(--error-bg)', borderColor: 'var(--error-border)' }}>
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

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-input-wrap" style={{ minWidth: 210 }}>
            <Search size={15} color="var(--text-muted)" />
            <input
              type="search"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search courses"
            />
          </div>

          <select
            className="form-select"
            style={{ width: 'auto', minHeight: 36, padding: '0.3rem 0.7rem', fontSize: '0.84rem' }}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minHeight: 36, padding: '0.3rem 0.7rem', fontSize: '0.84rem' }}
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

      {filtered.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching courses"
          description={
            tab === 'enrolled'
              ? 'You have not enrolled in any courses matching these filters yet.'
              : 'Try adjusting your search or filter criteria.'
          }
          action={
            tab === 'enrolled' ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setTab('all')}>
                Browse All Courses
              </button>
            ) : null
          }
        />
      ) : (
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
      )}
    </div>
  );
}
