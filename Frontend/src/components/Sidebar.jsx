// Frontend/src/components/Sidebar.jsx

import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FaChartPie, FaRegUserCircle, FaQuestionCircle } from "react-icons/fa";
import { useAuth } from "../context/AuthContext.jsx";

const Logo = "/Cortext_Logo.jpg";

export default function Sidebar() {
  const location = useLocation();
  const { pathname } = location;
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  const getLinkClass = (path) => {
    return pathname === path
      ? "flex items-center gap-3 px-4 py-3 rounded-lg text-cyan-400 bg-cyan-950/30 border border-cyan-500/20 font-bold text-md"
      : "flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 transition";
  };

  return (
    <aside className="w-64 bg-[#051424] border-r border-white/5 shadow-[0_0_20px_rgba(0,219,231,0.05)] flex flex-col justify-between fixed h-full z-30">
      <div>
        <div className="text-center flex items-center py-4 border-b border-white/5 px-4">
          <div className="bg-slate-900 border border-slate-800 p-1.5 rounded-xl w-12 h-12 flex items-center justify-center mr-3 shadow-inner overflow-hidden">
            <img
              src={Logo}
              alt="Cortex Logo"
              className="object-cover w-full h-full rounded"
            />
          </div>
          <h1 className="text-xl font-extrabold text-cyan-400 tracking-tight">
            Cor<span className="text-white">tex</span>
          </h1>
        </div>

        <nav className="flex flex-col m-3 gap-2">
          <Link to="/dashboard" className={getLinkClass("/dashboard")}>
            <FaChartPie /> Dashboard
          </Link>
          <Link to="/profile" className={getLinkClass("/profile")}>
            <FaRegUserCircle /> Profile
          </Link>
          <Link to="/help" className={getLinkClass("/help")}>
            <FaQuestionCircle /> Help Center
          </Link>
        </nav>
      </div>

      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="w-full py-2.5 bg-slate-900 hover:bg-red-950/30 hover:text-red-400 border border-slate-800 hover:border-red-900/50 text-slate-300 rounded-lg font-semibold transition cursor-pointer"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
