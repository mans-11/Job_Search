import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { ShieldAlert, ShieldCheck, CheckCircle, Ban, Users, Building2 } from 'lucide-react';

const AdminPanel = () => {
  const [data, setData] = useState({ users: [], companies: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('users');

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminData();
      setData({ users: res.users || [], companies: res.companies || [] });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAction = async (type, id, action) => {
    try {
      await api.adminAction(type, id, action);
      // Refresh data
      fetchData();
    } catch (err) {
      alert(`Action failed: ${err.message}`);
    }
  };

  if (loading && data.users.length === 0) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading Admin Panel...</div>;
  }

  return (
    <div className="animate-fade" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>Admin Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage Users and Companies</p>
        </div>
      </div>

      {error && <div style={{ color: 'var(--error)', padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', marginBottom: '2rem' }}>{error}</div>}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          onClick={() => setActiveTab('users')}
          className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-outline'}`}
        >
          <Users size={18} /> Users ({data.users.length})
        </button>
        <button 
          onClick={() => setActiveTab('companies')}
          className={`btn ${activeTab === 'companies' ? 'btn-primary' : 'btn-outline'}`}
        >
          <Building2 size={18} /> Companies ({data.companies.length})
        </button>
      </div>

      {/* Content */}
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Name</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Email</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(activeTab === 'users' ? data.users : data.companies).map(item => {
              const name = activeTab === 'users' ? `${item.firstName} ${item.lastName}` : item.companyName;
              const email = activeTab === 'users' ? item.email : item.companyEmail;
              const isBanned = !!item.bannedAt;
              const isApproved = activeTab === 'companies' ? item.approvedByAdmin : true;

              return (
                <tr key={item._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem', fontWeight: '500' }}>{name || 'N/A'}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{email}</td>
                  <td style={{ padding: '1rem' }}>
                    {isBanned ? (
                      <span style={{ color: 'var(--error)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}><Ban size={14}/> Banned</span>
                    ) : !isApproved ? (
                       <span style={{ color: 'var(--warning)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>Pending</span>
                    ) : (
                      <span style={{ color: 'var(--success)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCircle size={14}/> Active</span>
                    )}
                  </td>
                  <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                    
                    {isBanned ? (
                      <button onClick={() => handleAction(activeTab === 'users' ? 'user' : 'company', item._id, 'unban')} className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                        <ShieldCheck size={14} /> Unban
                      </button>
                    ) : (
                      <button onClick={() => handleAction(activeTab === 'users' ? 'user' : 'company', item._id, 'ban')} className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', borderColor: 'var(--error)', color: 'var(--error)' }}>
                        <ShieldAlert size={14} /> Ban
                      </button>
                    )}

                    {activeTab === 'companies' && !isApproved && !isBanned && (
                      <button onClick={() => handleAction('company', item._id, 'approve')} className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', borderColor: 'var(--success)', color: 'var(--success)' }}>
                        <CheckCircle size={14} /> Approve
                      </button>
                    )}

                  </td>
                </tr>
              )
            })}
            
            {(activeTab === 'users' ? data.users : data.companies).length === 0 && (
              <tr>
                <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No records found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPanel;
