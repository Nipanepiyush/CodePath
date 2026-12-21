import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export default function Footer() {
  return (
    <footer
      style={{
        background: '#ffffff',
        borderTop: '1px solid var(--border)',
        padding: '3rem 0 2rem',
        marginTop: '4rem',
      }}
    >
      <div className="landing-container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '2rem',
            marginBottom: '2.5rem',
          }}
        >
          <div>
            <div className="brand-link" style={{ marginBottom: '0.75rem' }}>
              <div className="brand-mark">
                <GraduationCap size={18} />
              </div>
              <span className="brand-name">CodePath</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Learn smarter. Code better. Progress further. Structured programming education powered by AI.
            </p>
          </div>

          <div>
            <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.88rem' }}>Product</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <a href="#features">Features</a>
              <a href="#courses">Explore Courses</a>
              <a href="#how-it-works">How It Works</a>
              <Link to="/register">Get Started</Link>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.88rem' }}>Learning Paths</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <Link to="/courses">Java & Python</Link>
              <Link to="/courses">C & C++</Link>
              <Link to="/courses">JavaScript & React</Link>
              <Link to="/courses">DSA & MERN Stack</Link>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.88rem' }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <span>support@codepath.dev</span>
              <span>Built for students & self-learners</span>
              <Link to="/login">Student Login</Link>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '1.25rem',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span>© {new Date().getFullYear()} CodePath. All rights reserved.</span>
          <span>Learn smarter. Code better. Progress further.</span>
        </div>
      </div>
    </footer>
  );
}
