import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
// import { TEST_DATA } from "../Data/tests"; // No longer needed
import NavigationButtons from "../components/ExamPortalLayout/NavigationButtons";
import SkipModal from "../components/ExamPortalLayout/SkipModal";
import FinishModal from "../components/ExamPortalLayout/FinishModal";
// import ThankYou from "../components/ExamPortalLayout/ThankYou"; // No longer needed
import { IoTimerOutline } from "react-icons/io5";
import { BsFillSquareFill } from "react-icons/bs";

// Utility function to shuffle an array (Fisher-Yates algorithm)
const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export default function ExamPortalLayout({ refreshUserStatus }) {
  const { testId } = useParams();
  const navigate = useNavigate();

  // ... (All your existing states: questions, testTitle, isLoading, etc.) ...
  const [questions, setQuestions] = useState([]);
  const [testTitle, setTestTitle] = useState("Loading Test...");
  const [isLoading, setIsLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [statuses, setStatuses] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false); // We still use this to stop the timer
  const [isSkipModalOpen, setIsSkipModalOpen] = useState(false);

  // --- Load questions and test info from API ---
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const headers = {
        "Content-Type": "application/json",
      };

      try {
        const [testInfoRes, questionsRes] = await Promise.all([
          fetch("/api/tests", { headers, credentials: "include" }),
          fetch(`/api/questions/${testId}`, {
            headers,
            credentials: "include",
          }),
        ]);

        if (!testInfoRes.ok || !questionsRes.ok) {
          throw new Error("Failed to fetch test data");
        }

        const allTests = await testInfoRes.json();
        let questionData = await questionsRes.json(); // Use 'let' to reassign

        // Shuffle questions here
        questionData = shuffleArray(questionData);

        const testInfo = allTests.find((t) => t.testId === testId);

        if (questionData && questionData.length > 0 && testInfo) {
          setQuestions(questionData);
          setTestTitle(testInfo.title);
          setCurrentQuestionIndex(0);
          setStatuses(Array(questionData.length).fill("notVisited"));
          setAnswers(Array(questionData.length).fill(null));
          setIsSubmitted(false); // Reset submission status
          setTimeLeft(testInfo.durationMinutes * 60);
        } else {
          throw new Error("Test data or questions are invalid");
        }
      } catch (error) {
        console.error("Test not found or is empty:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [testId]);

  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);

  const handleFinish = () => {
    setIsFinishModalOpen(true);
  };

  const handleFinishConfirm = useCallback(async () => {
    // Stop multiple submissions
    if (isSubmitted) return;

    setIsSubmitted(true); // Set submitted flag immediately
    setIsFinishModalOpen(false);

    // Create the new payload format
    const answersPayload = questions.map((question, index) => ({
      questionId: question.id,
      answer: answers[index],
    }));

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Ensure cookies are sent
        body: JSON.stringify({
          testId: testId,
          answers: answersPayload,
        }),
      });

      if (!res.ok) {
        throw new Error("Submission failed");
      }

      const resultData = await res.json();
      // console.log("Test Result:", resultData);

      // Refresh user status before navigating back to the dashboard
      await refreshUserStatus();
      navigate("/dashboard");
    } catch (error) {
      console.error("Error submitting test:", error);
      setIsSubmitted(false); // Allow user to try again if submission fails
      alert("There was an error submitting your test. Please try again.");
    }
  }, [answers, testId, navigate, isSubmitted, refreshUserStatus, questions]);

  // --- Timer Logic ---
  useEffect(() => {
    if (isSubmitted || isLoading) return;

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          handleFinishConfirm(); // Auto-submit
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSubmitted, handleFinishConfirm, isLoading]);

  // ... (All other functions: formatTime, timerColor, updateStatus, etc.) ...
  // ... (They remain exactly the same as your provided code) ...

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const timerColor = useMemo(() => {
    if (timeLeft <= 5 * 60) return "text-red-600 animate-pulse";
    if (timeLeft <= 10 * 60) return "text-orange-500";
    return "text-green-600";
  }, [timeLeft]);

  const updateStatus = useCallback((index, newStatus) => {
    setStatuses((prevStatuses) => {
      if (prevStatuses.length === 0) return [];
      const newStatuses = [...prevStatuses];
      if (prevStatuses[index] === "answered" && newStatus === "visited") {
        return prevStatuses;
      }
      if (prevStatuses[index] === "skipped" && newStatus === "visited") {
        return prevStatuses;
      }
      newStatuses[index] = newStatus;
      return newStatuses;
    });
  }, []);

  useEffect(() => {
    if (questions.length > 0) {
      updateStatus(currentQuestionIndex, "visited");
    }
  }, [currentQuestionIndex, updateStatus, questions.length]);

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handlePaletteClick = (index) => {
    setCurrentQuestionIndex(index);
  };

  const handleSelectOption = (optionString) => {
    setAnswers((prevAnswers) => {
      const newAnswers = [...prevAnswers];
      newAnswers[currentQuestionIndex] = optionString;
      return newAnswers;
    });
    updateStatus(currentQuestionIndex, "answered");
  };

  const handleSkipClick = () => {
    setIsSkipModalOpen(true);
  };

  const handleSkipConfirm = () => {
    updateStatus(currentQuestionIndex, "skipped");
    setIsSkipModalOpen(false);
    handleNext();
  };

  const overviewStats = useMemo(() => {
    return {
      total: questions.length,
      answered: statuses.filter((s) => s === "answered").length,
      notAnswered: statuses.filter((s) => s === "visited").length,
      skipped: statuses.filter((s) => s === "skipped").length,
      notVisited: statuses.filter((s) => s === "notVisited").length,
      visited: statuses.filter((s) => s !== "notVisited").length,
    };
  }, [statuses, questions.length]);

  const getPaletteColor = (index) => {
    if (index === currentQuestionIndex)
      return "text-cyan-400 ring-1 ring-cyan-500 bg-cyan-950/40 border border-cyan-500/50";
    const status = statuses[index];
    if (status === "answered") return "bg-emerald-500/20 border border-emerald-500/30 text-emerald-400";
    if (status === "skipped") return "bg-amber-500/20 border border-amber-500/30 text-amber-400";
    if (status === "visited") return "bg-red-500/20 border border-red-500/30 text-red-400";
    return "bg-slate-900 border border-slate-800 text-slate-400 hover:bg-slate-800";
  };

  // --- RENDER STATES ---
  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-slate-950 flex justify-center items-center">
        <h2 className="text-2xl font-semibold text-cyan-400 animate-pulse">
          Loading Assessment...
        </h2>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen w-full bg-slate-950 flex flex-col justify-center items-center space-y-4">
        <h2 className="text-2xl font-semibold text-red-400">
          Error: Assessment could not be loaded.
        </h2>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-6 py-2 bg-slate-900 border border-slate-800 text-white rounded-lg hover:bg-slate-800"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <>
      <SkipModal
        isOpen={isSkipModalOpen}
        onClose={() => setIsSkipModalOpen(false)}
        onConfirm={handleSkipConfirm}
      />
      <FinishModal
        isOpen={isFinishModalOpen}
        onClose={() => setIsFinishModalOpen(false)}
        onConfirm={handleFinishConfirm}
      />
      <div className="min-h-screen w-full bg-[#051424] px-4 py-10 flex justify-center items-center relative">
        <div className="flex w-full max-w-7xl h-[85vh] rounded-2xl shadow-2xl overflow-hidden bg-slate-900 border border-slate-800/80 z-10">
          {/* ... Column 1: Overview ... */}
          <div className="w-[280px] min-h-full bg-slate-950/40 p-6 flex flex-col border-r border-slate-800">
            <h3 className="text-lg font-bold text-cyan-400 border-b border-slate-800 pb-3 mb-4">
              Overview
            </h3>
            <div className="space-y-4 text-sm">
              {/* Stats Items */}
              <div className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 shadow-inner">
                <span className="text-slate-400">Total Questions</span>
                <span className="font-bold text-white">
                  {overviewStats.total}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Visited</span>
                  <span className="font-semibold text-slate-200">
                    {overviewStats.visited}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Not Visited</span>
                  <span className="font-semibold text-slate-500">
                    {overviewStats.notVisited}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-emerald-400 font-medium">Answered</span>
                  <span className="font-bold text-emerald-400">
                    {overviewStats.answered}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-red-400 font-medium">Not Answered</span>
                  <span className="font-bold text-red-400">
                    {overviewStats.notAnswered}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-400 font-medium">Skipped</span>
                  <span className="font-bold text-amber-400">
                    {overviewStats.skipped}
                  </span>
                </div>
              </div>

              {/* === LEGEND === */}
              <div className="mt-auto pt-4 border-t border-slate-800">
                <div className="space-y-2">
                  {[
                    { label: "Answered", color: "text-emerald-500" },
                    { label: "Not Answered", color: "text-red-500" },
                    { label: "Skipped", color: "text-amber-500" },
                    { label: "Current", color: "text-cyan-400" },
                    { label: "Not Visited", color: "text-slate-700" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center">
                      <BsFillSquareFill
                        className={`w-3.5 h-3.5 mr-2 ${item.color}`}
                      />
                      <span className="text-xs text-slate-400">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ... Column 2: Main Test Area ... */}
          <div className="flex-1 p-8 flex flex-col border-x border-slate-800 overflow-y-auto bg-slate-900/60">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white">
                  {testTitle}
                </h2>
              </div>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 px-3 py-1 bg-slate-950/60 rounded-lg border border-slate-800">
                  <IoTimerOutline className={`w-6 h-6 ${timerColor === "text-red-600" ? "text-red-400" : "text-cyan-400"}`} />
                  <div>
                    <span className={`text-md font-bold ${timerColor === "text-red-600" ? "text-red-400" : "text-cyan-400"}`}>
                      {formatTime(timeLeft)}
                    </span>
                    <p className="text-[10px] uppercase text-slate-500 font-bold">
                      Time Left
                    </p>
                  </div>
                </div>
              </div>

              <div className="ml-5">
                <button
                  onClick={handleFinish}
                  className="px-6 py-2 rounded-full cursor-pointer bg-gradient-to-r from-cyan-500 to-blue-600 hover:shadow-lg hover:shadow-cyan-500/10 text-white text-sm font-semibold transition-all"
                >
                  Finish Test
                </button>
              </div>
            </div>

            <div className="relative flex-1 py-8">
              {/* Cortex Logo Watermark */}
              <div className="absolute inset-0 bg-[url('/Cortext_Logo.jpg')] bg-no-repeat bg-center bg-contain opacity-[0.015] pointer-events-none z-10"></div>

              <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
                Question {currentQuestionIndex + 1}
              </h4>
              <p className="text-lg font-medium text-slate-200 mb-8 leading-relaxed">
                {currentQuestion.text}
              </p>

              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <label
                    key={index}
                    className={`
                    flex items-center p-4 border rounded-xl cursor-pointer group
                    transition-all duration-200 hover:border-cyan-500/40 hover:bg-slate-800/40
                    ${
                      answers[currentQuestionIndex] === option
                        ? "border-cyan-500 bg-cyan-950/20 ring-1 ring-cyan-500"
                        : "border-slate-800 bg-slate-900"
                    }
                  `}
                  >
                    <div
                      className={`
                    w-5 h-5 rounded-full border flex items-center justify-center mr-4 transition-colors
                    ${
                      answers[currentQuestionIndex] === option
                        ? "border-cyan-400"
                        : "border-slate-700 group-hover:border-cyan-400/50"
                    }
                  `}
                    >
                      {answers[currentQuestionIndex] === option && (
                        <div className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                      )}
                    </div>

                    <input
                      type="radio"
                      name={`question-${currentQuestion.id}`}
                      className="hidden"
                      checked={answers[currentQuestionIndex] === option}
                      onChange={() => handleSelectOption(option)}
                    />
                    <span
                      className={`text-sm ${
                        answers[currentQuestionIndex] === option
                          ? "text-cyan-400 font-semibold"
                          : "text-slate-300"
                      }`}
                    >
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-auto pt-6 border-t border-slate-800">
              <NavigationButtons
                onNext={handleNext}
                onPrev={handlePrevious}
                onSkip={handleSkipClick}
                disablePrev={currentQuestionIndex === 0}
                disableNext={currentQuestionIndex === questions.length - 1}
              />
            </div>
          </div>

          {/* ... Column 3: Question Palette ... */}
          <div className="w-[200px] flex flex-col bg-slate-950/40 border-l border-slate-800">
            <h3 className="p-4 font-bold text-sm uppercase tracking-wide text-slate-500 border-b border-slate-800">
              Palette
            </h3>
            <div className="flex-1 overflow-y-auto p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="grid grid-cols-4 gap-2">
                {questions.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => handlePaletteClick(index)}
                    className={`
                    w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shadow-sm border
                    transition-all hover:scale-105 active:scale-95 cursor-pointer
                    ${getPaletteColor(index)} 
                  `}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-4 border-t border-slate-800 bg-slate-950/20">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                <span>Progress</span>
                <span className="text-cyan-400">
                  {Math.round(
                    (overviewStats.answered / questions.length) * 100
                  )}
                  %
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
                <div
                  className="bg-cyan-500 h-1.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      (overviewStats.answered / questions.length) * 100
                    }%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
