import type { AdminProjectTypeItem } from "../../../../../types/adminProjectType";

interface ProjectTypeListProps {
  projectTypes: AdminProjectTypeItem[];
  loading: boolean;
  deletingId: number | null;
  hasSearch?: boolean;
  onDelete: (projectType: AdminProjectTypeItem) => void;
}

export default function ProjectTypeList({
  projectTypes,
  loading,
  deletingId,
  hasSearch = false,
  onDelete,
}: ProjectTypeListProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200/80 px-5 py-12 text-center text-sm text-slate-400">
        กำลังโหลดรายชื่อประเภทโครงการ...
      </div>
    );
  }

  if (projectTypes.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200/80 px-5 py-12 text-center text-sm text-slate-400">
        {hasSearch ? "ไม่พบประเภทโครงการที่ตรงกับคำค้นหา" : "ยังไม่มีประเภทโครงการในระบบ"}
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
      {projectTypes.map((item) => {
        const isDeleting = deletingId === item.projectTypeId;

        return (
          <div
            key={item.projectTypeId}
            className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-slate-50/70"
          >
            <span className="text-sm font-medium text-slate-800">
              {item.typeName}
            </span>

            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onDelete(item)}
              className="shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-500 transition hover:bg-rose-50 hover:text-[#C62845] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDeleting ? "กำลังลบ..." : "ลบ"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
