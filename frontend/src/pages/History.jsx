import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';
import Toast from '../components/Toast';
import { CATEGORY_MAP } from './Home';

const FILTERS = ['All', 'Food', 'Fuel', 'Travel', 'Shopping', 'Bills', 'Others'];

const History = () => {
  const { token } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [monthFilter, setMonthFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [editCategory, setEditCategory] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const fetchExpenses = async (pageNumber, isLoadMore = false) => {
    isLoadMore ? setLoadingMore(true) : setLoading(true);
    try {
      let url = `/api/expenses?page=${pageNumber}&limit=20`;
      if (categoryFilter !== 'All') url += `&category=${categoryFilter}`;
      if (monthFilter) url += `&month=${monthFilter}`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) {
        isLoadMore ? setExpenses((p) => [...p, ...data.expenses]) : setExpenses(data.expenses);
        setTotalPages(data.pagination.totalPages);
        setPage(data.pagination.currentPage);
      } else throw new Error(data.message);
    } catch (err) { setToastMessage(err.message || 'Error'); setToastType('error'); }
    finally { setLoading(false); setLoadingMore(false); }
  };

  useEffect(() => { if (token) fetchExpenses(1); }, [categoryFilter, monthFilter, token]);

  const handleSelectRow = (exp) => {
    setSelectedExpense(exp); setEditCategory(exp.category); setEditAmount(exp.amount.toString());
    const d = new Date(exp.date);
    setEditDate(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`);
    setEditNote(exp.note || ''); setShowDeleteConfirm(false);
  };

  const formatCurrency = (amt) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amt);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editCategory || !editAmount || parseFloat(editAmount) <= 0 || !editDate) {
      setToastMessage('Fill all required fields'); setToastType('error'); return;
    }
    setEditLoading(true);
    try {
      const res = await fetch(`/api/expenses/${selectedExpense._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ category: editCategory, amount: parseFloat(editAmount), date: new Date(editDate).toISOString(), note: editNote }),
      });
      const data = await res.json();
      if (res.ok) {
        setToastMessage('Updated! 🎉'); setToastType('success');
        setExpenses((p) => p.map((i) => (i._id === selectedExpense._id ? data : i)));
        setSelectedExpense(null);
      } else throw new Error(data.message);
    } catch (err) { setToastMessage(err.message || 'Update failed'); setToastType('error'); }
    finally { setEditLoading(false); }
  };

  const handleDelete = async () => {
    setEditLoading(true);
    try {
      const res = await fetch(`/api/expenses/${selectedExpense._id}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setToastMessage('Deleted'); setToastType('success');
        setExpenses((p) => p.filter((i) => i._id !== selectedExpense._id));
        setSelectedExpense(null);
      } else { const d = await res.json(); throw new Error(d.message); }
    } catch (err) { setToastMessage(err.message || 'Delete failed'); setToastType('error'); }
    finally { setEditLoading(false); setShowDeleteConfirm(false); }
  };

  const groupByDate = (list) => {
    const g = {};
    list.forEach((exp) => {
      const label = new Date(exp.date).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
      if (!g[label]) g[label] = [];
      g[label].push(exp);
    });
    return g;
  };

  const grouped = groupByDate(expenses);

  const inputStyle = {
    background: '#0A1F1C',
    border: '1px solid rgba(177,183,171,0.25)',
    color: '#FBF6F0',
    borderRadius: '12px',
    padding: '10px 12px',
    width: '100%',
    fontSize: '12px',
    outline: 'none',
  };

  return (
    <div className="mobile-container-wrapper">
      <div className="mobile-card-frame">
        {toastMessage && <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />}

        <div className="flex-grow px-5 py-6 overflow-y-auto pb-24">
          <h2 className="text-xl font-syne font-extrabold mb-5" style={{ color: '#FBF6F0' }}>Transaction History</h2>

          {/* Month filter */}
          <div className="flex justify-between items-center gap-3 p-3 rounded-xl mb-5"
            style={{ background: '#0D3A35', border: '1px solid rgba(177,183,171,0.2)' }}>
            <span className="text-xs font-semibold uppercase tracking-wide font-syne" style={{ color: '#B1B7AB' }}>Month:</span>
            <input
              type="month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)}
              className="rounded-lg px-2.5 py-1 text-xs focus:outline-none shrink-0"
              style={{ background: '#0A1F1C', border: '1px solid rgba(177,183,171,0.25)', color: '#FBF6F0' }}
            />
            {monthFilter && (
              <button onClick={() => setMonthFilter('')} className="text-xs hover:underline shrink-0" style={{ color: '#B1B7AB' }}>Clear</button>
            )}
          </div>

          {/* Category chips */}
          <div className="flex gap-2 overflow-x-auto pb-3 mb-6" style={{ scrollbarWidth: 'none' }}>
            {FILTERS.map((cat) => {
              const isActive = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className="px-4 py-1.5 rounded-full text-xs font-syne font-bold tracking-wider shrink-0 transition-all"
                  style={{
                    background: isActive ? 'linear-gradient(135deg, #276152, #0D3A35)' : '#0D3A35',
                    border: isActive ? '1px solid #276152' : '1px solid rgba(177,183,171,0.2)',
                    color: isActive ? '#FBF6F0' : '#B1B7AB',
                    boxShadow: isActive ? '0 4px 12px rgba(39,97,82,0.4)' : 'none',
                  }}
                >
                  {cat === 'All' ? '🌐 All' : `${CATEGORY_MAP[cat]?.emoji || ''} ${cat}`}
                </button>
              );
            })}
          </div>

          {/* List */}
          {loading && page === 1 ? (
            <div className="py-20 flex flex-col items-center gap-3">
              <i className="fa-solid fa-circle-notch animate-spin text-3xl" style={{ color: '#B1B7AB' }}></i>
              <p className="text-xs" style={{ color: '#6E7A72' }}>Loading expenses...</p>
            </div>
          ) : expenses.length === 0 ? (
            <div className="py-16 px-4 text-center rounded-[18px]"
              style={{ background: '#0D3A35', border: '1px solid rgba(177,183,171,0.2)' }}>
              <div className="text-4xl mb-3">🔍</div>
              <h4 className="text-sm font-syne font-bold mb-1" style={{ color: '#B1B7AB' }}>No Transactions Found</h4>
              <p className="text-xs" style={{ color: '#6E7A72' }}>Adjust filters to see results.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.keys(grouped).map((dateLabel) => (
                <div key={dateLabel} className="space-y-2.5">
                  <h4 className="text-[11px] font-syne font-bold uppercase tracking-widest pl-1" style={{ color: '#6E7A72' }}>
                    {dateLabel}
                  </h4>
                  <div className="space-y-2.5">
                    {grouped[dateLabel].map((tx) => {
                      const cat = CATEGORY_MAP[tx.category] || { emoji: '📦', hexColor: '#6E7A72' };
                      return (
                        <div
                          key={tx._id}
                          onClick={() => handleSelectRow(tx)}
                          className="p-3 rounded-[18px] flex justify-between items-center cursor-pointer transition-all hover:scale-[1.01]"
                          style={{ background: '#0D3A35', border: '1px solid rgba(177,183,171,0.18)' }}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                              style={{ background: `${cat.hexColor}18` }}>
                              {cat.emoji}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-semibold truncate" style={{ color: '#FBF6F0' }}>{tx.category}</h4>
                              {tx.note && <p className="text-[10px] truncate max-w-[170px]" style={{ color: '#6E7A72' }}>{tx.note}</p>}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-syne font-extrabold block" style={{ color: '#f43f5e' }}>
                              -{formatCurrency(tx.amount)}
                            </span>
                            <span className="text-[9px]" style={{ color: '#6E7A72' }}>
                              {new Date(tx.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {page < totalPages && (
                <div className="pt-2 text-center">
                  <button
                    onClick={() => fetchExpenses(page + 1, true)}
                    disabled={loadingMore}
                    className="px-5 py-2.5 text-xs rounded-xl font-syne font-bold uppercase tracking-wider disabled:opacity-50 inline-flex items-center gap-2 transition-all"
                    style={{ border: '1px solid rgba(39,97,82,0.4)', background: 'rgba(39,97,82,0.1)', color: '#B1B7AB' }}
                  >
                    {loadingMore
                      ? <><i className="fa-solid fa-circle-notch animate-spin"></i> Loading...</>
                      : <>Load More <i className="fa-solid fa-chevron-down text-[10px]"></i></>
                    }
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Edit/Delete Modal */}
        {selectedExpense && (
          <div className="absolute inset-0 z-[100] flex items-end justify-center"
            style={{ background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(4px)' }}>
            <div className="w-full max-w-[420px] rounded-t-3xl p-6 space-y-5 animate-slide-up"
              style={{ background: '#0D3A35', borderTop: '1px solid rgba(39,97,82,0.4)', boxShadow: '0 -8px 30px rgba(0,0,0,0.5)' }}>

              <div className="flex justify-between items-center pb-3"
                style={{ borderBottom: '1px solid rgba(177,183,171,0.2)' }}>
                <h3 className="text-base font-syne font-bold" style={{ color: '#FBF6F0' }}>
                  {showDeleteConfirm ? 'Confirm Delete' : 'Transaction Actions'}
                </h3>
                <button onClick={() => setSelectedExpense(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: '#0A1F1C', color: '#B1B7AB' }}>
                  <i className="fa-solid fa-xmark text-sm"></i>
                </button>
              </div>

              {showDeleteConfirm ? (
                <div className="py-4 text-center space-y-5">
                  <div className="text-4xl animate-bounce" style={{ color: '#f43f5e' }}>⚠️</div>
                  <div>
                    <h4 className="text-sm font-semibold mb-1" style={{ color: '#FBF6F0' }}>Are you absolutely sure?</h4>
                    <p className="text-xs max-w-[280px] mx-auto" style={{ color: '#6E7A72' }}>
                      Deleting {selectedExpense.category} expense of {formatCurrency(selectedExpense.amount)}.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={() => setShowDeleteConfirm(false)}
                      className="py-3 rounded-xl text-xs font-syne font-semibold uppercase"
                      style={{ background: '#276152', border: '1px solid rgba(177,183,171,0.2)', color: '#B1B7AB' }}>
                      Cancel
                    </button>
                    <button onClick={handleDelete} disabled={editLoading}
                      className="py-3 rounded-xl text-xs font-syne font-semibold uppercase text-white flex items-center justify-center"
                      style={{ background: '#f43f5e' }}>
                      {editLoading ? 'Deleting...' : 'Yes, Delete'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveEdit} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5 font-syne" style={{ color: '#B1B7AB' }}>Category</label>
                    <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)} style={inputStyle}>
                      {FILTERS.slice(1).map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5 font-syne" style={{ color: '#B1B7AB' }}>Amount (₹)</label>
                    <input type="number" step="0.01" min="0.01" value={editAmount} onChange={(e) => setEditAmount(e.target.value)} style={inputStyle} required />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5 font-syne" style={{ color: '#B1B7AB' }}>Date</label>
                    <input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} style={inputStyle} required />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5 font-syne" style={{ color: '#B1B7AB' }}>Notes</label>
                    <input type="text" value={editNote} onChange={(e) => setEditNote(e.target.value)} style={inputStyle} />
                  </div>
                  <div className="grid grid-cols-3 gap-3 pt-3">
                    <button type="button" onClick={() => setShowDeleteConfirm(true)}
                      className="py-3 rounded-xl text-xs font-syne font-semibold uppercase flex items-center justify-center gap-1"
                      style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#f43f5e' }}>
                      <i className="fa-solid fa-trash-can text-[11px]"></i> Delete
                    </button>
                    <button type="button" onClick={() => setSelectedExpense(null)}
                      className="py-3 rounded-xl text-xs font-syne font-semibold uppercase"
                      style={{ background: '#276152', border: '1px solid rgba(177,183,171,0.2)', color: '#B1B7AB' }}>
                      Close
                    </button>
                    <button type="submit" disabled={editLoading}
                      className="py-3 rounded-xl spendwise-btn-gradient text-xs font-syne font-semibold uppercase flex items-center justify-center"
                      style={{ color: '#FBF6F0' }}>
                      {editLoading ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        <BottomNav />
      </div>
    </div>
  );
};

export default History;
