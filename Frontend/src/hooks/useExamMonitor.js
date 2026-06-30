import { useEffect, useRef, useState, useCallback } from "react";
import * as faceapi from "face-api.js";
import * as vision from "@mediapipe/tasks-vision";
import { useUserProfilePhoto } from "./useUserProfilePhoto";

const { FilesetResolver, ObjectDetector } = vision;

export default function useExamMonitor({ testId, userId, interval = 10000 }) {
  const webcamRef = useRef(null);
  const [warning, setWarning] = useState(null);
  const [autoSubmit, setAutoSubmit] = useState(false);
  const [modelsInitialized, setModelsInitialized] = useState(false);
  const [faceStatus, setFaceStatus] = useState("hidden");
  const [activeIssue, setActiveIssue] = useState(null); // Persists until resolved

  const { photo: referencePhoto } = useUserProfilePhoto();

  // face-api.js stores models globally, so we only need refs for:
  const objectDetectorRef = useRef(null); // MediaPipe ObjectDetector (kept for forbidden items)
  const referenceDescriptorRef = useRef(null); // 128-d Float32Array face descriptor
  const canvasRef = useRef(document.createElement("canvas"));
  const faceapiModelsLoadedRef = useRef(false);

  // --- Frame quality metrics (blur/darkness check) — UNCHANGED ---
  const getFrameMetrics = useCallback((video) => {
    if (!video.videoWidth || !video.videoHeight) {
      return null;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const { data, width, height } = frame;

    // 1. Calculate Brightness
    const avgBrightness =
      data.reduce((sum, v, i) => (i % 4 === 0 ? sum + v : sum), 0) /
      (data.length / 4);

    // 2. Calculate Sharpness (Downsampled by stepping by 8 to save CPU and UI lag)
    let total = 0;
    let count = 0;

    for (let y = 0; y < height; y += 8) {
      for (let x = 0; x < width - 8; x += 8) {
        const idx = (y * width + x) * 4;
        const idxNext = (y * width + (x + 8)) * 4;

        const lum1 =
          0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        const lum2 =
          0.299 * data[idxNext] +
          0.587 * data[idxNext + 1] +
          0.114 * data[idxNext + 2];

        total += Math.abs(lum1 - lum2);
        count++;
      }
    }

    const sharpness = total / count;

    return { brightness: avgBrightness, sharpness };
  }, []);

  // --- Warning sender — UNCHANGED ---
  const sendWarningToBackend = useCallback(
    async (type) => {
      try {
        const res = await fetch("/api/test/warning", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ type, userId, testId }),
        });

        const data = await res.json();
        setWarning({ type, timestamp: new Date() });
        // setAutoSubmit(data.warningCount >= 10);
      } catch (err) {
        console.error("Warning post failed:", err);
      }
    },
    [userId, testId]
  );

  // --- UPGRADED: Frame capture using face-api.js for face matching ---
  const captureFrame = useCallback(async () => {
    if (!webcamRef.current) return;
    const video = webcamRef.current;

    if (video.readyState < 2) return;

    // 1. Get frame quality metrics (blur/darkness)
    const metrics = getFrameMetrics(video);

    if (!metrics) {
      console.warn("Video not ready yet — skipping frame");
      return;
    }

    // 2. Check for Darkness (Cloth covering camera)
    if (metrics.brightness < 10) {
      console.warn("Frame is too dark - Camera Likely Covered");
      sendWarningToBackend("Camera Covered (Dark)");
      setFaceStatus("red");
      setActiveIssue("Camera Covered (Dark)");
      return;
    }

    // 3. Check for Blur (Hand on lens)
    if (metrics.sharpness < 0.15) {
      console.warn("Frame is too blurry - Camera Likely Obstructed");
      sendWarningToBackend("Camera Obstruction (Blur)");
      setFaceStatus("red");
      setActiveIssue("Camera Obstruction (Blur)");
      return;
    }

    // --- face-api.js face detection & matching ---
    let warningType = null;
    let hasFaceIssue = false;
    let hasObjectIssue = false;

    try {
      // Detect ALL faces in the frame (for count checking)
      const allDetections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }));

      if (allDetections.length === 0) {
        warningType = "No Face";
        hasFaceIssue = true;
      } else if (allDetections.length > 1) {
        warningType = "Multiple Faces";
        hasFaceIssue = true;
      } else if (referenceDescriptorRef.current) {
        // Exactly 1 face detected — now get its descriptor for matching
        const singleDetection = await faceapi
          .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
          .withFaceLandmarks()
          .withFaceDescriptor();

        if (singleDetection) {
          const liveDescriptor = singleDetection.descriptor;
          const distance = faceapi.euclideanDistance(
            referenceDescriptorRef.current,
            liveDescriptor
          );
          console.log(`Face match distance: ${distance.toFixed(3)}`);

          if (distance > 0.55) {
            warningType = "Face Mismatch";
            hasFaceIssue = true;
          }
        } else {
          console.warn("Could not extract face descriptor from live frame");
        }
      }
    } catch (err) {
      console.error("face-api.js detection error:", err);
    }

    // --- MediaPipe Object Detection ---
    const currentObjectDetector = objectDetectorRef.current;
    if (currentObjectDetector) {
      try {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageSrc = canvas.toDataURL("image/jpeg");
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = imageSrc;
        await new Promise((resolve) => (img.onload = resolve));

        const objects = await currentObjectDetector.detect(img);
        const forbiddenItems = ["cell phone", "book", "laptop"];
        const foundItem = objects.detections.find((d) =>
          forbiddenItems.includes(d.categories[0].categoryName.toLowerCase())
        );
        if (foundItem) {
          const itemName = foundItem.categories[0].categoryName;
          warningType = `Forbidden Object - ${itemName}`;
          hasObjectIssue = true;
        }
      } catch (err) {
        console.error("Object detection error:", err);
      }
    }

    if (warningType) sendWarningToBackend(warningType);

    // --- Update activeIssue: persists until resolved ---
    if (hasFaceIssue || hasObjectIssue) {
      setFaceStatus("red");
      setActiveIssue(warningType);
    } else {
      // Everything is clear — dismiss the modal
      setFaceStatus("green");
      setActiveIssue(null);
      setTimeout(() => {
        setFaceStatus((current) => (current === "green" ? "hidden" : current));
      }, 2000);
    }
  }, [getFrameMetrics, sendWarningToBackend]);

  // --- Monitoring interval — UNCHANGED ---
  const startMonitoring = useCallback(() => {
    if (!webcamRef.current) return;
    let intervalId;

    console.log("video monitoring");

    intervalId = setInterval(() => {
      if (faceapiModelsLoadedRef.current) {
        captureFrame();
      }
    }, interval);

    return () => clearInterval(intervalId);
  }, [interval, captureFrame]);

  // --- Webcam setup — UNCHANGED ---
  useEffect(() => {
    let localStream;
    let monitoringCleanup;

    const setupWebcamAndMonitoring = async () => {
      if (!modelsInitialized) return;

      try {
        localStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

        if (webcamRef.current) {
          webcamRef.current.srcObject = localStream;

          await new Promise((resolve) => {
            webcamRef.current.onloadedmetadata = () => {
              webcamRef.current.play().then(resolve).catch(console.error);
            };
          });

          console.log(
            "Webcam started:",
            webcamRef.current.videoWidth,
            webcamRef.current.videoHeight
          );
          console.log("Webcam ready — starting monitoring");
          monitoringCleanup = startMonitoring();
        }
      } catch (err) {
        if (
          err.name === "NotAllowedError" ||
          err.name === "PermissionDeniedError"
        ) {
          console.error("Webcam access denied:", err);
          sendWarningToBackend("Webcam Access Denied");
        } else {
          console.warn("Webcam temporary error:", err);
        }
      }
    };

    setupWebcamAndMonitoring();

    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
      if (monitoringCleanup) {
        monitoringCleanup();
      }
    };
  }, [modelsInitialized, startMonitoring, sendWarningToBackend]);

  // --- UPGRADED: Model initialization using face-api.js + MediaPipe ObjectDetector ---
  useEffect(() => {
    const initModels = async () => {
      try {
        // 1. Load face-api.js models from /models/ directory
        const MODEL_URL = "/models";
        console.log("Loading face-api.js models...");

        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);

        console.log("✅ face-api.js models loaded successfully.");
        faceapiModelsLoadedRef.current = true;

        // 2. Load MediaPipe ObjectDetector (kept for forbidden item scanning)
        const visionFileset = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );

        const od = await ObjectDetector.createFromOptions(visionFileset, {
          baseOptions: {
            modelAssetPath: "/models/mediapipe/efficientdet_lite0_uint8.tflite",
          },
          runningMode: "IMAGE",
          scoreThreshold: 0.5,
        });

        objectDetectorRef.current = od;
        console.log("✅ MediaPipe ObjectDetector loaded.");

        // 3. Create reference face descriptor from profile photo
        if (referencePhoto) {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.src = referencePhoto;
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = (err) => {
              console.error("Failed to load reference image:", err);
              reject(err);
            };
          });

          const detection = await faceapi
            .detectSingleFace(img, new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.5 }))
            .withFaceLandmarks()
            .withFaceDescriptor();

          if (detection) {
            referenceDescriptorRef.current = detection.descriptor;
            console.log("✅ Reference face descriptor created successfully (128-d vector).");
          } else {
            console.error("❌ Could not detect a face in the reference photo.");
          }
        } else {
          console.log("Reference photo not available yet, but models are initialized.");
        }

        setModelsInitialized(true);
      } catch (err) {
        console.error("Error initializing models or reference photo:", err);
      }
    };

    initModels();

    return () => {
      objectDetectorRef.current?.close();
      faceapiModelsLoadedRef.current = false;
      setModelsInitialized(false);
    };
  }, [referencePhoto]);

  return { webcamRef, warning, autoSubmit, faceStatus, activeIssue };
}
