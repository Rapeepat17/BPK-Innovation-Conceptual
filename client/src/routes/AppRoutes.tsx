import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import PublicLayout from "../components/layout/PublicLayout";
import HomePage from "../pages/public/home/HomePage";
import PdcaPage from "../pages/public/pdca/PdcaPage";
import EvaluationPage from "../pages/public/evaluation/EvaluationPage";
import TrackingPage from "../pages/public/tracking/TrackingPage";
import PortfolioPage from "../pages/public/portfolio/PortfolioPage";
import AwardsPage from "../pages/public/awards/AwardsPage";
import PublicDashboardPage from "../pages/public/dashboard/PublicDashboardPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import UserDashboardPage from "../pages/user/dashboard/UserDashboardPage";
import UserContestsPage from "../pages/user/contests/UserContestsPage";
import UserHistoryPage from "../pages/user/history/UserHistoryPage";
import UserProjectHistoryDetailPage from "../pages/user/history/UserProjectHistoryDetailPage";
import UserProjectDetailPage from "../pages/user/projects/UserProjectDetailPage";
import UserProjectsPage from "../pages/user/projects/UserProjectsPage";
import UserSubmitPage from "../pages/user/submit/UserSubmitPage";
import WorkingTeamDashboardPage from "../pages/working-team/dashboard/WorkingTeamDashboardPage";
import WorkingTeamProjectsPage from "../pages/working-team/projects/WorkingTeamProjectsPage";
import WorkingTeamHistoryPage from "../pages/working-team/history/WorkingTeamHistoryPage";
import WorkingTeamAssignedPage from "../pages/working-team/assigned/WorkingTeamAssignedPage";
import WorkingTeamReviewPage from "../pages/working-team/assigned/WorkingTeamReviewPage";
import AdminDocumentReviewPage from "../pages/admin/documents/AdminDocumentReviewPage";
import AdminDocumentsPage from "../pages/admin/documents/AdminDocumentsPage";
import AdminProjectDetailPage from "../pages/admin/projects/AdminProjectDetailPage";
import AdminProjectsPage from "../pages/admin/projects/AdminProjectsPage";
import AdminHomePage from "../pages/admin/home/AdminHomePage";
import AdminDashboardPage from "../pages/admin/dashboard/AdminDashboardPage";
import AdminHistoryPage from "../pages/admin/history/AdminHistoryPage";
import AdminProjectHistoryDetailPage from "../pages/admin/history/AdminProjectHistoryDetailPage";
import AdminSettingsPage from "../pages/admin/settings/AdminSettingsPage";
import ProfilePage from "../pages/shared/profile/ProfilePage";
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
        <Route path="/awards" element={<AwardsPage />} />
        <Route path="/dashboard" element={<PublicDashboardPage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/user/dashboard" element={<UserDashboardPage />} />
          <Route path="/user/projects" element={<UserProjectsPage />} />
          <Route
            path="/user/projects/:projectId"
            element={<UserProjectDetailPage />}
          />
          <Route path="/user/submit" element={<UserSubmitPage />} />
          <Route path="/user/contests" element={<UserContestsPage />} />
          <Route path="/user/history" element={<UserHistoryPage />} />
          <Route
            path="/user/history/:projectId"
            element={<UserProjectHistoryDetailPage />}
          />
          <Route path="/user/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["WORKING_TEAM"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/working-team/dashboard" element={<WorkingTeamDashboardPage />} />
          <Route
            path="/working-team/projects"
            element={<WorkingTeamProjectsPage />}
          />
          <Route
            path="/working-team/assigned"
            element={<WorkingTeamAssignedPage />}
          />
          <Route
            path="/working-team/assigned/:projectId"
            element={<WorkingTeamReviewPage />}
          />
          <Route
            path="/working-team/history"
            element={<WorkingTeamHistoryPage />}
          />
          <Route path="/working-team/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/admin/home" element={<AdminHomePage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/projects" element={<AdminProjectsPage />} />
          <Route
            path="/admin/projects/:projectId"
            element={<AdminProjectDetailPage />}
          />
          <Route path="/admin/documents" element={<AdminDocumentsPage />} />
          <Route
            path="/admin/documents/:projectId"
            element={<AdminDocumentReviewPage />}
          />
          <Route path="/admin/contests" element={<div />} />
          <Route path="/admin/history" element={<AdminHistoryPage />} />
          <Route
            path="/admin/history/:projectId"
            element={<AdminProjectHistoryDetailPage />}
          />
          <Route path="/admin/profile" element={<ProfilePage />} />
          <Route path="/admin/settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
