import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';

const STATUS_OPTIONS = ['All', 'Waiting', 'In Consultation', 'Prescribed', 'Discharged'];
const STATUS_BADGE = {
  'Waiting': 'badge-waiting',
  'In Consultation': 'badge-consultation',
  'Prescribed': 'badge-prescribed',
  'Discharged': 'badge-discharged',
};

const INITIAL_FORM = {
  name: '', age: '', gender: 'Male', phone: '', address: '', village: '',
  chiefComplaint: '',
  vitals: { bloodPressure: '', temperature: '', pulse: '', weight: '', height: '', oxygenSaturation: '' },
};

export default function Patients() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || 'All');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [doctors, setDoctors] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (status !== 'All') params.set('status', status);
      params.set('limit', 50);
      const res = await api.get(`/patients?${params}`);
      setPatients(res.data.data);
    } catch (e) { toast.error('Failed to load patients'); }
    finally { setLoading(false); }
  }, [search, status]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    api.get('/doctors?available=true').then(r => setDoctors(r.data.data)).catch(() => {});
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setVital = (k, v) => setForm(f => ({ ...f, vitals: { ...f.vitals, [k]: v } }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/patients', form);
      toast.success('Patient registered successfully!');
      setShowModal(false);
      setForm(INITIAL_FORM);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setSubmitting(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Patient Registry</h1>
          <div className="page-subtitle">{patients.length} patients found</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Register Patient
        </button>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <input
          placeholder="Search by name, ID or phone..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 280 }}
        />
        <div style={{ display: 'flex', gap: 6 }}>
          {STATUS_OPTIONS.map(s => (
            <button
              key={s}
              className={`btn btn-sm ${status === s ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setStatus(s)}
            >{s}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? <div className="spinner" /> : patients.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🏥</div>
            <p>No patients found</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Name</th>
                  <th>Age/Gender</th>
                  <th>Village</th>
                  <th>Chief Complaint</th>
                  <th>Doctor</th>
                  <th>Status</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {patients.map(p => (
                  <tr key={p._id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/patients/${p._id}`)}>
                    <td className="mono">{p.patientId}</td>
                    <td style={{ fontWeight: 500 }}>{p.name}</td>
                    <td>{p.age}y / {p.gender}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{p.village || '—'}</td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.chiefComplaint}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{p.assignedDoctor?.name || '—'}</td>
                    <td><span className={`badge ${STATUS_BADGE[p.status]}`}>{p.status}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                      {new Date(p.registeredAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Registration Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <div className="modal-title">Register New Patient</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="section-heading">Personal Information</div>
              <div className="form-grid">
                <div className="form-group full">
                  <label>Full Name *</label>
                  <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Patient's full name" required />
                </div>
                <div className="form-group">
                  <label>Age *</label>
                  <input type="number" value={form.age} onChange={e => set('age', e.target.value)} placeholder="Years" min="0" max="150" required />
                </div>
                <div className="form-group">
                  <label>Gender *</label>
                  <select value={form.gender} onChange={e => set('gender', e.target.value)}>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="10-digit mobile number" required />
                </div>
                <div className="form-group">
                  <label>Village / Area</label>
                  <input value={form.village} onChange={e => set('village', e.target.value)} placeholder="Village or locality" />
                </div>
                <div className="form-group full">
                  <label>Address</label>
                  <input value={form.address} onChange={e => set('address', e.target.value)} placeholder="Full address" />
                </div>
              </div>

              <hr className="divider" />
              <div className="section-heading">Chief Complaint</div>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label>Main Complaint *</label>
                <textarea
                  value={form.chiefComplaint}
                  onChange={e => set('chiefComplaint', e.target.value)}
                  placeholder="Describe the patient's primary complaint..."
                  rows={2}
                  required
                  style={{ resize: 'vertical' }}
                />
              </div>

              <hr className="divider" />
              <div className="section-heading">Vitals (Optional)</div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Blood Pressure</label>
                  <input value={form.vitals.bloodPressure} onChange={e => setVital('bloodPressure', e.target.value)} placeholder="e.g. 120/80 mmHg" />
                </div>
                <div className="form-group">
                  <label>Temperature</label>
                  <input value={form.vitals.temperature} onChange={e => setVital('temperature', e.target.value)} placeholder="e.g. 98.6 °F" />
                </div>
                <div className="form-group">
                  <label>Pulse (bpm)</label>
                  <input type="number" value={form.vitals.pulse} onChange={e => setVital('pulse', e.target.value)} placeholder="e.g. 72" />
                </div>
                <div className="form-group">
                  <label>SpO2 (%)</label>
                  <input type="number" value={form.vitals.oxygenSaturation} onChange={e => setVital('oxygenSaturation', e.target.value)} placeholder="e.g. 98" />
                </div>
                <div className="form-group">
                  <label>Weight (kg)</label>
                  <input type="number" value={form.vitals.weight} onChange={e => setVital('weight', e.target.value)} placeholder="e.g. 65" />
                </div>
                <div className="form-group">
                  <label>Height (cm)</label>
                  <input type="number" value={form.vitals.height} onChange={e => setVital('height', e.target.value)} placeholder="e.g. 165" />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Registering...' : 'Register Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
