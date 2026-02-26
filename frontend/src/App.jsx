import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/authStore";
import { useSocketStore } from "./store/useSocketStore";
import { Loader } from "lucide-react";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProfilePage from "./pages/ProfilePage";
import StudentDashboard from "./pages/StudentDashboard";
import GrievanceForm from "./pages/GrievanceForm";
import Layout from "./components/Layout";
import OfficerDashboard from "./pages/OfficerDashboard";
import SingleGrievance from "./pages/SingleGrievance";
import PublicFeed from "./pages/PublicFeed";
import NetworkPage from "./pages/NetworkPage";
import MemePage from "./pages/MemePage";
import EventPage from "./pages/EventPage";
import AdminEventManagement from "./pages/AdminEventManagement";

function App() {
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();
  const { connect, disconnect } = useSocketStore();

  // Check session on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Connect / disconnect socket based on auth state
  useEffect(() => {
    if (authUser) {
      connect();
    } else {
      disconnect();
    }
  }, [authUser, connect, disconnect]);

  // Show loading spinner while checking auth
  if (isCheckingAuth) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="font-sans text-gray-900 antialiased dark:bg-gray-900 min-h-screen">
      <Routes>
        {/* PUBLIC ROUTE: Landing Page 
            Logic: If user is logged in, auto-redirect to /dashboard. 
            If not, show Landing Page.
        */}
        <Route
          path="/"
          element={
            !authUser ? (
              <LandingPage />
            ) : authUser.role === "alumni" ? (
              <Navigate to="/network" />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        {/* AUTH ROUTES: Redirect to /dashboard if already logged in */}
        <Route
          path="/login"
          element={!authUser ? <LoginPage /> : <Navigate to="/dashboard" />}
        />
        <Route
          path="/signup"
          element={!authUser ? <SignupPage /> : <Navigate to="/dashboard" />}
        />

        {/* PROTECTED ROUTE: Main Dashboard (Moved to /dashboard) */}
        <Route
          path="/dashboard"
          element={
            !authUser ? (
              <Navigate to="/login" />
            ) : authUser.role === "alumni" ? (
              <Navigate to="/network" />
            ) : (
              <Layout>
                {authUser.role === "student" ? (
                  <StudentDashboard />
                ) : (
                  <OfficerDashboard />
                )}
              </Layout>
            )
          }
        />

        {/* OTHER PROTECTED ROUTES */}
        <Route
          path="/submit-grievance"
          element={
            authUser ? (
              authUser.role === "alumni" ? (
                <Navigate to="/network" />
              ) : (
                <Layout>
                  <GrievanceForm />
                </Layout>
              )
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/grievance/:id"
          element={
            authUser ? (
              authUser.role === "alumni" ? (
                <Navigate to="/network" />
              ) : (
                <Layout>
                  <SingleGrievance />
                </Layout>
              )
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/feed"
          element={
            authUser ? (
              authUser.role === "alumni" ? (
                <Navigate to="/network" />
              ) : (
                <Layout>
                  <PublicFeed />
                </Layout>
              )
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Placeholder for Profile Page */}
        <Route
          path="/profile"
          element={
            authUser ? (
              <Layout>
                <ProfilePage />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Network / People Page */}
        <Route
          path="/network"
          element={
            authUser ? (
              <Layout>
                <NetworkPage />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Memes Page */}
        <Route
          path="/memes"
          element={
            authUser ? (
              <Layout>
                <MemePage />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Events Page */}
        <Route
          path="/events"
          element={
            authUser ? (
              authUser.role === "alumni" ? (
                <Navigate to="/network" />
              ) : (
                <Layout>
                  {authUser.role === "admin" ? (
                    <AdminEventManagement />
                  ) : (
                    <EventPage />
                  )}
                </Layout>
              )
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Chat is handled inline from the Network page — no separate /chat route */}
      </Routes>

      <Toaster position="top-center" reverseOrder={false} />
    </div>
  );
}

export default App;
