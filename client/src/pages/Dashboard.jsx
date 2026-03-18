import { Link } from 'react-router-dom';
import { User, Briefcase, PlusCircle, Settings, MessageSquare } from 'lucide-react';
import { useState } from 'react';

const Dashboard = () => {
  // In a real app we'd decode the JWT to know if they are a User or Company_HR
  // and fetch their specific profile data. Here we mock role based on a simple toggle for UI purposes.
  const [role, setRole] = useState('User'); // 'User' | 'Company'

  return (
    <div className="animate-fade" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      
      {/* Dev Toggle for demo */}
      <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Preview view as:</span>
        <button onClick={() => setRole('User')} className={`btn ${role === 'User' ? 'btn-primary' : 'btn-outline'}`} style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>Job Seeker</button>
        <button onClick={() => setRole('Company')} className={`btn ${role === 'Company' ? 'btn-primary' : 'btn-outline'}`} style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>Company HR</button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '3rem' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 'bold' }}>
          {role === 'User' ? <User size={40} /> : <Briefcase size={40} />}
        </div>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>
             {role === 'User' ? 'Welcome back, Alex!' : 'Acme Corp Dashboard'}
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage your {role === 'User' ? 'applications and profile' : 'job listings and company profile'}</p>
        </div>
      </div>

      {role === 'User' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><Briefcase size={20} color="var(--primary)" /> My Applications (0)</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>You haven't applied to any jobs yet.</p>
            <Link to="/jobs" className="btn btn-outline" style={{ width: '100%' }}>Browse Jobs</Link>
          </div>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
             <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><MessageSquare size={20} color="var(--primary)" /> Recent Chats</h3>
             <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Connect with recruiters directly.</p>
             <Link to="/chat" className="btn btn-outline" style={{ width: '100%' }}>Open Messages</Link>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><Briefcase size={20} color="var(--primary)" /> Active Listings (0)</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>You have no open job positions.</p>
            <button className="btn btn-primary" style={{ width: '100%' }}><PlusCircle size={18} /> Post a New Job</button>
          </div>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
             <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><User size={20} color="var(--primary)" /> Applicants</h3>
             <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Review candidates who applied to your jobs.</p>
             <button className="btn btn-outline" style={{ width: '100%' }}>View Applications</button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
