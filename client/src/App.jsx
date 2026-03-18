import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Briefcase, User, MessageSquare, LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from './utils/api';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import OTP from './pages/OTP';
import Jobs from './pages/Jobs';
import Admin from './pages/Admin';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';

// Placeholder Components
const Home = () => (
  <div className="animate-fade" style={{ padding: '2rem', textAlign: 'center', marginTop: '4rem' }}>
    <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem', background: 'linear-gradient(to right, #6366f1, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
      Find Your Dream Job
    </h1>
    <p style={{ fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 2rem auto', color: 'var(--text-muted)' }}>
      Explore thousands of opportunities in tech, design, and more.
    </p>
    <Link to="/jobs" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>Browse Jobs</Link>
  </div>
);

function App() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(!!api.token);

  // Simple sync for auth state
  useEffect(() => {
    const checkAuth = () => setIsAuthenticated(!!api.token);
    window.addEventListener('storage', checkAuth);
    // Poll just in case api class modifies it directly
    const interval = setInterval(checkAuth, 1000);
    return () => {
      window.removeEventListener('storage', checkAuth);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    api.logout();
    setIsAuthenticated(false);
    navigate('/');
  };

  return (
    <>
      <nav className="navbar glass-panel">
        <Link to="/" className="nav-brand">
          <Briefcase size={28} color="var(--primary)" />
          <span>JobNest</span>
        </Link>
        <div className="nav-links">
          <Link to="/jobs" className="nav-link">Find Jobs</Link>
          <Link to="/companies" className="nav-link">Companies</Link>
          {isAuthenticated && <Link to="/chat" className="nav-link"><MessageSquare size={18} style={{display:'inline', verticalAlign:'middle'}}/> Chat</Link>}
        </div>
        <div className="nav-actions">
          {isAuthenticated ? (
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <Link to="/admin" className="nav-link">Admin</Link>
              <Link to="/dashboard" className="btn btn-outline"><User size={18} /> Dashboard</Link>
              <button onClick={handleLogout} className="btn btn-outline" style={{ borderColor: 'var(--error)', color: 'var(--error)' }}><LogOut size={18} /></button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to="/login" className="btn btn-outline">Sign In</Link>
              <Link to="/signup" className="btn btn-primary">Sign Up</Link>
            </div>
          )}
        </div>
      </nav>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          
          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify-otp" element={<OTP />} />
          
          {/* Protected Routes (Placeholder checks for MVP) */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/chat" element={<Chat />} />
        </Routes>
      </main>
    </>
  )
}

export default App;
