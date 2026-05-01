import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ label, value, sub, color, icon }) => (
  <div className={`stat-card ${color}`}>
    <span className="stat-icon">{icon}</span>
    <div className="stat-label">{label}</div>
    <div className="stat-value">{value ?? '—'}</div>
    {sub && <div className="stat-sub">{sub}</div>}
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentPatients, setRecentPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, patientsRes] = await Promise.all([
          api.get('/dashboard'),
          api.get('/patients?limit=5'),
        ]);
        setStats(dashRes.data.data);
        setRecentPatients(patientsRes.data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
    const interval = setInterval(load, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
          <div className="page-subtitle">{today}</div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/patients')}>
          + Register Patient
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard label="Today's Patients" value={stats?.patients?.today} sub={`${stats?.patients?.total} total`} color="blue" icon="🫀" />
        <StatCard label="Waiting" value={stats?.patients?.waiting} sub="In queue" color="amber" icon="⏳" />
        <StatCard label="In Consultation" value={stats?.patients?.inConsultation} sub="Being seen" color="purple" icon="⚕" />
        <StatCard label="Active Doctors" value={`${stats?.doctors?.available}/${stats?.doctors?.total}`} sub="Available today" color="green" icon="👨‍⚕️" />
        <StatCard label="Medicine Alerts" value={stats?.medicines?.lowStock} sub={`${stats?.medicines?.total} total items`} color={stats?.medicines?.lowStock > 0 ? 'red' : 'green'} icon="💊" />
      </div>

      {/* Queue status */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Recent patients */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600 }}>Recent Registrations</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/patients')}>View All</button>
          </div>
          {recentPatients.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 0' }}>
              <div className="icon">📋</div>
              <p>No patients registered yet today</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recentPatients.map(p => (
                <div
                  key={p._id}
                  onClick={() => navigate(`/patients/${p._id}`)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 12px', borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-elevated)', cursor: 'pointer',
                    transition: 'background 0.15s',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 13 }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }} className="mono">{p.patientId}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { label: 'Register New Patient', desc: 'Add patient to the queue', icon: '➕', to: '/patients', action: () => navigate('/patients') },
              { label: 'Manage Doctors', desc: 'View & assign availability', icon: '⚕', action: () => navigate('/doctors') },
              { label: 'Medicine Inventory', desc: 'Check stock & restock', icon: '💊', action: () => navigate('/medicines') },
              { label: 'View Waiting Queue', desc: 'Patients waiting to be seen', icon: '📋', action: () => navigate('/patients?status=Waiting') },
            ].map((a, i) => (
              <button
                key={i}
                onClick={a.action}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 14px',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer', textAlign: 'left',
                  transition: 'border-color 0.15s',
                  fontFamily: 'var(--font)',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <span style={{ fontSize: 20 }}>{a.icon}</span>
                <div>
                  <div style={{ fontWeight: 500, fontSize: 13, color: 'var(--text-primary)' }}>{a.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}

function StatusBadge({ status }) {
  const map = {
    'Waiting': 'badge-waiting',
    'In Consultation': 'badge-consultation',
    'Prescribed': 'badge-prescribed',
    'Discharged': 'badge-discharged',
  };
  return <span className={`badge ${map[status] || ''}`}>{status}</span>;
}
