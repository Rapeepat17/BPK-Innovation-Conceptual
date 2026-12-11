import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { fetchDepartments } from "../../../services/masterService";
import {
  analyzeProjectConsistency,
  extractAbstractWithAi,
  fetchAiStatus,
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
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-xs">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
              <svg
                className="h-7 w-7"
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
            </div>
            <p className="text-xs font-semibold tracking-wide text-emerald-700">
              ส่งแผนงาน / บทคัดย่อสำเร็จ
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {submitResult.projectName}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              ระบบได้บันทึกข้อมูลและส่งแจ้งเตือนไปยัง Admin เพื่อมอบหมาย Working Team พิจารณาเรียบร้อยแล้ว
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
            <div>
              <span className="text-xs text-slate-500">รหัสโครงการ</span>
              <p className="font-semibold text-slate-900">
                {submitResult.projectCode}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">สถานะปัจจุบัน</span>
              <p className="font-semibold text-amber-700">
                รอ Admin มอบหมาย Working Team
              </p>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs text-slate-500">ไฟล์บทคัดย่อที่อัปโหลด</span>
              <p className="truncate font-medium text-slate-800">
                {submitResult.fileName}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleResetForm}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ส่งโครงการใหม่
            </button>
            <Link
              to="/user/dashboard"
              className="rounded-xl bg-[#0A2540] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#10355B]"
            >
              กลับไปแดชบอร์ด
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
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
