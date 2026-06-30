// components/FinishModal.jsx

import React from "react";
// Added IoWarning for a nice visual touch above the text (optional, but looks good)
import { IoClose, IoCheckmarkCircleOutline } from "react-icons/io5";

export default function FinishModal({ isOpen, onClose, onConfirm }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4 transform transition-all scale-100 hover:scale-[1.02]">
        {/* Close button - Updated to be visible on dark bg */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors cursor-pointer p-1"
        >
          <IoClose size={24} />
        </button>

        {/* Optional: Success/Finish Icon */}
        <div className="flex justify-center mb-4">
          <div className="h-16 w-16 bg-emerald-500/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <IoCheckmarkCircleOutline className="text-4xl text-emerald-400" />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-2xl font-bold text-white text-center tracking-wide">
          Submit Your Test?
        </h3>

        {/* Description */}
        <p className="text-slate-300 text-center mt-3 leading-relaxed">
          Once submitted, you{" "}
          <strong className="text-emerald-500">
            can’t change your answers.
          </strong>{" "}
          Please make sure you’ve reviewed everything before submitting.
        </p>

        {/* Buttons */}
        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full border border-white/20 bg-white/5 text-slate-300 font-medium hover:bg-white/10 hover:text-white transition-all backdrop-blur-md cursor-pointer"
          >
            Review Again
          </button>

          <button
            onClick={onConfirm}
            className="px-8 py-2.5 rounded-full bg-red-600 text-white font-semibold shadow-lg shadow-red-500/30 hover:bg-red-800 hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            Confirm Submit
          </button>
        </div>
      </div>
    </div>
  );
}
