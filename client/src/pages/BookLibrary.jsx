import { useEffect, useState } from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function BookLibrary() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/references/books')
      .then(({ data }) => setBooks(data.books || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton rows={3} height={140} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <PageHeader
        title="Recommended Book Library"
        subtitle="Curated programming textbooks with verified chapter mappings and official publisher links."
      />

      <div className="courses-grid">
        {books.map((book) => (
          <article
            key={book._id}
            className="card card-interactive"
            style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                <span className="badge badge-blue">{book.difficulty}</span>
                {book.edition && <span className="badge badge-neutral">{book.edition}</span>}
              </div>

              <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <BookOpen size={17} color="var(--primary)" /> {book.title}
              </h2>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                By {book.authors?.join(', ')}
              </div>
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                {book.description}
              </p>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
                {book.publisher && <div><strong>Publisher:</strong> {book.publisher}</div>}
                {book.isbn && <div><strong>ISBN:</strong> {book.isbn}</div>}
              </div>

              {book.chapters?.length > 0 && (
                <div style={{ background: 'var(--bg-main)', padding: '0.65rem 0.75rem', borderRadius: 'var(--radius-xs)' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, marginBottom: '0.3rem' }}>Key Chapters</div>
                  <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {book.chapters.slice(0, 4).map((ch, idx) => (
                      <li key={idx}>
                        Ch. {ch.chapterNumber}: {ch.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <a
              href={book.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ alignSelf: 'flex-start' }}
            >
              Official Publisher Page <ExternalLink size={13} />
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
