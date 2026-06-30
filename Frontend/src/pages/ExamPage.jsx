import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import useExamMonitor from "../hooks/useExamMonitor";
import useVoiceMonitor from "../hooks/useVoiceMonitor";
import ExamPortalLayout from "./ExamPortalLayout";
import { useAuth } from "../context/AuthContext.jsx";

// Warning types that should show the camera modal (persists until resolved)
const CAMERA_WARNING_TYPES = [
  "No Face",
  "Multiple Faces",
  "Face Mismatch",
  "Camera Covered (Dark)",
  "Camera Obstruction (Blur)",
];

const ExamPage = ({ refreshUserStatus }) => {
  const { testId } = useParams();
  const { user } = useAuth();
  const userId = user?.userId;

  const {
    webcamRef,
    warning: videoWarning,
    autoSubmit: videoAutoSubmit,
    faceStatus,
    activeIssue, // Persists until the issue resolves (face found, object removed)
  } = useExamMonitor({
    userId,
    testId,
    interval: 3000,
  });

  const { warning: voiceWarning, autoSubmit: voiceAutoSubmit } =
    useVoiceMonitor({ testId, userId });

  const [showTextWarning, setShowTextWarning] = useState(false);
  const [textWarningMessage, setTextWarningMessage] = useState("");
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [tabAutoSubmit, setTabAutoSubmit] = useState(false);
  const timeoutRef = useRef(null);

  // --- Voice warning handler ---
  useEffect(() => {
    if (voiceWarning) {
      const type = voiceWarning.type || voiceWarning;
      setTextWarningMessage(type);
      setShowTextWarning(true);
    }
  }, [voiceWarning]);

  // --- Tab / focus event handlers ---
  const handleVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      handleTabSwitch("You switched tabs or minimized the window!");
    }
  };

  useEffect(() => {
    if (videoAutoSubmit || voiceAutoSubmit || tabAutoSubmit) {
      console.log("Auto-submit triggered!");
    }
  }, [videoAutoSubmit, voiceAutoSubmit, tabAutoSubmit]);

  const handleBlur = () => {
    handleTabSwitch("You switched away from the exam tab!");
  };

  const handleTabSwitch = (message) => {
    setTextWarningMessage(message);
    setShowTextWarning(true);
    setTabSwitchCount((prev) => {
      const newCount = prev + 1;
      if (newCount >= 5) {
        // setTabAutoSubmit(true);
        return newCount;
      }
      return newCount;
    });
  };

  const handleRightClick = (e) => {
    e.preventDefault();
    setTextWarningMessage("Right-click is disabled during the exam!");
    setShowTextWarning(true);
  };

  const handlePrint = (e) => {
    e.preventDefault();
    setTextWarningMessage("Printing is disabled during the exam!");
    setShowTextWarning(true);
  };

  const handleFocus = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setShowTextWarning(false), 2000);
  };

  // ============================================================
  // ANTI-CHEAT: Block all dangerous keyboard shortcuts
  // ============================================================
  const handleAntiCheatKeydown = (e) => {
    // --- Block Developer Tools ---
    // F12
    if (e.key === "F12") {
      e.preventDefault();
      e.stopPropagation();
      setTextWarningMessage("Developer tools are disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // Ctrl+Shift+I (Inspect), Ctrl+Shift+J (Console), Ctrl+Shift+C (Element picker)
    if (e.ctrlKey && e.shiftKey && ["I", "i", "J", "j", "C", "c"].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      setTextWarningMessage("Developer tools are disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // Ctrl+U (View Source)
    if (e.ctrlKey && (e.key === "u" || e.key === "U")) {
      e.preventDefault();
      e.stopPropagation();
      setTextWarningMessage("Viewing page source is disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // --- Block Copy / Paste / Cut / Select All ---
    if (e.ctrlKey && ["c", "C", "v", "V", "x", "X", "a", "A"].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      setTextWarningMessage("Copy, Paste, Cut, and Select All are disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // --- Block Print ---
    if (e.ctrlKey && (e.key === "p" || e.key === "P")) {
      e.preventDefault();
      e.stopPropagation();
      handlePrint(e);
      return;
    }

    // --- Block Save Page ---
    if (e.ctrlKey && (e.key === "s" || e.key === "S")) {
      e.preventDefault();
      e.stopPropagation();
      setTextWarningMessage("Saving the page is disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // --- Block Tab Switching ---
    if (
      (e.ctrlKey && e.key === "Tab") ||
      (e.altKey && ["Tab", "ArrowLeft", "ArrowRight"].includes(e.key))
    ) {
      e.preventDefault();
      e.stopPropagation();
      handleTabSwitch("Tab switching using keyboard is not allowed!");
      return;
    }

    // --- Block Screenshot (PrintScreen) ---
    if (e.key === "PrintScreen") {
      e.preventDefault();
      e.stopPropagation();
      // Clear clipboard to prevent screenshot capture
      navigator.clipboard?.writeText("").catch(() => {});
      setTextWarningMessage("Screenshots are disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // --- Block Windows Key + PrintScreen (Win screenshot) ---
    if (e.metaKey && e.key === "PrintScreen") {
      e.preventDefault();
      e.stopPropagation();
      navigator.clipboard?.writeText("").catch(() => {});
      setTextWarningMessage("Screenshots are disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // --- Block F5 / Ctrl+R (Refresh) ---
    if (e.key === "F5" || (e.ctrlKey && (e.key === "r" || e.key === "R"))) {
      e.preventDefault();
      e.stopPropagation();
      setTextWarningMessage("Refreshing the page is disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // --- Block Ctrl+W (Close Tab) ---
    if (e.ctrlKey && (e.key === "w" || e.key === "W")) {
      e.preventDefault();
      e.stopPropagation();
      setTextWarningMessage("Closing the tab is disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // --- Block Ctrl+N (New Window) ---
    if (e.ctrlKey && (e.key === "n" || e.key === "N")) {
      e.preventDefault();
      e.stopPropagation();
      setTextWarningMessage("Opening new windows is disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // --- Block Ctrl+T (New Tab) ---
    if (e.ctrlKey && (e.key === "t" || e.key === "T")) {
      e.preventDefault();
      e.stopPropagation();
      setTextWarningMessage("Opening new tabs is disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // --- Block Ctrl+L / F6 (Address Bar) ---
    if ((e.ctrlKey && (e.key === "l" || e.key === "L")) || e.key === "F6") {
      e.preventDefault();
      e.stopPropagation();
      setTextWarningMessage("Accessing the address bar is disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // --- Block Ctrl+H (History) ---
    if (e.ctrlKey && (e.key === "h" || e.key === "H")) {
      e.preventDefault();
      e.stopPropagation();
      setTextWarningMessage("Browser history access is disabled during the exam!");
      setShowTextWarning(true);
      return;
    }

    // --- Block Ctrl+D (Bookmark) ---
    if (e.ctrlKey && (e.key === "d" || e.key === "D")) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    // --- Block Escape key (exit fullscreen) ---
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      // Re-enter fullscreen
      const elem = document.documentElement;
      if (!document.fullscreenElement && elem.requestFullscreen) {
        elem.requestFullscreen().catch(() => {});
      }
      setTextWarningMessage("You cannot exit fullscreen during the exam!");
      setShowTextWarning(true);
      return;
    }
  };

  // ============================================================
  // ANTI-CHEAT: Detect DevTools opening via window resize
  // ============================================================
  const devToolsCheckRef = useRef(null);

  useEffect(() => {
    // Monitor for DevTools opening via outer/inner dimension discrepancy
    const checkDevTools = () => {
      const widthThreshold = window.outerWidth - window.innerWidth > 160;
      const heightThreshold = window.outerHeight - window.innerHeight > 160;
      if (widthThreshold || heightThreshold) {
        setTextWarningMessage("Developer tools detected! Please close them immediately.");
        setShowTextWarning(true);
      }
    };

    devToolsCheckRef.current = setInterval(checkDevTools, 2000);

    return () => {
      if (devToolsCheckRef.current) clearInterval(devToolsCheckRef.current);
    };
  }, []);

  // ============================================================
  // MAIN EVENT LISTENER SETUP
  // ============================================================
  useEffect(() => {
    // Use capture phase to intercept shortcuts before the browser handles them
    document.addEventListener("keydown", handleAntiCheatKeydown, true);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("contextmenu", handleRightClick);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);

    // Lock browser back button
    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, "", window.location.href);
      setTextWarningMessage("Back navigation is disabled during the exam!");
      setShowTextWarning(true);
    };
    window.addEventListener("popstate", handlePopState);

    // Fullscreen prompt when exam starts
    const enterFullscreen = async () => {
      const elem = document.documentElement;
      if (elem.requestFullscreen) await elem.requestFullscreen().catch(() => {});
    };
    enterFullscreen();

    // Detect exiting fullscreen
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setTextWarningMessage("You exited fullscreen! Please return immediately.");
        setShowTextWarning(true);
        // Auto re-enter fullscreen
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
          setTimeout(() => elem.requestFullscreen().catch(() => {}), 500);
        }
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    // Prevent drag and drop
    const handleDragStart = (e) => e.preventDefault();
    document.addEventListener("dragstart", handleDragStart);

    // Prevent clipboard copy events
    const handleCopy = (e) => {
      e.preventDefault();
      setTextWarningMessage("Copying content is disabled during the exam!");
      setShowTextWarning(true);
    };
    document.addEventListener("copy", handleCopy);

    // Prevent paste events
    const handlePaste = (e) => {
      e.preventDefault();
      setTextWarningMessage("Pasting content is disabled during the exam!");
      setShowTextWarning(true);
    };
    document.addEventListener("paste", handlePaste);

    return () => {
      document.removeEventListener("keydown", handleAntiCheatKeydown, true);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("contextmenu", handleRightClick);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("dragstart", handleDragStart);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("paste", handlePaste);

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const closeTextWarning = () => {
    setShowTextWarning(false);
    setTextWarningMessage("");
  };

  // --- Helper: Get details for camera/face/object warnings ---
  const getCameraWarningDetails = (type) => {
    if (!type) return null;

    if (type === "No Face") {
      return {
        title: "⚠️ Face Not Detected",
        message: "Your face is not visible. Please position yourself in front of the camera.",
        color: "border-red-500",
      };
    }
    if (type === "Multiple Faces") {
      return {
        title: "⚠️ Multiple Faces Detected",
        message: "More than one person is visible. Only the registered student should be on screen.",
        color: "border-orange-500",
      };
    }
    if (type === "Face Mismatch") {
      return {
        title: "⚠️ Face Mismatch",
        message: "The detected face does not match the registered student. Please verify your identity.",
        color: "border-red-600",
      };
    }
    if (type === "Camera Covered (Dark)") {
      return {
        title: "📷 Camera Covered",
        message: "Your camera appears to be blocked or covered. Please uncover it immediately.",
        color: "border-yellow-500",
      };
    }
    if (type === "Camera Obstruction (Blur)") {
      return {
        title: "📷 Camera Obstructed",
        message: "Your camera lens appears to be smudged or obstructed. Please clean or adjust it.",
        color: "border-yellow-500",
      };
    }
    if (type.startsWith("Forbidden Object")) {
      const itemName = type.replace("Forbidden Object - ", "");
      return {
        title: `🚫 Forbidden Object Detected`,
        message: `A "${itemName}" has been detected in your camera frame. Please remove it immediately to continue.`,
        color: "border-red-500",
      };
    }
    return {
      title: "⚠️ Warning",
      message: type,
      color: "border-red-500",
    };
  };

  // Determine if camera modal should show
  const isCameraIssue = activeIssue != null;
  const cameraDetails = isCameraIssue ? getCameraWarningDetails(activeIssue) : null;

  return (
    <div
      className="w-full min-h-screen"
      style={{ userSelect: "none", WebkitUserSelect: "none" }}
    >
      <div className="relative">
        <ExamPortalLayout refreshUserStatus={refreshUserStatus} />

        {/* Hidden webcam — always active for AI processing, never visible to student */}
        <video
          ref={webcamRef}
          autoPlay
          muted
          playsInline
          style={{
            position: "fixed",
            top: "-9999px",
            left: "-9999px",
            width: "1px",
            height: "1px",
            opacity: 0,
            pointerEvents: "none",
          }}
        />
      </div>

      {/* ==========================================================
          CAMERA WARNING MODAL — Persists until issue resolves
          ========================================================== */}
      {isCameraIssue && cameraDetails && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-[9999]">
          <div
            className={`bg-gray-900 rounded-2xl shadow-2xl w-[440px] max-w-[90vw] overflow-hidden border-2 ${cameraDetails.color}`}
            style={{ animation: "fadeInScale 0.3s ease-out" }}
          >
            {/* Live webcam feed inside modal */}
            <div className="relative w-full bg-black flex items-center justify-center" style={{ height: "260px" }}>
              <video
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
                ref={(el) => {
                  if (el && webcamRef.current && webcamRef.current.srcObject) {
                    el.srcObject = webcamRef.current.srcObject;
                  }
                }}
                style={{ transform: "scaleX(-1)" }}
              />
              {/* Pulsing border overlay */}
              <div
                className={`absolute inset-0 border-4 ${cameraDetails.color} pointer-events-none`}
                style={{ animation: "pulse 1.5s ease-in-out infinite" }}
              />
            </div>

            {/* Warning content */}
            <div className="p-6 text-center">
              <h2 className="text-xl font-bold text-white mb-2">{cameraDetails.title}</h2>
              <p className="text-gray-300 text-sm mb-4 leading-relaxed">{cameraDetails.message}</p>

              {/* Status indicator */}
              <div className="flex items-center justify-center gap-2 mb-4">
                <div
                  className="w-3 h-3 rounded-full bg-red-500"
                  style={{ animation: "pulse 1s ease-in-out infinite" }}
                />
                <p className="text-gray-400 text-xs">
                  Waiting for issue to resolve... This will dismiss automatically.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================================
          TEXT WARNING MODAL — For non-camera warnings (tab switch, shortcuts, etc.)
          ========================================================== */}
      {showTextWarning && !isCameraIssue && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[9998]">
          <div
            className="bg-white p-6 rounded-lg shadow-lg w-80 text-center"
            style={{ animation: "fadeInScale 0.2s ease-out" }}
          >
            <h2 className="text-xl font-semibold mb-4 text-red-600">⚠️ Warning!</h2>
            <p className="text-lg mb-6 text-gray-800">{textWarningMessage}</p>
            <button
              onClick={closeTextWarning}
              className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* Auto-submit alert */}
      {(tabAutoSubmit || videoAutoSubmit || voiceAutoSubmit) && (
        <div className="mt-4 text-red-600 font-bold text-center">
          You have reached the maximum warnings. The exam will be submitted automatically!
        </div>
      )}

      {/* Inline CSS animations + anti-selection */}
      <style>{`
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.85); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        /* Disable all text selection and image dragging */
        body.exam-active * {
          -webkit-user-select: none !important;
          -moz-user-select: none !important;
          -ms-user-select: none !important;
          user-select: none !important;
          -webkit-user-drag: none !important;
        }
        /* Hide scrollbar during exam */
        body.exam-active::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default ExamPage;
