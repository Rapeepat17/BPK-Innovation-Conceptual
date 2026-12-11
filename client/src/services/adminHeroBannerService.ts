import { apiRequest } from "./api";
import type {
  AdminHeroBannerItem,
  CreateHeroBannerPayload,
  UpdateHeroBannerPayload,
} from "../types/adminHeroBanner";

export async function fetchAdminHeroBanners(): Promise<AdminHeroBannerItem[]> {
  return apiRequest<AdminHeroBannerItem[]>("/api/admin/hero-banners");
}

export async function createAdminHeroBanner(
  payload: CreateHeroBannerPayload
): Promise<AdminHeroBannerItem> {
  return apiRequest<AdminHeroBannerItem>("/api/admin/hero-banners", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateAdminHeroBanner(
  bannerId: string,
  payload: UpdateHeroBannerPayload
): Promise<AdminHeroBannerItem> {
  return apiRequest<AdminHeroBannerItem>(`/api/admin/hero-banners/${bannerId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminHeroBanner(
  bannerId: string
): Promise<{ bannerId: string }> {
  return apiRequest<{ bannerId: string }>(`/api/admin/hero-banners/${bannerId}`, {
    method: "DELETE",
  });
}
