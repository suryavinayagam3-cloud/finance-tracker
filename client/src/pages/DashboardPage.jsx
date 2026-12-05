import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  PieChart as PieIcon,
  Plus,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { formatCurrency, formatDate } from '../utils/constants';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

const DashboardPage = () => {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    totalSavings: 0,
    budgetUsagePercent: 0,
  });
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [sumRes, trendRes, catRes, txRes, budgetRes, goalRes] = await Promise.all([
          api.get('/transactions/summary'),
          api.get('/transactions/monthly-trends'),
          api.get('/transactions/by-category?type=expense'),
          api.get('/transactions?limit=5'),
          api.get('/budgets'),
          api.get('/goals'),
        ]);

        setSummary(sumRes.data);
        setTrends(trendRes.data);
        setCategories(catRes.data);
        setRecentTransactions(txRes.data.transactions || []);
        setBudgets(budgetRes.data.slice(0, 3));
        setGoals(goalRes.data.slice(0, 3));
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Dashboard">
        <p style={{ color: 'var(--text-muted)' }}>Loading your financial overview...</p>
      </DashboardLayout>
    );
  }

  const statCards = [
    {
      label: 'Total Income',
      value: formatCurrency(summary.totalIncome),
      icon: TrendingUp,
      color: 'var(--accent-green)',
      bg: 'rgba(16, 185, 129, 0.14)',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(summary.totalExpenses),
      icon: TrendingDown,
      color: 'var(--danger)',
      bg: 'rgba(239, 68, 68, 0.14)',
    },
    {
      label: 'Total Savings',
      value: formatCurrency(summary.totalSavings),
      icon: PiggyBank,
      color: 'var(--accent-blue)',
      bg: 'rgba(59, 130, 246, 0.14)',
    },
    {
      label: 'Monthly Budget Usage',
      value: `${summary.budgetUsagePercent}%`,
      icon: PieIcon,
      color: summary.budgetUsagePercent >= 100 ? 'var(--danger)' : 'var(--warning)',
      bg: 'rgba(245, 158, 11, 0.14)',
    },
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>Financial Overview</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Real-time summary of your income, expenses, budgets, and goals
          </p>
        </div>
        <Link to="/transactions" className="btn btn-primary">
          <Plus size={18} /> Quick Add Transaction
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.35rem' }}>{label}</p>
              <p style={{ fontSize: '1.45rem', fontWeight: 700 }}>{value}</p>
            </div>
            <div style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: bg, color, display: 'grid', placeItems: 'center' }}>
              <Icon size={22} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '1rem' }}>Income vs Expense Trends</h3>
          {trends.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', padding: '3rem 0', textAlign: 'center' }}>
              No transaction data yet. Add your first transaction to see trends.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 10,
                  }}
                />
                <Legend />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '1rem' }}>Expense Category Breakdown</h3>
          {categories.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', padding: '3rem 0', textAlign: 'center' }}>
              No expense categories recorded yet.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={categories} dataKey="total" nameKey="category" cx="50%" cy="50%" outerRadius={90} label>
                  {categories.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 10,
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Bottom Grid: Recent Transactions, Budgets, Goals */}
      <div className="grid-3">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Recent Transactions</h3>
            <Link to="/transactions" style={{ color: 'var(--accent-green)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {recentTransactions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No transactions yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {recentTransactions.map((tx) => (
                <div key={tx._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.6rem', borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.92rem' }}>{tx.category}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{formatDate(tx.date)}</p>
                  </div>
                  <span style={{ fontWeight: 700, color: tx.type === 'income' ? 'var(--accent-green)' : 'var(--danger)' }}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Budget Progress</h3>
            <Link to="/budgets" style={{ color: 'var(--accent-green)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              Manage <ArrowRight size={14} />
            </Link>
          </div>
          {budgets.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No budgets created yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {budgets.map((b) => (
                <div key={b._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: 600 }}>{b.name}</span>
                    <span>{b.usagePercentage}%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, b.usagePercentage)}%`,
                        backgroundColor:
                          b.status === 'exceeded'
                            ? 'var(--danger)'
                            : b.status === 'warning'
                            ? 'var(--warning)'
                            : 'var(--accent-green)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Savings Goals</h3>
            <Link to="/goals" style={{ color: 'var(--accent-green)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              Manage <ArrowRight size={14} />
            </Link>
          </div>
          {goals.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No savings goals yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {goals.map((g) => (
                <div key={g._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: 600 }}>{g.title}</span>
                    <span>{g.progress}%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${g.progress}%`, backgroundColor: 'var(--accent-blue)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
