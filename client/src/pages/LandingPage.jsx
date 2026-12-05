import { Link } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  PieChart,
  Target,
  ShieldCheck,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  const features = [
    {
      icon: TrendingUp,
      title: 'Income & Expense Tracking',
      desc: 'Log, categorize, search, and filter every transaction with real-time balance calculations.',
    },
    {
      icon: PieChart,
      title: 'Smart Monthly Budgets',
      desc: 'Set category spending limits and get automatic 80% warning and 100% exceeded alerts.',
    },
    {
      icon: Target,
      title: 'Savings Goals',
      desc: 'Define financial milestones, track saved amounts, and monitor your progress percentage.',
    },
    {
      icon: ShieldCheck,
      title: 'Private & Secure',
      desc: 'Protected with JWT HTTP-only cookies, bcrypt password hashing, and isolated user records.',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <header
        style={{
          borderBottom: '1px solid var(--border-color)',
          backgroundColor: 'var(--bg-secondary)',
          padding: '1rem 2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <Link to="/" className="brand">
          <div className="brand-icon">
            <Wallet size={20} />
          </div>
          <span>FinanceTracker</span>
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <a href="#home" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Home</a>
          <a href="#features" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Features</a>
          <a href="#how-it-works" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>About</a>
          <button className="btn-icon" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user ? (
            <Link to="/dashboard" className="btn btn-primary">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" style={{ fontWeight: 600 }}>Login</Link>
              <Link to="/register" className="btn btn-primary">
                Get Started
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero */}
      <section
        id="home"
        style={{
          padding: '5rem 2rem',
          maxWidth: '1100px',
          margin: '0 auto',
          textAlign: 'center',
        }}
      >
        <span
          className="badge badge-income"
          style={{ marginBottom: '1.25rem', fontSize: '0.85rem', padding: '0.4rem 0.9rem' }}
        >
          Personal Finance Management
        </span>
        <h1
          style={{
            fontSize: 'clamp(2.2rem, 5vw, 3.6rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.03em',
            marginBottom: '1.25rem',
          }}
        >
          Take Complete Control of Your{' '}
          <span style={{ color: 'var(--accent-green)' }}>Financial Future</span>
        </h1>
        <p
          style={{
            color: 'var(--text-muted)',
            fontSize: '1.12rem',
            maxWidth: '680px',
            margin: '0 auto 2rem',
          }}
        >
          Track income and expenses, manage monthly budgets, and achieve your savings goals with a
          clean, secure, and insightful personal finance dashboard.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/register" className="btn btn-primary" style={{ padding: '0.85rem 1.6rem', fontSize: '1rem' }}>
            Get Started Free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn btn-secondary" style={{ padding: '0.85rem 1.6rem', fontSize: '1rem' }}>
            Sign In
          </Link>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <h2 style={{ textAlign: 'center', fontSize: '1.9rem', fontWeight: 700, marginBottom: '2.5rem' }}>
          Everything You Need to Manage Money
        </h2>
        <div className="grid-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card">
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  backgroundColor: 'rgba(16, 185, 129, 0.14)',
                  color: 'var(--accent-green)',
                  display: 'grid',
                  placeItems: 'center',
                  marginBottom: '1rem',
                }}
              >
                <Icon size={22} />
              </div>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 600, marginBottom: '0.5rem' }}>{title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        style={{
          padding: '4rem 2rem',
          backgroundColor: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border-color)',
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '1.9rem', fontWeight: 700, marginBottom: '2.5rem' }}>
            How FinanceTracker Works
          </h2>
          <div className="grid-3">
            {[
              { step: '01', title: 'Create Your Account', desc: 'Sign up with email or Google OAuth in seconds.' },
              { step: '02', title: 'Log Transactions & Budgets', desc: 'Record income, expenses, and monthly category limits.' },
              { step: '03', title: 'Analyze & Grow Savings', desc: 'Use visual trends and goal trackers to stay on target.' },
            ].map((item) => (
              <div key={item.step} className="card">
                <span style={{ color: 'var(--accent-green)', fontWeight: 800, fontSize: '1.3rem' }}>
                  {item.step}
                </span>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 600, margin: '0.5rem 0' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          marginTop: 'auto',
          padding: '2rem',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.9rem',
        }}
      >
        © {new Date().getFullYear()} FinanceTracker. Built with the MERN Stack.
      </footer>
    </div>
  );
};

export default LandingPage;
