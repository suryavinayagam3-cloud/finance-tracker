import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { formatCurrency, formatDate } from '../utils/constants';

const GoalsPage = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    targetAmount: '',
    currentAmount: '0',
    targetDate: '',
    description: '',
  });
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/goals');
      setGoals(data);
    } catch {
      showToast('Failed to load goals', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      title: '',
      targetAmount: '',
      currentAmount: '0',
      targetDate: '',
      description: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (g) => {
    setEditingId(g._id);
    setForm({
      title: g.title,
      targetAmount: g.targetAmount,
      currentAmount: g.currentAmount,
      targetDate: new Date(g.targetDate).toISOString().split('T')[0],
      description: g.description || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/goals/${editingId}`, form);
        showToast('Goal updated');
      } else {
        await api.post('/goals', form);
        showToast('Goal created');
      }
      setModalOpen(false);
      fetchGoals();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this savings goal?')) return;
    try {
      await api.delete(`/goals/${id}`);
      showToast('Goal deleted');
      fetchGoals();
    } catch {
      showToast('Failed to delete goal', 'error');
    }
  };

  return (
    <DashboardLayout title="Savings Goals">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>Savings Goals</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Set financial targets and track your progress toward each milestone
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} /> Add Savings Goal
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading savings goals...</p>
      ) : goals.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>No savings goals yet. Create one to start saving with purpose.</p>
        </div>
      ) : (
        <div className="grid-3">
          {goals.map((g) => (
            <div key={g._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{g.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                    Target Date: {formatDate(g.targetDate)}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <button className="btn-icon" onClick={() => openEditModal(g)} aria-label="Edit">
                    <Pencil size={14} />
                  </button>
                  <button className="btn-icon" onClick={() => handleDelete(g._id)} aria-label="Delete">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {g.description && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginBottom: '0.85rem' }}>
                  {g.description}
                </p>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.4rem' }}>
                <span>Saved: <strong>{formatCurrency(g.currentAmount)}</strong></span>
                <span>Target: <strong>{formatCurrency(g.targetAmount)}</strong></span>
              </div>

              <div className="progress-track" style={{ marginBottom: '0.6rem' }}>
                <div
                  className="progress-fill"
                  style={{ width: `${g.progress}%`, backgroundColor: 'var(--accent-blue)' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                <span>Remaining: <strong>{formatCurrency(g.remainingAmount)}</strong></span>
                <span>{g.progress}% completed</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {editingId ? 'Edit Savings Goal' : 'Add Savings Goal'}
              </h3>
              <button className="btn-icon" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Goal Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Emergency Fund"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Target Amount</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className="form-control"
                    value={form.targetAmount}
                    onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Current Saved</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-control"
                    value={form.currentAmount}
                    onChange={(e) => setForm({ ...form, currentAmount: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Target Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.targetDate}
                  onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  rows={2}
                  className="form-control"
                  placeholder="Optional description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Save Changes' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}
    </DashboardLayout>
  );
};

export default GoalsPage;
