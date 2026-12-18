import type { AiConsistencyReview } from "../../../../types/userProject";

interface AiSummaryCardProps {
  planSummary: string;
  aiReview: AiConsistencyReview | null;
  isAnalyzingConsistency: boolean;
  canAnalyzeConsistency: boolean;
  onChangeSummary: (value: string) => void;
  onReanalyzeConsistency: () => void;
}

function getScoreBarClass(score: number): string {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-rose-500";
}

function getScoreBadgeClass(score: number): string {
  if (score >= 80) {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (score >= 60) {
    return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
  }
  return "bg-rose-50 text-[#C62845] ring-1 ring-rose-200";
}

export default function AiSummaryCard({
  planSummary,
  aiReview,
  isAnalyzingConsistency,
  canAnalyzeConsistency,
  onChangeSummary,
  onReanalyzeConsistency,
}: AiSummaryCardProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/30 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <svg
              className="h-4 w-4 text-indigo-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
              />
            </svg>
            <span>บทสรุปเนื้อหาโครงการ (ที่ได้จาก AI)</span>
          </div>
          <span className="text-xs font-medium text-indigo-600">
            แสดงให้ Admin และ Working Team อ่านคู่กับไฟล์จริง
          </span>
        </div>

        <textarea
          rows={4}
          value={planSummary}
          onChange={(e) => onChangeSummary(e.target.value)}
          placeholder="AI จะสรุปเนื้อหาสำคัญของโครงการให้อัตโนมัติหลังอัปโหลดไฟล์ (สามารถตรวจสอบหรือปรับข้อความได้)"
          className="w-full rounded-xl border border-indigo-200/70 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/80">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-800">
                คำแนะนำและความสอดคล้องของโครงการ (AI Review)
              </h3>
              {aiReview && (
                <div className="mt-1.5 flex items-center gap-2.5">
                  <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getScoreBarClass(
                        aiReview.consistencyScore
                      )}`}
                      style={{ width: `${aiReview.consistencyScore}%` }}
                    />
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getScoreBadgeClass(
                      aiReview.consistencyScore
                    )}`}
                  >
                    ความสอดคล้อง {aiReview.consistencyScore}%
                  </span>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={!canAnalyzeConsistency || isAnalyzingConsistency}
            onClick={onReanalyzeConsistency}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isAnalyzingConsistency ? (
              <svg
                className="h-3.5 w-3.5 animate-spin text-indigo-600"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>
            ) : (
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                />
              </svg>
            )}
            {isAnalyzingConsistency
              ? "กำลังวิเคราะห์..."
              : "ตรวจสอบความสอดคล้องอีกครั้ง"}
          </button>
        </div>

        {!aiReview ? (
          <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-500">
            เมื่ออัปโหลดไฟล์บทคัดย่อหรือกรอกข้อมูลโครงการแล้ว AI จะช่วยตรวจสอบความสอดคล้องระหว่างชื่อโครงการ ประเภทผลงาน วัตถุประสงค์ และผลที่คาดว่าจะได้รับ พร้อมให้คำแนะนำเพิ่มเติมที่นี่
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {aiReview.summaryFeedback && (
              <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                <svg
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    aiReview.isConsistent ? "text-emerald-600" : "text-amber-500"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div className="space-y-1.5">
                  <span
                    className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                      aiReview.isConsistent
                        ? "bg-emerald-100/80 text-emerald-800"
                        : "bg-amber-100/80 text-amber-800"
                    }`}
                  >
                    {aiReview.isConsistent
                      ? "ภาพรวมสอดคล้องดี"
                      : "พบจุดที่ควรปรับให้สอดคล้องขึ้น"}
                  </span>
                  <p className="text-[15px] leading-relaxed text-slate-700">
                    {aiReview.summaryFeedback}
                  </p>
                </div>
              </div>
            )}

            {(aiReview.inconsistencies.length > 0 ||
              aiReview.missingFields.length > 0) && (
              <div
                className={`grid grid-cols-1 gap-3 ${
                  aiReview.inconsistencies.length > 0 &&
                  aiReview.missingFields.length > 0
                    ? "md:grid-cols-2"
                    : ""
                }`}
              >
                {aiReview.inconsistencies.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-900">
                        <svg
                          className="h-4 w-4 shrink-0 text-amber-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                          />
                        </svg>
                        <span>จุดที่อาจไม่สอดคล้องกัน</span>
                      </div>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        {aiReview.inconsistencies.length} จุด
                      </span>
                    </div>
                    <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-amber-950">
                      {aiReview.inconsistencies.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiReview.missingFields.length > 0 && (
                  <div className="rounded-xl border border-[#C62845]/25 bg-[#FCECEF]/50 p-4">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-rose-900">
                        ข้อมูลที่ควรตรวจสอบหรือเพิ่มเติม
                      </span>
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                        {aiReview.missingFields.length} รายการ
                      </span>
                    </div>
                    <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-rose-950">
                      {aiReview.missingFields.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {aiReview.recommendations.length > 0 && (
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-indigo-800">
                    คำแนะนำเพื่อพัฒนาบทคัดย่อให้สมบูรณ์ขึ้น
                  </p>
                  <span className="rounded-full bg-indigo-100/80 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    {aiReview.recommendations.length} ข้อเสนอแนะ
                  </span>
                </div>
                <div className="space-y-2.5">
                  {aiReview.recommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 rounded-xl border border-indigo-100/80 bg-white px-4 py-3"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600 ring-1 ring-indigo-200/70">
                        {idx + 1}
                      </span>
                      <p className="text-[15px] leading-relaxed text-slate-700">
                        {rec}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
