import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaMicrophone, FaVideo } from "react-icons/fa";
import { BsArrowRight } from "react-icons/bs";

export default function ExamPermissions({ setHasMediaAccess }) {
  const [audioGranted, setAudioGranted] = useState(false);
  const [videoGranted, setVideoGranted] = useState(false);
  const [currentVideoStream, setCurrentVideoStream] = useState(null);
  const [error, setError] = useState("");
  const { testId } = useParams();
  const navigate = useNavigate();

  const videoRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  // Request camera
  const requestVideoPermission = async () => {
    setError("");
    try {
      const camPerm = await navigator.permissions.query({ name: "camera" });
      if (camPerm.state === "denied") {
        setError("Camera access denied. Please enable it in browser settings.");
        setVideoGranted(false);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (stream) {
        setVideoGranted(true);
        setCurrentVideoStream(stream);
      }
    } catch (err) {
      console.error("Video permission error:", err);
      setError(`Camera access failed: ${err.name} – ${err.message}`);
      setVideoGranted(false);
    }
  };

  // Request microphone
  const requestAudioPermission = async () => {
    setError("");
    try {
      const micPerm = await navigator.permissions.query({ name: "microphone" });
      if (micPerm.state === "denied") {
        setError(
          "Microphone access denied. Please enable it in browser settings."
        );
        setAudioGranted(false);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      if (stream) {
        setAudioGranted(true);
        audioCtxRef.current = new (window.AudioContext ||
          window.webkitAudioContext)();
        const source = audioCtxRef.current.createMediaStreamSource(stream);
        analyserRef.current = audioCtxRef.current.createAnalyser();
        analyserRef.current.fftSize = 64;
        source.connect(analyserRef.current);
      }
    } catch (err) {
      console.error("Audio permission error:", err);
      setError(`Microphone access failed: ${err.name} – ${err.message}`);
      setAudioGranted(false);
    }
  };

  // Audio visualization
  const visualizeAudio = () => {
    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext("2d");
    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);
      canvasCtx.fillStyle = "#E0E7FF";
      canvasCtx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 1.5;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const barHeight = dataArray[i] / 2;
        canvasCtx.fillStyle = "#6366F1";
        canvasCtx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 1;
      }
    };
    draw();
  };

  const allPermissionsGranted = audioGranted && videoGranted;

  // Re-request both permissions before navigation
  const handleNext = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setVideoGranted(true);
      setAudioGranted(true);
      setCurrentVideoStream(stream);
      setHasMediaAccess(true);
      navigate(`/terms/${testId}`);
    } catch (err) {
      setError(
        "Permissions have changed. Please allow camera and microphone access in your browser and retry."
      );
      setAudioGranted(false);
      setVideoGranted(false);
    }
  };

  // Start visualization when audio granted
  useEffect(() => {
    if (audioGranted && canvasRef.current && analyserRef.current) {
      visualizeAudio();
    }
  }, [audioGranted]);

  // Bind video stream to <video>
  useEffect(() => {
    if (currentVideoStream && videoRef.current) {
      videoRef.current.srcObject = currentVideoStream;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => console.warn("⚠️ Autoplay blocked:", err));
      }
    }
  }, [currentVideoStream]);

  // Periodic permission check
  useEffect(() => {
    const checkPermissions = async () => {
      try {
        const camPerm = await navigator.permissions.query({ name: "camera" });
        const micPerm = await navigator.permissions.query({
          name: "microphone",
        });

        if (camPerm.state === "granted" && !videoGranted)
          await requestVideoPermission();
        if (camPerm.state === "denied" && videoGranted) setVideoGranted(false);

        if (micPerm.state === "granted" && !audioGranted)
          await requestAudioPermission();
        if (micPerm.state === "denied" && audioGranted) setAudioGranted(false);
      } catch (err) {
        console.error("Permission polling failed:", err);
      }
    };

    const interval = setInterval(checkPermissions, 2000);
    return () => clearInterval(interval);
  }, [audioGranted, videoGranted]);

  // Handle device plug/unplug
  useEffect(() => {
    const handleDeviceChange = () => {
      console.log("🔄 Devices changed, rechecking permissions...");
      requestVideoPermission();
      requestAudioPermission();
    };
    navigator.mediaDevices.addEventListener("devicechange", handleDeviceChange);
    return () => {
      navigator.mediaDevices.removeEventListener(
        "devicechange",
        handleDeviceChange
      );
    };
  }, []);

  // Cleanup on unmount
  // useEffect(() => {
  //   return () => {
  //     if (currentVideoStream)
  //       currentVideoStream.getTracks().forEach((track) => track.stop());

  //     if (animationRef.current) cancelAnimationFrame(animationRef.current);

  //     if (audioCtxRef.current) {
  //       if (analyserRef.current) analyserRef.current.disconnect();
  //       audioCtxRef.current.close().catch(console.error);
  //     }
  //   };
  // }, [currentVideoStream]);

  useEffect(() => {
    return () => {
      // Stop video stream
      if (currentVideoStream) {
        currentVideoStream.getTracks().forEach((track) => track.stop());
      }
      // Stop audio visualization
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      // Stop and close audio context safely
      if (audioCtxRef.current) {
        // Disconnect analyser
        if (analyserRef.current) analyserRef.current.disconnect();
        // Suspend the audio context first
        if (audioCtxRef.current.state === "running") {
          audioCtxRef.current.suspend().finally(() => {
            // Close context
            audioCtxRef.current.close().finally(() => {
              audioCtxRef.current = null;
            });
          });
        } else {
          audioCtxRef.current.close().finally(() => {
            audioCtxRef.current = null;
          });
        }
      }
      // Stop all microphone tracks if they exist
      if (audioCtxRef.current?.mediaStream) {
      audioCtxRef.current.mediaStream
          .getTracks()
          .forEach((track) => track.stop());
      }
    };
  }, [currentVideoStream]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#051424] py-10">
      <div className="max-w-5xl w-full mx-auto p-8 bg-slate-900 border border-slate-800/80 rounded-2xl shadow-2xl flex flex-col text-white">
        <h2 className="text-3xl font-extrabold text-center mb-4 text-cyan-400">
          Cortex Setup — Permission Setup
        </h2>
        <p className="text-slate-300 text-center mb-8">
          Please allow access to your <strong>Microphone</strong> and{" "}
          <strong>Camera</strong> for proctoring during the assessment.
        </p>

        <div className="flex flex-col md:flex-row justify-between gap-6 mb-8">
          {/* Audio Section */}
          <div className="flex-1 border border-slate-800 bg-slate-950/40 rounded-xl p-6 flex flex-col items-center">
            <FaMicrophone
              className={`text-4xl mb-3 ${
                audioGranted ? "text-emerald-400" : "text-slate-500"
              }`}
            />
            <h3 className="font-semibold text-lg text-slate-200 mb-2">
              Audio Permission
            </h3>
            <p className="text-sm text-slate-400 mb-6 text-center">
              Allow microphone access to monitor background noise during your
              assessment.
            </p>

            <button
              onClick={requestAudioPermission}
              disabled={audioGranted}
              className={`px-5 py-2.5 rounded-lg text-white font-semibold transition-all shadow-md cursor-pointer ${
                audioGranted
                  ? "bg-emerald-600/30 border border-emerald-500/30 text-emerald-400 cursor-not-allowed"
                  : "bg-cyan-600 hover:bg-cyan-700"
              }`}
            >
              {audioGranted
                ? "Microphone Access Granted"
                : "Allow Microphone Access"}
            </button>

            {audioGranted && (
              <canvas
                ref={canvasRef}
                width="200"
                height="60"
                className="mt-6 rounded border border-slate-800"
              ></canvas>
            )}
          </div>

          {/* Video Section */}
          <div className="flex-1 border border-slate-800 bg-slate-950/40 rounded-xl p-6 flex flex-col items-center">
            <FaVideo
              className={`text-4xl mb-3 ${
                videoGranted ? "text-emerald-400" : "text-slate-500"
              }`}
            />
            <h3 className="font-semibold text-lg text-slate-200 mb-2">
              Video Permission
            </h3>
            <p className="text-sm text-slate-400 mb-6 text-center">
              Allow camera access for identity verification and live monitoring.
            </p>

            <button
              onClick={requestVideoPermission}
              disabled={videoGranted}
              className={`px-5 py-2.5 mt-auto rounded-lg text-white font-semibold transition-all shadow-md cursor-pointer ${
                videoGranted
                  ? "bg-emerald-600/30 border border-emerald-500/30 text-emerald-400 cursor-not-allowed"
                  : "bg-cyan-600 hover:bg-cyan-700"
              }`}
            >
              {videoGranted ? "Camera Access Granted" : "Allow Camera Access"}
            </button>

            {videoGranted && currentVideoStream && (
              <video
                ref={(ref) => {
                  if (ref && currentVideoStream) {
                    ref.srcObject = currentVideoStream;
                    ref.play().catch((e) => console.log("Video play error:", e));
                  }
                }}
                muted
                style={{
                  width: "100%",
                  height: "200px",
                  backgroundColor: "black",
                  objectFit: "cover",
                }}
                className="mt-6 rounded border border-slate-800"
              />
            )}
          </div>
        </div>

        {/* ⚠️ Error Section */}
        {error && (
          <div className="mb-4 p-3 bg-red-950/30 text-red-400 border border-red-900/30 rounded text-center text-sm">
            {error}
          </div>
        )}
        {error && error.includes("denied") && (
          <p className="text-xs text-slate-500 mt-2 text-center">
            Please click the padlock icon in your browser’s address bar →{" "}
            <strong>Site settings</strong> → Reset permissions.
          </p>
        )}

        {/* ✅ Status */}
        {allPermissionsGranted && (
          <div className="mb-4 p-3 bg-emerald-950/30 border border-emerald-900/30 rounded text-emerald-400 text-center font-semibold text-sm">
            ✅ All permissions verified! You may proceed to the next step.
          </div>
        )}

        <div className="mt-auto border-t border-slate-800 pt-6 text-sm text-slate-400">
          <h4 className="font-semibold mb-2 text-slate-200">Instructions</h4>
          <ul className="list-disc pl-5 space-y-1 text-slate-400">
            <li>Ensure you are in a quiet and well-lit environment.</li>
            <li>Do not disable your camera or microphone during the assessment.</li>
            <li>
              If prompted again, please click <strong>“Allow”</strong> in your
              browser’s popup window.
            </li>
            <li>
              Permissions will only be used during the active assessment for
              monitoring purposes.
            </li>
          </ul>
        </div>

        <div className="flex justify-end my-6 ml-auto">
          <button
            onClick={handleNext}
            disabled={!allPermissionsGranted}
            className={`px-8 py-2.5 rounded-full text-white font-semibold shadow-md transition-all duration-250 flex items-center justify-center gap-2 ${
              allPermissionsGranted
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 cursor-pointer"
                : "bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed"
            }`}
          >
            <span>Next</span>
            <BsArrowRight className="text-lg font-bold" />
          </button>
        </div>
      </div>
    </div>
  );
}
