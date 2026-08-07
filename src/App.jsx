import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RegisterOrganization from "./pages/RegisterOrganization";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import ClassDetail from "./pages/ClassDetail";
import Organizations from "./pages/Organizations";
import OrganizationProfile from "./pages/OrganizationProfile";
import VerifyCertificate from "./pages/VerifyCertificate";
import StudentDashboard from "./pages/StudentDashboard";
import ChapterView from "./pages/ChapterView";
import QuizPage from "./pages/QuizPage";
import AccountSettings from "./pages/AccountSettings";

import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminClasses from "./pages/admin/AdminClasses";
import AdminSubjects from "./pages/admin/AdminSubjects";
import AdminChapters from "./pages/admin/AdminChapters";
import AdminCoupons from "./pages/admin/AdminCoupons";
import AdminStudents from "./pages/admin/AdminStudents";
import AdminOrganizationSettings from "./pages/admin/AdminOrganizationSettings";

import SuperAdminLayout from "./pages/superadmin/SuperAdminLayout";
import SuperAdminDashboard from "./pages/superadmin/SuperAdminDashboard";
import SuperAdminOrganizations from "./pages/superadmin/SuperAdminOrganizations";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/list-your-school"
          element={
            <PublicOnlyRoute>
              <RegisterOrganization />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicOnlyRoute>
              <ForgotPassword />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/reset-password/:token"
          element={
            <PublicOnlyRoute>
              <ResetPassword />
            </PublicOnlyRoute>
          }
        />
        <Route path="/classes/:id" element={<ClassDetail />} />
        <Route path="/schools" element={<Organizations />} />
        <Route path="/schools/:slug" element={<OrganizationProfile />} />
        <Route path="/verify-certificate/:certificateId" element={<VerifyCertificate />} />

        {/* Any logged-in user (student or admin) */}
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <AccountSettings />
            </ProtectedRoute>
          }
        />

        {/* Student only */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chapters/:id"
          element={
            <ProtectedRoute role="student">
              <ChapterView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chapters/:chapterId/quiz"
          element={
            <ProtectedRoute role="student">
              <QuizPage />
            </ProtectedRoute>
          }
        />

        {/* Organization admin only */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="classes" element={<AdminClasses />} />
          <Route path="subjects" element={<AdminSubjects />} />
          <Route path="chapters" element={<AdminChapters />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="organization" element={<AdminOrganizationSettings />} />
        </Route>

        {/* Platform super admin only */}
        <Route
          path="/super-admin"
          element={
            <ProtectedRoute role="super_admin">
              <SuperAdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<SuperAdminDashboard />} />
          <Route path="organizations" element={<SuperAdminOrganizations />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}

export default App;
