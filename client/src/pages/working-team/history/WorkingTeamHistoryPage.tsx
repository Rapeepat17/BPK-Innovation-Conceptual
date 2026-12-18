import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchWorkingTeamReviewHistory,
  type WorkingTeamReviewHistoryItem,
} from "../../../services/workingTeamService";
import {
  formatFileSize,
  formatThaiDateTime,
  getProjectTypeBadgeClass,
  getStatusBadgeInfo,
} from "../../../utils/projectHelpers";

export default function WorkingTeamHistoryPage() {
  const [items, setItems] = useState<WorkingTeamReviewHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWorkingTeamReviewHistory();
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดประวัติการตรวจได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const groupedProjects = useMemo(() => {
    const map = new Map<
      string,
      {
        projectId: string;
        projectCode: string;
        projectName: string;
        projectTypeName: string;
        departmentName: string;
        ownerName: string;
        currentStage: string;
        cycleStatus: string;
        reviews: WorkingTeamReviewHistoryItem[];
      }
    >();
    for (const item of items) {
      const existing = map.get(item.projectId);
      if (existing) {
        existing.reviews.push(item);
      } else {
        map.set(item.projectId, {
          projectId: item.projectId,
          projectCode: item.projectCode,
          projectName: item.projectName,
          projectTypeName: item.projectTypeName,
          departmentName: item.departmentName,
          ownerName: item.ownerName,
          currentStage: item.currentStage,
          cycleStatus: item.cycleStatus,
          reviews: [item],
        });
      }
    }
    return Array.from(map.values());
  }, [items]);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Header */}
      <div className="space-y-3 border-b border-slate-200/80 pb-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <Link
            to="/working-team/dashboard"
            className="transition hover:text-slate-800"
          >
            แดชบอร์ด
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">ประวัติการตรวจ</span>
        </nav>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">ประวัติการตรวจ</h1>
          <p className="mt-1 text-sm text-slate-500">
            รายการพิจารณาแผนงานและประเมินผลงานที่คุณดำเนินการเสร็จสิ้นแล้ว
          </p>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-slate-200/80 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] px-5 py-6 text-center">
          <p className="text-sm font-semibold text-[#C62845]">{error}</p>
          <button
            type="button"
            onClick={() => void loadHistory()}
            className="mt-3 cursor-pointer rounded-xl bg-[#C62845] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A91F39]"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      ) : groupedProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center">
          <p className="text-sm font-semibold text-slate-500">
            ยังไม่มีประวัติการตรวจ
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedProjects.map((group) => {
            const statusBadge = getStatusBadgeInfo({
              currentStage: group.currentStage,
              cycleStatus: group.cycleStatus,
            });

            return (
              <section
                key={group.projectId}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6"
              >
                {/* Project Header */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-0.5 font-bold text-[#C62845]">
                        {group.projectCode}
                      </span>
                      <span
                        className={`rounded-lg border px-2.5 py-0.5 font-semibold ${getProjectTypeBadgeClass(
                          0,
                          group.projectTypeName
                        )}`}
                      >
                        {group.projectTypeName}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 font-semibold ${statusBadge.className}`}
                    >
                      <svg
                        className="h-3.5 w-3.5 shrink-0"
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
                      {statusBadge.label}
                    </span>
                  </div>

                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <h2 className="text-base font-bold leading-snug text-slate-900 sm:text-lg">
                        {group.projectName}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        ผู้ดำเนินโครงการ: {group.ownerName}
                      </p>
                    </div>

                    <Link
                      to={`/working-team/assigned/${group.projectId}`}
                      className="inline-flex shrink-0 items-center gap-1.5 self-end rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:self-center"
                    >
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      <span>ดูรายละเอียด</span>
                    </Link>
                  </div>
                </div>

                {/* Review Entries */}
                <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
                  {group.reviews.map((rev) => {
                    const isPass = rev.decision === "PASS";
                    const isStudy = rev.reviewStage === "STUDY";

                    return (
                      <div
                        key={rev.reviewId}
                        className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-3.5 sm:p-4"
                      >
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span
                              className={`inline-flex items-center gap-1.5 font-bold ${
                                isStudy ? "text-indigo-700" : "text-amber-700"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isStudy ? "bg-indigo-500" : "bg-amber-500"
                                }`}
                              />
                              {isStudy
                                ? "ประเมินผลงาน (STUDY)"
                                : "พิจารณาแผนงาน (PLAN)"}
                            </span>

                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                isPass
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-[#C62845]/25 bg-[#FCECEF] text-[#C62845]"
                              }`}
                            >
                              {isPass
                                ? "อนุมัติ / ผ่านพิจารณา"
                                : "ส่งกลับแก้ไข"}
                            </span>

                            {rev.totalScore != null &&
                              rev.maxTotalScore != null && (
                                <span className="rounded-md bg-[#142B49] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                                  คะแนน {rev.totalScore}/{rev.maxTotalScore}
                                </span>
                              )}
                          </div>

                          <span className="text-[11px] text-slate-400">
                            {rev.reviewedAt
                              ? formatThaiDateTime(rev.reviewedAt)
                              : "-"}
                          </span>
                        </div>

                        {rev.overallComment && (
                          <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">
                            {rev.overallComment}
                          </p>
                        )}

                        {rev.attachments.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {rev.attachments.map((att) => (
                              <div
                                key={att.attachmentId}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2"
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-100 bg-rose-50 text-[#C62845]">
                                    <svg
                                      className="h-4 w-4"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                      <polyline points="14 2 14 8 20 8" />
                                    </svg>
                                  </span>
                                  <div className="min-w-0">
                                    <p
                                      title={att.fileName}
                                      className="truncate text-xs font-semibold text-slate-800"
                                    >
                                      {att.fileName}
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                      {att.fileType} ·{" "}
                                      {formatFileSize(att.fileSize)}
                                    </p>
                                  </div>
                                </div>

                                {att.storageUrl && (
                                  <div className="flex shrink-0 items-center gap-1.5">
                                    <a
                                      href={att.storageUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                      เปิดดู
                                    </a>
                                    <a
                                      href={att.storageUrl}
                                      download={att.fileName}
                                      className="rounded-lg bg-[#142B49] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-slate-800"
                                    >
                                      ดาวน์โหลด
                                    </a>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
