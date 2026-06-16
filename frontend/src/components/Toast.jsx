import React, { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const isSuccess = type === 'success';

  return (
    <div style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, width: '90%', maxWidth: '360px' }}>
      <div
        role="alert"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 16px',
          borderRadius: '14px',
          background: isSuccess ? '#10b981' : '#f43f5e',
          boxShadow: isSuccess
            ? '0 0 20px rgba(16,185,129,0.5)'
            : '0 0 20px rgba(244,63,94,0.5)',
          border: '1px solid rgba(255,255,255,0.15)',
          backdropFilter: 'blur(10px)',
          color: '#FBF6F0',
        }}
      >
        <i className={`fa-solid ${isSuccess ? 'fa-circle-check' : 'fa-triangle-exclamation'} text-lg shrink-0`}></i>
        <div style={{ flex: 1, fontSize: '12px', fontFamily: 'Syne, sans-serif', fontWeight: 600, lineHeight: 1.4 }}>
          {message}
        </div>
        <button
          onClick={onClose}
          style={{ padding: '4px', borderRadius: '8px', background: 'rgba(255,255,255,0.15)', border: 'none', cursor: 'pointer', color: '#FBF6F0' }}
          aria-label="Close alert"
        >
          <i className="fa-solid fa-xmark text-sm"></i>
        </button>
      </div>
    </div>
  );
};

export default Toast;
