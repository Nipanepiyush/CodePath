import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, BookOpen, Globe, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import api from '../services/api';

const TABS = [
  { id: 'tutorials', label: 'Online Tutorials', icon: Globe },
  { id: 'books', label: 'Recommended Books', icon: BookOpen },
  { id: 'practice', label: 'Further Practice', icon: Sparkles },
];

export default function AdditionalResources({ courseId, chapterId, chapterTitle }) {
  const [activeTab, setActiveTab] = useState('tutorials');
  const [data, setData] = useState({ tutorials: [], books: [], practice: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId || !chapterId) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    api
      .get(`/references?courseId=${encodeURIComponent(courseId)}&chapterId=${encodeURIComponent(chapterId)}`)
      .then((res) => {
        if (active) {
          setData({
            tutorials: res.data.tutorials || [],
            books: res.data.books || [],
            practice: res.data.practice || [],
          });
        }
      })
      .catch(() => {
        if (active) setData({ tutorials: [], books: [], practice: [] });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseId, chapterId]);

  const items = data[activeTab] || [];

  return (
    <section className="card" aria-label="Additional Learning Resources">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Additional Learning Resources</h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Verified tutorials, recommended books, and practice for {chapterTitle || 'this chapter'}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
        {TABS.map(({ id, label, icon: Icon }) => {
          const count = (data[id] || []).length;
          return (
            <button
              key={id}
              type="button"
              className={`btn btn-sm ${activeTab === id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={14} /> {label} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', padding: '0.75rem 0' }}>
          Loading learning resources...
        </div>
      ) : items.length === 0 ? (
        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', padding: '0.75rem 0' }}>
          No verified resources added for this tab yet.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.85rem' }}>
          {items.map((ref) => {
            const isInternal = ref.url?.startsWith('/');
            const isOfficial = ref.sourceType === 'official_documentation';
            const book = ref.bookId;

            return (
              <article
                key={ref._id}
                style={{
                  padding: '0.95rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-main)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    <span className={`badge ${isOfficial ? 'badge-green' : 'badge-blue'}`}>
                      {isOfficial ? (
                        <><ShieldCheck size={12} /> Official Docs</>
                      ) : ref.sourceType === 'book' ? (
                        'Recommended Book'
                      ) : ref.sourceType === 'practice' ? (
                        'Practice'
                      ) : (
                        'Tutorial'
                      )}
                    </span>
                    <span className="badge badge-neutral">{ref.difficulty}</span>
                    {ref.estimatedReadingTime && (
                      <span className="badge badge-neutral">
                        <Clock size={11} /> {ref.estimatedReadingTime}
                      </span>
                    )}
                  </div>

                  <h3 style={{ margin: '0 0 0.3rem', fontSize: '0.95rem' }}>{ref.title}</h3>
                  <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--primary)', marginBottom: '0.4rem' }}>
                    Source: {ref.sourceName}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {ref.description}
                  </p>

                  {book && (
                    <div style={{ marginTop: '0.55rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <div><strong>Authors:</strong> {book.authors?.join(', ')}</div>
                      {book.edition && <div><strong>Edition:</strong> {book.edition} ({book.publisher})</div>}
                      {ref.relevantChapter && <div><strong>Relevant:</strong> {ref.relevantChapter}</div>}
                      {ref.pageRange && <div><strong>Pages:</strong> {ref.pageRange}</div>}
                    </div>
                  )}
                </div>

                {isInternal ? (
                  <Link to={ref.url} className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
                    Open Practice
                  </Link>
                ) : (
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                    style={{ alignSelf: 'flex-start' }}
                  >
                    {ref.sourceType === 'book' ? 'Read More' : 'Open Resource'} <ExternalLink size={13} />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
