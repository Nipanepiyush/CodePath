import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Sparkles, ArrowRight } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function TopicDetails() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/learning/topics/${slug}`)
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <LoadingSkeleton rows={3} height={90} />;
  if (!data?.topic) return <div className="card">Topic not found.</div>;

  const { topic, subtopics, lessons, availableQuestionsCount, mastery } = data;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 920 }}>
      <Link to="/mastery" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <ArrowLeft size={14} /> Back to Mastery Dashboard
      </Link>

      <PageHeader
        breadcrumb={`Level ${topic.levelNumber}: ${topic.levelName}`}
        title={topic.title}
        subtitle={topic.description}
        actions={
          <Link to="/mcq-practice" className="btn btn-primary btn-sm">
            <Sparkles size={14} /> Practice {availableQuestionsCount} Validated MCQs
          </Link>
        }
      />

      <div className="card">
        <ProgressBar
          label="Topic Mastery Score"
          sublabel={`${mastery?.accuracy ?? 0}% accuracy · ${mastery?.lessonsCompleted ?? 0}/${mastery?.totalLessons ?? 0} lessons`}
          value={mastery?.masteryScore ?? 0}
          size="md"
        />
      </div>

      {subtopics?.length > 0 && (
        <section className="card">
          <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.02rem' }}>Subtopics</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {subtopics.map((st) => (
              <div key={st._id} style={{ padding: '0.6rem 0.85rem', borderRadius: 'var(--radius-xs)', background: 'var(--bg-main)', border: '1px solid var(--border)', fontSize: '0.88rem', fontWeight: 500 }}>
                {st.title}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card">
        <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <BookOpen size={17} color="var(--primary)" /> Lessons in this Topic
        </h2>
        {lessons.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Lessons for this level are being prepared.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {lessons.map((l) => (
              <Link
                key={l._id}
                to={`/lessons/${l.slug || l._id}`}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.7rem 0.9rem', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border)' }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{l.title}</span>
                <span className="btn btn-ghost btn-sm">Open <ArrowRight size={13} /></span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
