import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import PublicLayout from "../components/layout/PublicLayout";
import ProtectedRoute from "./ProtectedRoute";

const HomePage = lazy(() => import("../pages/public/home/HomePage"));
const PdcaPage = lazy(() => import("../pages/public/pdca/PdcaPage"));
const EvaluationPage = lazy(
  () => import("../pages/public/evaluation/EvaluationPage")
);
const TrackingPage = lazy(
  () => import("../pages/public/tracking/TrackingPage")
);
const PortfolioPage = lazy(
  () => import("../pages/public/portfolio/PortfolioPage")
);
const AwardsPage = lazy(() => import("../pages/public/awards/AwardsPage"));
const PublicDashboardPage = lazy(
  () => import("../pages/public/dashboard/PublicDashboardPage")
);
const LoginPage = lazy(() => import("../pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("../pages/auth/RegisterPage"));

const UserDashboardPage = lazy(
  () => import("../pages/user/dashboard/UserDashboardPage")
);
const UserContestsPage = lazy(
  () => import("../pages/user/contests/UserContestsPage")
);
const UserHistoryPage = lazy(
  () => import("../pages/user/history/UserHistoryPage")
);
const UserProjectHistoryDetailPage = lazy(
  () => import("../pages/user/history/UserProjectHistoryDetailPage")
);
const UserProjectDetailPage = lazy(
  () => import("../pages/user/projects/UserProjectDetailPage")
);
const UserProjectsPage = lazy(
  () => import("../pages/user/projects/UserProjectsPage")
);
const UserSubmitPage = lazy(
  () => import("../pages/user/submit/UserSubmitPage")
);

const WorkingTeamDashboardPage = lazy(
  () => import("../pages/working-team/dashboard/WorkingTeamDashboardPage")
);
const WorkingTeamProjectsPage = lazy(
  () => import("../pages/working-team/projects/WorkingTeamProjectsPage")
);
const WorkingTeamHistoryPage = lazy(
  () => import("../pages/working-team/history/WorkingTeamHistoryPage")
);
const WorkingTeamAssignedPage = lazy(
  () => import("../pages/working-team/assigned/WorkingTeamAssignedPage")
);
const WorkingTeamReviewPage = lazy(
  () => import("../pages/working-team/assigned/WorkingTeamReviewPage")
);

const AdminDocumentReviewPage = lazy(
  () => import("../pages/admin/documents/AdminDocumentReviewPage")
);
const AdminDocumentsPage = lazy(
  () => import("../pages/admin/documents/AdminDocumentsPage")
);
const AdminProjectDetailPage = lazy(
  () => import("../pages/admin/projects/AdminProjectDetailPage")
);
const AdminProjectsPage = lazy(
  () => import("../pages/admin/projects/AdminProjectsPage")
);
const AdminHomePage = lazy(
  () => import("../pages/admin/home/AdminHomePage")
);
const AdminDashboardPage = lazy(
  () => import("../pages/admin/dashboard/AdminDashboardPage")
);
const AdminHistoryPage = lazy(
  () => import("../pages/admin/history/AdminHistoryPage")
);
const AdminProjectHistoryDetailPage = lazy(
  () => import("../pages/admin/history/AdminProjectHistoryDetailPage")
);
const AdminSettingsPage = lazy(
  () => import("../pages/admin/settings/AdminSettingsPage")
);
const ProfilePage = lazy(
  () => import("../pages/shared/profile/ProfilePage")
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-slate-200 border-t-[#142B49]" />
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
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
    </Suspense>
  );
}
