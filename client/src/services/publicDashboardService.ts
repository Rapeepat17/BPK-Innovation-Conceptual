import { apiRequest } from "./api";
import type { PublicDashboardData } from "../pages/public/dashboard/components/dashboardTypes";

export async function fetchPublicDashboard(
  fiscalYear?: number
): Promise<PublicDashboardData> {
  const query = fiscalYear ? `?fiscalYear=${fiscalYear}` : "";
  return apiRequest<PublicDashboardData>(`/api/public/dashboard${query}`);
}
