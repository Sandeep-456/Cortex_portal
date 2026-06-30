import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaUserGraduate,
  FaBan,
  FaLaptop,
  FaExclamationTriangle,
  FaTimesCircle,
} from "react-icons/fa";
import { BsArrowRight } from "react-icons/bs";

export default function TermsAndConditions() {
  const [isChecked, setIsChecked] = useState(false);
  const [isMultipleTabsOpen, setIsMultipleTabsOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const navigate = useNavigate();
  const { testId } = useParams();

  // Ref to hold the channel instance
  const channelRef = useRef(null);

  // --- LOGIC: Check for other tabs ---
  const checkForOtherTabs = useCallback(() => {
    if (!channelRef.current) return;

    let heardResponse = false;

    // Temporary listener to catch immediate replies
    const handleResponse = (event) => {
      if (event.data === "I_AM_HERE") {
        heardResponse = true;
        setIsMultipleTabsOpen(true);
        setShowModal(true);
      }
    };

    channelRef.current.addEventListener("message", handleResponse);

    // Shout to see if anyone answers
    channelRef.current.postMessage("WHO_IS_HERE");

    // Wait 400ms. If no reply, we are safe.
    setTimeout(() => {
      channelRef.current?.removeEventListener("message", handleResponse);
      if (!heardResponse) {
        setIsMultipleTabsOpen(false);
        setShowModal(false);
      }
    }, 400);
  }, []);

  // --- SETUP: Broadcast Channel ---
  useEffect(() => {
    // Unique channel per test ID
    const CHANNEL_NAME = `exam_monitor_${testId || "general"}`;
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = channel;

    channel.onmessage = (event) => {
      // 1. If a new tab asks "Who is here?", we reply "I am here" AND lock ourselves.
      if (event.data === "WHO_IS_HERE") {
        channel.postMessage("I_AM_HERE");
        setIsMultipleTabsOpen(true);
        setShowModal(true);
      }

      // 2. If we hear "I am here", it means another tab exists. Lock ourselves.
      if (event.data === "I_AM_HERE") {
        setIsMultipleTabsOpen(true);
        setShowModal(true);
      }
    };

    // Check immediately on mount
    checkForOtherTabs();

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [testId, checkForOtherTabs]);

  // --- RE-CHECK: When window gains focus ---
  useEffect(() => {
    const handleFocus = () => {
      checkForOtherTabs();
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, [checkForOtherTabs]);

  const handleDisagree = () => {
    navigate("/dashboard");
  };

  const handleAgree = () => {
    if (isChecked && !isMultipleTabsOpen) {
      navigate(`/test/${testId}`);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#051424] p-4 md:p-8 flex justify-center items-center relative">
      {/* --- MODAL POPUP --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity">
          <div className="bg-slate-900 border border-slate-800/80 rounded-xl shadow-2xl p-6 max-w-sm w-full text-white">
            <div className="flex flex-col items-center text-center">
              <div className="h-16 w-16 bg-red-950/30 border border-red-900/30 rounded-full flex items-center justify-center mb-4">
                <FaTimesCircle className="text-4xl text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-200 mb-2">
                Multiple Tabs Detected
              </h3>
              <p className="text-slate-400 mb-6 text-sm">
                You have the exam open in another tab. <br />
                <span className="font-semibold text-red-400">
                  Please close other tabs
                </span>{" "}
                to continue.
              </p>
              <button
                onClick={() => checkForOtherTabs()}
                className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors hover:cursor-pointer"
              >
                I have closed other tabs
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="relative w-full max-w-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden z-10 text-white">
        {/* Header */}
        <div className="relative p-6 border-b border-slate-800/80 bg-slate-950/40">
          <h1 className="text-2xl font-bold text-cyan-400 text-center">
            Terms and Conditions
          </h1>
          <p className="text-center text-sm text-slate-400 mt-1">
            Please review these rules before you begin.
          </p>
        </div>

        {/* Scrollable Content */}
        <div className="relative p-6 md:p-8 max-h-[60vh] overflow-y-auto [scrollbar-width:thin] text-slate-300">
          <div className="absolute inset-0 bg-[url('/Cortext_Logo.jpg')] bg-no-repeat bg-center bg-contain opacity-[0.015] pointer-events-none"></div>

          {/* Main Rules Content */}
          <div className="space-y-6 text-sm">
            {/* Section 1: Academic Integrity */}
            <div>
              <div className="flex items-center mb-2">
                <FaUserGraduate className="text-lg text-cyan-400 mr-3" />
                <h2 className="text-lg font-semibold text-slate-200">
                  1. Academic Integrity
                </h2>
              </div>
              <ul className="list-disc list-inside space-y-1.5 text-slate-400 pl-4">
                <li>
                  <strong>Own Work:</strong> You confirm all answers are your
                  own. No assistance from any person, AI tool, or other resource
                  is allowed.
                </li>
                <li>
                  <strong>Impersonation:</strong> You must be the registered
                  student. Impersonation will result in immediate
                  disqualification.
                </li>
                <li>
                  <strong>Confidentiality:</strong> Do not copy, screenshot, or
                  share any exam questions or answers.
                </li>
              </ul>
            </div>

            {/* Section 2: Prohibited Actions */}
            <div>
              <div className="flex items-center mb-2">
                <FaBan className="text-lg text-red-400 mr-3" />
                <h2 className="text-lg font-semibold text-slate-200">
                  2. Prohibited Actions
                </h2>
              </div>
              <ul className="list-disc list-inside space-y-1.5 text-slate-400 pl-4">
                <li>
                  <strong>No External Help:</strong> No communication with any
                  other person (in-person or electronic).
                </li>
                <li>
                  <strong>No Unauthorized Materials:</strong> Do not use
                  textbooks, notes, other websites, search engines, mobile
                  phones, or smartwatches.
                </li>
                <li>
                  <strong>No Navigation Away:</strong> Do not open other tabs or
                  applications. This will be flagged and may end your test.
                </li>
              </ul>
            </div>

            {/* Section 3: Technical Requirements */}
            <div>
              <div className="flex items-center mb-2">
                <FaLaptop className="text-lg text-cyan-400 mr-3" />
                <h2 className="text-lg font-semibold text-slate-200">
                  3. Technical & Environment
                </h2>
              </div>
              <ul className="list-disc list-inside space-y-1.5 text-slate-400 pl-4">
                <li>
                  <strong>Stable Connection:</strong> It is{" "}
                  <strong>your responsibility</strong> to have a stable internet
                  connection.
                </li>
                <li>
                  <strong>Timer:</strong> The exam auto-submits when the timer
                  hits zero, even if you are not finished.
                </li>
                <li>
                  <strong>Technical Issues:</strong> We are not responsible for
                  your hardware failures, network outages, or power loss.
                </li>
              </ul>
            </div>

            {/* Section 4: Consequences */}
            <div>
              <div className="flex items-center mb-2">
                <FaExclamationTriangle className="text-lg text-amber-500 mr-3" />
                <h2 className="text-lg font-semibold text-slate-200">
                  4. Consequence of Violation
                </h2>
              </div>
              <p className="text-slate-400 pl-4">
                Any violation will be flagged for review and may result in
                immediate test termination, a score of zero (0), and a formal
                report of academic misconduct.
              </p>
            </div>
          </div>
        </div>

        {/* Footer & Actions */}
        <div className="relative p-5 bg-slate-950/40 border-t border-slate-800/80 z-10">
          <div className="flex items-center mb-4">
            <input
              type="checkbox"
              id="agree-checkbox"
              checked={isChecked}
              onChange={() => setIsChecked(!isChecked)}
              className="h-4 w-4 text-cyan-500 rounded border-slate-700 bg-slate-900 focus:ring-cyan-500"
            />
            <label
              htmlFor="agree-checkbox"
              className="ml-3 text-sm font-medium text-slate-300"
            >
              I have read, understood, and agree to abide by all terms.
            </label>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <button
              onClick={handleDisagree}
              className="w-full sm:w-auto px-5 py-2 rounded-md bg-slate-800 hover:bg-slate-750 text-slate-300 font-medium hover:cursor-pointer transition-colors text-sm"
            >
              Disagree
            </button>
            <button
              onClick={handleAgree}
              disabled={!isChecked || isMultipleTabsOpen}
              className={`px-8 py-2.5 rounded-full font-semibold shadow-md transition-all duration-200 flex items-center justify-center gap-2 ${
                isChecked && !isMultipleTabsOpen
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white cursor-pointer"
                  : "bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed"
              }`}
            >
              <span>I Agree and Start</span>
              <BsArrowRight className="text-lg font-bold" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
