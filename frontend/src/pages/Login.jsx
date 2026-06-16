import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [phoneError, setPhoneError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  const validatePhone = (value) => {
    if (!value) { setPhoneError('Phone number is required'); return false; }
    if (!/^\d{10}$/.test(value)) { setPhoneError('Phone number must be exactly 10 digits'); return false; }
    setPhoneError(''); return true;
  };

  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= 10) { setPhone(val); if (val.length === 10) validatePhone(val); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validatePhone(phone)) { setToastMessage('Please enter a valid 10-digit phone number'); setToastType('error'); return; }
    if (!password) { setToastMessage('Password is required'); setToastType('error'); return; }
    setLoading(true);
    const result = await login(phone, password);
    setLoading(false);
    if (result.success) navigate('/');
    else { setToastMessage(result.error || 'Invalid credentials'); setToastType('error'); }
  };

  const inputStyle = {
    background: '#0A1F1C',
    border: '1px solid rgba(177,183,171,0.25)',
    color: '#FBF6F0',
    borderRadius: '12px',
    padding: '12px 16px 12px 44px',
    width: '100%',
    fontSize: '14px',
    outline: 'none',
  };

  return (
    <div className="mobile-container-wrapper">
      <div className="mobile-card-frame px-6 py-8 justify-center">
        {toastMessage && <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />}

        {/* Brand */}
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: '#0D3A35', border: '1px solid rgba(177,183,171,0.25)', boxShadow: '0 8px 40px rgba(13,58,53,0.45)' }}
          >
            <span className="text-3xl animate-pulse" style={{ color: '#B1B7AB' }}>₹</span>
          </div>
          <h1 className="text-3xl font-syne font-extrabold tracking-tight" style={{ color: '#FBF6F0' }}>
            SPEND<span style={{ color: '#B1B7AB' }}>WISE</span>
          </h1>
          <p className="text-xs mt-1.5 tracking-wider uppercase font-semibold" style={{ color: '#6E7A72' }}>
            Smart Expense Management
          </p>
        </div>

        {/* Card */}
        <div className="p-6 rounded-[18px]"
          style={{ background: '#0D3A35', border: '1px solid rgba(177,183,171,0.2)', boxShadow: '0 8px 40px rgba(13,58,53,0.45)' }}>
          <h2 className="text-lg font-syne font-bold mb-6" style={{ color: '#FBF6F0' }}>Log In Account</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 font-syne" style={{ color: '#B1B7AB' }}>
                Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-sm" style={{ color: '#6E7A72' }}>+91</span>
                <input
                  type="text" placeholder="9876543210" value={phone}
                  onChange={handlePhoneChange} onBlur={() => validatePhone(phone)}
                  style={{ ...inputStyle, borderColor: phoneError ? '#f43f5e' : 'rgba(177,183,171,0.25)' }}
                  disabled={loading}
                />
              </div>
              {phoneError && <p className="text-[11px] mt-1.5 font-medium pl-1" style={{ color: '#f43f5e' }}>{phoneError}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 font-syne" style={{ color: '#B1B7AB' }}>
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center" style={{ color: '#6E7A72' }}>
                  <i className="fa-solid fa-lock text-sm"></i>
                </span>
                <input
                  type="password" placeholder="••••••••" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={inputStyle} disabled={loading}
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit" disabled={loading}
              className="w-full py-3.5 mt-2 rounded-xl spendwise-btn-gradient text-sm tracking-widest uppercase flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ color: '#FBF6F0' }}
            >
              {loading
                ? <><i className="fa-solid fa-circle-notch animate-spin"></i> Logging in...</>
                : <>Login <i className="fa-solid fa-arrow-right-to-bracket text-xs"></i></>
              }
            </button>
          </form>
        </div>

        <div className="text-center mt-6">
          <p className="text-xs" style={{ color: '#B1B7AB' }}>
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold hover:underline" style={{ color: '#34d399' }}>Register here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
