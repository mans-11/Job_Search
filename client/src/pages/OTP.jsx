import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

const OTP = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    otp: ''
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.verifyOTP(formData.email, formData.otp);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="animate-fade" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', padding: '2rem' }}>
        <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2.5rem', textAlign: 'center' }}>
           <CheckCircle2 size={48} color="var(--success)" style={{ margin: '0 auto 1rem auto' }} />
           <h2 style={{ color: 'var(--success)', marginBottom: '1rem' }}>Verified!</h2>
           <p>Your email has been successfully verified.</p>
           <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '1rem'}}>Redirecting to login...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-fade" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', padding: '2rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2.5rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem', color: 'var(--primary)' }}>Verify Email</h2>
        <p style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--text-muted)' }}>Enter the OTP sent to your email.</p>
        
        {error && <div style={{ color: 'var(--error)', backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>Email Address</label>
            <input 
              type="email" 
              className="input-field" 
              placeholder="you@example.com"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>

          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>OTP Code</label>
            <input 
              type="text" 
              className="input-field" 
              style={{ letterSpacing: '0.2rem', textAlign: 'center', fontSize: '1.2rem', fontWeight: 'bold' }}
              placeholder="123456"
              maxLength="6"
              value={formData.otp}
              onChange={e => setFormData({...formData, otp: e.target.value})}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }} disabled={loading}>
            {loading ? 'Verifying...' : <><ShieldCheck size={18} /> Verify OTP</>}
          </button>

        </form>
      </div>
    </div>
  );
};

export default OTP;
