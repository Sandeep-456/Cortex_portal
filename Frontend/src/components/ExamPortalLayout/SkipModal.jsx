// components/SkipModal.jsx
import React from "react";

export default function SkipModal({ isOpen, onClose, onConfirm }) {
  if (!isOpen) return null;

  return (
    // Added backdrop-blur to the overlay for a modern focus effect
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4">
        <h3 className="text-xl font-bold text-white tracking-wide">
          Confirm Skip
        </h3>

        <p className="mt-3 text-slate-300 leading-relaxed">
          You have marked this question for review. You can answer it later
          before submitting the test.
        </p>

        <div className="mt-8 flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/10 transition-all backdrop-blur-md cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 shadow-lg shadow-orange-500/20 transition-all transform hover:-translate-y-0.5 cursor-pointer"
          >
            Proceed
          </button>
        </div>
      </div>
    </div>
  );
}
