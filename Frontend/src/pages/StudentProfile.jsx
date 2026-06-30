import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FaEnvelope,
  FaGraduationCap,
  FaCamera,
  FaCheck,
  FaUserCircle,
} from "react-icons/fa";
import { useUserProfilePhoto } from "../hooks/useUserProfilePhoto";

export default function StudentProfile({ userData }) {
  const { photo, loading: photoLoading } = useUserProfilePhoto();
  const navigate = useNavigate();

  if (!userData) {
    return (
      <div className="min-h-screen bg-[#051424] flex items-center justify-center text-white">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-red-400 mb-4">
            Could not load user profile.
          </h2>
          <button
            onClick={() => navigate("/dashboard")}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#051424] p-4 md:p-8 flex items-center justify-center text-white">
      <div className="w-full max-w-3xl">
        {/* Top Banner & Profile Header Card */}
        <div className="relative bg-slate-900/60 border border-slate-800/80 backdrop-blur-md rounded-2xl overflow-hidden shadow-2xl">
          {/* Banner */}
          <div className="h-32 w-full bg-gradient-to-r from-cyan-950/40 to-violet-950/40 border-b border-slate-800"></div>

          {/* Avatar Picture - Overlapping */}
          <div className="absolute top-16 left-8 relative">
            <div className="h-28 w-28 rounded-full border-4 border-slate-900 shadow-xl overflow-hidden bg-slate-950 flex items-center justify-center">
              {photoLoading ? (
                <div className="h-full w-full bg-slate-800 animate-pulse"></div>
              ) : photo ? (
                <img className="h-full w-full object-cover" src={photo} alt="Student avatar" />
              ) : (
                <FaUserCircle className="text-slate-550 w-20 h-20" />
              )}
            </div>
            {/* Camera Overlay Icon */}
            <button className="absolute bottom-0 right-0 bg-[#122131] hover:bg-slate-800 border border-slate-700 w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition duration-200 cursor-pointer">
              <FaCamera className="text-cyan-400 text-xs" />
            </button>
          </div>

          {/* Profile Name & Details Row */}
          <div className="pt-20 p-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-3xl font-extrabold text-white tracking-tight">
                  {userData.userName}
                </h1>
                <span className="px-3 py-0.5 text-[10px] font-bold tracking-wider text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 rounded-full flex items-center gap-1.5 uppercase font-mono shadow-sm">
                  <FaCheck className="text-[8px]" /> Identity Verified
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-slate-400 text-xs font-mono">
                <span className="flex items-center gap-1.5">
                  <FaEnvelope className="text-cyan-400/80" /> {userData.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <FaGraduationCap className="text-cyan-400/80 text-sm" />{" "}
                  {userData.graduationLevel || "N/A"}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 mt-4 md:mt-0">
              <button className="px-5 py-2.5 bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 rounded-lg text-slate-300 text-sm font-semibold transition cursor-pointer">
                Edit Profile
              </button>
              <button
                onClick={() => navigate("/dashboard")}
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-teal-500 hover:from-cyan-300 hover:to-teal-400 text-slate-950 text-sm font-bold rounded-lg shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition cursor-pointer font-mono uppercase"
              >
                Start Exam
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
