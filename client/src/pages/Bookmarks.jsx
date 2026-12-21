import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/questions/bookmarks/me')
      .then(({ data }) => setBookmarks(data.bookmarks || []))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (questionId) => {
    await api.post(`/questions/${questionId}/bookmark`, {});
    setBookmarks((prev) => prev.filter((b) => b.question._id !== questionId));
  };

  if (loading) return <LoadingSkeleton rows={3} height={100} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', maxWidth: 900 }}>
      <PageHeader
        title="Bookmarked Questions"
        subtitle="Saved MCQs and explanations for quick revision."
        actions={
          <Link to="/mcq-practice" className="btn btn-secondary btn-sm">
            <ArrowLeft size={14} /> Back to Question Bank
          </Link>
        }
      />

      {bookmarks.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarked questions yet"
          description="Click Bookmark on any question in the MCQ Question Bank to save it here."
          action={
            <Link to="/mcq-practice" className="btn btn-primary btn-sm">
              Browse Questions
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {bookmarks.map(({ _id, question }) => (
            <article key={_id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <span className="badge badge-blue">{question.difficultyLevel}</span>
                  <span className="badge badge-neutral">{question.questionType}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--error)' }}
                  onClick={() => handleRemove(question._id)}
                >
                  <Trash2 size={14} /> Remove
                </button>
              </div>
              <p style={{ margin: '0 0 0.6rem', fontWeight: 600 }}>{question.questionText}</p>
              <div style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: 600, marginBottom: '0.35rem' }}>
                Answer: {question.options?.[question.correctAnswer]}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', background: 'var(--bg-main)', padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-xs)' }}>
                {question.explanation}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
