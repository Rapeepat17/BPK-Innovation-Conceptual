import DepartmentSearchSelect from "../../../../components/common/DepartmentSearchSelect";
import type { DepartmentSummary } from "../../../../types/auth";

interface ProjectBasicInfoFormProps {
  ownerInfo?: {
    fullName: string;
    employeeId: string;
    departmentName?: string;
  } | null;
  projectName: string;
  departmentId: string;
  contactPhone: string;
  objectives: string;
  expectedOutcomes: string;
  departments: DepartmentSummary[];
  onChangeField: (
    field:
      | "projectName"
      | "departmentId"
      | "contactPhone"
      | "objectives"
      | "expectedOutcomes",
    value: string
  ) => void;
}

function formatThaiPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

const INPUT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100";

export default function ProjectBasicInfoForm({
  ownerInfo,
  projectName,
  departmentId,
  contactPhone,
  objectives,
  expectedOutcomes,
  departments,
  onChangeField,
}: ProjectBasicInfoFormProps) {
  return (
    <div className="space-y-5">
      {ownerInfo && (
        <p className="text-sm text-slate-600">
          ผู้ดำเนินโครงการ:{" "}
          <span className="font-semibold text-slate-800">
            {ownerInfo.fullName} ({ownerInfo.employeeId})
          </span>
          {ownerInfo.departmentName && <> • {ownerInfo.departmentName}</>}
        </p>
      )}

      <div>
        <label
          htmlFor="submit-project-name"
          className="mb-1.5 block text-sm font-semibold text-slate-800"
        >
          ชื่อโครงการ <span className="text-rose-500">*</span>
        </label>
        <input
          id="submit-project-name"
          type="text"
          value={projectName}
          onChange={(e) => onChangeField("projectName", e.target.value)}
          placeholder="โปรดระบุชื่อโครงการ..."
          className={INPUT_CLASS}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="submit-department"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            หน่วยงาน / แผนก <span className="text-rose-500">*</span>
          </label>
          <DepartmentSearchSelect
            id="submit-department"
            departments={departments}
            value={departmentId}
            onChange={(val) => onChangeField("departmentId", val)}
            placeholder="เลือกหน่วยงาน / แผนก..."
            inputClassName={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="submit-contact-phone"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            เบอร์ติดต่อ <span className="text-rose-500">*</span>
          </label>
          <input
            id="submit-contact-phone"
            type="tel"
            inputMode="numeric"
            value={contactPhone}
            onChange={(e) =>
              onChangeField("contactPhone", formatThaiPhoneInput(e.target.value))
            }
            placeholder="08X-XXX-XXXX"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="submit-objectives"
          className="mb-1.5 block text-sm font-semibold text-slate-800"
        >
          วัตถุประสงค์ <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="submit-objectives"
          rows={3}
          value={objectives}
          onChange={(e) => onChangeField("objectives", e.target.value)}
          placeholder="โปรดระบุวัตถุประสงค์..."
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label
          htmlFor="submit-expected-outcomes"
          className="mb-1.5 block text-sm font-semibold text-slate-800"
        >
          ผลที่คาดว่าจะได้รับ <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="submit-expected-outcomes"
          rows={3}
          value={expectedOutcomes}
          onChange={(e) => onChangeField("expectedOutcomes", e.target.value)}
          placeholder="โปรดระบุผลที่คาดว่าจะได้รับ..."
          className={INPUT_CLASS}
        />
      </div>
    </div>
  );
}
