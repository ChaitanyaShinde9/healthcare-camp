import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'volunteer' });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      } else {
        await register(form.name, form.email, form.password, form.role);
        toast.success('Account created!');
      }
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    }}>
      {/* Background grid */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0,
        backgroundImage: 'radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)',
        backgroundSize: '32px 32px',
        opacity: 0.4,
      }} />

      <div style={{
        position: 'relative', zIndex: 1,
        width: '100%', maxWidth: 420,
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14,
            background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, margin: '0 auto 14px',
            color: '#0f1117', fontWeight: 800,
          }}>+</div>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>MediCamp</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>
            Healthcare Camp Management System
          </p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {/* Toggle */}
          <div style={{
            display: 'flex',
            background: 'var(--bg)',
            borderRadius: 'var(--radius-sm)',
            padding: 3,
            marginBottom: 24,
          }}>
            {['login', 'register'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  flex: 1, padding: '7px',
                  borderRadius: 4, border: 'none',
                  background: mode === m ? 'var(--bg-elevated)' : 'transparent',
                  color: mode === m ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontSize: 13, fontWeight: 500,
                  cursor: 'pointer', fontFamily: 'var(--font)',
                  textTransform: 'capitalize',
                }}
              >{m}</button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label>Full Name</label>
                <input value={form.name} onChange={e => set('name', e.target.value)}
                  placeholder="Dr. Priya Sharma" required />
              </div>
            )}
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label>Email</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                placeholder="you@ngo.org" required />
            </div>
            <div className="form-group" style={{ marginBottom: mode === 'register' ? 14 : 22 }}>
              <label>Password</label>
              <input type="password" value={form.password} onChange={e => set('password', e.target.value)}
                placeholder="••••••••" required />
            </div>
            {mode === 'register' && (
              <div className="form-group" style={{ marginBottom: 22 }}>
                <label>Role</label>
                <select value={form.role} onChange={e => set('role', e.target.value)}>
                  <option value="admin">Admin</option>
                  <option value="volunteer">Volunteer</option>
                  <option value="doctor">Doctor</option>
                </select>
              </div>
            )}
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px' }} disabled={loading}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12, marginTop: 20 }}>
          Free & Open Source • Built for Rural NGOs
        </p>
      </div>
    </div>
  );
}
