import { useEffect, useRef, useState, useCallback } from "react";

export default function useVoiceMonitor({ testId, userId }) {
  const [warning, setWarning] = useState(null);
  const [autoSubmit, setAutoSubmit] = useState(false);

  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const microphoneRef = useRef(null);
  const detectionIntervalRef = useRef(null);
  const detectionTimeoutRef = useRef(null);
  const lastWarningTimeRef = useRef({ speech: 0, loud: 0, multiple: 0 });
  const lastGlobalWarningTimeRef = useRef(0);

  const mediaStreamRef = useRef(null);
  const recognitionRef = useRef(null);

  // const sendWarningToBackend = useCallback(
  //   async (type) => {
  //     try {
  //       const res = await fetch("/api/test/voice-warning", {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         credentials: "include",
  //         body: JSON.stringify({ type, userId, testId }),
  //       });

  //       if (!res.ok) {
  //         console.warn("⚠️ Failed to send warning:", type);
  //         return;
  //       }

  //       const data = await res.json();
  //       // Auto submit if warnings exceed 20
  //       if (data.voiceWarningCount >= 20) {
  //         setAutoSubmit(true);
  //       }
  //     } catch (err) {
  //       console.error("Voice warning post failed:", err);
  //     }
  //   },
  //   [userId, testId]
  // );

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    let localStream = null;
    let fallbackInterval = null;
    let fallbackTimeout = null;

    if (SpeechRecognition) {
      console.log("🎙️ SpeechRecognition is supported. Using native speech detection.");
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        const now = Date.now();
        const WARNING_COOLDOWN = 15000; // 15s cooldown
        
        if (now - lastWarningTimeRef.current.speech > WARNING_COOLDOWN) {
          const resultIndex = event.resultIndex;
          const transcript = event.results[resultIndex][0].transcript.trim();
          console.log(`[Speech Detected]: "${transcript}"`);
          
          const warningType = "Speech Detected";
          setWarning({ type: warningType, timestamp: now });
          lastWarningTimeRef.current.speech = now;
        }
      };

      recognition.onerror = (event) => {
        console.warn("SpeechRecognition error:", event.error);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          const warningType = "Microphone Access Denied, please allow it";
          setWarning({ type: warningType, timestamp: Date.now() });
        }
      };

      recognition.onend = () => {
        // Auto restart speech recognition if it shuts down due to silence
        if (recognitionRef.current) {
          try {
            recognitionRef.current.start();
          } catch (e) {
            console.warn("SpeechRecognition restart failed:", e);
          }
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (e) {
        console.error("SpeechRecognition start error:", e);
      }
    } else {
      console.log("⚠️ SpeechRecognition not supported. Using fallback AudioContext RMS frequency detector.");
      
      const initAudio = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaStreamRef.current = stream;
          localStream = stream;

          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          audioContextRef.current = new AudioContextClass();

          microphoneRef.current = audioContextRef.current.createMediaStreamSource(stream);
          analyserRef.current = audioContextRef.current.createAnalyser();
          analyserRef.current.fftSize = 512;
          microphoneRef.current.connect(analyserRef.current);

          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

          const detectAudio = () => {
            if (!analyserRef.current || !audioContextRef.current) return;
            analyserRef.current.getByteFrequencyData(dataArray);

            const rms = Math.sqrt(
              dataArray.reduce((sum, val) => sum + val * val, 0) / dataArray.length
            );

            const WARNING_COOLDOWN = 30000;
            const now = Date.now();

            if (rms > 65 && now - lastWarningTimeRef.current.speech > WARNING_COOLDOWN) {
              setWarning({ type: "Speech Detected", timestamp: now });
              lastWarningTimeRef.current.speech = now;
            }

            if (rms > 200 && now - lastWarningTimeRef.current.loud > WARNING_COOLDOWN) {
              setWarning({ type: "Very Loud Noise Detected", timestamp: now });
              lastWarningTimeRef.current.loud = now;
            }
          };

          const startDetectionWindow = () => {
            if (!audioContextRef.current) return;
            if (audioContextRef.current.state === "suspended") {
              audioContextRef.current.resume();
            }
            fallbackInterval = setInterval(detectAudio, 500);
            fallbackTimeout = setTimeout(() => {
              clearInterval(fallbackInterval);
              fallbackInterval = null;
              if (audioContextRef.current && audioContextRef.current.state === "running") {
                audioContextRef.current.suspend();
              }
              setTimeout(startDetectionWindow, 10000);
            }, 10000);
          };

          setTimeout(startDetectionWindow, 10000);
        } catch (err) {
          console.error("Microphone access denied:", err);
          setWarning({ type: "Microphone Access Denied, please allow it", timestamp: Date.now() });
        }
      };

      initAudio();
    }

    // 🧹 Cleanup logic covering both SpeechRecognition and fallback audio context
    return () => {
      console.log("🔇 Cleaning up voice monitor...");

      // 1. Stop SpeechRecognition
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.warn("Error stopping SpeechRecognition:", e);
        }
        recognitionRef.current = null;
      }

      // 2. Stop Fallback timers
      if (fallbackInterval) {
        clearInterval(fallbackInterval);
        fallbackInterval = null;
      }
      if (fallbackTimeout) {
        clearTimeout(fallbackTimeout);
        fallbackTimeout = null;
      }

      // 3. Disconnect Audio Node refs
      try {
        if (microphoneRef.current) {
          microphoneRef.current.disconnect();
          microphoneRef.current = null;
        }
        if (analyserRef.current) {
          analyserRef.current.disconnect();
          analyserRef.current = null;
        }
      } catch (err) {
        console.warn("Audio node cleanup error:", err);
      }

      // 4. Stop local microphone stream tracks
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }

      // 5. Close AudioContext
      if (audioContextRef.current) {
        try {
          if (audioContextRef.current.state !== "closed") {
            audioContextRef.current.close().catch(console.error);
          }
        } catch (err) {
          console.warn("AudioContext close failed:", err);
        }
        audioContextRef.current = null;
      }

      console.log("✅ Voice monitor cleanup complete");
    };
  }, [testId, userId]);

  return { warning, autoSubmit };
}
