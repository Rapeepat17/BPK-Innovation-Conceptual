import { useMemo, useState } from "react";
import type { RecentActivityItem } from "../../../../services/adminDashboardService";
import { formatThaiDateTime } from "../../../../utils/projectHelpers";

interface RecentActivitiesCardProps {
  activities: RecentActivityItem[];
}

type CategoryFilter =
  | "ALL"
  | "AUTH"
  | "ACCOUNT"
  | "SUBMISSION"
  | "REVIEW"
  | "APPROVE"
  | "ADMIN";

const PAGE_SIZE = 8;

function getRoleMeta(role: string): { label: string; className: string } {
  switch (role) {
    case "ADMIN":
      return { label: "Admin", className: "text-[#C62845]" };
    case "USER":
      return { label: "User", className: "text-sky-600" };
    case "WORKING_TEAM":
      return { label: "Working Team", className: "text-emerald-600" };
    default:
      return { label: "System", className: "text-slate-500" };
  }
}

function getActionBadge(item: RecentActivityItem): {
  label: string;
  className: string;
} {
  if (item.category === "AUTH") {
    if (item.subType === "LOGOUT" || item.description?.includes("ออก")) {
      return {
        label: "ออกจากระบบ",
        className: "border-slate-200 bg-slate-100 text-slate-600",
      };
    }
    if (item.subType === "LOGIN_FAILED") {
      return {
        label: "เข้าสู่ระบบไม่สำเร็จ",
        className: "border-[#C62845]/25 bg-[#FCECEF] text-[#C62845]",
      };
    }
    if (item.subType === "CHANGE_PASSWORD") {
      return {
        label: "เปลี่ยนรหัสผ่าน",
        className: "border-amber-200 bg-amber-50 text-amber-700",
      };
    }
    if (item.subType === "CHANGE_USERNAME") {
      return {
        label: "เปลี่ยน Username",
        className: "border-violet-200 bg-violet-50 text-violet-700",
      };
    }
    if (item.subType === "UPDATE_PROFILE") {
      return {
        label: "แก้ไขโปรไฟล์",
        className: "border-teal-200 bg-teal-50 text-teal-700",
      };
    }
    if (item.subType === "REGISTER") {
      return {
        label: "สมัครสมาชิก",
        className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      };
    }
    return {
      label: "เข้าสู่ระบบ",
      className: "border-sky-200 bg-sky-50 text-sky-700",
    };
  }

  if (item.category === "SUBMISSION") {
    return {
      label:
        item.subType === "SUBMIT_PLAN"
          ? "ส่งบทคัดย่อ"
          : item.action === "UPLOAD"
            ? "อัปโหลดเอกสาร"
            : "ส่ง / แก้ไขงาน",
      className: "border-indigo-200 bg-indigo-50 text-indigo-700",
    };
  }

  if (item.category === "REVIEW") {
    return {
      label:
        item.subType === "RETURN_REVISION"
          ? "ส่งกลับแก้ไข"
          : "ตรวจและประเมิน",
      className: "border-amber-200 bg-amber-50 text-amber-700",
    };
  }

  if (item.category === "CONFIRM" || item.category === "ADMIN") {
    if (item.subType === "ASSIGN_WORKING_TEAM") {
      return {
        label: "มอบหมายทีม",
        className: "border-blue-200 bg-blue-50 text-blue-700",
      };
    }
    if (item.subType === "CLOSE_PROJECT") {
      return {
        label: "ปิดโครงการ",
        className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      };
    }
    return {
      label: "อนุมัติ / จัดการระบบ",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    };
  }

  return {
    label: item.action,
    className: "border-slate-200 bg-slate-100 text-slate-600",
  };
}

const ACCOUNT_SUBTYPES = new Set([
  "CHANGE_PASSWORD",
  "CHANGE_USERNAME",
  "UPDATE_PROFILE",
  "REGISTER",
]);

function matchesCategory(item: RecentActivityItem, cat: CategoryFilter): boolean {
  if (cat === "ALL") return true;
  if (cat === "ACCOUNT") {
    return item.category === "AUTH" && ACCOUNT_SUBTYPES.has(item.subType ?? "");
  }
  if (cat === "AUTH") {
    return item.category === "AUTH" && !ACCOUNT_SUBTYPES.has(item.subType ?? "");
  }
  if (cat === "APPROVE") {
    return item.category === "CONFIRM";
  }
  return item.category === cat;
}

export default function RecentActivitiesCard({
  activities,
}: RecentActivitiesCardProps) {
  const [category, setCategory] = useState<CategoryFilter>("ALL");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activities.filter((item) => {
      if (!matchesCategory(item, category)) return false;
      if (roleFilter !== "ALL" && item.actorRole !== roleFilter) return false;
      if (!q) return true;
      return (
        item.actorName.toLowerCase().includes(q) ||
        (item.description ?? "").toLowerCase().includes(q) ||
        (item.departmentName ?? "").toLowerCase().includes(q) ||
        item.entityId.toLowerCase().includes(q)
      );
    });
  }, [activities, category, roleFilter, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredActivities.length / PAGE_SIZE)
  );
  const currentPage = Math.min(page, totalPages);
  const pagedActivities = useMemo(
    () =>
      filteredActivities.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
      ),
    [filteredActivities, currentPage]
  );

  const filterTabs: Array<{ key: CategoryFilter; label: string }> = [
    { key: "ALL", label: "ทั้งหมด" },
    { key: "AUTH", label: "การเข้าใช้งาน" },
    { key: "ACCOUNT", label: "บัญชีและโปรไฟล์" },
    { key: "SUBMISSION", label: "การส่งและแก้ไข" },
    { key: "REVIEW", label: "การตรวจและข้อเสนอแนะ" },
    { key: "APPROVE", label: "การอนุมัติและปิดงาน" },
    { key: "ADMIN", label: "จัดการระบบ" },
  ];

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.06)]">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </span>
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              กิจกรรมล่าสุด (Recent Activities)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              แสดงประวัติการเข้าสู่ระบบ ส่ง-แก้ไขงาน ตรวจคอมเมนต์ และกดยืนยันทั้งหมด
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <svg
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="ค้นหาชื่อ รหัสโครงการ..."
              className="h-9 w-48 rounded-xl border border-slate-200 bg-slate-50/50 pr-3 pl-8 text-xs text-slate-800 placeholder:text-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none sm:w-56"
            />
          </div>

          <div className="relative">
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              aria-label="กรองตามบทบาท"
              className="h-9 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pr-8 pl-3 text-xs font-medium text-slate-700 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">ทุกบทบาท</option>
              <option value="ADMIN">Admin</option>
              <option value="USER">User</option>
              <option value="WORKING_TEAM">Working Team</option>
            </select>
            <svg
              className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
        {filterTabs.map((tab) => {
          const isActive = category === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setCategory(tab.key);
                setPage(1);
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                isActive
                  ? "bg-[#142B49] text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Activities Table */}
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[760px] table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
              <th className="w-[22%] py-3 pr-4">วัน-เวลา</th>
              <th className="w-[28%] px-4 py-3">ผู้ดำเนินการ</th>
              <th className="w-[20%] px-4 py-3">ประเภท</th>
              <th className="w-[30%] py-3 pl-4">รายละเอียดกิจกรรม</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {pagedActivities.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="py-8 text-center text-sm text-slate-400"
                >
                  ไม่พบรายการกิจกรรมที่ตรงกับเงื่อนไข
                </td>
              </tr>
            ) : (
              pagedActivities.map((item) => {
                const roleMeta = getRoleMeta(item.actorRole);
                const badge = getActionBadge(item);

                return (
                  <tr key={item.auditLogId} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 whitespace-nowrap text-slate-500">
                      {formatThaiDateTime(item.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900">
                        {item.actorName}
                      </p>
                      <p className={`mt-0.5 text-[11px] font-semibold ${roleMeta.className}`}>
                        {roleMeta.label}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3.5 pl-4 align-top">
                      {(() => {
                        const fullText = item.description || badge.label;
                        const maxLen = 28;
                        const isLong = fullText.length > maxLen;
                        const isExpanded = Boolean(expandedIds[item.auditLogId]);

                        return (
                          <div>
                            {isLong && !isExpanded ? (
                              <p className="font-semibold text-slate-800">
                                <span>{fullText.slice(0, maxLen).trimEnd()}...</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedIds((prev) => ({
                                      ...prev,
                                      [item.auditLogId]: true,
                                    }))
                                  }
                                  className="ml-1.5 cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                                >
                                  อ่านต่อ
                                </button>
                              </p>
                            ) : (
                              <div className="space-y-1">
                                <p className="font-semibold break-words whitespace-normal text-slate-800">
                                  {fullText}
                                </p>
                                {isLong && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedIds((prev) => ({
                                        ...prev,
                                        [item.auditLogId]: false,
                                      }))
                                    }
                                    className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                                  >
                                    ย่อลง
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                      {item.departmentName && (
                        <p className="mt-0.5 truncate text-[11px] text-slate-400">
                          {item.departmentName}
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {filteredActivities.length > PAGE_SIZE && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>
            แสดง {(currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, filteredActivities.length)} จาก{" "}
            {filteredActivities.length} รายการ
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="หน้าก่อนหน้า"
            >
              ‹
            </button>
            <span className="min-w-10 text-center font-semibold text-slate-700">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="หน้าถัดไป"
            >
              ›
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
