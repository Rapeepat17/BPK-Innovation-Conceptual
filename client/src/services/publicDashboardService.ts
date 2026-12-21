import { apiRequest } from "./api";
import type { PublicDashboardData } from "../pages/public/dashboard/components/dashboardTypes";
import type { TrackingProject } from "../pages/public/tracking/components/trackingData";

export async function fetchPublicDashboard(
  fiscalYear?: number,
  signal?: AbortSignal
): Promise<PublicDashboardData> {
  const query = fiscalYear ? `?fiscalYear=${fiscalYear}` : "";
  return apiRequest<PublicDashboardData>(`/api/public/dashboard${query}`, {
    signal,
  });
}

export async function searchPublicTracking(
  query: string
): Promise<TrackingProject[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }
  return apiRequest<TrackingProject[]>(
    `/api/public/tracking?q=${encodeURIComponent(trimmed)}`
  );
}
