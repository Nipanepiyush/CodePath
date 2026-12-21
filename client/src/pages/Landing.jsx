import { Link } from 'react-router-dom';
import {
  GraduationCap,
  ArrowRight,
  Map,
  Sparkles,
  Code2,
  BarChart3,
  Bot,
  CheckCircle2,
  BookOpen,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ProgressBar } from '../components/ProgressBar';
import Footer from '../components/Footer';

const FEATURED_COURSES = [
  {
    title: 'Java',
    level: 'Beginner',
    desc: 'Master JVM basics, OOP concepts, exception handling, collections, and file I/O.',
    chapters: '12 Chapters',
  },
  {
    title: 'Python',
    level: 'Beginner',
    desc: 'Learn clean Python syntax, lists, dictionaries, functions, and scripting.',
    chapters: '6 Chapters',
  },
  {
    title: 'C++',
    level: 'Intermediate',
    desc: 'Build high-performance programs with pointers, OOP, and the C++ STL.',
    chapters: '8 Chapters',
  },
  {
    title: 'JavaScript',
    level: 'Intermediate',
    desc: 'Master ES6+, DOM events, Promises, async/await, and modern web APIs.',
    chapters: '7 Chapters',
  },
  {
    title: 'React',
    level: 'Intermediate',
    desc: 'Create modern SPAs using components, hooks, context, and React Router.',
    chapters: '6 Chapters',
  },
  {
    title: 'Data Structures and Algorithms',
    level: 'Advanced',
    desc: 'Prepare for technical interviews with Big-O, trees, graphs, and dynamic programming.',
    chapters: '10 Chapters',
  },
];

const WHY_FEATURES = [
  {
    icon: Map,
    title: 'Structured Learning Roadmaps',
    desc: 'Follow a clear, prerequisite-based sequence so you always know what to study next.',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Quizzes',
    desc: 'Generate targeted quizzes by language, topic, and difficulty with instant explanations.',
  },
  {
    icon: Code2,
    title: 'Hands-on Coding Practice',
    desc: 'Solve curated algorithmic challenges in a focused workspace with structured feedback.',
  },
  {
    icon: BarChart3,
    title: 'Personalized Progress Tracking',
    desc: 'Monitor completed lessons, quiz accuracy, coding streaks, and strong vs. weak topics.',
  },
  {
    icon: Bot,
    title: 'AI Programming Mentor',
    desc: 'Ask questions anytime for simple explanations, line-by-line walkthroughs, and debugging help.',
  },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div id="home" style={{ background: 'var(--bg-main)', minHeight: '100vh' }}>
      {/* Top Navigation */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div
          className="landing-container"
          style={{
            height: 68,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <a href="#home" className="brand-link">
            <div className="brand-mark">
              <GraduationCap size={19} />
            </div>
            <span className="brand-name">CodePath</span>
          </a>

          <nav
            aria-label="Public Navigation"
            style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)' }}
          >
            <a href="#home" className="nav-public-link">Home</a>
            <a href="#courses" className="nav-public-link">Explore Courses</a>
            <a href="#features" className="nav-public-link">Features</a>
            <a href="#about" className="nav-public-link">About</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ padding: '4.5rem 0 3.5rem', background: '#ffffff', borderBottom: '1px solid var(--border)' }}>
        <div
          className="landing-container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2.5rem',
            alignItems: 'center',
          }}
        >
          <div>
            <span className="badge badge-blue" style={{ marginBottom: '1rem' }}>
              <Sparkles size={13} /> Learn smarter. Code better. Progress further.
            </span>
            <h1
              style={{
                margin: '0 0 1rem',
                fontSize: 'clamp(2rem, 4vw, 2.85rem)',
                lineHeight: 1.15,
                fontWeight: 800,
                color: 'var(--text-primary)',
              }}
            >
              Your Journey to Becoming a Better Developer Starts Here.
            </h1>
            <p
              style={{
                margin: '0 0 1.75rem',
                fontSize: '1.05rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.65,
                maxWidth: 540,
              }}
            >
              Learn programming through structured roadmaps, interactive lessons, AI-powered quizzes, and hands-on coding practice.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-primary btn-lg">
                Start Learning <ArrowRight size={17} />
              </Link>
              <a href="#courses" className="btn btn-secondary btn-lg">
                Explore Courses
              </a>
            </div>
          </div>

          {/* Dashboard Preview Visual */}
          <div
            className="card"
            style={{
              padding: '1.35rem',
              background: 'var(--bg-main)',
              boxShadow: 'var(--shadow-lg)',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Student Learning Workspace</div>
              <span className="badge badge-green">Live Sync</span>
            </div>

            <div className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Java Programming Roadmap</span>
                <span className="badge badge-blue">12 Chapters</span>
              </div>
              <ProgressBar label="Course Completion" sublabel="8 / 12 chapters" value={68} size="md" />
              <ProgressBar label="Quiz Accuracy" sublabel="OOP & Loops" value={92} tone="green" size="sm" showMilestones={false} />
            </div>

            <pre className="code-block" style={{ margin: 0, fontSize: '0.78rem' }}>{`public class CodePath {\n  public static void main(String[] args) {\n    System.out.println("Build real skills!");\n  }\n}`}</pre>
          </div>
        </div>
      </section>

      {/* A. Trusted Learning Experience */}
      <section id="about" style={{ padding: '3.5rem 0' }}>
        <div className="landing-container">
          <div
            className="card"
            style={{
              padding: '2rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.5rem',
              background: '#ffffff',
            }}
          >
            <div>
              <span className="badge badge-blue" style={{ marginBottom: '0.6rem' }}>Built for Clarity</span>
              <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.35rem' }}>A focused learning experience</h2>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Designed for students and beginners who want clear explanations, structured progression, and measurable mastery.
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', justifyContent: 'center' }}>
              {[
                'Zero clutter — clean distraction-free lesson reader',
                'Backend-verified quiz scoring with clear explanations',
                'Persistent progress across courses, roadmaps, and practice',
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.9rem', fontWeight: 500 }}>
                  <CheckCircle2 size={17} color="var(--success)" style={{ flexShrink: 0 }} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* B. Why CodePath? */}
      <section id="features" style={{ padding: '2.5rem 0 3.5rem' }}>
        <div className="landing-container">
          <div style={{ maxWidth: 620, marginBottom: '2rem' }}>
            <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.75rem' }}>Why CodePath?</h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              Everything you need to move from beginner syntax to confident software development.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.1rem' }}>
            {WHY_FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card card-interactive">
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    display: 'grid',
                    placeItems: 'center',
                    marginBottom: '0.85rem',
                  }}
                >
                  <Icon size={20} />
                </div>
                <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.02rem' }}>{title}</h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* C. Explore Programming Courses */}
      <section id="courses" style={{ padding: '3.5rem 0', background: '#ffffff', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="landing-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
            <div>
              <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.75rem' }}>Explore Programming Courses</h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                Structured curricula covering core languages, web frameworks, and algorithms.
              </p>
            </div>
            <Link to="/courses" className="btn btn-secondary btn-sm">
              View Full Catalog <ArrowRight size={14} />
            </Link>
          </div>

          <div className="courses-grid">
            {FEATURED_COURSES.map((c) => (
              <article key={c.title} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <span className="badge badge-blue">{c.level}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Layers size={14} /> {c.chapters}
                    </span>
                  </div>
                  <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.08rem' }}>{c.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.87rem', color: 'var(--text-secondary)' }}>{c.desc}</p>
                </div>
                <Link to={isAuthenticated ? '/courses' : '/register'} className="btn btn-secondary btn-sm">
                  <BookOpen size={14} /> Start Path
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* D. How It Works */}
      <section id="how-it-works" style={{ padding: '3.5rem 0' }}>
        <div className="landing-container">
          <h2 style={{ margin: '0 0 1.75rem', fontSize: '1.75rem', textAlign: 'center' }}>How CodePath Works</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            {[
              { step: '01', title: 'Choose your programming path', desc: 'Pick a language or stack roadmap tailored to your goals.' },
              { step: '02', title: 'Learn through structured lessons', desc: 'Read concise explanations, syntax guides, and real code outputs.' },
              { step: '03', title: 'Practice with quizzes and coding', desc: 'Test your knowledge with AI quizzes and algorithmic problems.' },
              { step: '04', title: 'Track your progress', desc: 'Review analytics, streaks, and topic mastery on your dashboard.' },
            ].map((item) => (
              <div key={item.step} className="card">
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.45rem' }}>
                  STEP {item.step}
                </div>
                <h3 style={{ margin: '0 0 0.4rem', fontSize: '1rem' }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Final CTA */}
      <section style={{ padding: '1.5rem 0 0' }}>
        <div className="landing-container">
          <div
            className="card"
            style={{
              background: 'var(--primary-dark)',
              color: '#ffffff',
              padding: '2.5rem 2rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1.25rem',
            }}
          >
            <div>
              <h2 style={{ margin: '0 0 0.4rem', color: '#ffffff', fontSize: '1.55rem' }}>
                Start building your programming future with CodePath.
              </h2>
              <p style={{ margin: 0, color: 'rgba(255,255,255,0.82)', fontSize: '0.94rem' }}>
                Create your free student account and start your first roadmap today.
              </p>
            </div>
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="btn btn-lg"
              style={{ background: '#ffffff', color: 'var(--primary-dark)' }}
            >
              Start Learning <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
