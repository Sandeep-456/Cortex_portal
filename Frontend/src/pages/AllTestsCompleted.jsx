// src/pages/AllTestsCompleted.jsx
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";

export default function AllTestsCompleted() {
  const navigate = useNavigate();

  useEffect(() => {
    const triggerConfetti = () => {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0 },
      });
      setTimeout(() => {
        confetti({
          particleCount: 100,
          spread: 120,
          origin: { y: 1 },
        });
      }, 300);
      let duration = 1500;
      let end = Date.now() + duration;
      (function frame() {
        confetti({
          particleCount: 5,
          shadow: false,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
        });
        confetti({
          particleCount: 5,
          shadow: false,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
        });
        if (Date.now() < end) requestAnimationFrame(frame);
      })();
    };

    triggerConfetti();
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#051424] p-8 flex justify-center items-center">
      <div className="bg-slate-900/60 border border-slate-800/80 backdrop-blur-md rounded-2xl shadow-2xl p-16 text-center max-w-lg text-white">
        <h2 className="text-3xl font-bold text-cyan-400 mb-4">All Assessments Completed!</h2>
        <p className="text-lg text-slate-300 mb-8">
          You have successfully completed all your scheduled assessments under Cortex proctoring.
        </p>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-6 py-2.5 rounded-full cursor-pointer bg-gradient-to-r from-cyan-500 to-blue-600 hover:shadow-lg hover:shadow-cyan-500/10 text-white text-sm font-semibold transition-all"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
