import { useState, useEffect, cloneElement } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  useLocation,
  useParams, // Import useParams
} from "react-router-dom";

import AuthPage from "./pages/AuthPage";
import PhotoCaptureMedia from "./pages/PhotoCaptureMedia";
import Dashboard from "./pages/Dashboard";
import StudentProfile from "./pages/StudentProfile";
import Help from "./pages/Help";
import TermsAndConditions from "./pages/TermsandConditions";
import ExamPortalLayout from "./pages/ExamPortalLayout";
import AllTestsCompleted from "./pages/AllTestsCompleted";

import ExamPermissions from "./pages/ExamPermissions";
import ExamPage from "./pages/ExamPage";
import Sidebar from "./components/Sidebar";

import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import useDeviceType from "./hooks/useDeviceType.js";
import DeviceBlocker from "./components/DeviceBlocker.jsx";

import "./App.css";

// 🧩 Reusable Route Guard Component
const RequireSteps = ({
  element,
  hasMediaAccess,
  isExamRoute = false,
  ...rest
}) => {
  const { user, isAuthenticated, loading } = useAuth();
  const { testId: routeTestId } = useParams(); // Get testId from URL for current route

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#051424]">
        <p className="text-cyan-400 text-lg animate-pulse">Loading application data...</p>
      </div>
    );

  // 1. Basic Auth Check
  if (!isAuthenticated) return <Navigate to="/auth" />;

  // 2. Photo Capture Check (Applies to ALL protected routes)
  if (!user?.isPhotoCaptured) return <Navigate to="/photo-capture" />;

  // 3. Media Access Check (Applies ONLY to exam-related routes)
  // If it's an exam route and media access is missing, go to exam permissions for THAT test
  if (isExamRoute && hasMediaAccess === false) {
    // routeTestId should always be present for isExamRoute=true paths that are dynamic
    return <Navigate to={`/exam-permissions/${routeTestId}`} />;
  }

  // If all checks pass, clone the element and pass the rest of the props
  return cloneElement(element, rest);
};

const AppContent = ({ hasMediaAccess, setHasMediaAccess }) => {
  const { user, isAuthenticated, loading, refreshUser, setUser } = useAuth();
  const location = useLocation();
  const showSidebar = ["/dashboard", "/profile", "/help"].includes(
    location.pathname
  );

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#051424]">
        <p className="text-cyan-400 text-lg animate-pulse">Loading application data...</p>
      </div>
    );

  return (
    <div className="flex min-h-[100dvh] bg-[#051424] text-white relative">
      {isAuthenticated && showSidebar && <Sidebar />}
      <main
        className={`flex-1 ${isAuthenticated && showSidebar ? "ml-64" : ""}`}
      >
        <Routes>
          {/* Default redirect */}
          <Route
            path="/"
            element={
              isAuthenticated ? (
                !user?.isPhotoCaptured ? (
                  <Navigate to="/photo-capture" />
                ) : (
                  <Navigate to="/dashboard" />
                )
              ) : (
                <Navigate to="/auth" />
              )
            }
          />

          {/* Auth Route */}
          <Route
            path="/auth"
            element={
              isAuthenticated ? <Navigate to="/dashboard" /> : <AuthPage />
            }
          />

          {/* Photo Capture */}
          <Route
            path="/photo-capture"
            element={
              !isAuthenticated ? (
                <Navigate to="/auth" />
              ) : (
                <PhotoCaptureMedia setUser={setUser} />
              )
            }
          />

          {/* 🧩 Exam Permissions */}
          <Route
            path="/exam-permissions/:testId" // This route still expects a testId
            element={
              !isAuthenticated ? (
                <Navigate to="/auth" />
              ) : !user?.isPhotoCaptured ? (
                <Navigate to="/photo-capture" />
              ) : (
                <ExamPermissions setHasMediaAccess={setHasMediaAccess} />
              )
            }
          />

          {/* Protected Routes (accessible only after full verification) */}
          <Route
            path="/dashboard"
            element={
              <RequireSteps
                element={<Dashboard userData={user} />}
                hasMediaAccess={hasMediaAccess}
                // isExamRoute defaults to false
              />
            }
          />
          <Route
            path="/terms/:testId"
            element={
              <RequireSteps
                element={<TermsAndConditions />}
                hasMediaAccess={hasMediaAccess}
                isExamRoute={true} // This is an exam-related route
              />
            }
          />
          <Route
            path="/test/:testId"
            element={
              <RequireSteps
                element={<ExamPage userData={user} />}
                hasMediaAccess={hasMediaAccess}
                refreshUserStatus={refreshUser}
                isExamRoute={true} // This is an exam-related route
              />
            }
          />
          <Route
            path="/completed"
            element={
              <RequireSteps
                element={<AllTestsCompleted />}
                hasMediaAccess={hasMediaAccess}
                // isExamRoute defaults to false
              />
            }
          />

          {/* New routes for Student Profile and Help */}
          <Route
            path="/profile"
            element={
              <RequireSteps
                element={<StudentProfile userData={user} />}
                hasMediaAccess={hasMediaAccess}
                // isExamRoute defaults to false
              />
            }
          />
          <Route
            path="/help"
            element={
              <RequireSteps
                element={<Help />}
                hasMediaAccess={hasMediaAccess}
                // isExamRoute defaults to false
              />
            }
          />

          {/* Fallback - if route doesn’t match */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  const [hasMediaAccess, setHasMediaAccess] = useState(false);
  const deviceType = useDeviceType();

  useEffect(() => {
    const checkMediaPermission = async () => {
      try {
        const camera = await navigator.permissions.query({ name: "camera" });
        const mic = await navigator.permissions.query({ name: "microphone" });

        const granted = camera.state === "granted" && mic.state === "granted";

        setHasMediaAccess(granted);
      } catch {
        // If query fails (e.g., not supported or user denied globally),
        // try to get stream directly to prompt for permissions.
        // This is a fallback to ensure we prompt.
        try {
          await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });
          setHasMediaAccess(true);
        } catch {
          // If even direct getUserMedia fails, set false
          setHasMediaAccess(false);
        }
      }
    };

    // Run permission check on mount
    checkMediaPermission();

    // Optionally re-check if permissions change, though query() provides more granular control
    // navigator.permissions.addEventListener('change', handlePermissionChange);
    // return () => navigator.permissions.removeEventListener('change', handlePermissionChange);
  }, []); // Empty dependency array means this runs once on mount

  if (deviceType !== "desktop") {
    return <DeviceBlocker />;
  }

  return (
    <Router>
      <AuthProvider>
        <AppContent
          hasMediaAccess={hasMediaAccess}
          setHasMediaAccess={setHasMediaAccess}
        />
      </AuthProvider>
    </Router>
  );
}

export default App;
