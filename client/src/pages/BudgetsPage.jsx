import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, AlertTriangle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { EXPENSE_CATEGORIES, formatCurrency } from '../utils/constants';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const BudgetsPage = () => {
  const now = new Date();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category: 'Food',
    limitAmount: '',
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/budgets');
      setBudgets(data);
    } catch {
      showToast('Failed to load budgets', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      name: '',
      category: 'Food',
      limitAmount: '',
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    });
    setModalOpen(true);
  };

  const openEditModal = (b) => {
    setEditingId(b._id);
    setForm({
      name: b.name,
      category: b.category,
      limitAmount: b.limitAmount,
      month: b.month,
      year: b.year,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/budgets/${editingId}`, form);
        showToast('Budget updated');
      } else {
        await api.post('/budgets', form);
        showToast('Budget created');
      }
      setModalOpen(false);
      fetchBudgets();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    try {
      await api.delete(`/budgets/${id}`);
      showToast('Budget deleted');
      fetchBudgets();
    } catch {
      showToast('Failed to delete budget', 'error');
    }
  };

  return (
    <DashboardLayout title="Budgets">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>Monthly Budgets</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Track spending limits by category and receive 80% / 100% alerts
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} /> Create Budget
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading budgets...</p>
      ) : budgets.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>No budgets created yet. Create one to start tracking your limits.</p>
        </div>
      ) : (
        <div className="grid-3">
          {budgets.map((b) => {
            const barColor =
              b.status === 'exceeded'
                ? 'var(--danger)'
                : b.status === 'warning'
                ? 'var(--warning)'
                : 'var(--accent-green)';

            return (
              <div key={b._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{b.name}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                      {b.category} • {MONTHS[b.month - 1]} {b.year}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button className="btn-icon" onClick={() => openEditModal(b)} aria-label="Edit">
                      <Pencil size={14} />
                    </button>
                    <button className="btn-icon" onClick={() => handleDelete(b._id)} aria-label="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {b.status === 'warning' && (
                  <div className="badge badge-warning" style={{ marginBottom: '0.75rem', gap: '0.35rem' }}>
                    <AlertTriangle size={13} /> 80%+ Budget Used
                  </div>
                )}
                {b.status === 'exceeded' && (
                  <div className="badge badge-expense" style={{ marginBottom: '0.75rem', gap: '0.35rem' }}>
                    <AlertTriangle size={13} /> Budget Exceeded
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.4rem' }}>
                  <span>Spent: <strong>{formatCurrency(b.spentAmount)}</strong></span>
                  <span>Limit: <strong>{formatCurrency(b.limitAmount)}</strong></span>
                </div>

                <div className="progress-track" style={{ marginBottom: '0.6rem' }}>
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(100, b.usagePercentage)}%`, backgroundColor: barColor }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  <span>
                    Remaining:{' '}
                    <strong style={{ color: b.remainingAmount < 0 ? 'var(--danger)' : 'var(--text-primary)' }}>
                      {formatCurrency(b.remainingAmount)}
                    </strong>
                  </span>
                  <span>{b.usagePercentage}% used</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {editingId ? 'Edit Budget' : 'Create Budget'}
              </h3>
              <button className="btn-icon" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Budget Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Monthly Groceries"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-control"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="All">All Categories</option>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Budget Limit Amount</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  className="form-control"
                  value={form.limitAmount}
                  onChange={(e) => setForm({ ...form, limitAmount: e.target.value })}
                  required
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Month</label>
                  <select
                    className="form-control"
                    value={form.month}
                    onChange={(e) => setForm({ ...form, month: Number(e.target.value) })}
                  >
                    {MONTHS.map((m, idx) => (
                      <option key={m} value={idx + 1}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Year</label>
                  <input
                    type="number"
                    min="2000"
                    max="2100"
                    className="form-control"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Save Changes' : 'Create Budget'}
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

export default BudgetsPage;
