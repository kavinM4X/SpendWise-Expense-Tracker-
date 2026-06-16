import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

const Register = () => {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [emailError, setEmailError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  const validatePhone = (v) => {
    if (!v) { setPhoneError('Phone number is required'); return false; }
    if (!/^\d{10}$/.test(v)) { setPhoneError('Must be exactly 10 digits'); return false; }
    setPhoneError(''); return true;
  };
  const validateEmail = (v) => {
    if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { setEmailError('Invalid email'); return false; }
    setEmailError(''); return true;
  };
  const validatePasswords = () => {
    if (password.length < 6) { setPasswordError('At least 6 characters'); return false; }
    if (password !== confirmPassword) { setPasswordError('Passwords do not match'); return false; }
    setPasswordError(''); return true;
  };
  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= 10) { setPhone(val); if (val.length === 10) validatePhone(val); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setToastMessage('Name is required'); setToastType('error'); return; }
    if (!validatePhone(phone) || !validateEmail(email) || !validatePasswords()) {
      setToastMessage('Please fix validation errors'); setToastType('error'); return;
    }
    setLoading(true);
    const result = await register(name, phone, password, confirmPassword, email);
    setLoading(false);
    if (result.success) { setToastMessage('Account created!'); setToastType('success'); setTimeout(() => navigate('/'), 1000); }
    else { setToastMessage(result.error || 'Registration failed'); setToastType('error'); }
  };

  const inputBase = {
    background: '#0A1F1C',
    border: '1px solid rgba(177,183,171,0.25)',
    color: '#FBF6F0',
    borderRadius: '12px',
    padding: '10px 16px 10px 36px',
    width: '100%',
    fontSize: '14px',
    outline: 'none',
  };

  return (
    <div className="mobile-container-wrapper">
      <div className="mobile-card-frame px-6 py-6 overflow-y-auto">
        {toastMessage && <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />}

        <div className="text-center mb-6 mt-4">
          <h1 className="text-2xl font-syne font-extrabold tracking-tight" style={{ color: '#FBF6F0' }}>
            SPEND<span style={{ color: '#B1B7AB' }}>WISE</span>
          </h1>
          <p className="text-xs mt-1 tracking-wider uppercase font-semibold" style={{ color: '#6E7A72' }}>Create an Account</p>
        </div>

        <div className="p-5 rounded-[18px]"
          style={{ background: '#0D3A35', border: '1px solid rgba(177,183,171,0.2)', boxShadow: '0 8px 40px rgba(13,58,53,0.4)' }}>
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 font-syne" style={{ color: '#B1B7AB' }}>Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center" style={{ color: '#6E7A72' }}>
                  <i className="fa-solid fa-user text-sm"></i>
                </span>
                <input type="text" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)}
                  style={inputBase} disabled={loading} required />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 font-syne" style={{ color: '#B1B7AB' }}>Phone Number</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-sm" style={{ color: '#6E7A72' }}>+91</span>
                <input type="text" placeholder="9876543210" value={phone} onChange={handlePhoneChange} onBlur={() => validatePhone(phone)}
                  style={{ ...inputBase, padding: '10px 16px 10px 44px', borderColor: phoneError ? '#f43f5e' : 'rgba(177,183,171,0.25)' }}
                  disabled={loading} />
              </div>
              {phoneError && <p className="text-[11px] mt-1 pl-1" style={{ color: '#f43f5e' }}>{phoneError}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 font-syne" style={{ color: '#B1B7AB' }}>
                Email <span className="text-[10px] lowercase font-normal" style={{ color: '#6E7A72' }}>(optional)</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center" style={{ color: '#6E7A72' }}>
                  <i className="fa-solid fa-envelope text-sm"></i>
                </span>
                <input type="email" placeholder="john@example.com" value={email}
                  onChange={(e) => setEmail(e.target.value)} onBlur={() => validateEmail(email)}
                  style={{ ...inputBase, borderColor: emailError ? '#f43f5e' : 'rgba(177,183,171,0.25)' }}
                  disabled={loading} />
              </div>
              {emailError && <p className="text-[11px] mt-1 pl-1" style={{ color: '#f43f5e' }}>{emailError}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 font-syne" style={{ color: '#B1B7AB' }}>Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center" style={{ color: '#6E7A72' }}>
                  <i className="fa-solid fa-lock text-sm"></i>
                </span>
                <input type="password" placeholder="••••••••" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={inputBase} disabled={loading} required />
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 font-syne" style={{ color: '#B1B7AB' }}>Confirm Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center" style={{ color: '#6E7A72' }}>
                  <i className="fa-solid fa-shield text-sm"></i>
                </span>
                <input type="password" placeholder="••••••••" value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)} onBlur={validatePasswords}
                  style={{ ...inputBase, borderColor: passwordError ? '#f43f5e' : 'rgba(177,183,171,0.25)' }}
                  disabled={loading} required />
              </div>
              {passwordError && <p className="text-[11px] mt-1 pl-1" style={{ color: '#f43f5e' }}>{passwordError}</p>}
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 mt-3 rounded-xl spendwise-btn-gradient text-sm tracking-widest uppercase flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ color: '#FBF6F0' }}>
              {loading
                ? <><i className="fa-solid fa-circle-notch animate-spin"></i> Registering...</>
                : <>Register <i className="fa-solid fa-user-plus text-xs"></i></>
              }
            </button>
          </form>
        </div>

        <div className="text-center mt-5 mb-4">
          <p className="text-xs" style={{ color: '#B1B7AB' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold hover:underline" style={{ color: '#34d399' }}>Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
