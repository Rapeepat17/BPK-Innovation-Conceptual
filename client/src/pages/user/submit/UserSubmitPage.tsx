import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { fetchDepartments } from "../../../services/masterService";
import {
  analyzeProjectConsistency,
  extractAbstractWithAi,
  fetchAiStatus,
  fetchMyProjectDetail,
  submitUserProject,
} from "../../../services/userProjectService";
import type { DepartmentSummary } from "../../../types/auth";
import type {
  AiConsistencyReview,
  AiStatusResponse,
  ProjectMemberDraft,
  SubmitProjectResponse,
} from "../../../types/userProject";
import AbstractUploadCard from "./components/AbstractUploadCard";
import AiSummaryCard from "./components/AiSummaryCard";
import ProjectBasicInfoForm from "./components/ProjectBasicInfoForm";
import ProjectMembersTable from "./components/ProjectMembersTable";

function createMemberDraft(
  partial?: Partial<Omit<ProjectMemberDraft, "id">>
): ProjectMemberDraft {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    memberName: partial?.memberName ?? "",
    memberEmployeeId: partial?.memberEmployeeId ?? "",
    memberPosition: partial?.memberPosition ?? "",
    memberDepartment: partial?.memberDepartment ?? "",
  };
}

function formatThaiPhone(raw: string | null | undefined): string {
  const digits = (raw ?? "").replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function matchByName<T>(
  items: T[],
  targetName: string | null,
  getLabel: (item: T) => string
): T | undefined {
  if (!targetName) return undefined;
  const normalized = targetName.trim().toLowerCase();
  if (!normalized) return undefined;

  return (
    items.find((item) => getLabel(item).trim().toLowerCase() === normalized) ??
    items.find(
      (item) =>
        getLabel(item).toLowerCase().includes(normalized) ||
        normalized.includes(getLabel(item).toLowerCase())
    )
  );
}

export default function UserSubmitPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const continueProjectId = searchParams.get("continueProjectId")?.trim() || "";

  const [continuingInfo, setContinuingInfo] = useState<{
    projectId: string;
    projectCode: string;
    nextCycleNumber: number;
  } | null>(null);
  const [isLoadingContinue, setIsLoadingContinue] = useState(false);

  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);
  const [aiStatus, setAiStatus] = useState<AiStatusResponse | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [extractionMeta, setExtractionMeta] = useState<{
    extractionSource: "LLM" | "RULE_FALLBACK";
    modelName: string;
    durationMs: number;
  } | null>(null);

  const [projectName, setProjectName] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [objectives, setObjectives] = useState("");
  const [expectedOutcomes, setExpectedOutcomes] = useState("");
  const [planSummary, setPlanSummary] = useState("");
  const [members, setMembers] = useState<ProjectMemberDraft[]>(() => [
    createMemberDraft(),
  ]);

  const [aiReview, setAiReview] = useState<AiConsistencyReview | null>(null);
  const [isAnalyzingConsistency, setIsAnalyzingConsistency] = useState(false);
  const [aiConfirmed, setAiConfirmed] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmitProjectResponse | null>(
    null
  );

  // Load master data & AI status
  useEffect(() => {
    let active = true;
    Promise.all([
      fetchDepartments(),
      fetchAiStatus().catch(() => null),
    ])
      .then(([depts, status]) => {
        if (!active) return;
        setDepartments(depts);
        setAiStatus(status);
      })
      .catch(() => {
        // Ignore silent master load errors; validation handles missing selections
      });

    return () => {
      active = false;
    };
  }, []);

  // Pre-fill submitter contact phone once user profile is ready
  useEffect(() => {
    if (!user) return;
    setContactPhone((prev) => prev || formatThaiPhone(user.phone));
  }, [user]);

  // Pre-fill project info when continuing from a closed project
  useEffect(() => {
    if (!continueProjectId) {
      setContinuingInfo(null);
      return;
    }
    let active = true;
    setIsLoadingContinue(true);
    fetchMyProjectDetail(continueProjectId)
      .then((detail) => {
        if (!active) return;
        setContinuingInfo({
          projectId: detail.projectId,
          projectCode: detail.projectCode,
          nextCycleNumber: (detail.latestCycle?.cycleNumber ?? 1) + 1,
        });
        setProjectName(detail.projectName);
        setDepartmentId(String(detail.department.departmentId));
        setContactPhone(
          formatThaiPhone(detail.contactPhone ?? detail.owner.phone)
        );
        setObjectives(detail.objectives ?? "");
        setExpectedOutcomes(detail.expectedOutcomes ?? "");
        if (detail.members.length > 0) {
          setMembers(
            detail.members.map((m) =>
              createMemberDraft({
                memberName: m.memberName,
                memberEmployeeId: m.memberEmployeeId ?? "",
                memberPosition: m.memberPosition ?? "",
                memberDepartment: m.memberDepartment ?? "",
              })
            )
          );
        }
      })
      .catch(() => {
        if (active) setContinuingInfo(null);
      })
      .finally(() => {
        if (active) setIsLoadingContinue(false);
      });

    return () => {
      active = false;
    };
  }, [continueProjectId]);

  const selectedDepartmentName = useMemo(
    () =>
      departments.find((d) => String(d.departmentId) === departmentId)
        ?.departmentName,
    [departments, departmentId]
  );

  const runExtraction = async (file: File) => {
    setIsExtracting(true);
    setExtractError(null);
    try {
      const extracted = await extractAbstractWithAi(file);
      if (extracted.projectName) setProjectName(extracted.projectName);
      if (extracted.objectives) setObjectives(extracted.objectives);
      if (extracted.expectedOutcomes)
        setExpectedOutcomes(extracted.expectedOutcomes);
      if (extracted.planSummary) setPlanSummary(extracted.planSummary);

      const matchedDept = matchByName(
        departments,
        extracted.departmentName,
        (d) => d.departmentName
      );
      if (matchedDept) {
        setDepartmentId(String(matchedDept.departmentId));
      }

      if (extracted.members.length > 0) {
        setMembers(
          extracted.members.map((m, idx) =>
            createMemberDraft({
              memberName: m.memberName,
              memberEmployeeId: m.memberEmployeeId,
              memberPosition:
                m.memberPosition || (idx === 0 ? "หัวหน้าโครงการ" : "ผู้ร่วมโครงการ"),
              memberDepartment: m.memberDepartment,
            })
          )
        );
      }

      setAiReview(extracted.aiReview);
      setExtractionMeta({
        extractionSource: extracted.extractionSource,
        modelName: extracted.modelName,
        durationMs: extracted.durationMs,
      });
    } catch (err) {
      setExtractError(
        err instanceof Error
          ? err.message
          : "ไม่สามารถวิเคราะห์ไฟล์บทคัดย่อได้"
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSelectFile = (file: File) => {
    setSelectedFile(file);
    setSubmitError(null);
    void runExtraction(file);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setExtractError(null);
    setExtractionMeta(null);
    setAiReview(null);
  };

  const handleReanalyzeConsistency = async () => {
    if (!projectName.trim() && !objectives.trim() && !expectedOutcomes.trim()) {
      return;
    }
    setIsAnalyzingConsistency(true);
    setSubmitError(null);
    try {
      const res = await analyzeProjectConsistency({
        projectName,
        departmentName: selectedDepartmentName,
        objectives,
        expectedOutcomes,
        planSummary,
      });
      setAiReview(res.aiReview);
      setExtractionMeta({
        extractionSource: res.extractionSource,
        modelName: res.modelName,
        durationMs: res.durationMs,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "ไม่สามารถตรวจสอบความสอดคล้องได้ในขณะนี้"
      );
    } finally {
      setIsAnalyzingConsistency(false);
    }
  };

  const handleChangeBasicField = (
    field:
      | "projectName"
      | "departmentId"
      | "contactPhone"
      | "objectives"
      | "expectedOutcomes",
    value: string
  ) => {
    setSubmitError(null);
    if (field === "projectName") setProjectName(value);
    else if (field === "departmentId") setDepartmentId(value);
    else if (field === "contactPhone") setContactPhone(value);
    else if (field === "objectives") setObjectives(value);
    else if (field === "expectedOutcomes") setExpectedOutcomes(value);
  };

  const handleAddMember = () => {
    setMembers((prev) => [
      ...prev,
      createMemberDraft({ memberPosition: "ผู้ร่วมโครงการ" }),
    ]);
  };

  const handleRemoveMember = (id: string) => {
    setMembers((prev) => (prev.length > 1 ? prev.filter((m) => m.id !== id) : prev));
  };

  const handleUpdateMember = (
    id: string,
    field: keyof Omit<ProjectMemberDraft, "id">,
    value: string
  ) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const handleResetForm = () => {
    setSubmitResult(null);
    setSelectedFile(null);
    setExtractError(null);
    setExtractionMeta(null);
    setProjectName("");
    setObjectives("");
    setExpectedOutcomes("");
    setPlanSummary("");
    setAiReview(null);
    setAiConfirmed(false);
    setSubmitError(null);
    setDepartmentId("");
    setContactPhone(formatThaiPhone(user?.phone));
    setMembers([createMemberDraft()]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!selectedFile) {
      setSubmitError("กรุณาอัปโหลดไฟล์บทคัดย่อโครงการ");
      return;
    }
    if (!projectName.trim()) {
      setSubmitError("กรุณาระบุชื่อโครงการ");
      return;
    }
    if (!departmentId) {
      setSubmitError("กรุณาเลือกหน่วยงาน / แผนก");
      return;
    }
    if (contactPhone.replace(/\D/g, "").length !== 10) {
      setSubmitError("กรุณาระบุเบอร์ติดต่อให้ครบ 10 หลัก");
      return;
    }
    if (!objectives.trim()) {
      setSubmitError("กรุณาระบุวัตถุประสงค์โครงการ");
      return;
    }
    if (!expectedOutcomes.trim()) {
      setSubmitError("กรุณาระบุผลที่คาดว่าจะได้รับ");
      return;
    }

    const validMembers = members
      .map((m) => ({
        memberName: m.memberName.trim(),
        memberEmployeeId: m.memberEmployeeId.trim(),
        memberPosition: m.memberPosition.trim(),
        memberDepartment: m.memberDepartment.trim(),
      }))
      .filter((m) => m.memberName.length > 0);

    if (validMembers.length === 0) {
      setSubmitError("กรุณาระบุรายชื่อสมาชิกโครงการอย่างน้อย 1 คน");
      return;
    }

    if (!aiConfirmed) {
      setSubmitError(
        "กรุณาติ๊กยืนยันความถูกต้องของข้อมูลแผนงานและบทสรุปจาก AI ก่อนส่งพิจารณา"
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await submitUserProject({
        file: selectedFile,
        continueProjectId: continuingInfo?.projectId,
        projectName: projectName.trim(),
        departmentId: Number(departmentId),
        contactPhone,
        objectives: objectives.trim(),
        expectedOutcomes: expectedOutcomes.trim(),
        planSummary: planSummary.trim(),
        aiConfirmed: true,
        members: validMembers,
        aiMeta: extractionMeta
          ? {
              modelName: extractionMeta.modelName,
              extractionSource: extractionMeta.extractionSource,
              durationMs: extractionMeta.durationMs,
              aiReview: aiReview ?? undefined,
            }
          : undefined,
      });

      setSubmitResult(created);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการส่งโครงการ"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitResult) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="bg-gradient-to-b from-emerald-50/70 via-emerald-50/20 to-white px-6 pt-8 pb-6 text-center sm:px-8">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-600 ring-8 ring-emerald-50">
              <svg
                className="h-7 w-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
              ส่งแผนงาน / บทคัดย่อสำเร็จ
            </span>

            <h1 className="mt-3 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
              {submitResult.projectName}
            </h1>
            <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
              บันทึกข้อมูลและส่งแจ้งเตือนไปยัง Admin เพื่อมอบหมาย Working Team เรียบร้อยแล้ว
            </p>
          </div>

          <div className="px-6 pb-7 sm:px-8">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <p className="text-[11px] font-medium text-slate-500">
                  รหัสโครงการ
                </p>
                <p className="mt-1 text-sm font-bold tracking-tight text-slate-900">
                  {submitResult.projectCode}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <p className="text-[11px] font-medium text-slate-500">
                  สถานะปัจจุบัน
                </p>
                <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-amber-700">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  รอ Admin มอบหมาย Working Team
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 sm:col-span-2">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 ring-1 ring-slate-200/70">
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
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-slate-500">
                    ไฟล์บทคัดย่อที่อัปโหลด
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">
                    {submitResult.fileName}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetForm}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
              >
                ส่งโครงการใหม่
              </button>
              <Link
                to="/user/dashboard"
                className="rounded-xl bg-[#0A2540] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#10355B] sm:text-sm"
              >
                กลับไปแดชบอร์ด
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {continuingInfo && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-5 py-3.5 text-xs text-blue-900 sm:flex-row sm:items-center">
          <div>
            <p className="font-bold">
              ดำเนินการต่อรอบที่ {continuingInfo.nextCycleNumber} · รหัสโครงการ{" "}
              {continuingInfo.projectCode}
            </p>
            <p className="mt-0.5 text-blue-700">
              ระบบดึงชื่อโครงการ หน่วยงาน และรายชื่อสมาชิกเดิมมาให้แล้ว กรุณาอัปโหลดไฟล์แผนงาน/บทคัดย่อรอบใหม่เพื่อเริ่มต้น Step 1 · PLAN
            </p>
          </div>
          <Link
            to={`/user/projects/${continuingInfo.projectId}`}
            className="shrink-0 font-semibold text-blue-800 underline hover:text-blue-950"
          >
            ดูรายละเอียดโครงการเดิม
          </Link>
        </div>
      )}

      {isLoadingContinue && (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs font-medium text-slate-500">
          กำลังโหลดข้อมูลโครงการเดิม...
        </div>
      )}

      <div className="space-y-2 border-b border-slate-200/80 pb-5">
        <nav className="flex items-center gap-2 text-sm text-slate-500">
          <Link to="/user/dashboard" className="transition hover:text-slate-800">
            แดชบอร์ด
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">ส่งแผนงาน / บทคัดย่อ</span>
        </nav>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            ส่งบทคัดย่อโครงการพัฒนาคุณภาพ (Abstract)
          </h1>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            Step 1: Plan
          </span>
        </div>

        <p className="text-sm text-slate-500">
          อัปโหลดไฟล์บทคัดย่อ (.pdf หรือ .docx/.doc) เพื่อให้ AI ช่วยสกัดข้อมูลโครงการ จากนั้นตรวจสอบความถูกต้องก่อนส่งพิจารณา
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs md:p-8"
      >
        <AbstractUploadCard
          selectedFile={selectedFile}
          aiStatus={aiStatus}
          isExtracting={isExtracting}
          extractionMeta={extractionMeta}
          extractError={extractError}
          onSelectFile={handleSelectFile}
          onClearFile={handleClearFile}
          onReExtract={() => {
            if (selectedFile) void runExtraction(selectedFile);
          }}
        />

        <hr className="border-slate-100" />

        <ProjectBasicInfoForm
          ownerInfo={
            user
              ? {
                  fullName: user.fullName,
                  employeeId: user.employeeId,
                  departmentName: user.department?.departmentName,
                }
              : null
          }
          projectName={projectName}
          departmentId={departmentId}
          contactPhone={contactPhone}
          objectives={objectives}
          expectedOutcomes={expectedOutcomes}
          departments={departments}
          onChangeField={handleChangeBasicField}
        />

        <ProjectMembersTable
          members={members}
          onAddMember={handleAddMember}
          onRemoveMember={handleRemoveMember}
          onUpdateMember={handleUpdateMember}
        />

        <AiSummaryCard
          planSummary={planSummary}
          aiReview={aiReview}
          isAnalyzingConsistency={isAnalyzingConsistency}
          canAnalyzeConsistency={Boolean(
            projectName.trim() || objectives.trim() || expectedOutcomes.trim()
          )}
          onChangeSummary={setPlanSummary}
          onReanalyzeConsistency={() => void handleReanalyzeConsistency()}
        />

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 transition hover:border-indigo-200">
          <input
            type="checkbox"
            checked={aiConfirmed}
            onChange={(e) => {
              setAiConfirmed(e.target.checked);
              setSubmitError(null);
            }}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <div className="space-y-0.5 text-sm">
            <p className="font-semibold text-slate-800">
              ยืนยันความถูกต้องของข้อมูลแผนงานและบทสรุปจาก AI ก่อนส่งพิจารณา{" "}
              <span className="text-rose-500">*</span>
            </p>
            <p className="text-xs text-slate-500">
              ข้าพเจ้าได้ตรวจสอบและแก้ไขข้อมูลที่ AI ดึงมา รวมถึงบทสรุปโครงการเรียบร้อยแล้ว เมื่อยืนยันส่งระบบจะแจ้งเตือน Admin เพื่อเลือกคณะกรรมการ (Working Team) พิจารณา
            </p>
          </div>
        </label>

        {submitError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {submitError}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <Link
            to="/user/dashboard"
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            ยกเลิก
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || isExtracting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0A2540] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#10355B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "กำลังส่งแผนงาน..." : "ส่งแผนงานและบทคัดย่อโครงการ"}
          </button>
        </div>
      </form>
    </div>
  );
}
