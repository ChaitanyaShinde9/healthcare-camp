import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const CATEGORIES = ['All', 'Antibiotic', 'Analgesic', 'Antifungal', 'Antiviral', 'Cardiovascular', 'Diabetes', 'Vitamins & Supplements', 'Gastrointestinal', 'Respiratory', 'Dermatology', 'Ophthalmology', 'Other'];
const UNITS = ['Tablets', 'Capsules', 'Syrup (ml)', 'Injection (vials)', 'Cream (gm)', 'Drops', 'Sachets', 'Other'];
const INIT = { name: '', genericName: '', category: 'Other', unit: 'Tablets', stockQuantity: '', minimumStockAlert: 20, expiryDate: '', batchNumber: '', donatedBy: '', notes: '' };

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showLowStock, setShowLowStock] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showRestock, setShowRestock] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INIT);
  const [restockForm, setRestockForm] = useState({ quantity: '', batchNumber: '', expiryDate: '', donatedBy: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category !== 'All') params.set('category', category);
      if (showLowStock) params.set('lowStock', 'true');
      const [mRes, sRes] = await Promise.all([
        api.get(`/medicines?${params}`),
        api.get('/medicines/stats/inventory'),
      ]);
      setMedicines(mRes.data.data);
      setStats(sRes.data.data);
    } catch { toast.error('Failed to load medicines'); }
    finally { setLoading(false); }
  }, [search, category, showLowStock]);

  useEffect(() => { load(); }, [load]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const openNew = () => { setForm(INIT); setEditing(null); setShowModal(true); };
  const openEdit = (m) => {
    setForm({
      name: m.name, genericName: m.genericName || '', category: m.category,
      unit: m.unit, stockQuantity: m.stockQuantity, minimumStockAlert: m.minimumStockAlert,
      expiryDate: m.expiryDate ? m.expiryDate.slice(0, 10) : '',
      batchNumber: m.batchNumber || '', donatedBy: m.donatedBy || '', notes: m.notes || '',
    });
    setEditing(m._id);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/medicines/${editing}`, form);
        toast.success('Medicine updated!');
      } else {
        await api.post('/medicines', form);
        toast.success('Medicine added!');
      }
      setShowModal(false);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleRestock = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/medicines/${showRestock._id}/restock`, restockForm);
      toast.success(`Restocked ${showRestock.name}!`);
      setShowRestock(null);
      setRestockForm({ quantity: '', batchNumber: '', expiryDate: '', donatedBy: '' });
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const deleteMed = async (id) => {
    if (!window.confirm('Deactivate this medicine?')) return;
    try { await api.delete(`/medicines/${id}`); toast.success('Deactivated'); load(); }
    catch { toast.error('Failed'); }
  };

  const getStockStatus = (m) => {
    if (m.stockQuantity === 0) return { label: 'Out of Stock', cls: 'badge-out' };
    if (m.stockQuantity <= m.minimumStockAlert) return { label: 'Low Stock', cls: 'badge-low' };
    return { label: 'In Stock', cls: 'badge-ok' };
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Medicine Inventory</h1>
          <div className="page-subtitle">{medicines.length} medicines • {stats?.lowStock || 0} low stock alerts</div>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Add Medicine</button>
      </div>

      {/* Stats bar */}
      {stats && (
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
          {[
            { label: 'Total Items', value: stats.total, color: 'blue' },
            { label: 'Low Stock', value: stats.lowStock, color: 'amber' },
            { label: 'Out of Stock', value: stats.outOfStock, color: 'red' },
            { label: 'Expired', value: stats.expired, color: 'red' },
          ].map(s => (
            <div key={s.label} className={`stat-card ${s.color}`}>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ fontSize: 24 }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="toolbar">
        <input placeholder="Search medicines..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 240 }} />
        <select value={category} onChange={e => setCategory(e.target.value)} style={{ width: 'auto' }}>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <button
          className={`btn btn-sm ${showLowStock ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setShowLowStock(s => !s)}
        >⚠ Low Stock Only</button>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? <div className="spinner" /> : medicines.length === 0 ? (
          <div className="empty-state">
            <div className="icon">💊</div>
            <p>No medicines found</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Category</th>
                  <th>Unit</th>
                  <th>Stock</th>
                  <th>Dispensed</th>
                  <th>Expiry</th>
                  <th>Donated By</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map(m => {
                  const status = getStockStatus(m);
                  const isExpired = m.expiryDate && new Date() > new Date(m.expiryDate);
                  return (
                    <tr key={m._id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{m.name}</div>
                        {m.genericName && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.genericName}</div>}
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{m.category}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{m.unit}</td>
                      <td>
                        <span style={{ fontWeight: 600, fontFamily: 'var(--mono)', fontSize: 15 }}>{m.stockQuantity}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 4 }}>min:{m.minimumStockAlert}</span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontFamily: 'var(--mono)', fontSize: 13 }}>{m.dispensedQuantity}</td>
                      <td style={{ fontSize: 12, color: isExpired ? 'var(--red)' : 'var(--text-secondary)' }}>
                        {m.expiryDate ? new Date(m.expiryDate).toLocaleDateString('en-IN') : '—'}
                        {isExpired && <span style={{ marginLeft: 4 }}>⚠</span>}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{m.donatedBy || '—'}</td>
                      <td><span className={`badge ${status.cls}`}>{status.label}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button className="btn btn-success btn-sm" onClick={() => { setShowRestock(m); setRestockForm({ quantity: '', batchNumber: m.batchNumber || '', expiryDate: m.expiryDate ? m.expiryDate.slice(0, 10) : '', donatedBy: m.donatedBy || '' }); }}>
                            + Stock
                          </button>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(m)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteMed(m._id)}>✕</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit Medicine' : 'Add Medicine'}</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Medicine Name *</label>
                  <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Brand name" required />
                </div>
                <div className="form-group">
                  <label>Generic Name</label>
                  <input value={form.genericName} onChange={e => set('genericName', e.target.value)} placeholder="Generic / INN name" />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select value={form.category} onChange={e => set('category', e.target.value)}>
                    {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Unit</label>
                  <select value={form.unit} onChange={e => set('unit', e.target.value)}>
                    {UNITS.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Initial Stock Quantity *</label>
                  <input type="number" value={form.stockQuantity} onChange={e => set('stockQuantity', e.target.value)} placeholder="0" min="0" required />
                </div>
                <div className="form-group">
                  <label>Minimum Stock Alert</label>
                  <input type="number" value={form.minimumStockAlert} onChange={e => set('minimumStockAlert', e.target.value)} placeholder="20" min="0" />
                </div>
                <div className="form-group">
                  <label>Batch Number</label>
                  <input value={form.batchNumber} onChange={e => set('batchNumber', e.target.value)} placeholder="Batch / Lot number" />
                </div>
                <div className="form-group">
                  <label>Expiry Date</label>
                  <input type="date" value={form.expiryDate} onChange={e => set('expiryDate', e.target.value)} />
                </div>
                <div className="form-group full">
                  <label>Donated By / Source</label>
                  <input value={form.donatedBy} onChange={e => set('donatedBy', e.target.value)} placeholder="Donor name or procurement source" />
                </div>
                <div className="form-group full">
                  <label>Notes</label>
                  <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} placeholder="Storage instructions, special notes..." style={{ resize: 'vertical' }} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editing ? 'Update' : 'Add Medicine'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Restock Modal */}
      {showRestock && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowRestock(null)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Restock: {showRestock.name}</div>
              <button className="modal-close" onClick={() => setShowRestock(null)}>×</button>
            </div>
            <div className="alert alert-success" style={{ marginBottom: 16 }}>
              Current stock: <strong>{showRestock.stockQuantity} {showRestock.unit}</strong>
            </div>
            <form onSubmit={handleRestock}>
              <div className="form-grid">
                <div className="form-group full">
                  <label>Quantity to Add *</label>
                  <input type="number" value={restockForm.quantity} onChange={e => setRestockForm(f => ({ ...f, quantity: e.target.value }))} placeholder="Enter quantity" min="1" required />
                </div>
                <div className="form-group">
                  <label>Batch Number</label>
                  <input value={restockForm.batchNumber} onChange={e => setRestockForm(f => ({ ...f, batchNumber: e.target.value }))} placeholder="Batch number" />
                </div>
                <div className="form-group">
                  <label>New Expiry Date</label>
                  <input type="date" value={restockForm.expiryDate} onChange={e => setRestockForm(f => ({ ...f, expiryDate: e.target.value }))} />
                </div>
                <div className="form-group full">
                  <label>Donated By / Source</label>
                  <input value={restockForm.donatedBy} onChange={e => setRestockForm(f => ({ ...f, donatedBy: e.target.value }))} placeholder="Donor or source" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowRestock(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add to Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
