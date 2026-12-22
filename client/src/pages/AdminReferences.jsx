import { useEffect, useState } from 'react';
import { Plus, Trash2, ShieldCheck, AlertTriangle, ExternalLink } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function AdminReferences() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [references, setReferences] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    courseId: '',
    chapterId: '',
    title: '',
    description: '',
    sourceName: 'GeeksforGeeks',
    sourceType: 'article',
    url: '',
    bookId: '',
    relevantChapter: '',
    difficulty: 'Beginner',
    estimatedReadingTime: '10 min',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [coursesRes, adminRes] = await Promise.all([
        api.get('/courses'),
        api.get('/references/admin/all'),
      ]);
      const courseList = coursesRes.data.courses || [];
      setCourses(courseList);
      setReferences(adminRes.data.references || []);
      setBooks(adminRes.data.books || []);
      if (courseList.length > 0 && !form.courseId) {
        setForm((prev) => ({
          ...prev,
          courseId: courseList[0]._id,
          chapterId: courseList[0].chapters?.[0]?.slug || '',
        }));
      }
    } catch (err) {
      setError(err.message || 'Admin access required.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.role]);

  if (user?.role !== 'admin') {
    return (
      <div className="card" role="alert">
        <h2>Admin Access Required</h2>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
          Only administrators can add, verify, or manage external learning references.
        </p>
      </div>
    );
  }

  if (loading) return <LoadingSkeleton rows={4} height={90} />;

  const selectedCourse = courses.find((c) => c._id === form.courseId);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/references', form);
      setMessage('Reference created as unverified draft. Click Verify URL before publishing.');
      setForm((prev) => ({ ...prev, title: '', description: '', url: '', relevantChapter: '' }));
      await loadAll();
    } catch (err) {
      setError(err.message || 'Failed to create reference.');
    }
  };

  const handleVerify = async (id) => {
    setError('');
    setMessage('');
    const { data } = await api.patch(`/references/${id}/verify`);
    setMessage(data.reachable ? 'URL verified and published!' : 'URL unreachable — marked unavailable.');
    await loadAll();
  };

  const handleMarkOutdated = async (id) => {
    await api.put(`/references/${id}`, { status: 'outdated' });
    await loadAll();
  };

  const handleDelete = async (id) => {
    await api.delete(`/references/${id}`);
    await loadAll();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <PageHeader
        title="Admin Reference Management"
        subtitle="Add, edit, verify URLs, and manage chapter-wise tutorials and books."
      />

      {error && (
        <div role="alert" className="card" style={{ background: 'var(--error-bg)', color: 'var(--error)' }}>
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="card" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
          {message}
        </div>
      )}

      <form className="card" onSubmit={handleCreate}>
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Plus size={17} color="var(--primary)" /> Add New Reference (Unverified Draft)
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem' }}>
          <div className="form-field">
            <label>Course</label>
            <select
              className="form-select"
              value={form.courseId}
              onChange={(e) => {
                const c = courses.find((item) => item._id === e.target.value);
                setForm({ ...form, courseId: e.target.value, chapterId: c?.chapters?.[0]?.slug || '' });
              }}
            >
              {courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
            </select>
          </div>

          <div className="form-field">
            <label>Chapter</label>
            <select
              className="form-select"
              value={form.chapterId}
              onChange={(e) => setForm({ ...form, chapterId: e.target.value })}
            >
              {(selectedCourse?.chapters || []).map((ch) => (
                <option key={ch.slug} value={ch.slug}>{ch.title}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Source Type</label>
            <select
              className="form-select"
              value={form.sourceType}
              onChange={(e) => setForm({ ...form, sourceType: e.target.value })}
            >
              <option value="article">Third-Party Tutorial / Article</option>
              <option value="official_documentation">Official Documentation</option>
              <option value="book">Recommended Book</option>
              <option value="practice">Practice Resource</option>
            </select>
          </div>

          <div className="form-field">
            <label>Source Name</label>
            <input
              type="text"
              className="form-input"
              value={form.sourceName}
              onChange={(e) => setForm({ ...form, sourceName: e.target.value })}
              required
            />
          </div>

          <div className="form-field">
            <label>Title</label>
            <input
              type="text"
              className="form-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="form-field">
            <label>URL</label>
            <input
              type="url"
              className="form-input"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              required
            />
          </div>

          {form.sourceType === 'book' && (
            <div className="form-field">
              <label>Linked Book</label>
              <select
                className="form-select"
                value={form.bookId}
                onChange={(e) => setForm({ ...form, bookId: e.target.value })}
              >
                <option value="">None</option>
                {books.map((b) => <option key={b._id} value={b._id}>{b.title}</option>)}
              </select>
            </div>
          )}
        </div>

        <div className="form-field">
          <label>Why is this useful?</label>
          <input
            type="text"
            className="form-input"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary btn-sm">
          <Plus size={14} /> Save Draft Reference
        </button>
      </form>

      <section className="card">
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.05rem' }}>
          All References ({references.length})
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {references.map((r) => (
            <div
              key={r._id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                padding: '0.75rem 0.9rem',
                borderRadius: 'var(--radius-xs)',
                background: 'var(--bg-main)',
              }}
            >
              <div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                  <span className={`badge ${r.verified ? 'badge-green' : 'badge-amber'}`}>
                    {r.verified ? 'Verified' : 'Unverified'}
                  </span>
                  <span className="badge badge-neutral">{r.status}</span>
                  <span className="badge badge-blue">{r.sourceName}</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{r.title}</div>
                <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {r.url} <ExternalLink size={11} />
                </a>
              </div>

              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleVerify(r._id)}>
                  <ShieldCheck size={13} /> Verify URL
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleMarkOutdated(r._id)}>
                  <AlertTriangle size={13} /> Outdated
                </button>
                <button type="button" className="btn btn-ghost btn-sm" style={{ color: 'var(--error)' }} onClick={() => handleDelete(r._id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
