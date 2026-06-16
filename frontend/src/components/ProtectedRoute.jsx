import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A1F1C] flex flex-col justify-center items-center">
        <div className="relative">
          {/* Outer rotating glow */}
          <div className="w-16 h-16 rounded-full border-4 border-[#276152]/20 border-t-[#276152] animate-spin"></div>
          {/* Inner pulsating glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#B1B7AB]/80 shadow-[0_0_15px_rgba(177,183,171,0.55)] animate-pulse"></div>
        </div>
        <p className="mt-6 font-syne text-[#B1B7AB] tracking-widest text-sm animate-pulse">
          SPENDWISE Loading...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
