import React from "react";

export default function Footer() {
  return (
    <footer className="w-full py-6 px-8 flex flex-col md:flex-row justify-between items-center gap-4 bg-[#010f1f]/50 backdrop-blur-md border-t border-slate-800/30">
      <div className="flex items-center gap-2">
        <span className="font-bold text-cyan-400">Cortex</span>
        <span className="text-[10px] uppercase tracking-widest text-slate-400 ml-4">
          © 2024 Cortex Cybernetic Systems. All rights reserved.
        </span>
      </div>
      <div className="flex gap-6">
        <a
          className="text-[10px] uppercase tracking-widest text-slate-450 hover:text-cyan-400 transition-colors duration-200 hover:underline decoration-cyan-400 underline-offset-4"
          href="#"
        >
          Security Protocol
        </a>
        <a
          className="text-[10px] uppercase tracking-widest text-slate-450 hover:text-cyan-400 transition-colors duration-200 hover:underline decoration-cyan-400 underline-offset-4"
          href="#"
        >
          System Status
        </a>
        <a
          className="text-[10px] uppercase tracking-widest text-slate-450 hover:text-cyan-400 transition-colors duration-200 hover:underline decoration-cyan-400 underline-offset-4"
          href="#"
        >
          Privacy Policy
        </a>
      </div>
    </footer>
  );
}
