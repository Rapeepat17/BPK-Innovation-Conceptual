import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import PublicLayout from "../components/layout/PublicLayout";
import HomePage from "../pages/public/home/HomePage";
import PdcaPage from "../pages/public/pdca/PdcaPage";
import EvaluationPage from "../pages/public/evaluation/EvaluationPage";
import TrackingPage from "../pages/public/tracking/TrackingPage";
import PortfolioPage from "../pages/public/portfolio/PortfolioPage";
import PublicDashboardPage from "../pages/public/dashboard/PublicDashboardPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import UserDashboardPage from "../pages/user/dashboard/UserDashboardPage";
import UserProfilePage from "../pages/user/profile/UserProfilePage";
import WorkingTeamDashboardPage from "../pages/working-team/dashboard/WorkingTeamDashboardPage";
import WorkingTeamProfilePage from "../pages/working-team/profile/WorkingTeamProfilePage";
import AdminHomePage from "../pages/admin/home/AdminHomePage";
import AdminDashboardPage from "../pages/admin/dashboard/AdminDashboardPage";
import AdminProfilePage from "../pages/admin/profile/AdminProfilePage";
import AdminSettingsPage from "../pages/admin/settings/AdminSettingsPage";
import ProtectedRoute from "./ProtectedRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/pdca" element={<PdcaPage />} />
        <Route path="/evaluation" element={<EvaluationPage />} />
        <Route path="/tracking" element={<TrackingPage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/dashboard" element={<PublicDashboardPage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/user/dashboard" element={<UserDashboardPage />} />
          <Route path="/user/projects" element={<div />} />
          <Route path="/user/submit" element={<div />} />
          <Route path="/user/history" element={<div />} />
          <Route path="/user/profile" element={<UserProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["WORKING_TEAM"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/working-team/dashboard" element={<WorkingTeamDashboardPage />} />
          <Route path="/working-team/assigned" element={<div />} />
          <Route path="/working-team/history" element={<div />} />
          <Route path="/working-team/profile" element={<WorkingTeamProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/admin/home" element={<AdminHomePage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/projects" element={<div />} />
          <Route path="/admin/documents" element={<div />} />
          <Route path="/admin/working-teams" element={<div />} />
          <Route path="/admin/history" element={<div />} />
          <Route path="/admin/profile" element={<AdminProfilePage />} />
          <Route path="/admin/settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
