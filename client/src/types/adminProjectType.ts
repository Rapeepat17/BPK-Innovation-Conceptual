export interface AdminProjectTypeItem {
  projectTypeId: number;
  typeCode: string;
  typeName: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
