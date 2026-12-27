import { Link, Navigate, Routes, Route } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import ProtectedRoute from "../components/common/ProtectedRoute";

import Home from "../pages/public/Home";
import About from "../pages/public/About";
import AlumniDirectory from "../pages/public/AlumniDirectory";
import SuccessStories from "../pages/public/SuccessStories";
import Events from "../pages/public/Events";
import Jobs from "../pages/public/Jobs";
import Contact from "../pages/public/Contact";
import AlumniProfile from "../pages/public/AlumniProfile";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";

import MyProfile from "../pages/alumni/MyProfile";
import StudentOverview from "../pages/dashboard/student/StudentOverview";
import StudentCareerPage from "../pages/dashboard/student/StudentCareerPage";
import StudentMentorshipPage from "../pages/dashboard/student/StudentMentorshipPage";
import StudentAiGuidePage from "../pages/dashboard/student/StudentAiGuidePage";
import AlumniOverview from "../pages/dashboard/alumni/AlumniOverview";
import AlumniMentorshipInboxPage from "../pages/dashboard/alumni/AlumniMentorshipInboxPage";
import MentorshipWorkspacePage from "../pages/dashboard/MentorshipWorkspacePage";
import AdminOverview from "../pages/dashboard/admin/AdminOverview";
import AdminVerifications from "../pages/dashboard/admin/AdminVerifications";
import AdminAnalytics from "../pages/dashboard/admin/AdminAnalytics";
import AdminModeration from "../pages/dashboard/admin/AdminModeration";
import AdminAuditLog from "../pages/dashboard/admin/AdminAuditLog";
import FacultyOverview from "../pages/dashboard/faculty/FacultyOverview";
import FacultyOversightPage from "../pages/dashboard/faculty/FacultyOversightPage";

function NotFound() {
  return (
    <PublicLayout>
      <section className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <h1 className="text-5xl font-bold text-blue-800">404</h1>
        <p className="mt-4 text-slate-600">
          The page you're looking for could not be found.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Back to Home
        </Link>
      </section>
    </PublicLayout>
  );
}

function PublicPage({ children }) {
  return <PublicLayout>{children}</PublicLayout>;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<PublicPage><Home /></PublicPage>} />
      <Route path="/about" element={<PublicPage><About /></PublicPage>} />
      <Route path="/alumni" element={<PublicPage><AlumniDirectory /></PublicPage>} />
      <Route path="/stories" element={<PublicPage><SuccessStories /></PublicPage>} />
      <Route path="/events" element={<PublicPage><Events /></PublicPage>} />
      <Route path="/jobs" element={<PublicPage><Jobs /></PublicPage>} />
      <Route path="/contact" element={<PublicPage><Contact /></PublicPage>} />
      <Route path="/alumni-directory" element={<Navigate to="/alumni" replace />} />
      <Route path="/alumni/:id" element={<AlumniProfile />} />

      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected profile */}
      <Route
        path="/my-profile"
        element={
          <ProtectedRoute allowedRoles={["ALUMNI"]}>
            <MyProfile />
          </ProtectedRoute>
        }
      />

      {/* Role portals */}
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRoles={["STUDENT"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentOverview />} />
        <Route path="career" element={<StudentCareerPage />} />
        <Route path="mentorship" element={<StudentMentorshipPage />} />
        <Route path="mentorship/:id" element={<MentorshipWorkspacePage />} />
        <Route path="ai-guide" element={<StudentAiGuidePage />} />
      </Route>

      <Route
        path="/alumni/dashboard"
        element={
          <ProtectedRoute allowedRoles={["ALUMNI"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AlumniOverview />} />
        <Route path="mentorship" element={<AlumniMentorshipInboxPage />} />
        <Route path="mentorship/:id" element={<MentorshipWorkspacePage />} />
      </Route>

      <Route
        path="/faculty/dashboard"
        element={
          <ProtectedRoute allowedRoles={["FACULTY"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<FacultyOverview />} />
        <Route path="oversight" element={<FacultyOversightPage />} />
      </Route>

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="verifications" element={<AdminVerifications />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="moderation" element={<AdminModeration />} />
        <Route path="audit" element={<AdminAuditLog />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
