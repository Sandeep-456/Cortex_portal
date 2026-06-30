import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { FaSpinner } from "react-icons/fa";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { signInWithPopup } from "firebase/auth";

import { auth, googleProvider } from "../firebase";
import checklist from "../assets/checklist.lottie";
import { useAuth } from "../context/AuthContext.jsx";
import TopNavBar from "../components/TopNavBar";
import Footer from "../components/Footer";

export default function AuthPage() {
  const [msg, setMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setMsg("");

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();

      const apiUrl = "/api/auth/google";
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = "Google login failed. Please try again.";

        try {
          const errorData = JSON.parse(errorText);
          if (errorData && errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (_) {}
        throw new Error(errorMessage);
      }

      setMsg("Login successful!");
      await refreshUser();
      navigate("/photo-capture");
    } catch (err) {
      console.error("Authentication error:", err);
      setMsg(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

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

      <main className="flex-grow flex flex-col md:flex-row pt-20">
        {/* Left Side: Stylized Illustration */}
        <section className="hidden md:flex flex-1 items-center justify-center relative overflow-hidden px-12">
          <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-[100px]"></div>
          </div>
          <div className="relative z-10 w-full max-w-lg aspect-square flex items-center justify-center">
            <DotLottieReact
              src={checklist}
              loop
              autoplay
              className="w-160 h-100 opacity-80"
            />
          </div>
        </section>

        {/* Right Side: Login Card */}
        <section className="flex-grow md:flex-1 flex items-center justify-center p-6 md:p-12">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-[#122131]/45 border border-slate-800/80 backdrop-blur-md w-full max-w-md rounded-2xl p-8 md:p-10 flex flex-col items-center shadow-2xl hover:border-cyan-500/30 transition-all duration-300"
          >
            {/* Brand Header */}
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter mb-4 text-center">
              <span className="text-cyan-400">Cor</span><span className="text-white">tex</span>
            </h1>

            {/* Sub-header */}
            <p className="text-slate-400 text-center text-lg leading-relaxed mb-10 max-w-[280px]">
              Access the Secure Proctoring Assessment Portal
            </p>

            {/* Action Button */}
            <button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full bg-[#1c2b3c] hover:bg-[#273647] border border-cyan-400/20 hover:border-cyan-400/50 flex items-center justify-center gap-4 py-4 px-6 rounded-xl transition-all duration-300 group active:scale-[0.98] cursor-pointer shadow-[0_0_20px_rgba(0,242,255,0.05)] hover:shadow-[0_0_30px_rgba(0,242,255,0.2)]"
            >
              {isLoading ? (
                <FaSpinner className="animate-spin text-xl text-cyan-400" />
              ) : (
                <>
                  <FcGoogle className="text-2xl" />
                  <span className="text-white font-bold tracking-wide">Sign in with Google</span>
                </>
              )}
            </button>

            {/* Info Section */}
            <div className="mt-12 w-full flex flex-col gap-6">
              <div className="flex items-center gap-4 opacity-40">
                <div className="h-[1px] flex-grow bg-slate-700"></div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold">Encrypted Connection</span>
                <div className="h-[1px] flex-grow bg-slate-700"></div>
              </div>
              <div className="flex flex-col gap-2 items-center text-center">
                <span className="text-xs uppercase tracking-widest text-cyan-400/60 font-bold">
                  SECURE ACCESS WITH YOUR GOOGLE ACCOUNT
                </span>
                <p className="text-[10px] text-slate-500 max-w-[300px]">
                  By proceeding, you agree to the Cortex Institutional Security Guidelines and Data Privacy Protocols.
                </p>
                {msg && (
                  <p className="text-center text-sm text-red-400 mt-2 font-semibold">
                    {msg}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
