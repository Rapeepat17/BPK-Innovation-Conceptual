import { apiRequest } from "./api";
import type { DepartmentSummary } from "../types/auth";
import type { PublicHeroBannerItem } from "../types/adminHeroBanner";

export async function fetchDepartments(): Promise<DepartmentSummary[]> {
  return apiRequest<DepartmentSummary[]>("/api/departments");
}

export async function fetchPublicHeroBanners(): Promise<PublicHeroBannerItem[]> {
  return apiRequest<PublicHeroBannerItem[]>("/api/hero-banners");
}
