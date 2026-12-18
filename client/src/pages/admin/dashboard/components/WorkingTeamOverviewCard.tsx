import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { WorkingTeamOverviewData } from "../../../../services/adminDashboardService";
import { getStageStepBadge } from "../../../../utils/projectHelpers";

interface WorkingTeamOverviewCardProps {
  data: WorkingTeamOverviewData;
}

type OverviewTab = "MEMBERS" | "PROJECTS";
const PAGE_SIZE = 5;

export default function WorkingTeamOverviewCard({
  data,
}: WorkingTeamOverviewCardProps) {
  const [activeTab, setActiveTab] = useState<OverviewTab>("MEMBERS");
  const [page, setPage] = useState(1);

  const items = activeTab === "MEMBERS" ? data.members : data.projects;
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const pagedMembers = useMemo(
    () =>
      data.members.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
      ),
    [data.members, currentPage]
  );

  const pagedProjects = useMemo(
    () =>
      data.projects.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
      ),
    [data.projects, currentPage]
  );

  const startIdx = items.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(currentPage * PAGE_SIZE, items.length);

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.06)]">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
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
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </span>
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              ภาพรวมทีมตรวจสอบ (Working Team Overview)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              ติดตามภาระงานของสมาชิก Working Team จำนวนงานที่รอตรวจ
              งานที่ตรวจเสร็จแล้ว และผู้รับผิดชอบในแต่ละโครงการ
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab("MEMBERS");
              setPage(1);
            }}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === "MEMBERS"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            รายสมาชิก ({data.members.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("PROJECTS");
              setPage(1);
            }}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === "PROJECTS"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            รายโครงการ ({data.projects.length})
          </button>
        </div>
      </div>

      {/* 3 Summary Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50/50 px-4 py-3.5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              โครงการที่ได้รับมอบหมาย
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {data.summary.assignedProjectsCount}
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-500 shadow-2xs">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-amber-200/80 bg-amber-50/60 px-4 py-3.5">
          <div>
            <p className="text-xs font-medium text-amber-800">
              งานที่ยังไม่เสร็จ
            </p>
            <p className="mt-1 text-2xl font-extrabold text-amber-700">
              {data.summary.pendingReviewCount}
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100/80 text-amber-600">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-3.5">
          <div>
            <p className="text-xs font-medium text-emerald-800">
              งานที่ตรวจเสร็จแล้ว
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-700">
              {data.summary.completedReviewCount}
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100/80 text-emerald-600">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto">
        {activeTab === "MEMBERS" ? (
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                <th className="py-3 pr-4">สมาชิก WORKING TEAM</th>
                <th className="px-4 py-3">หน่วยงาน / ความเชี่ยวชาญ</th>
                <th className="px-4 py-3 text-center">ได้รับมอบหมาย</th>
                <th className="px-4 py-3 text-center">ยังไม่เสร็จ</th>
                <th className="px-4 py-3 text-center">ตรวจเสร็จแล้ว</th>
                <th className="py-3 pl-4 text-right">ความคืบหน้า</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {pagedMembers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-sm text-slate-400"
                  >
                    ยังไม่มีข้อมูลสมาชิก Working Team
                  </td>
                </tr>
              ) : (
                pagedMembers.map((member) => (
                  <tr key={member.userId} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 font-bold text-slate-900">
                      {member.fullName}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-700">
                        {member.departmentName}
                      </p>
                      {(member.specialty || member.position) && (
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {member.specialty ?? member.position}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-slate-800">
                      {member.assignedCount}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={`inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 text-xs font-bold ${
                          member.pendingCount > 0
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {member.pendingCount}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={`inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 text-xs font-bold ${
                          member.completedCount > 0
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {member.completedCount}
                      </span>
                    </td>
                    <td className="py-3.5 pl-4">
                      <div className="flex items-center justify-end gap-2.5">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${member.progressPercent}%` }}
                          />
                        </div>
                        <span className="w-9 text-right text-xs font-bold text-slate-600">
                          {member.progressPercent}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                <th className="py-3 pr-4">รหัสโครงการ</th>
                <th className="px-4 py-3">ชื่อโครงการ</th>
                <th className="px-4 py-3">ขั้นตอน</th>
                <th className="px-4 py-3">คณะทำงานที่รับผิดชอบ</th>
                <th className="py-3 pl-4 text-right">ความคืบหน้า</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {pagedProjects.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-sm text-slate-400"
                  >
                    ยังไม่มีโครงการที่มอบหมาย Working Team ในปีงบประมาณนี้
                  </td>
                </tr>
              ) : (
                pagedProjects.map((project) => {
                  const pct =
                    project.totalCount > 0
                      ? Math.round(
                          (project.completedCount / project.totalCount) * 100
                        )
                      : 0;
                  return (
                    <tr key={project.projectId} className="hover:bg-slate-50/70">
                      <td className="py-3.5 pr-4 whitespace-nowrap">
                        <Link
                          to={`/admin/projects/${project.projectId}`}
                          className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-0.5 text-xs font-bold text-[#C62845] hover:bg-rose-100"
                        >
                          {project.projectCode}
                        </Link>
                      </td>
                      <td className="max-w-xs px-4 py-3.5 font-semibold text-slate-900">
                        <Link
                          to={`/admin/projects/${project.projectId}`}
                          className="block truncate hover:text-blue-600"
                        >
                          {project.projectName}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {getStageStepBadge(project.currentStage)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {project.assignedReviewers.map((rev) => (
                            <span
                              key={rev.userId}
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                                rev.hasCompleted
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-amber-200 bg-amber-50 text-amber-700"
                              }`}
                            >
                              {rev.fullName}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                        <span className="font-bold text-slate-700">
                          {project.completedCount}/{project.totalCount} ({pct}%)
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>
          แสดง {startIdx}–{endIdx} จาก {items.length} รายการ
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
    </section>
  );
}
