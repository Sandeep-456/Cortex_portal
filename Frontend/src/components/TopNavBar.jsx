import React from "react";
import { FaShieldAlt, FaCog, FaUserCircle } from "react-icons/fa";

export default function TopNavBar() {
  return (
    <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 py-4 bg-[#051424]/80 backdrop-blur-xl border-b border-slate-800/50 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
      <div className="flex items-center gap-2">
        <span className="text-2xl font-black tracking-tighter text-cyan-400 drop-shadow-[0_0_10px_rgba(0,242,255,0.5)]">
          Cortex
        </span>
      </div>
      <div className="flex items-center gap-4 text-slate-400">
        <button className="p-2 hover:text-cyan-400 hover:bg-slate-800/50 rounded-lg transition-all duration-300 active:scale-95 cursor-pointer">
          <FaShieldAlt className="text-xl" />
        </button>
        <button className="p-2 hover:text-cyan-400 hover:bg-slate-800/50 rounded-lg transition-all duration-300 active:scale-95 cursor-pointer">
          <FaCog className="text-xl" />
        </button>
        <button className="p-2 hover:text-cyan-400 hover:bg-slate-800/50 rounded-lg transition-all duration-300 active:scale-95 cursor-pointer">
          <FaUserCircle className="text-xl" />
        </button>
      </div>
    </header>
  );
}
