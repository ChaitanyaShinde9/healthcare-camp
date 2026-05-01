import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAssign, setShowAssign] = useState(false);
  const [showPrescribe, setShowPrescribe] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [prescForm, setPrescForm] = useState({
    diagnosis: '',
    notes: '',
    prescriptions: [{ medicine: '', medicineName: '', dosage: '', frequency: '', duration: '', quantity: '' }],
  });

  const load = async () => {
    try {
      const [pRes, dRes, mRes] = await Promise.all([
        api.get(`/patients/${id}`),
        api.get('/doctors'),
        api.get('/medicines'),
      ]);
      setPatient(pRes.data.data);
      setDoctors(dRes.data.data);
      setMedicines(mRes.data.data);
    } catch (e) { toast.error('Failed to load patient'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const assignDoctor = async () => {
    if (!selectedDoctor) return toast.error('Select a doctor');
    try {
      await api.put(`/patients/${id}/assign-doctor`, { doctorId: selectedDoctor });
      toast.success('Doctor assigned!');
      setShowAssign(false);
      load();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const addPrescRow = () => setPrescForm(f => ({
    ...f,
    prescriptions: [...f.prescriptions, { medicine: '', medicineName: '', dosage: '', frequency: '', duration: '', quantity: '' }],
  }));

  const removePrescRow = (i) => setPrescForm(f => ({
    ...f,
    prescriptions: f.prescriptions.filter((_, idx) => idx !== i),
  }));

  const setPrescField = (i, key, val) => {
    setPrescForm(f => {
      const p = [...f.prescriptions];
      p[i] = { ...p[i], [key]: val };
      if (key === 'medicine') {
        const med = medicines.find(m => m._id === val);
        if (med) p[i].medicineName = med.name;
      }
      return { ...f, prescriptions: p };
    });
  };

  const submitPrescription = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/patients/${id}/prescribe`, prescForm);
      toast.success('Prescription saved & medicines dispensed!');
      setShowPrescribe(false);
      load();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to save prescription'); }
  };

  const discharge = async () => {
    if (!window.confirm('Discharge this patient?')) return;
    try {
      await api.put(`/patients/${id}/discharge`);
      toast.success('Patient discharged');
      load();
    } catch (e) { toast.error('Failed'); }
  };

  if (loading) return <div className="spinner" />;
  if (!patient) return <div style={{ padding: 40, color: 'var(--text-muted)' }}>Patient not found</div>;

  const p = patient;
  const STATUS_COLOR = {
    'Waiting': 'badge-waiting', 'In Consultation': 'badge-consultation',
    'Prescribed': 'badge-prescribed', 'Discharged': 'badge-discharged',
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/patients')}>← Back</button>
          <div>
            <h1 className="page-title">{p.name}</h1>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
              <span className="mono">{p.patientId}</span>
              <span className={`badge ${STATUS_COLOR[p.status]}`}>{p.status}</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {p.status === 'Waiting' && (
            <button className="btn btn-primary" onClick={() => setShowAssign(true)}>⚕ Assign Doctor</button>
          )}
          {p.status === 'In Consultation' && (
            <button className="btn btn-primary" onClick={() => setShowPrescribe(true)}>📋 Add Prescription</button>
          )}
          {p.status === 'Prescribed' && (
            <button className="btn btn-success" onClick={discharge}>✓ Discharge</button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Personal Info */}
        <div className="card">
          <div className="section-heading">Personal Information</div>
          <InfoRow label="Age" value={`${p.age} years`} />
          <InfoRow label="Gender" value={p.gender} />
          <InfoRow label="Phone" value={p.phone} />
          <InfoRow label="Village" value={p.village || '—'} />
          <InfoRow label="Address" value={p.address || '—'} />
          <InfoRow label="Registered" value={new Date(p.registeredAt).toLocaleString('en-IN')} />
        </div>

        {/* Vitals */}
        <div className="card">
          <div className="section-heading">Vitals</div>
          {p.vitals ? (
            <>
              <InfoRow label="Blood Pressure" value={p.vitals.bloodPressure || '—'} />
              <InfoRow label="Temperature" value={p.vitals.temperature || '—'} />
              <InfoRow label="Pulse" value={p.vitals.pulse ? `${p.vitals.pulse} bpm` : '—'} />
              <InfoRow label="SpO2" value={p.vitals.oxygenSaturation ? `${p.vitals.oxygenSaturation}%` : '—'} />
              <InfoRow label="Weight" value={p.vitals.weight ? `${p.vitals.weight} kg` : '—'} />
              <InfoRow label="Height" value={p.vitals.height ? `${p.vitals.height} cm` : '—'} />
            </>
          ) : <p style={{ color: 'var(--text-muted)' }}>No vitals recorded</p>}
        </div>

        {/* Complaint + Doctor */}
        <div className="card">
          <div className="section-heading">Chief Complaint</div>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)', marginBottom: 16 }}>{p.chiefComplaint}</p>
          <div className="section-heading">Assigned Doctor</div>
          {p.assignedDoctor ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', fontSize: 16 }}>⚕</div>
              <div>
                <div style={{ fontWeight: 600 }}>{p.assignedDoctor.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.assignedDoctor.specialization}</div>
              </div>
            </div>
          ) : <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Not yet assigned</p>}
        </div>

        {/* Prescription */}
        <div className="card">
          <div className="section-heading">Diagnosis & Prescription</div>
          {p.diagnosis ? (
            <>
              <InfoRow label="Diagnosis" value={p.diagnosis} />
              {p.notes && <InfoRow label="Notes" value={p.notes} />}
              {p.prescriptions?.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 500 }}>MEDICINES PRESCRIBED</div>
                  {p.prescriptions.map((presc, i) => (
                    <div key={i} style={{ padding: '8px 10px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', marginBottom: 6 }}>
                      <div style={{ fontWeight: 500, fontSize: 13 }}>{presc.medicineName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {presc.dosage} • {presc.frequency} • {presc.duration} • Qty: {presc.quantity}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No diagnosis recorded yet</p>}
        </div>
      </div>

      {/* Assign Doctor Modal */}
      {showAssign && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAssign(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Assign Doctor</div>
              <button className="modal-close" onClick={() => setShowAssign(false)}>×</button>
            </div>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Select Doctor</label>
              <select value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)}>
                <option value="">— Choose a doctor —</option>
                {doctors.map(d => (
                  <option key={d._id} value={d._id}>
                    {d.name} ({d.specialization}) — {d.isAvailable ? 'Available' : 'Busy'}
                  </option>
                ))}
              </select>
            </div>
            {selectedDoctor && (() => {
              const d = doctors.find(doc => doc._id === selectedDoctor);
              return d ? (
                <div style={{ padding: '10px 12px', background: 'var(--accent-dim)', borderRadius: 'var(--radius-sm)', marginBottom: 16, fontSize: 13 }}>
                  <strong>{d.name}</strong> — {d.specialization}<br />
                  <span style={{ color: 'var(--text-secondary)' }}>Patients seen today: {d.totalPatientsSeen}</span>
                </div>
              ) : null;
            })()}
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAssign(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={assignDoctor}>Assign</button>
            </div>
          </div>
        </div>
      )}

      {/* Prescribe Modal */}
      {showPrescribe && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowPrescribe(false)}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <div className="modal-title">Add Prescription</div>
              <button className="modal-close" onClick={() => setShowPrescribe(false)}>×</button>
            </div>
            <form onSubmit={submitPrescription}>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label>Diagnosis *</label>
                <input value={prescForm.diagnosis} onChange={e => setPrescForm(f => ({ ...f, diagnosis: e.target.value }))} placeholder="Enter diagnosis" required />
              </div>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label>Doctor's Notes</label>
                <textarea value={prescForm.notes} onChange={e => setPrescForm(f => ({ ...f, notes: e.target.value }))} rows={2} placeholder="Additional notes..." style={{ resize: 'vertical' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div className="section-heading" style={{ margin: 0 }}>Medicines</div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addPrescRow}>+ Add Medicine</button>
              </div>

              {prescForm.prescriptions.map((row, i) => (
                <div key={i} style={{ background: 'var(--bg-elevated)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', marginBottom: 10 }}>
                  <div className="form-grid" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto' }}>
                    <div className="form-group">
                      <label>Medicine</label>
                      <select value={row.medicine} onChange={e => setPrescField(i, 'medicine', e.target.value)}>
                        <option value="">Select medicine</option>
                        {medicines.map(m => (
                          <option key={m._id} value={m._id}>
                            {m.name} (Stock: {m.stockQuantity})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Dosage</label>
                      <input value={row.dosage} onChange={e => setPrescField(i, 'dosage', e.target.value)} placeholder="e.g. 500mg" />
                    </div>
                    <div className="form-group">
                      <label>Frequency</label>
                      <select value={row.frequency} onChange={e => setPrescField(i, 'frequency', e.target.value)}>
                        <option value="">Select</option>
                        <option>Once daily</option>
                        <option>Twice daily</option>
                        <option>Thrice daily</option>
                        <option>SOS</option>
                        <option>As needed</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Duration</label>
                      <input value={row.duration} onChange={e => setPrescField(i, 'duration', e.target.value)} placeholder="e.g. 5 days" />
                    </div>
                    <div className="form-group">
                      <label>Qty</label>
                      <input type="number" value={row.quantity} onChange={e => setPrescField(i, 'quantity', e.target.value)} placeholder="10" min="1" />
                    </div>
                    <div style={{ paddingTop: 18 }}>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removePrescRow(i)}>×</button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPrescribe(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Prescription & Dispense</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
      <span style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontWeight: 400, textAlign: 'right', maxWidth: '65%' }}>{value}</span>
    </div>
  );
}
