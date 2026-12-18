import type { UserRole } from "../../../../../types/auth";
import type { AdminUserItem } from "../../../../../types/adminUser";

interface UsersTableProps {
  users: AdminUserItem[];
  filteredCount: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  currentUserId?: string;
  busyUserId: string | null;
  loading: boolean;
  onPageChange: (page: number) => void;
  onEdit: (user: AdminUserItem) => void;
  onToggleStatus: (user: AdminUserItem) => void;
}

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  USER: "border-sky-200 bg-sky-50 text-sky-700",
  WORKING_TEAM: "border-amber-200 bg-amber-50 text-amber-700",
  ADMIN: "border-violet-200 bg-violet-50 text-violet-700",
};

const AVATAR_STYLES: Record<UserRole, string> = {
  USER: "bg-sky-100 text-sky-700",
  WORKING_TEAM: "bg-amber-100 text-amber-700",
  ADMIN: "bg-violet-100 text-violet-700",
};

function formatThaiDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("th-TH-u-ca-gregory", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getInitials(fullName: string): string {
  const cleaned = fullName
    .replace(/^(นพ\.|พญ\.|ภก\.|พว\.|ดร\.|นาย|นาง|นางสาว)\s*/u, "")
    .trim();
  if (!cleaned) return "U";
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`;
  }
  return cleaned.slice(0, 2);
}

export default function UsersTable({
  users,
  filteredCount,
  currentPage,
  totalPages,
  pageSize,
  currentUserId,
  busyUserId,
  loading,
  onPageChange,
  onEdit,
  onToggleStatus,
}: UsersTableProps) {
  const startItem = filteredCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, filteredCount);
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold whitespace-nowrap text-slate-500">
              <th className="min-w-[260px] px-5 py-3.5">ผู้ใช้งาน</th>
              <th className="px-3 py-3.5">บทบาท (Role)</th>
              <th className="px-3 py-3.5">หน่วยงาน</th>
              <th className="px-3 py-3.5">ข้อมูลติดต่อ</th>
              <th className="px-3 py-3.5">สถานะ</th>
              <th className="px-5 py-3.5 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center text-sm text-slate-400">
                  กำลังโหลดข้อมูลบัญชีผู้ใช้...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center">
                  <p className="text-sm font-medium text-slate-600">
                    ไม่พบบัญชีผู้ใช้ที่ตรงกับเงื่อนไข
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    ลองเปลี่ยนตัวกรองหรือล้างคำค้นหาใหม่อีกครั้ง
                  </p>
                </td>
              </tr>
            ) : (
              users.map((item) => {
                const isSelf = item.userId === currentUserId;
                const isBusy = busyUserId === item.userId;

                return (
                  <tr key={item.userId} className="transition hover:bg-slate-50/80">
                    <td className="px-5 py-3.5 align-middle">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${AVATAR_STYLES[item.role]}`}
                        >
                          {getInitials(item.fullName)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-semibold text-slate-900">
                              {item.fullName}
                            </span>
                            <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold whitespace-nowrap text-slate-600">
                              {item.employeeId}
                            </span>
                            {isSelf && (
                              <span className="shrink-0 rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-blue-600">
                                คุณ
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs whitespace-nowrap text-slate-400">
                            @{item.username} ·{" "}
                            {item.position ? `${item.position} · ` : ""}
                            สร้างเมื่อ {formatThaiDate(item.createdAt)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 align-middle whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${ROLE_BADGE_STYLES[item.role]}`}
                      >
                        {item.role}
                      </span>
                    </td>

                    <td className="px-3 py-3.5 align-middle">
                      <span
                        title={item.department?.departmentName || "-"}
                        className="inline-flex max-w-[150px] truncate rounded-lg bg-slate-100/80 px-2 py-1 text-xs font-medium whitespace-nowrap text-slate-700"
                      >
                        {item.department?.departmentName || "-"}
                      </span>
                    </td>

                    <td className="px-3 py-3.5 align-middle whitespace-nowrap">
                      <div className="text-xs font-medium text-slate-700">{item.email}</div>
                      <div className="mt-0.5 text-xs text-slate-400">
                        {item.phone || "-"}
                      </div>
                    </td>

                    <td className="px-3 py-3.5 align-middle whitespace-nowrap">
                      {item.isActive ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-emerald-700">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                          ใช้งานปกติ
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-[#C62845]">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                          ถูกระงับ
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-right align-middle whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onEdit(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                          แก้ไข
                        </button>

                        <button
                          type="button"
                          disabled={isSelf || isBusy}
                          onClick={() => onToggleStatus(item)}
                          title={
                            isSelf
                              ? "ไม่สามารถระงับบัญชีที่กำลังใช้งานอยู่ได้"
                              : item.isActive
                              ? "ระงับบัญชีผู้ใช้"
                              : "เปิดใช้งานบัญชีผู้ใช้"
                          }
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            item.isActive
                              ? "border-[#C62845]/25 bg-[#FCECEF] text-[#C62845] hover:bg-rose-100"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                            <line x1="12" y1="2" x2="12" y2="12" />
                          </svg>
                          {item.isActive ? "ระงับ" : "เปิดใช้งาน"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!loading && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500">
          <span>
            {filteredCount === 0
              ? "แสดง 0 จากทั้งหมด 0 บัญชี"
              : `แสดง ${startItem}–${endItem} จากทั้งหมด ${filteredCount} บัญชี`}
          </span>

          {totalPages > 1 && (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => onPageChange(currentPage - 1)}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ก่อนหน้า
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => onPageChange(page)}
                  className={`min-w-7 cursor-pointer rounded-lg px-2 py-1 font-semibold transition ${
                    page === currentPage
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => onPageChange(currentPage + 1)}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ถัดไป
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
