import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import TestCard from "../components/Dashboard/TestCard";
import { MdOutlineAssignmentTurnedIn } from "react-icons/md";
import { BsClipboard2Data } from "react-icons/bs";
import { PiBookOpenTextBold } from "react-icons/pi";
import confetti from "canvas-confetti";
import { MdCelebration } from "react-icons/md";

export default function Dashboard({ userData }) {
  const [combinedTestData, setCombinedTestData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [allTestsCompleted, setAllTestsCompleted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const processTestData = async () => {
      if (!userData?.testProgress) {
        setIsLoading(false);
        return;
      }

      try {
        const testsRes = await fetch("/api/tests", {
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });

        if (!testsRes.ok) throw new Error("Failed to fetch test details");

        const allTests = await testsRes.json();
        const testsMap = new Map(allTests.map((t) => [t.testId, t]));

        const userTestData = userData.testProgress.map((progress) => {
          const testDetails = testsMap.get(progress.testId);
          return {
            ...testDetails,
            ...progress,
          };
        });

        setCombinedTestData(userTestData);

        const allCompleted =
          userTestData.length > 0 &&
          userTestData.every((t) => t.status === "completed");
        setAllTestsCompleted(allCompleted);

        if (allCompleted) {
          triggerConfetti();
        }
      } catch (error) {
        console.error("Failed to process dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    processTestData();
  }, [userData]);

  const triggerConfetti = () => {
    confetti({ particleCount: 80, spread: 70, origin: { y: 0 } });
    setTimeout(
      () => confetti({ particleCount: 100, spread: 120, origin: { y: 1 } }),
      300
    );
    let duration = 1500;
    let end = Date.now() + duration;
    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  };

  const handleNextClick = () => navigate("/completed");

  const totalTests = combinedTestData.length;
  const completed = combinedTestData.filter(
    (t) => t.status === "completed"
  ).length;
  const pending = totalTests - completed;

  return (
    <div className="flex flex-col p-8 pb-12 min-h-screen bg-[#051424] relative overflow-hidden text-white w-full">
      {/* Ambient Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      <main className="w-full relative z-10 flex-grow max-w-6xl mx-auto">
        <header className="mb-8 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-2">
              <span className="text-cyan-400">Cor</span><span className="text-white">tex</span> Dashboard
            </h1>
            <p className="text-slate-400 text-sm">
              Welcome back, {userData.userName}. System status is{" "}
              <span className="text-emerald-450 font-semibold">nominal</span>.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800/40 rounded-full px-4 py-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider font-mono">
              Live Connection
            </span>
          </div>
        </header>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-10">
          {/* Card 1: Total Assessments */}
          <div className="flex justify-between items-center bg-[#122131]/45 border border-slate-800/40 p-6 rounded-2xl shadow-xl backdrop-blur-md">
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono">
                Total Assessments
              </p>
              <h3 className="text-4xl font-black text-white mt-1">
                {totalTests}
              </h3>
            </div>
            <div className="bg-blue-600/15 border border-blue-500/20 text-blue-400 p-3.5 rounded-xl">
              <PiBookOpenTextBold className="text-2xl" />
            </div>
          </div>

          {/* Card 2: Completed */}
          <div className="flex justify-between items-center bg-[#122131]/45 border border-slate-800/40 p-6 rounded-2xl shadow-xl backdrop-blur-md">
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono">
                Completed
              </p>
              <h3 className="text-4xl font-black text-white mt-1">
                {completed}
              </h3>
            </div>
            <div className="bg-emerald-600/15 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl">
              <MdOutlineAssignmentTurnedIn className="text-2xl" />
            </div>
          </div>

          {/* Card 3: Pending */}
          <div className="flex justify-between items-center bg-[#122131]/45 border border-slate-800/40 p-6 rounded-2xl shadow-xl backdrop-blur-md">
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono">
                Pending
              </p>
              <h3 className="text-4xl font-black text-white mt-1">
                {pending}
              </h3>
            </div>
            <div className="bg-amber-600/15 border border-amber-500/20 text-amber-400 p-3.5 rounded-xl">
              <BsClipboard2Data className="text-2xl" />
            </div>
          </div>
        </div>

        {/* Section Header */}
        <div className="mb-6 mt-10">
          <h2 className="text-2xl font-bold text-white mb-1">
            Available Assessments
          </h2>
          <p className="text-slate-400 text-xs">
            Your personalized testing dashboard
          </p>
        </div>

        {isLoading ? (
          <p className="text-center text-slate-500 text-lg mt-10">
            Loading Dashboard...
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {combinedTestData.map((test) => (
              <TestCard key={test.testId} test={test} />
            ))}
          </div>
        )}

        {!isLoading && !allTestsCompleted && combinedTestData.length === 0 && (
          <div className="text-center p-10 bg-[#122131]/45 border border-slate-800/40 rounded-2xl">
            <h2 className="text-2xl font-bold text-white mb-2">
              No assessments available at the moment
            </h2>
            <p className="text-slate-400 text-sm">
              Please check back later for available testing sessions.
            </p>
          </div>
        )}

        {!isLoading && allTestsCompleted && combinedTestData.length > 0 && (
          <div className="text-center p-10 bg-[#122131]/45 border border-slate-800/40 rounded-2xl">
            <div className="flex justify-center items-center mb-4">
              <MdCelebration className="text-amber-400 mr-3 text-3xl animate-bounce" />
              <h2 className="text-2xl font-bold text-white">
                Congratulations!
              </h2>
            </div>
            <p className="text-slate-400 text-sm mb-6">
              You’ve successfully completed all assigned assessments.
            </p>
            <button
              onClick={handleNextClick}
              className="px-10 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-full hover:shadow-cyan-500/20 hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer font-mono uppercase"
            >
              Continue
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto py-6 mt-12 border-t border-slate-800/30 flex justify-between items-center text-[10px] text-slate-500 font-mono">
        <div>
          © 2024 CORTEX CYBERNETIC SYSTEMS. ALL RIGHTS RESERVED.
        </div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-cyan-400 transition">SECURITY PROTOCOL</a>
          <a href="#" className="hover:text-cyan-400 transition">SYSTEM STATUS</a>
          <a href="#" className="hover:text-cyan-400 transition">PRIVACY POLICY</a>
        </div>
      </footer>
    </div>
  );
}
