import React from 'react';
import { NavLink } from 'react-router-dom';

const BottomNav = () => {
  const tabClass = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-0.5 transition-all ${
      isActive ? 'text-[#34d399] scale-105' : 'text-[#B1B7AB] hover:text-[#FBF6F0]'
    }`;

  return (
    <div className="sticky bottom-0 left-0 right-0 z-50 w-full nav-glass pt-2 pb-3 px-3 flex justify-between items-center rounded-t-2xl shadow-[0_-5px_15px_rgba(0,0,0,0.5)]">

      {/* Home */}
      <NavLink to="/" end className={tabClass}>
        <i className="fa-solid fa-house text-[18px]"></i>
        <span className="text-[9px] font-syne tracking-wide font-semibold">Home</span>
      </NavLink>

      {/* History */}
      <NavLink to="/history" className={tabClass}>
        <i className="fa-solid fa-clock-rotate-left text-[18px]"></i>
        <span className="text-[9px] font-syne tracking-wide font-semibold">History</span>
      </NavLink>

      {/* Raised Center Add Button */}
      <div className="relative -top-5">
        <NavLink
          to="/add"
          className={({ isActive }) =>
            `flex items-center justify-center w-14 h-14 rounded-full spendwise-btn-gradient shadow-[0_4px_20px_rgba(13,58,53,0.6)] transition-all hover:scale-110 active:scale-95 ${
              isActive
                ? 'border-2 border-[#34d399] shadow-[0_4px_24px_rgba(52,211,153,0.4)]'
                : 'border-2 border-[#276152]/50'
            }`
          }
        >
          <i className="fa-solid fa-plus text-xl text-[#FBF6F0]"></i>
        </NavLink>
      </div>

      {/* Reports */}
      <NavLink to="/reports" className={tabClass}>
        <i className="fa-solid fa-chart-pie text-[18px]"></i>
        <span className="text-[9px] font-syne tracking-wide font-semibold">Reports</span>
      </NavLink>

      {/* Profile */}
      <NavLink to="/profile" className={tabClass}>
        <i className="fa-solid fa-user text-[18px]"></i>
        <span className="text-[9px] font-syne tracking-wide font-semibold">Profile</span>
      </NavLink>

    </div>
  );
};

export default BottomNav;
