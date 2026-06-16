import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';
import Toast from '../components/Toast';

const Profile = () => {
  const { user, token, logout, updateProfileState } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [budget, setBudget] = useState(user?.monthlyBudget?.toString() || '0');
  const [profileLoading, setProfileLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const validatePhone = (v) => {
    if (!v) { setPhoneError('Required'); return false; }
    if (!/^\d{10}$/.test(v)) { setPhoneError('Must be 10 digits'); return false; }
    setPhoneError(''); return true;
  };
  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= 10) { setPhone(val); if (val.length === 10) validatePhone(val); }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setToastMessage('Name required'); setToastType('error'); return; }
    if (!validatePhone(phone)) { setToastMessage('Fix phone error'); setToastType('error'); return; }
    setProfileLoading(true);
    try {
      const res = await fetch('/api/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, phone, email, monthlyBudget: parseFloat(budget) || 0 }),
      });
      const data = await res.json();
      if (res.ok) { setToastMessage('Profile updated! 🎉'); setToastType('success'); updateProfileState(data); }
      else throw new Error(data.message);
    } catch (err) { setToastMessage(err.message || 'Update failed'); setToastType('error'); }
    finally { setProfileLoading(false); }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!currentPassword) { setToastMessage('Current password required'); setToastType('error'); return; }
    if (newPassword.length < 6) { setPasswordError('Min 6 characters'); setToastMessage('Password too short'); setToastType('error'); return; }
    if (newPassword !== confirmPassword) { setPasswordError('Passwords don\'t match'); setToastMessage('Passwords don\'t match'); setToastType('error'); return; }
    setPasswordError(''); setPasswordLoading(true);
    try {
      const res = await fetch('/api/users/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setToastMessage('Password updated! 🔐'); setToastType('success');
        setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      } else throw new Error(data.message);
    } catch (err) { setToastMessage(err.message || 'Failed'); setToastType('error'); }
    finally { setPasswordLoading(false); }
  };

  const handleLogout = () => {
    logout(); setToastMessage('Logging out...'); setToastType('success');
    setTimeout(() => navigate('/login'), 800);
  };

  const inputStyle = {
    background: '#0A1F1C',
    border: '1px solid rgba(177,183,171,0.25)',
    color: '#FBF6F0',
    borderRadius: '12px',
    padding: '10px 14px',
    width: '100%',
    fontSize: '12px',
    outline: 'none',
  };

  const cardStyle = {
    background: '#0D3A35',
    border: '1px solid rgba(177,183,171,0.2)',
    borderRadius: '18px',
    boxShadow: '0 8px 40px rgba(13,58,53,0.35)',
    padding: '20px',
  };

  const sectionHeadStyle = {
    fontSize: '14px',
    fontFamily: 'Syne, sans-serif',
    fontWeight: 700,
    color: '#FBF6F0',
    marginBottom: '16px',
    paddingBottom: '8px',
    borderBottom: '1px solid rgba(177,183,171,0.18)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '10px',
    fontWeight: 600,
    fontFamily: 'Syne, sans-serif',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#B1B7AB',
    marginBottom: '6px',
  };

  return (
    <div className="mobile-container-wrapper">
      <div className="mobile-card-frame">
        {toastMessage && <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />}

        <div className="flex-grow px-5 py-6 overflow-y-auto pb-24">

          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-syne font-extrabold" style={{ color: '#FBF6F0' }}>Profile & Settings</h2>
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-lg text-xs font-syne font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
              style={{ border: '1px solid rgba(244,63,94,0.3)', background: 'rgba(244,63,94,0.08)', color: '#f43f5e' }}
            >
              <i className="fa-solid fa-arrow-right-from-bracket"></i> Logout
            </button>
          </div>

          <div className="space-y-6">

            {/* Account Details */}
            <div style={cardStyle}>
              <div style={sectionHeadStyle}>
                <i className="fa-solid fa-user-pen" style={{ color: '#B1B7AB' }}></i>
                Account Details
              </div>
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label style={labelStyle}>Full Name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Phone Number</label>
                  <input type="text" value={phone} onChange={handlePhoneChange} onBlur={() => validatePhone(phone)}
                    style={{ ...inputStyle, borderColor: phoneError ? '#f43f5e' : 'rgba(177,183,171,0.25)' }} />
                  {phoneError && <p className="text-[10px] mt-1 font-semibold" style={{ color: '#f43f5e' }}>{phoneError}</p>}
                </div>
                <div>
                  <label style={labelStyle}>Email Address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Monthly Budget (₹)</label>
                  <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)}
                    placeholder="Enter budget" min="0"
                    style={{ ...inputStyle, color: '#34d399', fontFamily: 'Syne, sans-serif', fontWeight: 700 }} />
                </div>
                <button type="submit" disabled={profileLoading}
                  className="w-full py-2.5 mt-2 rounded-xl spendwise-btn-gradient text-xs font-syne font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 disabled:opacity-50"
                  style={{ color: '#FBF6F0' }}>
                  {profileLoading ? 'Saving...' : 'Save Profile Details'}
                </button>
              </form>
            </div>

            {/* Change Password */}
            <div style={cardStyle}>
              <div style={sectionHeadStyle}>
                <i className="fa-solid fa-lock" style={{ color: '#B1B7AB' }}></i>
                Change Password
              </div>
              <form onSubmit={handlePasswordUpdate} className="space-y-4">
                {[
                  { label: 'Current Password', val: currentPassword, set: setCurrentPassword },
                  { label: 'New Password',     val: newPassword,     set: setNewPassword },
                  { label: 'Confirm New Password', val: confirmPassword, set: setConfirmPassword, isConfirm: true },
                ].map(({ label, val, set, isConfirm }) => (
                  <div key={label}>
                    <label style={labelStyle}>{label}</label>
                    <input
                      type="password" placeholder="••••••••" value={val}
                      onChange={(e) => set(e.target.value)}
                      style={{ ...inputStyle, borderColor: isConfirm && passwordError ? '#f43f5e' : 'rgba(177,183,171,0.25)' }}
                      required
                    />
                    {isConfirm && passwordError && (
                      <p className="text-[10px] mt-1 font-semibold" style={{ color: '#f43f5e' }}>{passwordError}</p>
                    )}
                  </div>
                ))}
                <button type="submit" disabled={passwordLoading}
                  className="w-full py-2.5 mt-2 rounded-xl text-xs font-syne font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 disabled:opacity-50 transition-all"
                  style={{ background: '#276152', border: '1px solid rgba(177,183,171,0.25)', color: '#FBF6F0' }}>
                  {passwordLoading ? 'Updating...' : 'Change Password'}
                </button>
              </form>
            </div>

          </div>
        </div>

        <BottomNav />
      </div>
    </div>
  );
};

export default Profile;
