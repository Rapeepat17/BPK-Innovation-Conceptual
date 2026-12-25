import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  fetchAdminNotificationDeliveries,
  retryAdminNotificationDelivery,
  sendAdminTestOutlookEmail,
} from "../../../../services/notificationService";
import type {
  AdminNotificationDeliveriesOverview,
  DeliveryStatus,
  TemplateVariant,
} from "../../../../types/notification";

const EVENT_TYPE_LABELS: Record<string, string> = {
  PROJECT_SUBMITTED: "1. การส่งโครงการใหม่",
  ASSIGNED_WORKING_TEAM: "2. การมอบหมายคณะทำงาน",
  PLAN_APPROVED: "3. ผลการตรวจแผนงาน (PLAN)",
  REVISION_REQUIRED: "4. การขอให้แก้ไขเอกสาร",
  STUDY_APPROVED: "5. ผลการประเมินโครงการ (STUDY)",
  PROJECT_CLOSED: "6. การปิดรอบโครงการ (CLOSED)",
  CONTEST_SUBMITTED: "7. การส่งผลงานเข้าประกวด",
  CONTEST_RESULT_ANNOUNCED: "8. ประกาศผลการประกวด",
  PLAN_RESUBMITTED: "ส่งแผนงานฉบับแก้ไข",
  DO_SUBMITTED: "ส่งผลงานฉบับเต็ม (DO)",
  STUDY_AWAITING_ADMIN_CLOSE: "รอผู้ดูแลระบบปิดโครงการ",
  TEST_EMAIL: "ทดสอบระบบอีเมล",
};

const STATUS_BADGE_MAP: Record<
  DeliveryStatus,
  { label: string; className: string }
> = {
  SENT: {
    label: "ส่งสำเร็จ",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  FAILED: {
    label: "ส่งไม่สำเร็จ",
    className: "border-[#C62845]/25 bg-[#FCECEF] text-[#C62845]",
  },
  PENDING: {
    label: "กำลังรอส่ง",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  SKIPPED: {
    label: "ข้ามโดเมนทดสอบ",
    className: "border-slate-200 bg-slate-100 text-slate-600",
  },
};

const TEMPLATE_OPTIONS: Array<{ value: TemplateVariant; label: string }> = [
  { value: "NEW_ASSIGNMENT", label: "New Assignment (แจ้งงานที่ได้รับมอบหมาย)" },
  { value: "ACTION_REQUIRED", label: "Action Required (แจ้งให้ดำเนินการ/แก้ไข)" },
  { value: "STATUS_UPDATE", label: "Status Update (แจ้งความคืบหน้า/สถานะ)" },
  {
    value: "RESULT_ANNOUNCEMENT",
    label: "Result Announcement (แจ้งผลประเมิน/ผลประกวด)",
  },
];

export default function NotificationsSettingsTab() {
  const [overview, setOverview] =
    useState<AdminNotificationDeliveriesOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<DeliveryStatus | "">("");
  const [eventFilter, setEventFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [retryingId, setRetryingId] = useState<string | null>(null);

  const [testEmail, setTestEmail] = useState("");
  const [testVariant, setTestVariant] =
    useState<TemplateVariant>("NEW_ASSIGNMENT");
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await fetchAdminNotificationDeliveries({
        status: statusFilter,
        eventType: eventFilter || undefined,
        search: appliedSearch || undefined,
        page,
        limit: 15,
      });
      setOverview(data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "ไม่สามารถโหลดประวัติการแจ้งเตือนอีเมลได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, eventFilter, appliedSearch, page]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!feedbackBanner) return;
    const timer = window.setTimeout(() => {
      setFeedbackBanner(null);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [feedbackBanner]);

  async function handleRetry(deliveryId: string) {
    setRetryingId(deliveryId);
    setFeedbackBanner(null);
    try {
      const res = await retryAdminNotificationDelivery(deliveryId);
      setFeedbackBanner({
        type: res.status === "SENT" ? "success" : "error",
        text:
          res.status === "SENT"
            ? "ส่งอีเมลซ้ำสำเร็จเรียบร้อยแล้ว"
            : `ลองส่งซ้ำแล้วแต่ยังไม่สำเร็จ: ${res.errorMessage || "กรุณาตรวจสอบการตั้งค่า"}`,
      });
      await loadData();
    } catch (err) {
      setFeedbackBanner({
        type: "error",
        text:
          err instanceof Error ? err.message : "ไม่สามารถสั่งส่งอีเมลซ้ำได้",
      });
    } finally {
      setRetryingId(null);
    }
  }

  async function handleSendTestEmail(e: FormEvent) {
    e.preventDefault();
    if (!testEmail.trim()) return;
    setIsSendingTest(true);
    setFeedbackBanner(null);
    try {
      const res = await sendAdminTestOutlookEmail({
        toEmail: testEmail.trim(),
        templateVariant: testVariant,
      });
      setFeedbackBanner({
        type: "success",
        text: `ส่งอีเมลทดสอบ (${res.templateVariant}) ผ่าน ${res.provider} ไปยัง ${res.toEmail} สำเร็จ!`,
      });
      await loadData();
    } catch (err) {
      setFeedbackBanner({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "ส่งอีเมลทดสอบไม่สำเร็จ กรุณาตรวจสอบค่าใน .env",
      });
      await loadData();
    } finally {
      setIsSendingTest(false);
    }
  }

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput);
  }

  return (
    <div className="space-y-5">
      {/* System Mail Connection & Test Outlook Card */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="bpk-card p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#142B49]">
              สถานะการเชื่อมต่อระบบอีเมล Outlook
            </h2>
            {overview && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  overview.configStatus.isConfigured
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-[#FCECEF] text-[#C62845]"
                }`}
              >
                {overview.configStatus.providerLabel}
              </span>
            )}
          </div>

          {overview ? (
            <dl className="mt-3.5 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between gap-2">
                <dt className="font-semibold text-slate-500">ผู้ส่งกลาง:</dt>
                <dd className="truncate font-medium text-slate-800">
                  {overview.configStatus.senderDisplay}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="font-semibold text-slate-500">ลิงก์ฐานระบบ:</dt>
                <dd className="truncate font-medium text-slate-800">
                  {overview.configStatus.appBaseUrl}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="font-semibold text-slate-500">ส่งซ้ำอัตโนมัติ:</dt>
                <dd className="font-medium text-slate-800">
                  สูงสุด {overview.configStatus.maxRetryAttempts} ครั้ง
                </dd>
              </div>
              {overview.configStatus.missingKeys.length > 0 && (
                <div className="mt-2 rounded-xl border border-[#C62845]/25 bg-[#FCECEF] p-2.5 text-[11px] text-[#C62845]">
                  ยังขาดค่าในไฟล์ <code>server/.env</code>:{" "}
                  <strong>{overview.configStatus.missingKeys.join(", ")}</strong>
                </div>
              )}
            </dl>
          ) : (
            <p className="mt-3 text-xs text-slate-400">กำลังตรวจสอบสถานะ...</p>
          )}
        </div>

        <form
          onSubmit={(e) => void handleSendTestEmail(e)}
          className="bpk-card p-5 lg:col-span-7"
        >
          <h2 className="text-base font-bold text-[#142B49]">
            ทดสอบส่งอีเมลแจ้งเตือนเข้า Outlook
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            เลือกรูปแบบ Template มาตรฐานและระบุอีเมลปลายทางเพื่อทดสอบการแสดงผลบน Outlook
          </p>

          <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                รูปแบบ Template
              </label>
              <select
                value={testVariant}
                onChange={(e) =>
                  setTestVariant(e.target.value as TemplateVariant)
                }
                className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#142B49] focus:outline-none"
              >
                {TEMPLATE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                อีเมล Outlook ปลายทาง
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="email"
                  required
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="name@hospital.com"
                  className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-slate-800 focus:border-[#142B49] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSendingTest}
                  className="shrink-0 cursor-pointer rounded-xl bg-[#142B49] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1D3B60] disabled:opacity-60"
                >
                  {isSendingTest ? "กำลังส่ง..." : "ส่งทดสอบ"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {feedbackBanner && (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold transition-all ${
            feedbackBanner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-[#C62845]/25 bg-[#FCECEF] text-[#C62845]"
          }`}
        >
          <span>{feedbackBanner.text}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            aria-label="ปิดข้อความแจ้งเตือน"
            className="shrink-0 cursor-pointer rounded-lg px-2 py-0.5 text-sm leading-none opacity-70 transition hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* Summary Counters */}
      {overview && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(
            [
              { label: "ทั้งหมด", value: overview.summary.TOTAL, key: "" },
              { label: "ส่งสำเร็จ", value: overview.summary.SENT, key: "SENT" },
              {
                label: "ส่งไม่สำเร็จ",
                value: overview.summary.FAILED,
                key: "FAILED",
              },
              {
                label: "กำลังรอส่ง",
                value: overview.summary.PENDING,
                key: "PENDING",
              },
              {
                label: "ข้ามโดเมนทดสอบ",
                value: overview.summary.SKIPPED,
                key: "SKIPPED",
              },
            ] as const
          ).map((card) => {
            const active = statusFilter === card.key;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => {
                  setStatusFilter(card.key);
                  setPage(1);
                }}
                className={`cursor-pointer rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? "border-[#142B49] bg-[#142B49] text-white"
                    : "border-[#E2E8F0] bg-white text-[#142B49] hover:border-slate-300"
                }`}
              >
                <div
                  className={`text-xs font-medium ${
                    active ? "text-slate-200" : "text-slate-500"
                  }`}
                >
                  {card.label}
                </div>
                <div className="mt-1 text-xl font-bold">{card.value}</div>
              </button>
            );
          })}
        </div>
      )}

      {/* Delivery Log Table */}
      <div className="bpk-card overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
          <h3 className="text-sm font-bold text-[#142B49]">
            ประวัติการส่งอีเมลแจ้งเตือน
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={eventFilter}
              onChange={(e) => {
                setEventFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-[#142B49] focus:outline-none"
            >
              <option value="">ทุกประเภทเหตุการณ์</option>
              {Object.entries(EVENT_TYPE_LABELS).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>

            <form onSubmit={handleSearchSubmit} className="flex gap-1.5">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="ค้นหาอีเมล / ชื่อ / รหัสโครงการ..."
                className="w-48 rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs focus:border-[#142B49] focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-xl border border-[#E2E8F0] bg-[#F5F6F8] px-3 py-1.5 text-xs font-semibold text-[#142B49] hover:bg-slate-200/70"
              >
                ค้นหา
              </button>
            </form>

            <button
              type="button"
              onClick={() => void loadData()}
              className="cursor-pointer rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              รีเฟรช
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-xs text-slate-500">
            กำลังโหลดประวัติการส่งอีเมล...
          </div>
        ) : errorMessage ? (
          <div className="p-8 text-center text-xs font-semibold text-[#C62845]">
            {errorMessage}
          </div>
        ) : !overview || overview.items.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            ไม่พบประวัติการส่งอีเมลตามเงื่อนไขที่เลือก
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[11px] font-bold text-slate-500">
                <tr>
                  <th className="px-4 py-3">วัน-เวลา</th>
                  <th className="px-4 py-3">ผู้รับ / บทบาท</th>
                  <th className="px-4 py-3">ประเภทเหตุการณ์</th>
                  <th className="px-4 py-3">หัวข้ออีเมล &amp; โครงการ</th>
                  <th className="px-4 py-3">สถานะการส่ง</th>
                  <th className="px-4 py-3 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.items.map((item) => {
                  const badge = STATUS_BADGE_MAP[item.status];
                  return (
                    <tr key={item.deliveryId} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        <div>
                          {new Date(item.createdAt).toLocaleDateString("th-TH", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {new Date(item.createdAt).toLocaleTimeString("th-TH", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          น.
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#142B49]">
                          {item.recipientName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.recipientEmail}
                        </div>
                        <span className="mt-0.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          {item.recipientRole}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-slate-700">
                        <div className="font-semibold">
                          {EVENT_TYPE_LABELS[item.eventType] || item.eventType}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {item.provider} · ครั้งที่ {item.attemptCount}
                        </div>
                      </td>

                      <td className="max-w-xs px-4 py-3">
                        <div className="truncate font-semibold text-slate-800">
                          {item.subject}
                        </div>
                        {item.project && (
                          <div className="truncate text-[11px] text-slate-500">
                            {item.project.projectCode} ·{" "}
                            {item.project.projectName}
                          </div>
                        )}
                        {item.errorMessage && (
                          <div className="mt-1 line-clamp-2 rounded bg-[#FCECEF] px-2 py-1 text-[11px] text-[#C62845]">
                            {item.errorMessage}
                          </div>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {item.status !== "SENT" && (
                          <button
                            type="button"
                            disabled={retryingId === item.deliveryId}
                            onClick={() => void handleRetry(item.deliveryId)}
                            className="cursor-pointer rounded-xl border border-[#142B49]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#142B49] transition hover:bg-[#EAF0F6] disabled:opacity-50"
                          >
                            {retryingId === item.deliveryId
                              ? "กำลังส่ง..."
                              : "ส่งซ้ำ"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {overview && overview.pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
            <span>
              หน้า {overview.pagination.page} จาก{" "}
              {overview.pagination.totalPages} (รวม {overview.pagination.total}{" "}
              รายการ)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40"
              >
                ก่อนหน้า
              </button>
              <button
                type="button"
                disabled={page >= overview.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40"
              >
                ถัดไป
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
