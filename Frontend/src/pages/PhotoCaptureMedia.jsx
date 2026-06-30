import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Webcam from "react-webcam";
import * as vision from "@mediapipe/tasks-vision";
import { Button } from "primereact/button";
import { useNavigate } from "react-router-dom";

import { getUserStatus } from "../api/authService";
import { useAuth } from "../context/AuthContext.jsx";
import TopNavBar from "../components/TopNavBar";
import Footer from "../components/Footer";

const { FilesetResolver, FaceDetector, ObjectDetector } = vision;

export default function PhotoCaptureMedia() {
  const webcamRef = useRef(null);
  const [status, setStatus] = useState("loading");
  const [msg, setMsg] = useState("Loading camera...");
  const [capturedImg, setCapturedImg] = useState(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [faceDetector, setFaceDetector] = useState(null);
  const [objectDetector, setObjectDetector] = useState(null);
  const [isBlurry, setIsBlurry] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuth();

  // --- Load MediaPipe Models ---
  useEffect(() => {
    const loadModels = async () => {
      const visionFileset = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
      );

      const fd = await FaceDetector.createFromOptions(visionFileset, {
        baseOptions: {
          modelAssetPath: "/models/mediapipe/blaze_face_short_range.tflite",
          delegate: "GPU",
        },
        runningMode: "IMAGE",
      });

      const od = await ObjectDetector.createFromOptions(visionFileset, {
        baseOptions: {
          modelAssetPath: "/models/mediapipe/efficientdet_lite0_uint8.tflite",
        },
        runningMode: "IMAGE",
        scoreThreshold: 0.5,
      });

      setFaceDetector(fd);
      setObjectDetector(od);
      setModelsLoaded(true);
      setStatus("ready");
      setMsg("Camera ready. Center your face in the frame.");
    };

    loadModels();
  }, []);

  // --- Monitoring Loop ---
  useEffect(() => {
    if (!modelsLoaded || !faceDetector || !objectDetector) return;

    const interval = setInterval(async () => {
      const video = webcamRef.current?.video;
      if (!video) return;

      const imageSrc = webcamRef.current.getScreenshot();
      if (!imageSrc) return;

      const img = new Image();
      img.src = imageSrc;
      await new Promise((resolve) => (img.onload = resolve));

      // ---- Blur Detection ----
      const isSharp = checkImageSharpness(img);
      setIsBlurry(!isSharp);
      if (!isSharp) {
        setStatus("blurry");
        setMsg("❌ Image is too blurry. Please hold still.");
        return;
      }

      // ---- Face Detection ----
      const faces = await faceDetector.detect(img);
      if (!faces || faces.detections.length === 0) {
        setStatus("no-face");
        setMsg("❌ No face detected. Please face the camera.");
      } else if (faces.detections.length > 1) {
        setStatus("multiple-faces");
        setMsg("⚠️ Multiple faces detected. Only one person is allowed.");
      } else {
        setStatus("good");
        setMsg("✅ Face detected and lighting is good.");
      }

      // ---- Object Detection ----
      const objects = await objectDetector.detect(img);
      const forbidden = objects.detections.some((d) =>
        ["cell phone", "laptop", "book"].includes(
          d.categories[0].categoryName.toLowerCase()
        )
      );

      if (forbidden) {
        setStatus("forbidden-object");
        setMsg("❌ Forbidden object detected in frame!");
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [modelsLoaded, faceDetector, objectDetector]);

  // --- Image Sharpness Check ---
  const checkImageSharpness = (img) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = 100;
    canvas.height = 100;
    ctx.drawImage(img, 0, 0, 100, 100);
    const imageData = ctx.getImageData(0, 0, 100, 100);
    const data = imageData.data;

    let totalDiff = 0;
    for (let i = 0; i < data.length - 4; i += 4) {
      const gray1 = (data[i] + data[i + 1] + data[i + 2]) / 3;
      const gray2 = (data[i + 4] + data[i + 5] + data[i + 6]) / 3;
      totalDiff += Math.abs(gray1 - gray2);
    }
    const avgDiff = totalDiff / (data.length / 4);
    return avgDiff > 5;
  };

  // --- Photo Capture ---
  const capture = () => {
    if (status === "good" && !isBlurry) {
      const imageSrc = webcamRef.current.getScreenshot();
      setCapturedImg(imageSrc);
    }
  };

  // --- Upload Photo ---
  const uploadPhoto = async () => {
    if (!capturedImg) return;
    try {
      const response = await fetch("/api/auth/upload-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo: capturedImg }),
      });
      if (!response.ok) throw new Error("Failed to upload photo");

      setIsSubmitted(true);
      setMsg("✅ Registration photo uploaded successfully!");
    } catch (err) {
      console.error(err);
      setMsg("❌ Error uploading photo. Please try again.");
    }
  };

  // --- Route Handlers ---
  const handleNext = async () => {
    try {
      const user = await getUserStatus();
      setUser(user);
      navigate("/dashboard");
    } catch (err) {
      console.error("Error refreshing status:", err);
      navigate("/dashboard");
    }
  };

  const handleCaptureAgain = () => {
    setCapturedImg(null);
    setIsBlurry(false);
    setIsSubmitted(false);
  };

  // --- UI ---
  return (
    <div className="min-h-screen text-white overflow-hidden flex flex-col relative bg-[#051424]">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none -z-10 bg-[#051424]">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(#00f2ff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        ></div>
        <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-cyan-500/10 blur-[150px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-1/4 h-1/4 bg-purple-500/10 blur-[120px] rounded-full -translate-x-1/2 translate-y-1/2"></div>
      </div>

      <TopNavBar />

      <main className="flex-grow flex flex-col md:flex-row pt-24 pb-12 items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#122131]/45 border border-slate-800/80 backdrop-blur-md flex flex-col md:flex-row items-center justify-around shadow-2xl rounded-2xl p-8 md:p-10 w-full max-w-7xl text-white gap-8"
        >
          {/* Left Panel: Photo Guidelines Card */}
          <div className="md:w-1/3 bg-slate-900/40 p-6 rounded-xl border border-slate-800/85 backdrop-blur-md space-y-4">
            <h2 className="text-3xl font-bold text-cyan-400 mb-4">
              Photo Capture Guidelines
            </h2>
            <ul className="text-sm space-y-3 text-slate-350">
              <li className="flex items-center gap-3">
                <span className="text-cyan-400">⚡</span>
                Ensure your face is clearly visible and centered.
              </li>
              <li className="flex items-center gap-3">
                <span className="text-cyan-400">⚡</span>
                Use a well-lit area (avoid shadows).
              </li>
              <li className="flex items-center gap-3">
                <span className="text-cyan-400">⚡</span>
                Remove sunglasses or masks.
              </li>
              <li className="flex items-center gap-3">
                <span className="text-cyan-400">⚡</span>
                Keep your background simple and clean.
              </li>
              <li className="flex items-center gap-3">
                <span className="text-cyan-400">⚡</span>
                Look straight into the camera.
              </li>
            </ul>
          </div>

          {/* Right Panel: Webcam Card */}
          <div className="relative flex flex-col items-center md:w-1/2 bg-slate-900/40 p-6 rounded-xl border border-slate-800/85 backdrop-blur-md w-full">
            {!isSubmitted ? (
              <>
                {!capturedImg ? (
                  <>
                    <div
                      className={`border-4 rounded-xl overflow-hidden shadow-2xl transition-all duration-300 ${
                        status === "good"
                          ? "border-emerald-500 shadow-emerald-500/10"
                          : "border-red-500 shadow-red-500/10"
                      }`}
                    >
                      <Webcam
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        width={400}
                        height={300}
                        mirrored={true}
                        className="w-full object-cover"
                      />
                    </div>
                    <div className="text-center mt-4">
                      <p
                        className={`font-semibold text-lg ${
                          status === "good" ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        {msg}
                      </p>
                    </div>
                    <Button
                      label="Capture Photo"
                      onClick={capture}
                      className={`mt-5 py-3 px-8 font-bold tracking-wider rounded-xl cursor-pointer transition-all duration-300 ${
                        status === "good" && !isBlurry
                          ? "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-lg shadow-emerald-500/20"
                          : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
                      }`}
                      disabled={status !== "good" || isBlurry}
                    />
                  </>
                ) : (
                  <div className="flex flex-col items-center">
                    <img
                      src={capturedImg}
                      alt="Captured"
                      className="border-4 border-emerald-500 rounded-lg w-80 h-60 object-cover shadow-2xl"
                    />
                    <div className="mt-6 flex gap-4">
                      <Button
                        label="Capture Again"
                        onClick={handleCaptureAgain}
                        className="px-6 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 cursor-pointer"
                      />
                      <Button
                        label="Submit"
                        onClick={uploadPhoto}
                        className="px-8 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold cursor-pointer"
                        disabled={isBlurry}
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center">
                <img
                  src={capturedImg}
                  alt="Uploaded"
                  className="border-4 border-cyan-500 rounded-lg w-80 h-60 object-cover shadow-2xl"
                />
                <p className="text-emerald-400 font-semibold mt-4 text-center">{msg}</p>
                <Button
                  label="Next"
                  onClick={handleNext}
                  className="mt-6 px-10 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-lg cursor-pointer"
                />
              </div>
            )}
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
