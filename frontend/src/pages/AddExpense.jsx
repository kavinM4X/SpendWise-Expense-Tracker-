import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';
import Toast from '../components/Toast';

const CATEGORIES = [
  { id: 'Food',     label: 'Food',     emoji: '🍔', accent: '#f97316' },
  { id: 'Fuel',     label: 'Fuel',     emoji: '⛽', accent: '#34d399' },
  { id: 'Travel',   label: 'Travel',   emoji: '✈️', accent: '#B1B7AB' },
  { id: 'Shopping', label: 'Shopping', emoji: '🛍️', accent: '#B1B7AB' },
  { id: 'Bills',    label: 'Bills',    emoji: '⚡', accent: '#f43f5e' },
  { id: 'Others',   label: 'Others',   emoji: '📦', accent: '#6E7A72' },
];

const AddExpense = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const getLocalDateString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getLocalDateString());
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const maxDate = getLocalDateString();

  const handleAmountChange = (e) => {
    const val = e.target.value;
    if (val === '' || /^\d+(\.\d{0,2})?$/.test(val)) setAmount(val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!category) { setToastMessage('Please select a category'); setToastType('error'); return; }
    if (!amount || parseFloat(amount) <= 0) { setToastMessage('Please enter a valid amount'); setToastType('error'); return; }
    if (new Date(date) > new Date()) { setToastMessage('Expense date cannot be in the future'); setToastType('error'); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ category, amount: parseFloat(amount), date: new Date(date).toISOString(), note }),
      });
      const data = await res.json();
      if (res.ok) {
        setToastMessage('Expense saved! 🎉'); setToastType('success');
        setCategory(''); setAmount(''); setDate(getLocalDateString()); setNote('');
        setTimeout(() => navigate('/'), 1000);
      } else throw new Error(data.message);
    } catch (err) {
      setToastMessage(err.message || 'Server error'); setToastType('error');
    } finally { setLoading(false); }
  };

  return (
    <div className="mobile-container-wrapper">
      <div className="mobile-card-frame">
        {toastMessage && <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />}

        <div className="flex-grow px-5 py-6 overflow-y-auto pb-24">

          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => navigate('/')}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
              style={{ background: '#0D3A35', border: '1px solid rgba(177,183,171,0.25)', color: '#B1B7AB' }}
            >
              <i className="fa-solid fa-chevron-left text-sm"></i>
            </button>
            <h2 className="text-xl font-syne font-extrabold" style={{ color: '#FBF6F0' }}>Add Expense</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Amount */}
            <div className="p-5 rounded-[18px] text-center"
              style={{ background: '#0D3A35', border: '1px solid rgba(177,183,171,0.2)', boxShadow: '0 8px 40px rgba(13,58,53,0.35)' }}>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-3 font-syne" style={{ color: '#B1B7AB' }}>
                Enter Amount
              </label>
              <div className="relative inline-flex items-center justify-center w-full">
                <span className="text-2xl font-syne font-bold mr-2" style={{ color: '#B1B7AB' }}>₹</span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={amount}
                  onChange={handleAmountChange}
                  className="bg-transparent text-3xl font-syne font-extrabold text-center focus:outline-none w-48 pb-2 transition-colors"
                  style={{
                    borderBottom: '1px solid rgba(177,183,171,0.4)',
                    color: '#FBF6F0',
                  }}
                  required
                />
              </div>
            </div>

            {/* Category */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-wider pl-1 font-syne" style={{ color: '#B1B7AB' }}>
                Select Category
              </label>
              <div className="grid grid-cols-3 gap-3">
                {CATEGORIES.map((cat) => {
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className="p-3.5 rounded-[18px] flex flex-col items-center justify-center gap-1.5 transition-all"
                      style={{
                        background: isSelected ? `${cat.accent}22` : '#0D3A35',
                        border: isSelected ? `1.5px solid ${cat.accent}` : '1px solid rgba(177,183,171,0.2)',
                        boxShadow: isSelected ? `0 0 16px ${cat.accent}30` : 'none',
                      }}
                    >
                      <span className="text-2xl">{cat.emoji}</span>
                      <span className="text-[11px] font-syne font-semibold tracking-wide"
                        style={{ color: isSelected ? cat.accent : '#B1B7AB' }}>
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 pl-1 font-syne" style={{ color: '#B1B7AB' }}>
                Date of Expense
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none" style={{ color: '#6E7A72' }}>
                  <i className="fa-solid fa-calendar-days text-sm"></i>
                </span>
                <input
                  type="date"
                  value={date}
                  max={maxDate}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none transition-all"
                  style={{
                    background: '#0D3A35',
                    border: '1px solid rgba(177,183,171,0.25)',
                    color: '#FBF6F0',
                  }}
                  required
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 pl-1 font-syne" style={{ color: '#B1B7AB' }}>
                Notes <span className="text-[10px] lowercase font-normal" style={{ color: '#6E7A72' }}>(optional)</span>
              </label>
              <div className="relative">
                <span className="absolute top-3 left-3.5" style={{ color: '#6E7A72' }}>
                  <i className="fa-solid fa-pen text-sm"></i>
                </span>
                <textarea
                  placeholder="What was this expense for?"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows="3"
                  className="w-full rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none resize-none transition-all"
                  style={{
                    background: '#0D3A35',
                    border: '1px solid rgba(177,183,171,0.25)',
                    color: '#FBF6F0',
                  }}
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 mt-2 rounded-xl spendwise-btn-gradient text-sm tracking-widest uppercase flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ color: '#FBF6F0' }}
            >
              {loading ? (
                <><i className="fa-solid fa-circle-notch animate-spin"></i> Saving...</>
              ) : (
                <>Save Expense <i className="fa-solid fa-floppy-disk text-xs"></i></>
              )}
            </button>
          </form>
        </div>

        <BottomNav />
      </div>
    </div>
  );
};

export default AddExpense;
