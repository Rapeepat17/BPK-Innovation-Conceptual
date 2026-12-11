export interface PublicHeroBannerItem {
  bannerId: string;
  title: string;
  altText: string | null;
  imageUrl: string;
  sortOrder: number;
}

export interface AdminHeroBannerItem extends PublicHeroBannerItem {
  isActive: boolean;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  updatedByUser?: {
    userId: string;
    fullName: string;
  };
}

export interface CreateHeroBannerPayload {
  title: string;
  altText?: string;
  imageUrl: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateHeroBannerPayload {
  title?: string;
  altText?: string;
  imageUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}
