import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FaReact,
  FaJsSquare,
  FaNodeJs,
  FaCode,
  FaLock,
  FaCheckCircle,
  FaRegQuestionCircle,
  FaRegClock,
} from "react-icons/fa";

export default function TestCard({ test }) {
  const navigate = useNavigate();

  const handleProceed = () => {
    if (test.status === "notComplete") {
      navigate(`/exam-permissions/${test.testId}`);
    }
  };

  const getTestIcon = (title) => {
    const t = title.toLowerCase();
    if (t.includes("react")) return <FaReact className="text-cyan-400 text-2xl" />;
    if (t.includes("javascript") || t.includes("js")) return <FaJsSquare className="text-yellow-400 text-2xl" />;
    if (t.includes("node")) return <FaNodeJs className="text-emerald-400 text-2xl" />;
    return <FaCode className="text-slate-400 text-2xl" />;
  };

  const renderButton = () => {
    switch (test.status) {
      case "completed":
        return (
          <span className="flex items-center gap-1.5 px-5 py-2 border border-emerald-500/25 bg-emerald-950/20 text-emerald-400 rounded-full font-mono text-[11px] uppercase tracking-wider font-semibold">
            <FaCheckCircle className="text-[10px]" /> Completed
          </span>
        );

      case "notComplete":
        return (
          <button
            onClick={handleProceed}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-bold transition shadow-lg shadow-cyan-500/10 hover:shadow-cyan-500/20 text-xs font-mono uppercase cursor-pointer"
          >
            Start Test
          </button>
        );

      case "locked":
        return (
          <span className="flex items-center gap-1.5 px-5 py-2 bg-slate-900 border border-slate-800 text-slate-500 rounded-full font-mono text-[11px] uppercase tracking-wider font-semibold">
            <FaLock className="text-[10px]" /> Locked
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={`p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between border-l-4 bg-[#122131]/25 border border-slate-800/40 hover:bg-[#122131]/40 transition-all duration-300 shadow-lg ${
        test.status === "notComplete"
          ? "border-l-cyan-400 shadow-cyan-500/5"
          : test.status === "completed"
          ? "border-l-emerald-500 shadow-emerald-500/5"
          : "border-l-slate-800 opacity-60"
      }`}
    >
      <div className="flex items-center gap-4 flex-1">
        {/* Icon Box */}
        <div className="w-12 h-12 flex items-center justify-center bg-slate-900 border border-slate-800 rounded-xl shrink-0 shadow-inner">
          {getTestIcon(test.title)}
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-100 mb-1 leading-snug">
            {test.title}
          </h3>
          <div className="flex flex-row gap-4 font-mono text-[11px] text-slate-400 mt-1">
            <div className="flex items-center gap-1.5">
              <FaRegQuestionCircle className="text-cyan-400 text-sm" />
              <span>{test.questionCount} Questions</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FaRegClock className="text-cyan-400 text-sm" />
              <span>{test.durationMinutes} Mins</span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-fit self-end md:self-auto mt-4 md:mt-0 ml-4">
        {renderButton()}
      </div>
    </div>
  );
}
