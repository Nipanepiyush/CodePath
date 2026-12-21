import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Lock, Unlock, Sparkles, ArrowRight } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export default function MasteryDashboard() {
  const [levelsData, setLevelsData] = useState(null);
  const [masteryData, setMasteryData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/learning/levels?courseSlug=java'),
      api.get('/learning/mastery'),
      api.get('/learning/recommendations'),
    ])
      .then(([lvlRes, masRes, recRes]) => {
        setLevelsData(lvlRes.data);
        setMasteryData(masRes.data);
        setRecommendations(recRes.data.recommendations || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton rows={4} height={100} />;

  const summary = masteryData?.summary || {};
  const topics = levelsData?.topics || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <PageHeader
        title="Mastery & Adaptive Learning"
        subtitle="Track your progression across all 8 programming levels from Ultra Beginner to Extreme."
      />

      <section className="stats-grid">
        <StatCard title="Topics Tracked" value={summary.topicsTracked ?? 0} icon={Award} tone="blue" />
        <StatCard title="Topics Mastered" value={summary.masteredCount ?? 0} icon={Unlock} tone="green" />
        <StatCard title="Questions Attempted" value={summary.totalAttempted ?? 0} icon={Sparkles} tone="neutral" />
        <StatCard title="Overall Accuracy" value={`${summary.overallAccuracy ?? 0}%`} icon={Award} tone="amber" />
      </section>

      {/* Adaptive Recommendations */}
      <section className="card">
        <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Sparkles size={17} color="var(--primary)" /> Personalized Learning Recommendations
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.85rem' }}>
          {recommendations.map((rec, i) => (
            <div key={i} style={{ padding: '0.9rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.6rem' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.3rem' }}>{rec.title}</div>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{rec.reason}</p>
              </div>
              <Link to={rec.actionUrl} className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
                Take Action <ArrowRight size={13} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 8 Learning Levels Progression */}
      <section className="card">
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.05rem' }}>
          8 Learning Levels ({levelsData?.course?.title || 'Java'})
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {topics.map((t) => (
            <div
              key={t._id}
              style={{
                padding: '0.95rem 1rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
                background: t.isUnlocked ? '#ffffff' : 'var(--bg-main)',
                opacity: t.isUnlocked ? 1 : 0.78,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <span className="badge badge-blue" style={{ marginRight: '0.5rem' }}>
                    Level {t.levelNumber}: {t.levelName}
                  </span>
                  <strong style={{ fontSize: '0.96rem' }}>{t.title}</strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className={`badge ${t.mastery?.isMastered ? 'badge-green' : t.isUnlocked ? 'badge-neutral' : 'badge-amber'}`}>
                    {t.mastery?.isMastered ? 'Mastered' : t.isUnlocked ? 'Unlocked' : (
                      <><Lock size={12} /> Mastery Locked</>
                    )}
                  </span>
                  <Link to={`/topics/${t.slug}`} className="btn btn-secondary btn-sm">
                    Open Topic
                  </Link>
                </div>
              </div>
              <ProgressBar
                label="Topic Mastery"
                sublabel={`${t.mastery?.accuracy ?? 0}% MCQ accuracy · ${t.mastery?.lessonsCompleted ?? 0}/${t.mastery?.totalLessons ?? 0} lessons`}
                value={t.mastery?.masteryScore ?? 0}
                size="sm"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
