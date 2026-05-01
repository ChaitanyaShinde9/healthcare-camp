import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const INIT = { name: '', specialization: '', phone: '', registrationNumber: '', isAvailable: true };

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INIT);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/doctors');
      setDoctors(res.data.data);
    } catch { toast.error('Failed to load doctors'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(INIT); setEditing(null); setShowModal(true); };
  const openEdit = (d) => {
    setForm({ name: d.name, specialization: d.specialization, phone: d.phone, registrationNumber: d.registrationNumber || '', isAvailable: d.isAvailable });
    setEditing(d._id);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/doctors/${editing}`, form);
        toast.success('Doctor updated!');
      } else {
        await api.post('/doctors', form);
        toast.success('Doctor added!');
      }
      setShowModal(false);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const toggleAvailability = async (id) => {
    try {
      await api.put(`/doctors/${id}/toggle-availability`);
      load();
    } catch { toast.error('Failed'); }
  };

  const deleteDoctor = async (id) => {
    if (!window.confirm('Remove this doctor?')) return;
    try {
      await api.delete(`/doctors/${id}`);
      toast.success('Doctor removed');
      load();
    } catch { toast.error('Failed'); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const available = doctors.filter(d => d.isAvailable).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Management</h1>
          <div className="page-subtitle">{available} available · {doctors.length} total</div>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Add Doctor</button>
      </div>

      {loading ? <div className="spinner" /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
          {doctors.length === 0 && (
            <div className="empty-state" style={{ gridColumn: '1/-1' }}>
              <div className="icon">⚕</div>
              <p>No doctors registered yet</p>
            </div>
          )}
          {doctors.map(d => (
            <div key={d._id} className="card" style={{ position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: '50%',
                    background: d.isAvailable ? 'var(--green-dim)' : 'var(--red-dim)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 20, color: d.isAvailable ? 'var(--green)' : 'var(--red)',
                  }}>⚕</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{d.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.specialization}</div>
                  </div>
                </div>
                <span className={`badge ${d.isAvailable ? 'badge-available' : 'badge-busy'}`}>
                  {d.isAvailable ? 'Available' : 'Busy'}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 14 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>📱 {d.phone}</div>
                {d.registrationNumber && <div style={{ fontSize: 12, color: 'var(--text-muted)' }} className="mono">Reg: {d.registrationNumber}</div>}
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  👥 {d.totalPatientsSeen} patients seen total
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className={`btn btn-sm ${d.isAvailable ? 'btn-danger' : 'btn-success'}`}
                  style={{ flex: 1 }}
                  onClick={() => toggleAvailability(d._id)}
                >
                  {d.isAvailable ? 'Mark Busy' : 'Mark Available'}
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(d)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => deleteDoctor(d._id)}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit Doctor' : 'Add Doctor'}</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group full">
                  <label>Full Name *</label>
                  <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Dr. Full Name" required />
                </div>
                <div className="form-group">
                  <label>Specialization *</label>
                  <input value={form.specialization} onChange={e => set('specialization', e.target.value)} placeholder="e.g. General Medicine" required />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="Mobile number" required />
                </div>
                <div className="form-group full">
                  <label>Medical Registration Number</label>
                  <input value={form.registrationNumber} onChange={e => set('registrationNumber', e.target.value)} placeholder="MCI / State reg. number" />
                </div>
                <div className="form-group full" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <input type="checkbox" id="avail" checked={form.isAvailable} onChange={e => set('isAvailable', e.target.checked)} style={{ width: 'auto' }} />
                  <label htmlFor="avail" style={{ margin: 0, textTransform: 'none', fontSize: 13 }}>Available for camp today</label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editing ? 'Update Doctor' : 'Add Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
