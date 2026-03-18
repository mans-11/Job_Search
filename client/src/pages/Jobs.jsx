import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { MapPin, Clock, Briefcase, Search, Filter } from 'lucide-react';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      // Passing empty string uses default get() which is getAllJobsFiltered
      const data = await api.getJobs();
      setJobs(data.jobs || data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Nest backend probably uses some query params like ?title=... 
      // This depends on JobQueryDto implementation, sending 'search' as generic
      const data = await api.getJobs(`search=${searchQuery}`);
      setJobs(data.jobs || data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Find Your Dream Job</h1>
          <p style={{ color: 'var(--text-muted)' }}>Browse the latest opportunities</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={20} style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="input-field" 
              style={{ paddingLeft: '3rem', width: '100%' }}
              placeholder="Search by job title or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ minWidth: '120px' }}>Search</button>
        </form>
      </div>

      {error && <div style={{ color: 'var(--error)', padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', marginBottom: '2rem' }}>{error}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animate: 'spin 1s linear infinite', margin: '0 auto 1rem auto' }}></div>
          Loading jobs...
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {jobs.length === 0 ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
              <Briefcase size={48} style={{ opacity: 0.5, margin: '0 auto 1rem auto' }} />
              <h3>No jobs found</h3>
              <p>Try adjusting your search criteria</p>
            </div>
          ) : (
            jobs.map((job, idx) => (
              <div key={job._id || idx} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s', cursor: 'pointer' }} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.25rem', color: 'var(--primary-light)' }}>{job.jobTitle || 'Untitled Job'}</h3>
                  <span style={{ padding: '0.25rem 0.75rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                    {job.seniorityLevel || 'Any'}
                  </span>
                </div>
                
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', flex: 1, marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={16} /> {job.jobLocation || 'Remote'}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={16} /> {job.workingTime || 'Full-time'}</div>
                </div>

                <button className="btn btn-outline" style={{ width: '100%' }}>View Details & Apply</button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Jobs;
