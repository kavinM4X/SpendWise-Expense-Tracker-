import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';
import Toast from '../components/Toast';

export const CATEGORY_MAP = {
  Food:     { emoji: '🍔', color: 'text-[#f97316]', bgColor: 'bg-[#f97316]/10', hexColor: '#f97316' },
  Fuel:     { emoji: '⛽', color: 'text-[#34d399]',  bgColor: 'bg-[#34d399]/10',  hexColor: '#34d399'  },
  Travel:   { emoji: '✈️', color: 'text-[#B1B7AB]', bgColor: 'bg-[#B1B7AB]/10', hexColor: '#B1B7AB' },
  Shopping: { emoji: '🛍️', color: 'text-[#B1B7AB]', bgColor: 'bg-[#B1B7AB]/10', hexColor: '#B1B7AB' },
  Bills:    { emoji: '⚡', color: 'text-[#f43f5e]', bgColor: 'bg-[#f43f5e]/10', hexColor: '#f43f5e' },
  Others:   { emoji: '📦', color: 'text-[#6E7A72]', bgColor: 'bg-[#6E7A72]/10', hexColor: '#6E7A72' },
};

const Home = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState({ totalSpent: 0, totalCount: 0 });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const formatCurrency = (amt) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0,
    }).format(amt);

  const getInitials = (name) => {
    if (!name) return 'SW';
    return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const summaryRes = await fetch('/api/expenses/summary', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const summaryData = await summaryRes.json();
      if (summaryRes.ok) {
        setSummary({ totalSpent: summaryData.totalSpent || summaryData.total || 0, totalCount: summaryData.totalCount || summaryData.transactionCount || 0 });
      } else throw new Error(summaryData.message);

      const expensesRes = await fetch('/api/expenses?page=1&limit=5', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const expensesData = await expensesRes.json();
      if (expensesRes.ok) setRecentTransactions(expensesData.expenses);
      else throw new Error(expensesData.message);
    } catch (err) {
      setToastMessage(err.message || 'Error fetching data');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (token) fetchData(); }, [token]);

  const budget = user?.monthlyBudget || 0;
  const spentPercent = budget > 0 ? Math.min(Math.round((summary.totalSpent / budget) * 100), 100) : 0;
  const isBudgetExceeded = summary.totalSpent > budget && budget > 0;

  return (
    <div className="mobile-container-wrapper">
      <div className="mobile-card-frame">
        {toastMessage && (
          <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
        )}

        <div className="flex-grow px-5 py-6 overflow-y-auto pb-24">

          {/* ── Header ── */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest font-syne" style={{ color: '#6E7A72' }}>
                Welcome back
              </span>
              <h2 className="text-xl font-syne font-extrabold" style={{ color: '#FBF6F0' }}>
                Hello, {user?.name?.split(' ')[0]} 👋
              </h2>
            </div>
            <Link
              to="/profile"
              className="w-10 h-10 rounded-full flex items-center justify-center font-syne text-xs font-extrabold hover:scale-105 transition-transform"
              style={{
                background: '#0D3A35',
                border: '1px solid rgba(177,183,171,0.3)',
                color: '#B1B7AB',
                boxShadow: '0 4px 15px rgba(13,58,53,0.5)',
              }}
            >
              {getInitials(user?.name)}
            </Link>
          </div>

          {/* ── Analytics Card ── */}
          <div
            className="p-6 rounded-[18px] mb-6 relative overflow-hidden"
            style={{
              background: '#0D3A35',
              border: '1px solid rgba(177,183,171,0.2)',
              boxShadow: '0 8px 40px rgba(13,58,53,0.45)',
            }}
          >
            <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full blur-2xl opacity-20"
              style={{ background: '#276152' }} />

            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold uppercase tracking-widest font-syne" style={{ color: '#B1B7AB' }}>
                Total Spent This Month
              </span>
              <Link
                to="/reports"
                className="text-[11px] font-bold font-syne uppercase flex items-center gap-1 hover:underline"
                style={{ color: '#B1B7AB' }}
              >
                <i className="fa-solid fa-chart-pie"></i> Reports
              </Link>
            </div>

            <div className="text-3xl font-syne font-extrabold tracking-tight mb-5" style={{ color: '#FBF6F0' }}>
              {formatCurrency(summary.totalSpent)}
            </div>

            {budget > 0 ? (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span style={{ color: '#6E7A72' }}>Budget: {formatCurrency(budget)}</span>
                  <span style={{ color: isBudgetExceeded ? '#f43f5e' : '#34d399' }}>
                    {spentPercent}% Used
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full overflow-hidden"
                  style={{ background: '#0A1F1C', border: '1px solid rgba(177,183,171,0.15)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${spentPercent}%`,
                      background: isBudgetExceeded
                        ? 'linear-gradient(90deg, #dc2626, #f43f5e)'
                        : 'linear-gradient(90deg, #276152, #34d399)',
                      boxShadow: isBudgetExceeded
                        ? '0 0 8px rgba(244,63,94,0.5)'
                        : '0 0 8px rgba(52,211,153,0.4)',
                    }}
                  />
                </div>
                {isBudgetExceeded && (
                  <p className="text-[10px] font-bold animate-pulse" style={{ color: '#f43f5e' }}>
                    ⚠️ Alert: You have exceeded your monthly budget!
                  </p>
                )}
              </div>
            ) : (
              <div className="flex justify-between items-center rounded-xl px-3 py-2.5"
                style={{ background: 'rgba(39,97,82,0.15)', border: '1px solid rgba(177,183,171,0.15)' }}>
                <span className="text-[11px]" style={{ color: '#6E7A72' }}>No monthly budget set.</span>
                <Link to="/profile" className="text-[11px] font-syne font-bold hover:underline" style={{ color: '#B1B7AB' }}>
                  Set Budget
                </Link>
              </div>
            )}
          </div>

          {/* ── Quick Stats ── */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {[
              { icon: 'fa-file-invoice-dollar', label: 'Transactions', value: `${summary.totalCount} items`, iconColor: '#34d399', iconBg: 'rgba(52,211,153,0.1)' },
              {
                icon: 'fa-calculator', label: 'Avg / Item',
                value: summary.totalCount > 0 ? formatCurrency(Math.round(summary.totalSpent / summary.totalCount)) : '₹0',
                iconColor: '#f97316', iconBg: 'rgba(249,115,22,0.1)',
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-4 rounded-[18px] flex items-center gap-3"
                style={{ background: '#0D3A35', border: '1px solid rgba(177,183,171,0.2)' }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-base"
                  style={{ background: stat.iconBg, color: stat.iconColor }}>
                  <i className={`fa-solid ${stat.icon}`}></i>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider font-syne" style={{ color: '#6E7A72' }}>
                    {stat.label}
                  </div>
                  <div className="text-base font-syne font-bold" style={{ color: '#FBF6F0' }}>
                    {stat.value}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Recent Expenses ── */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-syne font-bold uppercase tracking-wider" style={{ color: '#FBF6F0' }}>
                Recent Expenses
              </h3>
              <Link to="/history" className="text-xs font-semibold hover:underline" style={{ color: '#B1B7AB' }}>
                View All
              </Link>
            </div>

            {loading ? (
              <div className="py-10 flex flex-col justify-center items-center gap-3">
                <i className="fa-solid fa-circle-notch animate-spin text-2xl" style={{ color: '#B1B7AB' }}></i>
                <p className="text-xs" style={{ color: '#6E7A72' }}>Loading transactions...</p>
              </div>
            ) : recentTransactions.length === 0 ? (
              <div className="py-12 px-4 text-center rounded-[18px]"
                style={{ background: '#0D3A35', border: '1px solid rgba(177,183,171,0.2)' }}>
                <div className="text-4xl mb-3">💸</div>
                <h4 className="text-sm font-syne font-bold mb-1" style={{ color: '#B1B7AB' }}>No Expenses Yet</h4>
                <p className="text-xs mb-4" style={{ color: '#6E7A72' }}>
                  Tap the "+" button below to log your first expense!
                </p>
                <Link to="/add" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs rounded-xl spendwise-btn-gradient">
                  <i className="fa-solid fa-plus text-[10px]"></i> Add Expense
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentTransactions.map((tx) => {
                  const cat = CATEGORY_MAP[tx.category] || { emoji: '📦', bgColor: 'bg-[#6E7A72]/10', hexColor: '#6E7A72' };
                  return (
                    <div
                      key={tx._id}
                      onClick={() => navigate('/history')}
                      className="p-3.5 rounded-[18px] flex justify-between items-center cursor-pointer transition-all hover:scale-[1.01]"
                      style={{
                        background: '#0D3A35',
                        border: '1px solid rgba(177,183,171,0.18)',
                        boxShadow: '0 2px 12px rgba(13,58,53,0.3)',
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
                          style={{ background: `${cat.hexColor}18` }}
                        >
                          {cat.emoji}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold truncate" style={{ color: '#FBF6F0' }}>
                            {tx.category}
                          </h4>
                          <p className="text-[11px] truncate max-w-[150px]" style={{ color: '#6E7A72' }}>
                            {tx.note || 'No description'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-syne font-bold" style={{ color: '#f43f5e' }}>
                          -{formatCurrency(tx.amount)}
                        </div>
                        <div className="text-[10px]" style={{ color: '#6E7A72' }}>
                          {new Date(tx.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <BottomNav />
      </div>
    </div>
  );
};

export default Home;
